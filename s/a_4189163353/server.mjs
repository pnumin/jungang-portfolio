import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { readFile, stat } from 'node:fs/promises'
import { pipeline } from 'node:stream/promises'
import { mealsForDate } from './work2/server.mjs'

const port = Number(process.env.PORT || 3001)
const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/home.css', ['home.css', 'text/css; charset=utf-8']],
  ['/work1/', ['work1/index.html', 'text/html; charset=utf-8']],
  ['/work1/index.html', ['work1/index.html', 'text/html; charset=utf-8']],
  ['/work1/portfolio.css', ['work1/portfolio.css', 'text/css; charset=utf-8']],
  ['/work1/dashboard/style.css', ['work1/dashboard/style.css', 'text/css; charset=utf-8']],
  ['/work1/dashboard/tuition-data.js', ['work1/dashboard/tuition-data.js', 'text/javascript; charset=utf-8']],
  ['/work1/dashboard/app.js', ['work1/dashboard/app.js', 'text/javascript; charset=utf-8']],
  ['/work1/2025-2026 대학 등록금 시각화 보고서.pdf', ['work1/2025-2026 대학 등록금 시각화 보고서.pdf', 'application/pdf']],
  ['/work1/2025-2026 대학 등록금 모션그래픽.mp4', ['work1/2025-2026 대학 등록금 모션그래픽.mp4', 'video/mp4']],
  ['/work2/', ['work2/index.html', 'text/html; charset=utf-8']],
  ['/work2/index.html', ['work2/index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['work2/styles.css', 'text/css; charset=utf-8']],
  ['/portfolio.css', ['work2/portfolio.css', 'text/css; charset=utf-8']],
  ['/app.js', ['work2/app.js', 'text/javascript; charset=utf-8']],
])

for (let page = 1; page <= 6; page += 1) {
  const image = 'work1/dashboard/pdf/page-' + page + '.png'
  files.set('/' + image, [image, 'image/png'])
}

function send(response, status, message) {
  response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' })
  response.end(message)
}

async function sendVideo(request, response, url, type) {
  const { size } = await stat(url)
  const headers = { 'Content-Type': type, 'Accept-Ranges': 'bytes' }
  const range = request.headers.range
  if (!range) {
    response.writeHead(200, { ...headers, 'Content-Length': size })
    return pipeline(createReadStream(url), response)
  }

  const match = /^bytes=(\d*)-(\d*)$/.exec(range)
  const first = match?.[1]
  const last = match?.[2]
  const start = first ? Number(first) : Math.max(0, size - Number(last))
  const end = first && last ? Math.min(Number(last), size - 1) : size - 1
  if ((!first && !last) || start >= size || start > end) {
    response.writeHead(416, { ...headers, 'Content-Range': 'bytes */' + size })
    return response.end()
  }

  response.writeHead(206, {
    ...headers,
    'Content-Range': 'bytes ' + start + '-' + end + '/' + size,
    'Content-Length': end - start + 1,
  })
  return pipeline(createReadStream(url, { start, end }), response)
}

const server = createServer(async (request, response) => {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET')
    return send(response, 405, '지원하지 않는 요청입니다.')
  }

  const url = new URL(request.url, 'http://127.0.0.1')
  let pathname
  try {
    pathname = decodeURIComponent(url.pathname)
  } catch {
    return send(response, 400, '올바른 주소를 입력해 주세요.')
  }

  if (pathname === '/api/meals') return mealsForDate(response, url.searchParams.get('date'))

  const file = files.get(pathname)
  if (!file) return send(response, 404, '페이지를 찾을 수 없습니다.')

  try {
    const [path, type] = file
    const fileUrl = new URL(path, import.meta.url)
    if (type === 'video/mp4') return await sendVideo(request, response, fileUrl, type)

    const body = await readFile(fileUrl)
    response.writeHead(200, { 'Content-Type': type })
    response.end(body)
  } catch (error) {
    if (response.headersSent) return response.destroy(error)
    send(response, 500, '파일을 불러오지 못했습니다.')
  }
})

server.listen(port, '127.0.0.1', () => {
  console.log('웹 포트폴리오  http://127.0.0.1:' + server.address().port)
})
