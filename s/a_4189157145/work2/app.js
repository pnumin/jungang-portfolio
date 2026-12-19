import { getMeals } from './neis.mjs';

const form = document.querySelector('#lookup');
const dateInput = document.querySelector('#date');
const heading = document.querySelector('#date-heading');
const status = document.querySelector('#status');
const meals = document.querySelector('#meals');
const zone = 'Asia/Seoul';
const displayDate = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'full', timeZone: zone });
const seoulDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit',
});

const allergens = [
  '난류', '우유', '메밀', '땅콩', '대두', '밀', '고등어', '게', '새우', '돼지고기',
  '복숭아', '토마토', '아황산류', '호두', '닭고기', '쇠고기', '오징어', '조개류', '잣',
];
const localApi = document.querySelector('meta[name=meal-api]')?.content;
let activeRequest;

function element(tag, value, className) {
  const node = document.createElement(tag);
  if (value) node.textContent = value;
  if (className) node.className = className;
  return node;
}

function lines(value) {
  return String(value ?? '').split(/<br\s*\/?>|\r?\n/i).map(line => line.trim()).filter(Boolean);
}

function list(values) {
  const ul = element('ul');
  ul.append(...values.map(value => element('li', value)));
  return ul;
}

function details(label, values) {
  const container = element('details');
  container.append(element('summary', label), list(values));
  return container;
}

function mealCard(meal) {
  const card = element('article', '', 'meal');
  const header = element('div', '', 'meal-header');
  header.append(element('h3', meal.name || '급식'));
  if (meal.calories) header.append(element('span', meal.calories, 'calories'));
  const dishes = lines(meal.dishes);
  card.append(header, dishes.length ? list(dishes) : element('p', '등록된 메뉴가 없어요.'));

  const ids = new Set();
  for (const dish of dishes) {
    const match = dish.match(/\(([\d.\s]+)\)\s*$/);
    if (!match) continue;
    for (const part of match[1].match(/\d+/g) ?? []) {
      const id = Number(part);
      if (allergens[id - 1]) ids.add(id);
    }
  }
  if (ids.size) {
    const labels = [...ids].sort((a, b) => a - b).map(id => id + '. ' + allergens[id - 1]);
    card.append(details('알레르기 번호 안내', labels));
  }
  for (const [label, value] of [['영양정보', meal.nutrition], ['원산지', meal.origins]]) {
    const values = lines(value);
    if (values.length) card.append(details(label, values));
  }
  return card;
}

async function loadMeals() {
  if (!form.reportValidity()) return;
  const date = dateInput.value;
  activeRequest?.abort();
  const request = new AbortController();
  activeRequest = request;
  heading.textContent = displayDate.format(new Date(date + 'T00:00:00Z'));
  meals.replaceChildren();
  meals.setAttribute('aria-busy', 'true');
  status.textContent = '급식 정보를 불러오는 중이에요.';
  try {
    const entries = localApi
      ? await loadFromServer(date, request.signal)
      : await getMeals(date, { signal: request.signal });
    if (request.signal.aborted) return;
    status.textContent = entries.length ? '' : '이 날짜에 등록된 급식이 없어요.';
    meals.append(...entries.map(mealCard));
  } catch (error) {
    if (!request.signal.aborted) status.textContent = error.userMessage || 'NEIS에서 급식 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.';
  } finally {
    if (activeRequest === request) meals.setAttribute('aria-busy', 'false');
  }
}

async function loadFromServer(date, signal) {
  const query = new URLSearchParams({ date });
  const response = await fetch(localApi + '?' + query, { signal });
  const result = await response.json();
  if (!response.ok) {
    const error = new Error('Local API error');
    error.userMessage = result.message;
    throw error;
  }
  return result.meals;
}

function loadToday() {
  dateInput.value = seoulDate.format(new Date());
  loadMeals();
}

form.addEventListener('submit', event => {
  event.preventDefault();
  loadMeals();
});
document.querySelector('#today').addEventListener('click', loadToday);
loadToday();


