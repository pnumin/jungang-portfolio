'use strict';

const endpoint = 'https://open.neis.go.kr/hub/mealServiceDietInfo';
const allergenNames = [
  '난류', '우유', '메밀', '땅콩', '대두', '밀', '고등어', '게', '새우', '돼지고기',
  '복숭아', '토마토', '아황산류', '호두', '닭고기', '쇠고기', '오징어', '조개류', '잣'
];
const koreanDate = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric', weekday: 'long'
});
const koreaClock = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit'
});
const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
const dateInput = document.querySelector('#date');
const dateStrip = document.querySelector('#date-strip');
const result = document.querySelector('#result');
const title = document.querySelector('#result-title');
const todayLabel = document.querySelector('#today-label');
const announcement = document.querySelector('#announcement');
const template = document.querySelector('#meal-template');
let activeRequest;

function todayInKorea() {
  const parts = Object.fromEntries(koreaClock.formatToParts().map(({ type, value }) => [type, value]));
  return [parts.year, parts.month, parts.day].join('-');
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function textLines(value) {
  return (value ?? '').split(/<br\s*\/?>|\r?\n/i)
    .map(line => line.replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').trim())
    .filter(Boolean);
}

function renderDateStrip(date, today) {
  const monday = new Date(date);
  monday.setUTCDate(monday.getUTCDate() - (monday.getUTCDay() + 6) % 7);

  const buttons = Array.from({ length: 7 }, (_, offset) => {
    const day = new Date(monday);
    day.setUTCDate(day.getUTCDate() + offset);
    const iso = day.toISOString().split('T')[0];
    const button = element('button', 'day', weekdays[day.getUTCDay()]);
    button.type = 'button';
    button.dataset.date = iso;
    button.classList.toggle('is-today', iso === today);
    button.setAttribute('aria-pressed', String(+day === +date));
    button.setAttribute('aria-label', koreanDate.format(day) + (iso === today ? ', 오늘' : ''));
    button.disabled = iso < dateInput.min || iso > dateInput.max;
    button.append(element('strong', '', String(day.getUTCDate())));
    return button;
  });
  dateStrip.replaceChildren(...buttons);
}

async function fetchMeals(iso, signal) {
  const date = iso.replaceAll('-', '');
  const params = new URLSearchParams({
    Type: 'json', pIndex: '1', pSize: '5',
    ATPT_OFCDC_SC_CODE: 'C10', SD_SCHUL_CODE: '7150107', MLSV_YMD: date
  });
  const response = await fetch(endpoint + '?' + params, { signal });
  if (!response.ok) throw new Error('HTTP ' + response.status);

  const data = await response.json();
  if (data.RESULT?.CODE === 'INFO-200') return [];
  const blocks = data.mealServiceDietInfo;
  const status = blocks?.find(block => block.head)?.head.find(entry => entry.RESULT)?.RESULT;
  const rows = blocks?.find(block => block.row)?.row;
  if (status?.CODE !== 'INFO-000' || !Array.isArray(rows)) {
    throw new Error(data.RESULT?.CODE ?? status?.CODE ?? 'Invalid NEIS response');
  }
  return rows
    .filter(row => row.MLSV_YMD === date && row.SD_SCHUL_CODE === '7150107')
    .sort((a, b) => Number(a.MMEAL_SC_CODE) - Number(b.MMEAL_SC_CODE));
}

function showStatus(message, retry) {
  const panel = element('div', 'status-panel');
  panel.append(element('p', '', message));
  if (retry) {
    const button = element('button', 'secondary', '다시 조회');
    button.type = 'button';
    button.addEventListener('click', retry);
    panel.append(button);
  }
  result.replaceChildren(panel);
  announcement.textContent = message;
}

function renderMeal(row, usedCodes) {
  const card = template.content.firstElementChild.cloneNode(true);
  card.dataset.kind = row.MMEAL_SC_CODE;
  card.querySelector('.meal-icon').textContent = { 1: '◒', 2: '☀', 3: '☾' }[row.MMEAL_SC_CODE] ?? '•';
  card.querySelector('h3').textContent = row.MMEAL_SC_NM || '급식';
  const calories = card.querySelector('.calories');
  if (row.CAL_INFO?.trim()) {
    calories.textContent = row.CAL_INFO.replace(/kcal/i, 'kcal');
    calories.hidden = false;
  }
  const menu = card.querySelector('.menu');
  for (const dish of textLines(row.DDISH_NM)) {
    const match = dish.match(/\s*\((\d{1,2}(?:\.\d{1,2})*\.?)\)\s*$/);
    const codes = match ? match[1].split('.').filter(Boolean).map(Number) : [];
    const hasCodes = codes.length > 0 && codes.every(code => allergenNames[code - 1]);
    const item = element('li');
    item.append(element('span', '', hasCodes ? dish.slice(0, match.index).trim() : dish));
    if (hasCodes) {
      const label = element('span', 'codes', codes.join(' · '));
      label.setAttribute('aria-label', '알레르기 표시 ' + codes.map(code => allergenNames[code - 1]).join(', '));
      item.append(label);
      codes.forEach(code => usedCodes.add(code));
    }
    menu.append(item);
  }
  if (!menu.children.length) menu.append(element('li', '', '등록된 메뉴가 없습니다.'));

  const facts = card.querySelector('.meal-facts');
  for (const [heading, value] of [['영양 정보', row.NTR_INFO], ['원산지 정보', row.ORPLC_INFO]]) {
    const lines = textLines(value).filter(line => !/[:：]\s*$/.test(line));
    if (!lines.length) continue;
    const section = element('div');
    const list = element('ul');
    list.append(...lines.map(line => element('li', '', line)));
    section.append(element('h4', '', heading), list);
    facts.append(section);
  }
  card.querySelector('.meal-details').hidden = !facts.children.length;
  return card;
}

function renderMeals(rows) {
  const grid = element('div', 'meal-grid');
  const usedCodes = new Set();
  grid.append(...rows.map(row => renderMeal(row, usedCodes)));
  result.replaceChildren(grid);

  if (usedCodes.size) {
    const guide = element('details', 'allergen-guide');
    const list = element('ul');
    for (const code of [...usedCodes].sort((a, b) => a - b)) {
      const item = element('li');
      item.append(element('strong', '', String(code)), allergenNames[code - 1]);
      list.append(item);
    }
    guide.append(element('summary', '', '알레르기 번호 안내'), list);
    result.append(guide);
  }
  announcement.textContent = rows.length + '개의 식단을 조회했습니다.';
}

async function selectDate(iso) {
  activeRequest?.abort();
  const request = new AbortController();
  activeRequest = request;
  const timeout = setTimeout(() => request.abort(), 12000);
  const date = new Date(iso + 'T00:00:00Z');
  const today = todayInKorea();
  const focusDate = document.activeElement?.dataset.date;
  dateInput.value = iso;
  title.textContent = koreanDate.format(date) + ' 식단';
  todayLabel.hidden = iso !== today;
  renderDateStrip(date, today);
  if (focusDate) dateStrip.querySelector('[aria-pressed="true"]')?.focus();
  result.setAttribute('aria-busy', 'true');
  showStatus('나이스에서 급식 정보를 불러오는 중입니다.');

  try {
    const rows = await fetchMeals(iso, request.signal);
    if (activeRequest !== request) return;
    if (rows.length) renderMeals(rows);
    else showStatus('이 날짜에 등록된 급식 정보가 없습니다.');
  } catch {
    if (activeRequest !== request) return;
    showStatus('급식 정보를 불러오지 못했습니다. 잠시 후 다시 조회해 주세요.', () => selectDate(iso));
  } finally {
    clearTimeout(timeout);
    if (activeRequest === request) result.setAttribute('aria-busy', 'false');
  }
}

document.querySelector('#date-form').addEventListener('submit', event => {
  event.preventDefault();
  selectDate(dateInput.value);
});
document.querySelector('#today').addEventListener('click', () => selectDate(todayInKorea()));
dateStrip.addEventListener('click', event => {
  const button = event.target.closest('button[data-date]');
  if (button && !button.disabled) selectDate(button.dataset.date);
});
selectDate(todayInKorea());
