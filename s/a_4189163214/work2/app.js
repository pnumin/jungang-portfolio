import { loadMeals } from './neis.mjs';

const form = document.querySelector('#lookup');
const input = document.querySelector('#meal-date');
const dateHeading = document.querySelector('#result-date');
const status = document.querySelector('#status');
const meals = document.querySelector('#meals');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
let pending;

const koreanDate = new Intl.DateTimeFormat('ko-KR', {
  dateStyle: 'full', timeZone: 'UTC',
});
const seoulToday = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' });
const allergyGuide = '1 난류 · 2 우유 · 3 메밀 · 4 땅콩 · 5 대두 · 6 밀 · 7 고등어 · 8 게 · 9 새우 · 10 돼지고기 · 11 복숭아 · 12 토마토 · 13 아황산류 · 14 호두 · 15 닭고기 · 16 쇠고기 · 17 오징어 · 18 조개류(굴, 전복, 홍합 포함) · 19 잣';

function element(tag, value, className) {
  const item = document.createElement(tag);
  if (value) item.textContent = value;
  if (className) item.className = className;
  return item;
}

function details(label, value) {
  const panel = element('details');
  panel.append(element('summary', label), element('p', value));
  return panel;
}

function renderMeal(meal) {
  const article = element('article', '', 'meal');
  const heading = element('div', '', 'meal-head');
  heading.append(element('h3', meal.name));
  if (meal.energy) heading.append(element('strong', meal.energy, 'energy'));
  article.append(heading);
  if (meal.dishes.length) {
    const list = element('ul', '', 'menu');
    for (const dish of meal.dishes) list.append(element('li', dish));
    article.append(list, details('알레르기 번호 안내', allergyGuide));
  }
  if (meal.nutrition) article.append(details('영양 정보', meal.nutrition));
  if (meal.origin) article.append(details('원산지 정보', meal.origin));
  return article;
}

async function findMeals(date, signal) {
  if (document.documentElement.dataset.mealSource === 'neis') {
    try {
      return await loadMeals(date, {
        request: (url, options) => fetch(url, {
          signal: AbortSignal.any([signal, options.signal]),
        }),
      });
    } catch (error) {
      if (error.code === 'NEIS_AUTH') throw error;
      throw new Error('나이스 급식정보에 연결하지 못했습니다. 잠시 후 다시 조회해 주세요.');
    }
  }
  const response = await fetch('/api/meals?date=' + encodeURIComponent(date), { signal });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || '급식 정보를 불러오지 못했습니다.');
  return data.meals;
}

async function lookup() {
  if (!input.reportValidity()) return;
  const date = input.value;
  pending?.abort();
  const request = new AbortController();
  pending = request;
  dateHeading.textContent = koreanDate.format(new Date(date + 'T00:00:00Z'));
  previous.disabled = date === input.min;
  next.disabled = date === input.max;
  meals.replaceChildren();
  status.textContent = '급식 정보를 불러오는 중입니다.';
  try {
    const results = await findMeals(date, request.signal);
    if (request.signal.aborted) return;
    meals.replaceChildren(...results.map(renderMeal));
    status.textContent = results.length ? '' : '이 날짜에 등록된 급식 정보가 없습니다.';
  } catch (error) {
    if (request.signal.aborted) return;
    status.textContent = error instanceof TypeError
      ? '연결이 끊겼습니다. 잠시 후 다시 조회해 주세요.'
      : error.message;
  }
}

function moveDate(days) {
  const value = input.value || seoulToday.format(new Date());
  const date = new Date(value + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + days);
  const nextValue = date.toISOString().split('T')[0];
  if (nextValue.length !== 10 || nextValue < input.min || nextValue > input.max) return;
  input.value = nextValue;
  lookup();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  lookup();
});
previous.addEventListener('click', () => moveDate(-1));
next.addEventListener('click', () => moveDate(1));
document.querySelector('#today').addEventListener('click', () => {
  input.value = seoulToday.format(new Date());
  lookup();
});
input.value = seoulToday.format(new Date());
lookup();
