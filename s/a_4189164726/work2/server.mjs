import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const endpoint = 'https://open.neis.go.kr/hub/mealServiceDietInfo';
const assets = new Map([
  ['/', ['index.html', 'text/html']],
  ['/style.css', ['style.css', 'text/css']],
  ['/app.js', ['app.js', 'text/javascript']],
]);

function send(response, status, type, data) {
  response.writeHead(status, {
    'Content-Type': `${type}; charset=utf-8`,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  response.end(data);
}

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

function splitLines(value) {
  return String(value ?? '').split(/<br\s*\/?\s*>/i).map(line => line.trim()).filter(Boolean);
}

async function readMeals(date, fetcher) {
  const params = new URLSearchParams({
    Type: 'json', pIndex: '1', pSize: '5',
    ATPT_OFCDC_SC_CODE: 'C10', SD_SCHUL_CODE: '7150107', MLSV_YMD: date.replaceAll('-', ''),
  });
  if (process.env.NEIS_API_KEY) params.set('KEY', process.env.NEIS_API_KEY);
  const response = await fetcher(`${endpoint}?${params}`, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`나이스 HTTP ${response.status}`);
  const data = await response.json();
  const sections = data.mealServiceDietInfo;
  const code = data.RESULT?.CODE ?? sections?.flatMap(section => section.head ?? [])
    .find(entry => entry.RESULT)?.RESULT.CODE;
  if (code === 'INFO-200') return [];
  if (code !== 'INFO-000') throw new Error(`나이스 응답 ${code ?? '형식 오류'}`);
  const rows = sections?.find(section => Array.isArray(section.row))?.row;
  if (!rows) throw new Error('나이스 응답에 식단 목록이 없습니다.');
  return rows.filter(row => row.MLSV_YMD === params.get('MLSV_YMD'))
    .sort((a, b) => Number(a.MMEAL_SC_CODE) - Number(b.MMEAL_SC_CODE))
    .map(row => ({
      name: row.MMEAL_SC_NM,
      menu: splitLines(row.DDISH_NM),
      calories: String(row.CAL_INFO ?? '').trim().replace(/kcal/i, 'kcal'),
      nutrition: splitLines(row.NTR_INFO),
      origins: splitLines(row.ORPLC_INFO),
    }));
}

export function createMealServer(fetcher = fetch) {
  return createServer(async (request, response) => {
    const url = new URL(request.url, 'http://localhost');
    const json = (status, value) => send(response, status, 'application/json', JSON.stringify(value));
    if (request.method !== 'GET') return json(405, { error: '지원하지 않는 요청 방식입니다.' });
    if (url.pathname === '/api/meals') {
      const date = url.searchParams.get('date') ?? '';
      if (!validDate(date)) return json(400, { error: '올바른 날짜를 선택해 주세요.' });
      try {
        return json(200, { date, meals: await readMeals(date, fetcher) });
      } catch {
        return json(502, { error: '나이스에서 급식 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.' });
      }
    }
    const asset = assets.get(url.pathname);
    if (!asset) return json(404, { error: '페이지를 찾을 수 없습니다.' });
    try {
      const [filename, type] = asset;
      return send(response, 200, type, await readFile(new URL(filename, import.meta.url)));
    } catch {
      return json(500, { error: '앱 파일을 불러올 수 없습니다.' });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT || 8787);
  createMealServer().listen(port, '127.0.0.1', () => {
    const url = `http://127.0.0.1:${port}`;
    console.log(`급식 앱: ${url}`);
    if (process.platform === 'win32' && process.argv.includes('--open')) {
      const browser = spawn('rundll32.exe', ['url.dll,FileProtocolHandler', url], { stdio: 'ignore', windowsHide: true });
      browser.on('error', () => console.log(`브라우저에서 ${url} 주소를 열어 주세요.`));
      browser.unref();
    }
  });
}
