import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

import { loadMeals } from './neis.mjs';
const files = new Map([
  ['/', ['index.html', 'text/html']],
  ['/style.css', ['style.css', 'text/css']],
  ['/app.js', ['app.js', 'text/javascript']],
  ['/neis.mjs', ['neis.mjs', 'text/javascript']],
]);

function send(response, status, type, body) {
  response.writeHead(status, { 'Content-Type': type + '; charset=utf-8' });
  response.end(body);
}

function json(response, status, body) {
  send(response, status, 'application/json', JSON.stringify(body));
}

export function mealServer(getMeals = date => loadMeals(date, { key: process.env.NEIS_API_KEY?.trim() })) {
  return createServer(async (request, response) => {
    try {
      const url = new URL(request.url, 'http://localhost');
      if (request.method !== 'GET') {
        response.setHeader('Allow', 'GET');
        return json(response, 405, { error: 'GET 요청만 지원합니다.' });
      }

      if (url.pathname === '/api/meals') {
        const date = url.searchParams.get('date') ?? '';
        const parsed = new Date(date + 'T00:00:00Z');
        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < '1900-01-01'
            || Number.isNaN(parsed.getTime()) || !parsed.toISOString().startsWith(date + 'T')) {
          return json(response, 400, { error: '올바른 날짜를 선택해 주세요.' });
        }
        response.setHeader('Cache-Control', 'no-store');
        return json(response, 200, { meals: await getMeals(date) });
      }

      const file = files.get(url.pathname);
      if (!file) return json(response, 404, { error: '페이지를 찾을 수 없습니다.' });
      const source = await readFile(new URL(file[0], import.meta.url));
      send(response, 200, file[1], source);
    } catch (error) {
      json(response, 502, {
        error: error.code === 'NEIS_AUTH' ? error.message
          : '나이스 급식정보에 연결하지 못했습니다. 잠시 후 다시 조회해 주세요.',
      });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = process.env.PORT || 8000;
  mealServer().listen(Number(port), '127.0.0.1', () => {
    console.log('부산중앙고등학교 급식 조회 · http://127.0.0.1:' + port);
  });
}
