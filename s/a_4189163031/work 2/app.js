const endpoint = 'https://open.neis.go.kr/hub/mealServiceDietInfo';
const school = { office: 'C10', code: '7150107' };
const allergens = [
  '난류', '우유', '메밀', '땅콩', '대두', '밀', '고등어', '게', '새우', '돼지고기',
  '복숭아', '토마토', '아황산류', '호두', '닭고기', '쇠고기', '오징어',
  '조개류(굴·전복·홍합 포함)', '잣',
];

const form = document.querySelector('#date-form');
const dateInput = document.querySelector('#meal-date');
const title = document.querySelector('#result-title');
const results = document.querySelector('#meal-results');
const status = document.querySelector('#status');
const allergenGuide = document.querySelector('#allergens');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');

const seoulDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' });
const koreanDate = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'UTC',
  year: 'numeric', month: 'long', day: 'numeric', weekday: 'long',
});

let selectedDate;
let activeRequest;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function lines(value) {
  return String(value ?? '').split(/<br\s*\/?>|\r?\n/gi).map(line => line.trim()).filter(Boolean);
}

function mealDetails(name, entries) {
  const details = element('details');
  details.append(element('summary', '', name));
  const list = element('ul', 'facts');
  list.append(...entries.map(entry => element('li', '', entry)));
  details.append(list);
  return details;
}

function mealCard(meal) {
  const card = element('article', 'meal-card');
  card.dataset.meal = meal.MMEAL_SC_CODE ?? '';
  const header = element('header', 'meal-top');
  header.append(element('h3', '', meal.MMEAL_SC_NM || '급식'));
  if (meal.CAL_INFO) header.append(element('span', 'calories', meal.CAL_INFO));
  card.append(header);

  const dishes = element('ul', 'dishes');
  for (const dish of lines(meal.DDISH_NM)) {
    const item = element('li');
    const codes = dish.match(/\s*\((\d{1,2}(?:\.\d{1,2})*)\.?\)$/);
    item.append(element('span', '', codes ? dish.slice(0, codes.index).trim() : dish));
    if (codes) item.append(element('span', 'codes', '(' + codes[1] + ')'));
    dishes.append(item);
  }
  if (dishes.childElementCount === 0) dishes.append(element('li', '', '등록된 메뉴가 없습니다.'));
  card.append(dishes);

  const nutrition = lines(meal.NTR_INFO);
  const origins = lines(meal.ORPLC_INFO).filter(line => !/^비고\s*:\s*$/.test(line));
  if (nutrition.length) card.append(mealDetails('영양정보', nutrition));
  if (origins.length) card.append(mealDetails('원산지 정보', origins));
  return card;
}

function message(heading, detail, retry) {
  const panel = element('div', 'message');
  panel.append(element('p', '', heading));
  if (detail) panel.append(element('p', 'message-detail', detail));
  if (retry) {
    const button = element('button', 'secondary', '다시 조회');
    button.type = 'button';
    button.addEventListener('click', () => loadMeals(selectedDate));
    panel.append(button);
  }
  results.replaceChildren(panel);
  status.textContent = [heading, detail].filter(Boolean).join(' ');
}

async function loadMeals(date) {
  activeRequest?.abort();
  const request = new AbortController();
  activeRequest = request;
  selectedDate = date;
  dateInput.value = date;
  title.textContent = koreanDate.format(new Date(date + 'T00:00:00Z'));
  previous.disabled = date === dateInput.min;
  next.disabled = date === dateInput.max;
  allergenGuide.hidden = true;
  results.setAttribute('aria-busy', 'true');
  message('급식 정보를 불러오는 중입니다.');
  const timeout = setTimeout(() => request.abort(), 12000);

  try {
    const params = new URLSearchParams({
      Type: 'json',
      ATPT_OFCDC_SC_CODE: school.office,
      SD_SCHUL_CODE: school.code,
      MLSV_YMD: date.replaceAll('-', ''),
    });
    const response = await fetch(endpoint + '?' + params, { signal: request.signal });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const data = await response.json();
    if (request !== activeRequest) return;

    const groups = data.mealServiceDietInfo;
    const code = data.RESULT?.CODE ?? groups?.find(group => group.head)?.head
      .find(item => item.RESULT)?.RESULT.CODE;
    if (code === 'INFO-200') {
      message('등록된 급식이 없습니다.', '다른 날짜를 선택해 주세요.');
      return;
    }
    if (code !== 'INFO-000') throw new Error('NEIS ' + code);
    const meals = groups?.find(group => group.row)?.row;
    if (!Array.isArray(meals) || meals.length === 0) throw new Error('Missing meals');
    meals.sort((first, second) => Number(first.MMEAL_SC_CODE) - Number(second.MMEAL_SC_CODE));
    results.replaceChildren(...meals.map(mealCard));
    allergenGuide.hidden = false;
    status.textContent = meals.map(meal => meal.MMEAL_SC_NM || '급식').join(', ') + ' 메뉴를 불러왔습니다.';
  } catch {
    if (request === activeRequest) {
      message('급식 정보를 불러오지 못했습니다.', '인터넷 연결을 확인하거나 잠시 후 다시 조회해 주세요.', true);
    }
  } finally {
    clearTimeout(timeout);
    if (request === activeRequest) results.removeAttribute('aria-busy');
  }
}

function moveDate(days) {
  const date = new Date(selectedDate + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + days);
  loadMeals(date.toISOString().slice(0, 10));
}

form.addEventListener('submit', event => {
  event.preventDefault();
  loadMeals(dateInput.value);
});
document.querySelector('#today').addEventListener('click', () => loadMeals(seoulDate.format(new Date())));
previous.addEventListener('click', () => moveDate(-1));
next.addEventListener('click', () => moveDate(1));
document.querySelector('#allergen-list').append(...allergens.map(name => element('li', '', name)));
const heroImage = new Image();
heroImage.addEventListener('load', () => document.querySelector('.hero').classList.remove('no-photo'));
heroImage.src = 'school-lunch.jpg';
loadMeals(seoulDate.format(new Date()));

