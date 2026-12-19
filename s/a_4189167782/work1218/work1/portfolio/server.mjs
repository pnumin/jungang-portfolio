import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname } from 'node:path';

const types = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.jpg', 'image/jpeg'],
  ['.png', 'image/png'],
  ['.pdf', 'application/pdf'],
  ['.mp4', 'video/mp4'],
]);
const landing = new Map([['/', 'index.html'], ['/index.html', 'index.html'], ['/style.css', 'style.css']]);
const dashboard = /^\/github-pages\/(?:index\.html|style\.css|dashboard\.js|assets\/(?:[\w-]+\.(?:js|jpg|png)|media\/[\w-]+\.(?:pdf|mp4)))$/;

function requestedFile(path) {
  if (landing.has(path)) return new URL(landing.get(path), import.meta.url);
  if (dashboard.test(path)) return new URL(`..${path}`, import.meta.url);
  return null;
}

function videoRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
  return start <= end ? { start, end } : null;
}

createServer(async (request, response) => {
  if (!['GET', 'HEAD'].includes(request.method)) {
    return response.writeHead(405, { Allow: 'GET, HEAD' }).end();
  }

  const file = requestedFile(request.url.split('?')[0]);
  if (!file) return response.writeHead(404).end('Not found');
  const extension = extname(file.pathname);
  try {
    const { size } = await stat(file);
    const headers = { 'Content-Type': types.get(extension), 'Content-Length': size };
    let range;
    if (extension === '.mp4') {
      headers['Accept-Ranges'] = 'bytes';
      if (request.headers.range) {
        range = videoRange(request.headers.range, size);
        if (!range) return response.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
        headers['Content-Range'] = `bytes ${range.start}-${range.end}/${size}`;
        headers['Content-Length'] = range.end - range.start + 1;
      }
    }
    response.writeHead(range ? 206 : 200, headers);
    if (request.method === 'HEAD') return response.end();
    const stream = createReadStream(file, range);
    stream.on('error', () => response.destroy());
    response.on('close', () => stream.destroy());
    stream.pipe(response);
  } catch {
    response.writeHead(404).end('Not found');
  }
}).listen(4173, '127.0.0.1', () => {
  console.log('웹 포트폴리오 · http://127.0.0.1:4173/');
});
