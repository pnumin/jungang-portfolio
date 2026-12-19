import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
]);
const api = 'https://open.neis.go.kr/hub/mealServiceDietInfo';
const schoolCode = '7150107';
const officeCode = 'C10';

function sendJson(response, status, value) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(value));
}

function isDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

async function serveMeals(date, response) {
  if (!isDate(date)) {
    sendJson(response, 400, { error: '올바른 날짜를 입력해 주세요.' });
    return;
  }

  const mealDate = date.replaceAll('-', '');
  const url = new URL(api);
  url.search = new URLSearchParams({
    Type: 'json', pIndex: '1', pSize: '5', ATPT_OFCDC_SC_CODE: officeCode,
    SD_SCHUL_CODE: schoolCode, MLSV_YMD: mealDate,
  });
  const key = process.env.NEIS_API_KEY?.trim();
  if (key) url.searchParams.set('KEY', key);

  try {
    const upstream = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!upstream.ok) throw new Error(`NEIS HTTP ${upstream.status}`);
    const payload = await upstream.json();
    const blocks = payload.mealServiceDietInfo;
    const result = payload.RESULT ?? blocks?.find(block => block.head)?.head.find(item => item.RESULT)?.RESULT;
    if (result?.CODE === 'INFO-200') {
      sendJson(response, 200, { date, meals: [] });
      return;
    }
    const rows = blocks?.find(block => Array.isArray(block.row))?.row;
    if (!rows || (result && result.CODE !== 'INFO-000')) {
      if (!key && result?.CODE === 'ERROR-290') {
        sendJson(response, 503, { error: '나이스 인증키가 필요합니다. 앱 실행 환경에 NEIS_API_KEY를 설정해 주세요.' });
        return;
      }
      throw new Error(`NEIS result ${result?.CODE ?? 'unknown'}`);
    }

    const meals = rows.filter(row => row.MLSV_YMD === mealDate &&
      row.SD_SCHUL_CODE === schoolCode && row.ATPT_OFCDC_SC_CODE === officeCode)
      .sort((a, b) => Number(a.MMEAL_SC_CODE) - Number(b.MMEAL_SC_CODE))
      .map(row => ({
        name: row.MMEAL_SC_NM,
        dishes: row.DDISH_NM,
        calories: row.CAL_INFO,
        nutrients: row.NTR_INFO,
        origins: row.ORPLC_INFO,
      }));
    sendJson(response, 200, { date, meals });
  } catch (error) {
    console.error('급식 조회 실패', error.cause?.code ?? error.message);
    sendJson(response, 502, { error: '나이스 급식 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.' });
  }
}

export function createMealServer() {
  return createServer(async (request, response) => {
    const url = new URL(request.url, 'http://localhost');
    if (request.method !== 'GET') {
      response.setHeader('Allow', 'GET');
      sendJson(response, 405, { error: '지원하지 않는 요청입니다.' });
      return;
    }
    if (url.pathname === '/api/meals') {
      await serveMeals(url.searchParams.get('date') ?? '', response);
      return;
    }
    const file = files.get(url.pathname);
    if (!file) {
      sendJson(response, 404, { error: '페이지를 찾을 수 없습니다.' });
      return;
    }
    try {
      const data = await readFile(new URL(file[0], import.meta.url));
      response.writeHead(200, { 'Content-Type': file[1], 'X-Content-Type-Options': 'nosniff' });
      response.end(data);
    } catch {
      sendJson(response, 500, { error: '페이지를 읽을 수 없습니다.' });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT || 8787);
  createMealServer().listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`));
}
