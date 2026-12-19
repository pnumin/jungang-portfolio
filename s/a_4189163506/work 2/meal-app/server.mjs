import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const endpoint = 'https://open.neis.go.kr/hub/mealServiceDietInfo';
const assets = new Map([
  ['/', ['index.html', 'text/html']],
  ['/style.css', ['style.css', 'text/css']],
  ['/app.js', ['app.js', 'text/javascript']],
]);

function sendJson(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(body));
}

function validDate(value) {
  if (!value || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function splitLines(value) {
  return String(value ?? '').split(/<br\s*\/?\s*>|\r?\n/gi).map(line => line.trim()).filter(Boolean);
}

async function mealsFor(date) {
  const day = date.replaceAll('-', '');
  const url = new URL(endpoint);
  url.search = new URLSearchParams({
    Type: 'json', pIndex: '1', pSize: '5',
    ATPT_OFCDC_SC_CODE: 'C10', SD_SCHUL_CODE: '7150107', MLSV_YMD: day,
  });
  if (process.env.NEIS_API_KEY?.trim()) url.searchParams.set('KEY', process.env.NEIS_API_KEY.trim());

  const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const payload = await response.json();
  const dataset = payload.mealServiceDietInfo;
  const result = payload.RESULT ?? dataset?.find(part => part.head)?.head.find(entry => entry.RESULT)?.RESULT;
  if (result?.CODE === 'INFO-200') return [];
  if (result?.CODE?.startsWith('ERROR-') || result?.CODE === 'INFO-300') {
    throw new Error(result.CODE);
  }
  const rows = dataset?.find(part => Array.isArray(part.row))?.row;
  if (!rows) throw new Error('Missing meal rows');

  return rows
    .filter(row => row.MLSV_YMD === day && row.SD_SCHUL_CODE === '7150107' && row.ATPT_OFCDC_SC_CODE === 'C10')
    .sort((first, second) => Number(first.MMEAL_SC_CODE) - Number(second.MMEAL_SC_CODE))
    .map(row => ({
      name: row.MMEAL_SC_NM || '급식',
      menu: splitLines(row.DDISH_NM),
      calories: row.CAL_INFO || '',
      nutrition: splitLines(row.NTR_INFO),
      origins: splitLines(row.ORPLC_INFO),
    }));
}

export function createMealServer() {
  return createServer(async (request, response) => {
    if (request.method !== 'GET') {
      response.setHeader('Allow', 'GET');
      sendJson(response, 405, { message: '허용되지 않는 요청입니다.' });
      return;
    }

    const url = new URL(request.url, 'http://localhost');
    if (url.pathname === '/api/meals') {
      const date = url.searchParams.get('date');
      if (!validDate(date)) {
        sendJson(response, 400, { message: '올바른 날짜를 선택해 주세요.' });
        return;
      }
      try {
        sendJson(response, 200, { meals: await mealsFor(date) });
      } catch (error) {
        console.error('나이스 급식 조회 실패', error.cause?.code ?? error.message);
        sendJson(response, 502, { message: '나이스에서 식단을 불러오지 못했어요. 잠시 후 다시 조회해 주세요.' });
      }
      return;
    }

    const asset = assets.get(url.pathname);
    if (!asset) {
      sendJson(response, 404, { message: '페이지를 찾을 수 없습니다.' });
      return;
    }
    try {
      const [file, type] = asset;
      const contents = await readFile(new URL(file, import.meta.url));
      response.writeHead(200, { 'Content-Type': `${type}; charset=utf-8` });
      response.end(contents);
    } catch {
      sendJson(response, 500, { message: '페이지를 불러오지 못했습니다.' });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = createMealServer();
  server.listen(Number(process.env.PORT ?? 3000), '127.0.0.1', () => {
    console.log(`부산중앙고 급식 안내  http://127.0.0.1:${server.address().port}`);
  });
}
