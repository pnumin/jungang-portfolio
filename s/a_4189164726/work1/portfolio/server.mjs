import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { createMealServer } from '../../work2/server.mjs';

const mealApp = createMealServer();
const mealRoutes = new Set(['/meal/', '/style.css', '/app.js', '/api/meals']);
const pages = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/portfolio.css', ['portfolio.css', 'text/css; charset=utf-8']],
  ['/media/tuition.webp', ['media/tuition.webp', 'image/webp']],
  ['/media/meal.webp', ['media/meal.webp', 'image/webp']],
]);

const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://127.0.0.1');
  if (mealRoutes.has(pathname)) {
    if (pathname === '/meal/') request.url = '/';
    mealApp.emit('request', request, response);
    return;
  }

  const page = pages.get(pathname);
  if (!page || !['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(page ? 405 : 404).end();
    return;
  }

  try {
    const [path, contentType] = page;
    const content = await readFile(new URL(path, import.meta.url));
    response.writeHead(200, { 'Content-Type': contentType });
    response.end(request.method === 'HEAD' ? undefined : content);
  } catch {
    response.writeHead(500).end('Could not load portfolio file.');
  }
});

const port = Number(process.env.PORTFOLIO_PORT || 4173);
server.listen(port, '127.0.0.1', () => {
  const address = `http://127.0.0.1:${server.address().port}/`;
  console.log(`Portfolio: ${address}`);
  if (process.platform === 'win32' && process.argv.includes('--open')) {
    const browser = spawn('rundll32.exe', ['url.dll,FileProtocolHandler', address], {
      stdio: 'ignore', windowsHide: true,
    });
    browser.on('error', () => console.log(`Open ${address} in your browser.`));
    browser.unref();
  }
});
