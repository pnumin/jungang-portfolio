const form = document.querySelector('#lookup');
const dateInput = document.querySelector('#date');
const dateHeading = document.querySelector('#result-date');
const status = document.querySelector('#status');
const mealList = document.querySelector('#meals');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
let activeRequest;

const allergies = ['난류', '우유', '메밀', '땅콩', '대두', '밀', '고등어', '게', '새우',
  '돼지고기', '복숭아', '토마토', '아황산류', '호두', '닭고기', '쇠고기', '오징어',
  '조개류(굴, 전복, 홍합 포함)', '잣'];
const dateFormat = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul', year: 'numeric', month: 'numeric', day: 'numeric', weekday: 'long',
});
const koreanToday = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul', dateStyle: 'short' });

function node(tag, value, className) {
  const element = document.createElement(tag);
  if (value) element.textContent = value;
  if (className) element.className = className;
  return element;
}

function lines(value) {
  return (value ?? '').split(/<br\s*\/?\s*>|\r?\n/i).map(line => line.trim()).filter(Boolean);
}

function mealCard(meal) {
  const card = node('article', '', 'meal');
  const header = node('header', '', 'meal-heading');
  header.append(node('h3', meal.type || '급식'));
  if (meal.calories) header.append(node('span', meal.calories, 'calories'));
  card.append(header);

  const dishes = node('ul', '', 'dishes');
  const allergyNumbers = new Set();
  for (const dish of lines(meal.dishes)) {
    const info = dish.match(/\s*(\((?:\d{1,2}\.)+\d{0,2}\)|(?:\d{1,2}\.)+)$/);
    const item = node('li', info ? dish.slice(0, info.index).trim() : dish);
    if (info) {
      const numbers = info[0].match(/\d+/g).map(Number);
      if (numbers.every(number => allergies[number - 1])) {
        item.append(node('span', numbers.join(' · '), 'numbers'));
        numbers.forEach(number => allergyNumbers.add(number));
      } else {
        item.textContent = dish;
      }
    }
    dishes.append(item);
  }
  card.append(dishes);

  const details = [
    ['알레르기 유발 식재료', [...allergyNumbers].sort((a, b) => a - b).map(number => number + '. ' + allergies[number - 1])],
    ['영양 정보', lines(meal.nutrition)],
    ['원산지 정보', lines(meal.origins)],
  ];
  const detailGroup = node('div', '', 'details');
  for (const [label, values] of details) {
    if (!values.length) continue;
    const detail = node('details');
    const list = node('ul');
    values.forEach(value => list.append(node('li', value)));
    detail.append(node('summary', label), list);
    detailGroup.append(detail);
  }
  if (detailGroup.childElementCount) card.append(detailGroup);
  return card;
}

async function getMeals(date, signal) {
  const ymd = date.replaceAll('-', '');
  const url = new URL('https://open.neis.go.kr/hub/mealServiceDietInfo');
  url.search = new URLSearchParams({
    Type: 'json', pIndex: '1', pSize: '5',
    ATPT_OFCDC_SC_CODE: 'C10', SD_SCHUL_CODE: '7150107', MLSV_YMD: ymd,
  });

  const response = await fetch(url, {
    credentials: 'omit',
    signal: AbortSignal.any([signal, AbortSignal.timeout(9000)]),
  });
  if (!response.ok) throw new Error('NEIS HTTP ' + response.status);

  const data = await response.json();
  if (data.RESULT?.CODE === 'INFO-200') return [];
  const blocks = data.mealServiceDietInfo;
  const result = blocks?.find(block => block.head)?.head.find(item => item.RESULT)?.RESULT;
  const rows = blocks?.find(block => Array.isArray(block.row))?.row;
  if (result?.CODE !== 'INFO-000' || !rows) throw new Error('Unexpected NEIS response');

  return rows.filter(row => row.MLSV_YMD === ymd && row.SD_SCHUL_CODE === '7150107')
    .sort((a, b) => Number(a.MMEAL_SC_CODE) - Number(b.MMEAL_SC_CODE))
    .map(row => ({ type: row.MMEAL_SC_NM, dishes: row.DDISH_NM, calories: row.CAL_INFO,
      nutrition: row.NTR_INFO, origins: row.ORPLC_INFO }));
}


async function lookup() {
  if (!form.reportValidity()) return;
  const date = dateInput.value;
  activeRequest?.abort();
  const request = new AbortController();
  activeRequest = request;
  previous.disabled = date === dateInput.min;
  next.disabled = date === dateInput.max;
  dateHeading.textContent = dateFormat.format(new Date(date + 'T00:00:00Z'));
  status.textContent = '급식 정보를 불러오는 중이에요.';
  mealList.replaceChildren();
  try {
    const meals = await getMeals(date, request.signal);
    if (request.signal.aborted) return;
    status.textContent = meals.length ? '' : '이 날짜에 등록된 급식 식단이 없어요.';
    mealList.append(...meals.map(mealCard));
  } catch {
    if (!request.signal.aborted) status.textContent = '급식 정보를 불러오지 못했어요. 다시 조회해 주세요.';
  }
}

function shiftDate(days) {
  if (!form.reportValidity()) return;
  const date = new Date(dateInput.value + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + days);
  dateInput.value = date.toISOString().slice(0, 10);
  lookup();
}

function showToday() {
  dateInput.value = koreanToday.format();
  lookup();
}

form.addEventListener('submit', event => {
  event.preventDefault();
  lookup();
});
dateInput.addEventListener('change', () => {
  previous.disabled = dateInput.value === dateInput.min;
  next.disabled = dateInput.value === dateInput.max;
});
previous.addEventListener('click', () => shiftDate(-1));
next.addEventListener('click', () => shiftDate(1));
document.querySelector('#today').addEventListener('click', showToday);
showToday();
