import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = new URL('./', import.meta.url);
try {
  process.loadEnvFile(fileURLToPath(new URL('.env', root)));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

const key = process.env.NEIS_API_KEY?.trim();
const port = Number(process.env.PORT || 3000);
const files = new Map([
  ['/', ['index.html', 'text/html']],
  ['/style.css', ['style.css', 'text/css']],
  ['/app.js', ['app.js', 'text/javascript']],
]);

function json(response, status, body) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  response.end(JSON.stringify(body));
}

function toDateCode(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '') || value.startsWith('0000')) return null;
  const date = new Date(`${value}T00:00:00Z`);
  if (!Number.isFinite(date.valueOf()) || date.toISOString().slice(0, 10) !== value) return null;
  return value.replaceAll('-', '');
}

async function serveMeals(url, response) {
  const dateCode = toDateCode(url.searchParams.get('date'));
  if (!dateCode) return json(response, 400, { error: 'invalid-date' });
  if (!key) return json(response, 503, { error: 'missing-key' });

  const api = new URL('https://open.neis.go.kr/hub/mealServiceDietInfo');
  api.search = new URLSearchParams({
    KEY: key, Type: 'json', pIndex: '1', pSize: '100',
    ATPT_OFCDC_SC_CODE: 'C10', SD_SCHUL_CODE: '7150107', MLSV_YMD: dateCode,
  });

  try {
    const upstream = await fetch(api, { signal: AbortSignal.timeout(8000), redirect: 'error' });
    if (!upstream.ok) return json(response, 502, { error: 'upstream' });

    const data = await upstream.json();
    const sections = Array.isArray(data.mealServiceDietInfo) ? data.mealServiceDietInfo : [];
    const result = data.RESULT ?? sections.find((section) => section.head)?.head?.find((entry) => entry.RESULT)?.RESULT;
    if (result?.CODE === 'INFO-200') return json(response, 200, { meals: [] });
    if (result?.CODE === 'ERROR-290') return json(response, 503, { error: 'invalid-key' });
    const rows = sections.find((section) => Array.isArray(section.row))?.row;
    if (result?.CODE !== 'INFO-000' || !Array.isArray(rows)) {
      return json(response, 502, { error: 'upstream' });
    }

    const meals = rows
      .filter((row) => row.ATPT_OFCDC_SC_CODE === 'C10' && String(row.SD_SCHUL_CODE) === '7150107' && String(row.MLSV_YMD) === dateCode)
      .sort((first, second) => Number(first.MMEAL_SC_CODE) - Number(second.MMEAL_SC_CODE))
      .map((row) => ({
        name: row.MMEAL_SC_NM,
        dishes: row.DDISH_NM,
        calories: row.CAL_INFO,
        nutrition: row.NTR_INFO,
        origins: row.ORPLC_INFO,
      }));
    return json(response, 200, { meals });
  } catch {
    return json(response, 502, { error: 'upstream' });
  }
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (request.method !== 'GET') return json(response, 405, { error: 'method' });
  if (url.pathname === '/api/meals') return serveMeals(url, response);

  const file = files.get(url.pathname);
  if (!file) return json(response, 404, { error: 'not-found' });
  try {
    const content = await readFile(new URL(file[0], root));
    response.writeHead(200, {
      'Content-Type': `${file[1]}; charset=utf-8`,
      'Content-Security-Policy': "default-src 'self'; frame-ancestors 'none'; base-uri 'none'",
      'X-Content-Type-Options': 'nosniff',
    });
    response.end(content);
  } catch {
    return json(response, 500, { error: 'server' });
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`부산중앙고 급식표 · http://127.0.0.1:${server.address().port}`);
});
