import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getMeals, validDate } from './neis.mjs';

const assets = new Map([
  ['/', ['index.html', 'text/html']],
  ['/style.css', ['style.css', 'text/css']],
  ['/app.js', ['app.js', 'text/javascript']],
  ['/neis.mjs', ['neis.mjs', 'text/javascript']],
]);
export function createApp(loadMeals = date => getMeals(date, { key: process.env.NEIS_API_KEY?.trim() })) {
  return createServer(async (req, res) => {
    if (req.method !== 'GET') {
      res.writeHead(405, { Allow: 'GET' }).end();
      return;
    }
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/api/meals') {
      const send = (status, body) => {
        res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
        res.end(JSON.stringify(body));
      };
      const date = url.searchParams.get('date');
      if (!validDate(date)) {
        send(400, { message: '올바른 날짜를 입력해 주세요.' });
        return;
      }
      try {
        send(200, { meals: await loadMeals(date) });
      } catch (error) {
        const invalidKey = ['ERROR-290', 'INFO-300'].includes(error.neisCode);
        send(502, {
          message: invalidKey
            ? 'NEIS 인증키를 확인해 주세요.'
            : 'NEIS에서 급식 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.',
        });
      }
      return;
    }
    const asset = assets.get(url.pathname);
    if (!asset) {
      res.writeHead(404).end();
      return;
    }
    const [filename, contentType] = asset;
    res.writeHead(200, { 'Content-Type': contentType + '; charset=utf-8', 'X-Content-Type-Options': 'nosniff' });
    const content = readFileSync(new URL(filename, import.meta.url), 'utf8');
    res.end(filename === 'index.html'
      ? content.replace('</head>', '<meta name="meal-api" content="./api/meals"></head>')
      : content);
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT || 3000);
  createApp().listen(port, '127.0.0.1', () => {
    console.log('http://127.0.0.1:' + port);
  });
}


