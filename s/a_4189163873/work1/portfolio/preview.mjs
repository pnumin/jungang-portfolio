import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname } from 'node:path';
import { pipeline } from 'node:stream/promises';

const files = [
  'work1/portfolio/index.html',
  'work1/portfolio/style.css',
  'work1/portfolio/mascot.webp',
  'work1/github-pages/docs/index.html',
  'work1/github-pages/docs/style.css',
  'work1/github-pages/docs/app.js',
  'work1/github-pages/docs/data.js',
  'work1/github-pages/docs/media/tuition-motion.mp4',
  'work1/github-pages/docs/media/tuition-report.pdf',
  'work2/index.html',
  'work2/public/style.css',
  'work2/public/app.js',
];

const routes = new Map(files.map(file => ['/' + file, new URL('../../' + file, import.meta.url)]));
const contentTypes = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.webp', 'image/webp'],
  ['.mp4', 'video/mp4'],
  ['.pdf', 'application/pdf'],
]);

function byteRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return start <= end ? { start, end } : null;
}

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return response.writeHead(405, { Allow: 'GET, HEAD' }).end();
  }

  const path = request.url.split('?')[0];
  if (path === '/') return response.writeHead(302, { Location: '/work1/portfolio/index.html' }).end();
  const file = routes.get(path);
  if (!file) return response.writeHead(404).end();

  try {
    const { size } = await stat(file);
    const headers = {
      'Content-Type': contentTypes.get(extname(path)),
      'Content-Length': size,
      'Accept-Ranges': 'bytes',
    };
    const range = request.headers.range && byteRange(request.headers.range, size);
    if (request.headers.range && !range) {
      return response.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
    }
    if (range) {
      headers['Content-Range'] = `bytes ${range.start}-${range.end}/${size}`;
      headers['Content-Length'] = range.end - range.start + 1;
    }
    response.writeHead(range ? 206 : 200, headers);
    if (request.method === 'HEAD') return response.end();
    await pipeline(createReadStream(file, range || undefined), response);
  } catch {
    if (!response.headersSent) response.writeHead(500).end();
  }
});

server.listen(Number(process.env.PORT ?? 4173), '127.0.0.1', () => {
  console.log(`포트폴리오 미리보기 http://127.0.0.1:${server.address().port}`);
});
