import { mealUrl, parseMeals } from './neis.mjs';

const form = document.querySelector('#lookup');
const input = document.querySelector('#date');
const title = document.querySelector('#menu-title');
const results = document.querySelector('#results');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const today = document.querySelector('#today');
const proxyEndpoint = document.querySelector('meta[name="meal-api"]')?.content;
const dateLabel = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'full', timeZone: 'UTC' });
const koreaDate = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Seoul',
});
const allergens = [
  '난류', '우유', '메밀', '땅콩', '대두', '밀', '고등어', '게', '새우', '돼지고기',
  '복숭아', '토마토', '아황산류', '호두', '닭고기', '쇠고기', '오징어', '조개류', '잣',
];
let selectedDate;
let activeRequest;

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value) node.textContent = value;
  return node;
}

function renderState(message, action, handler) {
  const state = element('div', 'state');
  state.append(element('p', '', message));
  if (action) {
    const button = element('button', 'secondary', action);
    button.type = 'button';
    button.addEventListener('click', handler);
    state.append(button);
  }
  results.replaceChildren(state);
}

function renderMeals(meals) {
  const grid = element('div', 'meal-grid');
  const displayedAllergens = new Set();
  for (const meal of meals) {
    const card = element('article', 'meal-card');
    const header = element('div', 'meal-header');
    header.append(element('h3', '', meal.name));
    if (meal.calories) header.append(element('span', 'calories', meal.calories));
    const list = element('ul', 'dish-list');
    for (const dish of meal.dishes) {
      const item = element('li');
      const suffix = dish.match(/\(\s*(\d{1,2}(?:\s*\.\s*\d{1,2})*)\s*\.?\s*\)$/);
      const numbers = suffix?.[1].split('.').map(Number);
      if (numbers?.every(number => number >= 1 && number <= allergens.length)) {
        item.append(element('span', 'dish-name', dish.slice(0, suffix.index).trim()));
        const names = numbers.map(number => allergens[number - 1]);
        numbers.forEach(number => displayedAllergens.add(number));
        const marker = element('small', 'allergens', numbers.join(' · '));
        marker.title = names.join(', ');
        marker.setAttribute('aria-label', `알레르기 정보 ${names.join(', ')}`);
        item.append(marker);
      } else {
        item.textContent = dish;
      }
      list.append(item);
    }
    card.append(header, list);
    grid.append(card);
  }
  results.replaceChildren(grid);
  if (displayedAllergens.size) {
    const details = element('details', 'legend');
    details.append(element('summary', '', '알레르기 번호 안내'));
    const names = [...displayedAllergens].sort((a, b) => a - b).map(number => `${number} ${allergens[number - 1]}`);
    details.append(element('p', '', names.join('　·　')));
    results.append(details);
  }
}

async function load(date) {
  if (date < input.min || date > input.max) return;
  activeRequest?.abort();
  const request = new AbortController();
  activeRequest = request;
  selectedDate = date;
  input.value = date;
  previous.disabled = date === input.min;
  next.disabled = date === input.max;
  title.textContent = dateLabel.format(new Date(date + 'T00:00:00Z'));
  results.setAttribute('aria-busy', 'true');
  renderState('식단을 불러오는 중이에요.');
  try {
    const url = proxyEndpoint
      ? `${proxyEndpoint}?${new URLSearchParams({ date })}`
      : mealUrl(date);
    const response = await fetch(url, { signal: AbortSignal.any([request.signal, AbortSignal.timeout(12000)]) });
    if (!response.ok) throw new Error('Meal request failed');
    const payload = await response.json();
    const meals = proxyEndpoint ? payload.meals : parseMeals(payload, date);
    if (request.signal.aborted) return;
    if (meals.length) {
      renderMeals(meals);
    } else {
      renderState('이 날짜에 등록된 급식이 없어요.');
    }
  } catch {
    if (!request.signal.aborted) renderState('급식 정보를 불러오지 못했어요.', '다시 조회', () => load(date));
  } finally {
    if (activeRequest === request) results.setAttribute('aria-busy', 'false');
  }
}

function shiftDate(days) {
  const date = new Date(selectedDate + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + days);
  load(date.toISOString().slice(0, 10));
}

form.addEventListener('submit', event => {
  event.preventDefault();
  load(input.value);
});
previous.addEventListener('click', () => shiftDate(-1));
next.addEventListener('click', () => shiftDate(1));
today.addEventListener('click', () => load(koreaDate.format(new Date())));
load(koreaDate.format(new Date()));
