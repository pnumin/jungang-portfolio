const form = document.querySelector('#meal-form');
const dateInput = document.querySelector('#meal-date');
const resultTitle = document.querySelector('#result-title');
const status = document.querySelector('#status');
const meals = document.querySelector('#meals');
const todayFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul', dateStyle: 'short' });
const headingFormat = new Intl.DateTimeFormat('ko-KR', { timeZone: 'UTC', dateStyle: 'full' });
const allergyNames = [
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

function menuItem(line) {
  const item = element('li');
  // NEIS may use a suffix like (1.5.6) or 1.5.6. after a dish name.
  const suffix = line.match(/\((\d{1,2}(?:\.\d{1,2})*\.?)\)$|(?<!\d)(\d{1,2}(?:\.\d{1,2})*\.)$/);
  const codes = suffix && (suffix[1] ?? suffix[2]).split('.').filter(Boolean).map(Number);
  const name = suffix && line.slice(0, suffix.index).trim();
  if (!name || !codes.every(code => allergyNames[code])) {
    item.textContent = line;
    return item;
  }
  item.append(element('span', name), element('small', `알레르기 · ${codes.map(code => allergyNames[code]).join(', ')}`));
  return item;
}

function appendDetails(card, label, lines) {
  if (!lines.length) return;
  const details = element('details');
  const list = element('ul');
  list.append(...lines.map(line => element('li', line)));
  details.append(element('summary', label), list);
  card.append(details);
}

function renderMeal(meal) {
  const card = element('article', '', 'meal-card');
  const heading = element('div', '', 'meal-heading');
  heading.append(element('h3', meal.name));
  if (meal.calories) heading.append(element('span', meal.calories, 'calories'));
  card.append(heading);

  if (meal.menu.length) {
    const list = element('ul', '', 'menu');
    list.append(...meal.menu.map(menuItem));
    card.append(list);
  } else {
    card.append(element('p', '등록된 메뉴가 없어요.', 'no-menu'));
  }
  appendDetails(card, '영양정보', meal.nutrition);
  appendDetails(card, '원산지', meal.origins);
  return card;
}

async function fetchMeals(date, signal) {
  if (location.protocol !== 'file:') {
    const response = await fetch(`/api/meals?${new URLSearchParams({ date })}`, { signal });
    if (!response.ok) throw new Error('Meal request failed');
    return (await response.json()).meals;
  }

  const day = date.replaceAll('-', '');
  const office = 'C10';
  const school = '7150107';
  const params = new URLSearchParams({
    Type: 'json', pIndex: '1', pSize: '5',
    ATPT_OFCDC_SC_CODE: office, SD_SCHUL_CODE: school, MLSV_YMD: day,
  });
  const response = await fetch(`https://open.neis.go.kr/hub/mealServiceDietInfo?${params}`, {
    credentials: 'omit',
    signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]),
  });
  if (!response.ok) throw new Error('NEIS request failed');

  const payload = await response.json();
  if (payload.RESULT?.CODE === 'INFO-200') return [];
  const dataset = payload.mealServiceDietInfo;
  const rows = dataset?.find(part => Array.isArray(part.row))?.row;
  if (!rows) throw new Error('Missing meal rows');

  const lines = value => (value ?? '').split(/<br\s*\/?\s*>|\r?\n/gi).map(line => line.trim()).filter(Boolean);
  return rows
    .filter(row => row.MLSV_YMD === day && row.SD_SCHUL_CODE === school && row.ATPT_OFCDC_SC_CODE === office)
    .sort((first, second) => Number(first.MMEAL_SC_CODE) - Number(second.MMEAL_SC_CODE))
    .map(row => ({
      name: row.MMEAL_SC_NM || '급식',
      menu: lines(row.DDISH_NM),
      calories: row.CAL_INFO || '',
      nutrition: lines(row.NTR_INFO),
      origins: lines(row.ORPLC_INFO),
    }));
}

async function loadMeals() {
  if (!form.reportValidity()) return;
  const date = dateInput.value;
  activeRequest?.abort();
  const request = new AbortController();
  activeRequest = request;
  resultTitle.textContent = headingFormat.format(new Date(`${date}T00:00:00Z`));
  meals.replaceChildren();
  status.classList.remove('error', 'visually-hidden');
  status.textContent = '급식 식단을 불러오는 중이에요…';
  try {
    const dailyMeals = await fetchMeals(date, request.signal);
    if (request.signal.aborted) return;
    if (!dailyMeals.length) {
      status.textContent = '선택한 날짜에 나이스에 등록된 급식이 없어요.';
      return;
    }
    meals.append(...dailyMeals.map(renderMeal));
    status.textContent = `식단 ${dailyMeals.length}건을 찾았어요.`;
    status.classList.add('visually-hidden');
  } catch {
    if (request.signal.aborted) return;
    status.classList.add('error');
    status.textContent = '급식 식단을 불러오지 못했어요. 잠시 후 다시 조회해 주세요.';
  }
}

function setDate(date) {
  dateInput.value = date;
  loadMeals();
}

function stepDate(days) {
  const selected = new Date(`${dateInput.value || todayFormat.format(new Date())}T00:00:00Z`);
  selected.setUTCDate(selected.getUTCDate() + days);
  if (selected.getUTCFullYear() < 1000 || selected.getUTCFullYear() > 9999) return;
  setDate(selected.toISOString().slice(0, 10));
}

form.addEventListener('submit', event => {
  event.preventDefault();
  loadMeals();
});
document.querySelector('#previous').addEventListener('click', () => stepDate(-1));
document.querySelector('#next').addEventListener('click', () => stepDate(1));
document.querySelector('#today').addEventListener('click', () => setDate(todayFormat.format(new Date())));
setDate(todayFormat.format(new Date()));
