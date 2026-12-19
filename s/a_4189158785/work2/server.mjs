import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const assets = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/lunch.png', ['lunch.png', 'image/png']],
]);
const port = Number(process.env.PORT ?? 3000);
const key = process.env.NEIS_API_KEY?.trim();

function sendJson(response, status, content) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(content));
}

async function getMeals(date, response) {
  const parsed = new Date(date + 'T00:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(+parsed) || parsed.toISOString().slice(0, 10) !== date) {
    return sendJson(response, 400, { error: '올바른 날짜를 입력해 주세요.' });
  }

  const neis = new URL('https://open.neis.go.kr/hub/mealServiceDietInfo');
  const day = date.replaceAll('-', '');
  neis.search = new URLSearchParams({
    Type: 'json', pIndex: '1', pSize: '5',
    ATPT_OFCDC_SC_CODE: 'C10', SD_SCHUL_CODE: '7150107', MLSV_YMD: day,
  });
  if (key) neis.searchParams.set('KEY', key);

  try {
    const upstream = await fetch(neis, { signal: AbortSignal.timeout(8000) });
    if (!upstream.ok) throw new Error('NEIS HTTP ' + upstream.status);
    const data = await upstream.json();
    if (data.RESULT?.CODE === 'INFO-200') return sendJson(response, 200, { meals: [] });

    const rows = data.mealServiceDietInfo?.find(entry => Array.isArray(entry.row))?.row;
    if (!rows) throw new Error('NEIS response ' + (data.RESULT?.CODE ?? 'unknown'));
    const meals = rows
      .filter(row => row.MLSV_YMD === day && String(row.SD_SCHUL_CODE) === '7150107')
      .sort((a, b) => Number(a.MMEAL_SC_CODE) - Number(b.MMEAL_SC_CODE))
      .map(row => ({
        name: row.MMEAL_SC_NM,
        dishes: row.DDISH_NM,
        calories: row.CAL_INFO,
        nutrients: row.NTR_INFO,
        origins: row.ORPLC_INFO,
      }));
    sendJson(response, 200, { meals });
  } catch {
    sendJson(response, 502, { error: '나이스 급식 정보를 불러오지 못했어요. 잠시 후 다시 조회해 주세요.' });
  }
}

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (request.method !== 'GET') {
    response.writeHead(405, { Allow: 'GET' }).end();
    return;
  }
  if (url.pathname === '/api/meals') {
    await getMeals(url.searchParams.get('date') ?? '', response);
    return;
  }
  const asset = assets.get(url.pathname);
  if (!asset) {
    response.writeHead(404).end();
    return;
  }
  try {
    const [file, type] = asset;
    const contents = await readFile(new URL('./public/' + file, import.meta.url));
    response.writeHead(200, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff' }).end(contents);
  } catch {
    response.writeHead(500).end();
  }
}).listen(port, '127.0.0.1', () => console.log('http://localhost:' + port));
