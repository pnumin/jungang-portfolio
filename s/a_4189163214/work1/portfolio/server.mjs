import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { extname } from 'node:path';
import { mealServer } from '../../work2/server.mjs';

const handleMealRequest = mealServer().listeners('request')[0];
const types = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.jpg', 'image/jpeg'],
  ['.webp', 'image/webp'],
  ['.pdf', 'application/pdf'],
  ['.mp4', 'video/mp4'],
]);

function publicFile(path) {
  if (/^\/work1\/portfolio\/(index\.html|style\.css)$/.test(path)) {
    return new URL(path.split('/').at(-1), import.meta.url);
  }

  const docs = path.match(/^\/work1\/docs\/(index\.html|dashboard\/(?:style\.css|(?:app|data)\.js|poster\.jpg|report\/page-[1-7]\.webp)|media\/tuition-(?:report\.pdf|motion\.mp4))$/);
  if (docs) return new URL('../docs/' + docs[1], import.meta.url);
}

async function serveFile(request, response, file) {
  const { size } = await stat(file);
  const headers = { 'Content-Type': types.get(extname(file.pathname)), 'Accept-Ranges': 'bytes' };
  const range = request.headers.range?.match(/^bytes=(\d*)-(\d*)$/);
  let start = 0;
  let end = size - 1;

  if (range && (range[1] || range[2])) {
    start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    if (range[1] && range[2]) end = Math.min(end, Number(range[2]));
    if (start > end) {
      response.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
      return;
    }
    headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
  }

  headers['Content-Length'] = end - start + 1;
  response.writeHead(headers['Content-Range'] ? 206 : 200, headers);
  if (request.method === 'HEAD' || !size) {
    response.end();
    return;
  }
  await pipeline(createReadStream(file, { start, end }), response);
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url, 'http://127.0.0.1');
  const path = url.pathname;

  if (path === '/api/meals' || /^\/work2\/(?:index\.html|style\.css|app\.js|neis\.mjs)?$/.test(path)) {
    if (path.startsWith('/work2/')) {
      request.url = '/' + path.slice('/work2/'.length).replace(/^index\.html$/, '');
    }
    return handleMealRequest(request, response);
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  if (path === '/' || path === '/work1/portfolio') {
    response.writeHead(302, { Location: '/work1/portfolio/' }).end();
    return;
  }

  const file = publicFile(path === '/work1/portfolio/' ? path + 'index.html' : path);
  if (!file) {
    response.writeHead(404).end();
    return;
  }

  try {
    await serveFile(request, response, file);
  } catch (error) {
    if (!response.headersSent) response.writeHead(error.code === 'ENOENT' ? 404 : 500).end();
  }
});

const port = Number(process.env.PORT || 4173);
server.listen(port, '127.0.0.1', () => {
  console.log(`앱 포트폴리오 · http://127.0.0.1:${server.address().port}/`);
});
