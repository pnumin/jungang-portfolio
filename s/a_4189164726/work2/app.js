const form = document.querySelector('#date-form');
const input = document.querySelector('#meal-date');
const heading = document.querySelector('#result-date');
const status = document.querySelector('#status');
const meals = document.querySelector('#meals');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const seoulDate = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Seoul',
});
const displayDate = new Intl.DateTimeFormat('ko-KR', {
  year: 'numeric', month: 'long', day: 'numeric', weekday: 'long', timeZone: 'UTC',
});
let activeRequest;

function today() {
  const parts = Object.fromEntries(seoulDate.formatToParts(new Date()).map(part => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content) node.textContent = content;
  if (className) node.className = className;
  return node;
}

function makeList(items, className) {
  const list = element('ul', '', className);
  for (const item of items) list.append(element('li', item));
  return list;
}

function makeDetails(title, items) {
  const details = element('details');
  details.append(element('summary', title), makeList(items, 'detail-list'));
  return details;
}

function makeMeal(meal) {
  const card = element('article', '', 'meal-card');
  const top = element('div', '', 'meal-top');
  top.append(element('h3', meal.name || '급식'));
  if (meal.calories) top.append(element('span', meal.calories, 'calories'));
  card.append(top);
  if (meal.menu.length) card.append(makeList(meal.menu, 'menu'));
  else card.append(element('p', '등록된 메뉴가 없습니다.'));
  if (meal.nutrition.length) card.append(makeDetails('영양정보', meal.nutrition));
  if (meal.origins.length) card.append(makeDetails('원산지', meal.origins));
  return card;
}

async function loadMeals() {
  if (!form.reportValidity()) return;
  const date = input.value;
  activeRequest?.abort();
  const request = new AbortController();
  activeRequest = request;
  const label = displayDate.format(new Date(`${date}T00:00:00Z`));
  heading.textContent = label;
  meals.replaceChildren();
  meals.setAttribute('aria-busy', 'true');
  status.textContent = '급식 정보를 불러오는 중입니다.';

  try {
    const response = await fetch(`/api/meals?${new URLSearchParams({ date })}`, { signal: request.signal });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    if (activeRequest !== request) return;
    meals.replaceChildren(...result.meals.map(makeMeal));
    status.textContent = result.meals.length ? '' : '이 날짜에 등록된 급식이 없습니다.';
  } catch (error) {
    if (activeRequest !== request || error.name === 'AbortError') return;
    status.textContent = error instanceof TypeError || error instanceof SyntaxError
      ? '급식 정보를 불러오지 못했습니다. 잠시 후 다시 조회해 주세요.'
      : error.message;
  } finally {
    if (activeRequest === request) meals.removeAttribute('aria-busy');
  }
}

function updateDateControls() {
  previous.disabled = input.value === input.min;
  next.disabled = input.value === input.max;
}

function step(amount) {
  if (!input.value || !input.validity.valid) input.value = today();
  input.stepUp(amount);
  updateDateControls();
  loadMeals();
}

form.addEventListener('submit', event => {
  event.preventDefault();
  loadMeals();
});
input.addEventListener('input', updateDateControls);
previous.addEventListener('click', () => step(-1));
next.addEventListener('click', () => step(1));
document.querySelector('#today').addEventListener('click', () => {
  input.value = today();
  updateDateControls();
  loadMeals();
});
input.value = today();
updateDateControls();
loadMeals();
