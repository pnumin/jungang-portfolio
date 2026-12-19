'use strict';

const endpoint = 'https://open.neis.go.kr/hub/mealServiceDietInfo';
const form = document.querySelector('#date-form');
const dateInput = document.querySelector('#meal-date');
const resultDate = document.querySelector('#result-date');
const statusText = document.querySelector('#status');
const meals = document.querySelector('#meals');
const seoulDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' });
const dateLabel = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric', weekday: 'long',
});
const allergenNames = [
  '', '난류', '우유', '메밀', '땅콩', '대두', '밀', '고등어', '게', '새우', '돼지고기',
  '복숭아', '토마토', '아황산류', '호두', '닭고기', '쇠고기', '오징어', '조개류', '잣',
];
let activeRequest;

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function lines(value) {
  return (value ?? '').split(/<br\s*\/?\s*>|\r?\n/i).map(line => line.trim()).filter(Boolean);
}

function setStatus(message, className = '') {
  statusText.className = `status ${className}`.trim();
  statusText.textContent = message;
}

function makeMenuItem(dish) {
  const item = element('li');
  const match = dish.match(/\s+\((\d{1,2}(?:\.\d{1,2})*\.?)\)$/);
  item.append(element('span', match ? dish.slice(0, match.index) : dish, 'menu-name'));
  if (match) {
    const allergens = match[1].split('.').filter(Boolean).map(code => allergenNames[Number(code)] || code);
    item.append(element('span', `알레르기 · ${allergens.join(', ')}`, 'allergens'));
  }
  return item;
}

function appendDetails(card, title, value) {
  const entries = lines(value);
  if (entries.length === 0) return;
  const details = element('details');
  const list = element('ul', '', 'detail-list');
  list.append(...entries.map(entry => element('li', entry)));
  details.append(element('summary', title), list);
  card.append(details);
}

function makeMeal(row) {
  const card = element('article', '', 'meal');
  const heading = element('header', '', 'meal-heading');
  heading.append(element('h3', row.MMEAL_SC_NM || '급식'));
  if (row.CAL_INFO?.trim()) heading.append(element('span', row.CAL_INFO.trim(), 'calories'));
  const menu = element('ul', '', 'menu');
  const dishes = lines(row.DDISH_NM);
  menu.append(...(dishes.length ? dishes.map(makeMenuItem) : [element('li', '등록된 메뉴가 없습니다.')]));
  card.append(heading, menu);
  appendDetails(card, '영양 정보', row.NTR_INFO);
  appendDetails(card, '원산지 정보', row.ORPLC_INFO);
  return card;
}

function mealRows(data) {
  const blocks = data.mealServiceDietInfo;
  const code = data.RESULT?.CODE ?? blocks?.[0]?.head?.find(entry => entry.RESULT)?.RESULT.CODE;
  if (code === 'INFO-200') return [];
  const rows = blocks?.find(block => Array.isArray(block.row))?.row;
  if (!Array.isArray(rows) || (code && code !== 'INFO-000')) {
    throw new Error('급식 API 오류');
  }
  return rows;
}

async function search() {
  if (!form.reportValidity()) return;
  const date = dateInput.value;
  activeRequest?.abort();
  const request = new AbortController();
  activeRequest = request;
  const timeout = setTimeout(() => request.abort(), 12000);

  resultDate.textContent = dateLabel.format(new Date(`${date}T00:00:00Z`));
  meals.replaceChildren();
  meals.setAttribute('aria-busy', 'true');
  setStatus('급식 식단을 불러오는 중입니다.');

  try {
    const url = new URL(endpoint);
    url.search = new URLSearchParams({
      Type: 'json',
      pIndex: '1',
      pSize: '10',
      ATPT_OFCDC_SC_CODE: 'C10',
      SD_SCHUL_CODE: '7150107',
      MLSV_YMD: date.replaceAll('-', ''),
    });
    const response = await fetch(url, { signal: request.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const rows = mealRows(await response.json());
    if (activeRequest !== request) return;
    meals.replaceChildren(...rows.map(makeMeal));
    if (rows.length) {
      setStatus(`급식 식단 ${rows.length}건을 불러왔습니다.`, 'visually-hidden');
    } else {
      setStatus('이 날짜에 등록된 급식 식단이 없습니다.');
    }
  } catch {
    if (activeRequest === request) {
      setStatus('나이스에서 식단을 불러오지 못했습니다. 잠시 후 다시 조회해 주세요.', 'error');
    }
  } finally {
    clearTimeout(timeout);
    if (activeRequest === request) {
      meals.setAttribute('aria-busy', 'false');
      activeRequest = undefined;
    }
  }
}

function localToday() {
  return seoulDate.format(new Date());
}

function moveDay(offset) {
  const date = new Date(`${dateInput.value || localToday()}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + offset);
  const next = date.toISOString().split('T')[0];
  if (next < dateInput.min || next > dateInput.max || next.length !== 10) return;
  dateInput.value = next;
  search();
}

form.addEventListener('submit', event => {
  event.preventDefault();
  search();
});
document.querySelector('#previous').addEventListener('click', () => moveDay(-1));
document.querySelector('#next').addEventListener('click', () => moveDay(1));
document.querySelector('#today').addEventListener('click', () => {
  dateInput.value = localToday();
  search();
});

dateInput.value = localToday();
search();
