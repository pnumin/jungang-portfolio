const dateInput = document.querySelector('#meal-date');
const form = document.querySelector('#date-form');
const resultDate = document.querySelector('#result-date');
const status = document.querySelector('#status');
const meals = document.querySelector('#meals');
const allergenNames = [
  '난류', '우유', '메밀', '땅콩', '대두', '밀', '고등어', '게', '새우', '돼지고기',
  '복숭아', '토마토', '아황산류', '호두', '닭고기', '쇠고기', '오징어', '조개류(굴, 전복, 홍합 포함)', '잣',
];
let activeRequest;

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

const todayFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' });
const dateFormat = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'full', timeZone: 'UTC' });
const today = () => todayFormat.format(new Date());

function lines(value) {
  return (value ?? '').split(/<br\s*\/?\s*>|\r?\n/gi).map((line) => line.trim()).filter(Boolean);
}

function dishItem(line) {
  const allergens = line.match(/\s*\(([\d.\s]+)\)$/);
  if (!allergens) return element('li', line);
  const item = element('li', line.slice(0, allergens.index));
  const names = [...new Set(allergens[1].match(/\d+/g) ?? [])].map((number) => allergenNames[Number(number) - 1] ?? number);
  if (names.length) item.append(element('span', names.join(' · '), 'allergen-note'));
  return item;
}

function mealCard(meal) {
  const card = element('article', '', 'meal');
  const heading = element('header', '', 'meal-heading');
  heading.append(element('h3', meal.name || '급식'));
  if (meal.calories) heading.append(element('span', meal.calories, 'calories'));
  const menu = element('ul', '', 'dishes');
  menu.append(...lines(meal.dishes).map(dishItem));
  card.append(heading, menu);

  for (const [label, value] of [['영양 정보', meal.nutrition], ['원산지 정보', meal.origin]]) {
    const entries = lines(value);
    if (!entries.length) continue;
    const details = element('details');
    const list = element('ul', '', 'detail-list');
    list.append(...entries.map((entry) => element('li', entry)));
    details.append(element('summary', label), list);
    card.append(details);
  }
  return card;
}

function setStatus(message, canRetry = false) {
  status.hidden = !message;
  status.textContent = message;
  if (canRetry) {
    const retry = element('button', '다시 조회', 'secondary');
    retry.type = 'button';
    retry.addEventListener('click', () => form.requestSubmit());
    status.append(retry);
  }
}

async function lookup(date) {
  activeRequest?.abort();
  const request = new AbortController();
  activeRequest = request;
  resultDate.textContent = dateFormat.format(new Date(date + 'T00:00:00Z'));
  meals.replaceChildren();
  setStatus('급식 정보를 불러오는 중입니다…');

  try {
    const response = await fetch('/api/meals?date=' + encodeURIComponent(date), { signal: request.signal });
    const data = await response.json();
    if (request.signal.aborted) return;
    if (!response.ok) {
      setStatus(data.message, true);
      return;
    }
    if (!data.meals.length) {
      setStatus('선택한 날짜에 등록된 급식이 없습니다.');
      return;
    }
    meals.append(...data.meals.map(mealCard));
    setStatus('');
  } catch {
    if (!request.signal.aborted) setStatus('급식 정보를 불러오지 못했습니다. 연결을 확인해 주세요.', true);
  }
}

function shiftDate(amount) {
  const date = new Date((dateInput.value || today()) + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + amount);
  if (date.getUTCFullYear() < 1 || date.getUTCFullYear() > 9999) return;
  dateInput.value = date.toISOString().slice(0, 10);
  form.requestSubmit();
}

dateInput.value = today();
document.querySelector('#allergen-key').append(...allergenNames.map((name) => element('li', name)));
document.querySelector('#previous').addEventListener('click', () => shiftDate(-1));
document.querySelector('#next').addEventListener('click', () => shiftDate(1));
document.querySelector('#today').addEventListener('click', () => {
  dateInput.value = today();
  form.requestSubmit();
});
form.addEventListener('submit', (event) => {
  event.preventDefault();
  lookup(dateInput.value);
});