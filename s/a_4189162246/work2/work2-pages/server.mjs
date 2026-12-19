import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { ApiError, meals, schools } from './neis.js';

const assets = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/neis.js', ['neis.js', 'text/javascript; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/lunch-tray.jpg', ['lunch-tray.jpg', 'image/jpeg']],
]);
const key = process.env.NEIS_API_KEY?.trim();

function json(response, status, data) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(data));
}

const server = createServer(async (request, response) => {
  try {
    if (request.method !== 'GET') throw new ApiError(405, '지원하지 않는 요청 방식입니다.');
    const { pathname, searchParams } = new URL(request.url, 'http://localhost');
    if (pathname === '/api/schools') return json(response, 200, await schools(searchParams, { key }));
    if (pathname === '/api/meals') return json(response, 200, await meals(searchParams, { key }));
    const asset = assets.get(pathname);
    if (!asset) throw new ApiError(404, '페이지를 찾을 수 없습니다.');
    const [file, type] = asset;
    const body = await readFile(new URL('./' + file, import.meta.url));
    response.writeHead(200, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff' });
    response.end(file === 'index.html'
      ? body.toString('utf8').replace('<html lang="ko">', '<html lang="ko" data-neis-transport="server">')
      : body);
  } catch (error) {
    if (error instanceof ApiError) return json(response, error.status, { error: error.message });
    json(response, 500, { error: '서버에서 요청을 처리하지 못했어요.' });
  }
});

server.listen(Number(process.env.PORT || 4173), process.env.HOST || '127.0.0.1', () => {
  const { address, port } = server.address();
  console.log(`한끼노트 · http://${address}:${port}`);
});
