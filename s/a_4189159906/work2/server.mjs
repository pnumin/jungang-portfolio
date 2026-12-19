import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { mealUrl, parseMeals } from './neis.mjs';

const port = Number(process.env.PORT || 4173);
const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/neis.mjs', ['neis.mjs', 'text/javascript; charset=utf-8']],
  ['/cafeteria.webp', ['cafeteria.webp', 'image/webp']],
]);

function json(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(payload));
}

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '') || value.startsWith('0000')) return false;
  const parsed = new Date(value + 'T00:00:00Z');
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

async function getMeals(date, res) {
  if (!validDate(date)) return json(res, 400, { error: '올바른 날짜를 입력해 주세요.' });
  const upstream = mealUrl(date);
  const key = process.env.NEIS_API_KEY?.trim();
  if (key) upstream.searchParams.set('KEY', key);

  try {
    const response = await fetch(upstream, { signal: AbortSignal.timeout(9000) });
    if (!response.ok) throw new Error('NEIS HTTP failure');
    const payload = await response.json();
    return json(res, 200, { meals: parseMeals(payload, date) });
  } catch {
    return json(res, 502, { error: '나이스 급식 정보를 불러오지 못했어요. 잠시 후 다시 조회해 주세요.' });
  }
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return json(res, 405, { error: '지원하지 않는 요청입니다.' });
  }
  if (url.pathname === '/api/meals') return getMeals(url.searchParams.get('date'), res);
  const file = files.get(url.pathname);
  if (!file) return json(res, 404, { error: '페이지를 찾을 수 없습니다.' });
  try {
    let content = await readFile(new URL(file[0], import.meta.url));
    if (file[0] === 'index.html') {
      content = content.toString('utf8').replace('<!-- meal-api -->', '<meta name="meal-api" content="/api/meals">');
    }
    res.writeHead(200, { 'Content-Type': file[1], 'X-Content-Type-Options': 'nosniff' });
    res.end(content);
  } catch {
    json(res, 404, { error: '파일을 찾을 수 없습니다.' });
  }
}).listen(port, '127.0.0.1', () => console.log(`급식 조회 http://127.0.0.1:${port}`));
