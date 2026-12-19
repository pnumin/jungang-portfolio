import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const assets = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
]);
// API filters for 부산중앙고등학교.
const school = { ATPT_OFCDC_SC_CODE: 'C10', SD_SCHUL_CODE: '7150107' };
const key = process.env.NEIS_API_KEY?.trim();
const port = Number(process.env.PORT || 3000);

function json(response, status, data) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(data));
}

function validDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? '') || date.startsWith('0000')) return false;
  const parsed = new Date(date + 'T00:00:00Z');
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

async function sendMeals(url, response) {
  const date = url.searchParams.get('date');
  if (!validDate(date)) {
    return json(response, 400, { message: '올바른 날짜를 선택해 주세요.' });
  }
  if (!key) {
    return json(response, 503, { message: '서버에 나이스 API 인증키(NEIS_API_KEY)를 설정한 뒤 다시 실행해 주세요.' });
  }

  const day = date.replaceAll('-', '');
  const upstream = new URL('https://open.neis.go.kr/hub/mealServiceDietInfo');
  upstream.search = new URLSearchParams({
    KEY: key, Type: 'json', pIndex: '1', pSize: '100', ...school, MLSV_YMD: day,
  });

  try {
    const result = await fetch(upstream, { signal: AbortSignal.timeout(8000), redirect: 'error' });
    if (!result.ok) throw new Error('NEIS HTTP error');
    const data = await result.json();
    if (data.RESULT?.CODE === 'INFO-200') return json(response, 200, { meals: [] });
    if (['ERROR-290', 'ERROR-300', 'ERROR-310'].includes(data.RESULT?.CODE)) {
      return json(response, 502, { message: '서버에 설정된 나이스 API 인증키와 이용 권한을 확인해 주세요.' });
    }

    const rows = data.mealServiceDietInfo?.find((section) => Array.isArray(section.row))?.row;
    if (!rows) throw new Error('Unexpected NEIS response');
    const meals = rows
      .filter((row) => row.MLSV_YMD === day &&
        row.ATPT_OFCDC_SC_CODE === school.ATPT_OFCDC_SC_CODE &&
        row.SD_SCHUL_CODE === school.SD_SCHUL_CODE)
      .sort((first, second) => Number(first.MMEAL_SC_CODE) - Number(second.MMEAL_SC_CODE))
      .map((row) => ({
        name: row.MMEAL_SC_NM,
        dishes: row.DDISH_NM,
        calories: row.CAL_INFO,
        nutrition: row.NTR_INFO,
        origin: row.ORPLC_INFO,
      }));

    return json(response, 200, { meals });
  } catch {
    return json(response, 502, { message: '나이스 급식 정보를 가져오지 못했습니다. 잠시 후 다시 시도해 주세요.' });
  }
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (request.method !== 'GET') return json(response, 405, { message: '지원하지 않는 요청입니다.' });
  if (url.pathname === '/api/meals') return sendMeals(url, response);

  const asset = assets.get(url.pathname);
  if (!asset) return json(response, 404, { message: '페이지를 찾을 수 없습니다.' });
  try {
    const body = await readFile(new URL(asset[0], import.meta.url));
    response.writeHead(200, { 'Content-Type': asset[1], 'X-Content-Type-Options': 'nosniff' });
    response.end(body);
  } catch {
    json(response, 500, { message: '페이지를 불러오지 못했습니다.' });
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log('급식 조회 웹앱 http://127.0.0.1:' + server.address().port);
});