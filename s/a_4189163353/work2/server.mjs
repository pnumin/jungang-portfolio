import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

const port = Number(process.env.PORT || 3000)
const files = new Map([
  ['/', ['index.html', 'text/html']],
  ['/styles.css', ['styles.css', 'text/css']],
  ['/portfolio.css', ['portfolio.css', 'text/css']],
  ['/app.js', ['app.js', 'text/javascript']],
])

function send(response, status, type, body) {
  response.writeHead(status, { 'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': 'no-store' })
  response.end(body)
}

function json(response, status, data) {
  send(response, status, 'application/json', JSON.stringify(data))
}

function isDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? '') || value.startsWith('0000')) return false
  const date = new Date(value)
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value
}

function splitLines(value) {
  return String(value ?? '').split(/<br\s*\/?\s*>|\r?\n/i).map(line => line.trim()).filter(Boolean)
}

export async function mealsForDate(response, date) {
  if (!isDate(date)) return json(response, 400, { error: '올바른 날짜를 선택해 주세요.' })

  const api = new URL('https://open.neis.go.kr/hub/mealServiceDietInfo')
  api.search = new URLSearchParams({
    Type: 'json',
    pIndex: '1',
    pSize: '5',
    ATPT_OFCDC_SC_CODE: 'C10',
    SD_SCHUL_CODE: '7150107',
    MLSV_YMD: date.replaceAll('-', ''),
  })
  const key = process.env.NEIS_API_KEY?.trim()
  if (key) api.searchParams.set('KEY', key)

  try {
    const result = await fetch(api, { signal: AbortSignal.timeout(12000) })
    if (!result.ok) throw new Error(`HTTP ${result.status}`)
    const data = await result.json()
    const sections = data.mealServiceDietInfo ?? []
    const code = data.RESULT?.CODE ?? sections.find(section => section.head)?.head
      .find(entry => entry.RESULT)?.RESULT.CODE
    if (code === 'INFO-200') return json(response, 200, { meals: [] })
    if (code !== 'INFO-000') throw new Error(code || 'Invalid NEIS response')

    const rows = sections.find(section => Array.isArray(section.row))?.row
    if (!rows) throw new Error('Missing NEIS rows')
    const meals = rows
      .sort((first, second) => Number(first.MMEAL_SC_CODE) - Number(second.MMEAL_SC_CODE))
      .map(row => ({
        name: row.MMEAL_SC_NM,
        type: String(row.MMEAL_SC_CODE),
        dishes: splitLines(row.DDISH_NM),
        calories: String(row.CAL_INFO ?? '').trim(),
        nutrition: splitLines(row.NTR_INFO),
        origin: splitLines(row.ORPLC_INFO),
      }))
    json(response, 200, { meals })
  } catch (error) {
    console.error('나이스 조회 실패', error.message, error.cause?.code ?? '')
    json(response, 502, { error: '나이스에서 급식 정보를 가져오지 못했습니다. 잠시 후 다시 조회해 주세요.' })
  }
}

const server = createServer(async (request, response) => {
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET')
    return json(response, 405, { error: '지원하지 않는 요청입니다.' })
  }
  const url = new URL(request.url, 'http://localhost')
  if (url.pathname === '/api/meals') return mealsForDate(response, url.searchParams.get('date'))
  const file = files.get(url.pathname)
  if (!file) return send(response, 404, 'text/plain', '페이지를 찾을 수 없습니다.')

  try {
    send(response, 200, file[1], await readFile(new URL(file[0], import.meta.url)))
  } catch {
    send(response, 500, 'text/plain', '앱 파일을 불러오지 못했습니다.')
  }
})

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  server.listen(port, '127.0.0.1', () => {
    console.log(`부산중앙고 급식표  http://127.0.0.1:${server.address().port}`)
  })
}
