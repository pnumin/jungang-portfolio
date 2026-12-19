const dateForm = document.querySelector('#date-form');
const dateInput = document.querySelector('#date-input');
const results = document.querySelector('#meal-results');
const heading = document.querySelector('#meal-date');
const todayLabel = document.querySelector('#today-label');
const announcement = document.querySelector('#announcement');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const todayFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' });
const headingFormat = new Intl.DateTimeFormat('ko-KR', {
  dateStyle: 'full', timeZone: 'UTC',
});
const allergens = [
  '난류', '우유', '메밀', '땅콩', '대두', '밀', '고등어', '게', '새우', '돼지고기',
  '복숭아', '토마토', '아황산류', '호두', '닭고기', '쇠고기', '오징어', '조개류', '잣',
];
let activeRequest;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

document.querySelector('#allergen-list').append(
  ...allergens.map(name => element('li', '', name === '조개류' ? '조개류 (굴, 전복, 홍합 포함)' : name)),
);

function lines(value) {
  return String(value ?? '').split(/<br\s*\/?>|\r?\n/i).map(line => line.trim()).filter(Boolean);
}

function dishItem(dish) {
  const item = element('li', 'dish');
  const suffix = /\s*\(((?:\d{1,2}\.)*\d{1,2}\.?)\)$/.exec(dish);
  const numbers = suffix?.[1].split('.').filter(Boolean).map(Number);
  if (!numbers?.every(number => allergens[number - 1])) {
    item.append(element('span', 'dish-name', dish));
    return item;
  }
  item.append(element('span', 'dish-name', dish.slice(0, suffix.index)));
  const codes = element('span', 'dish-codes', numbers.join(' · '));
  codes.setAttribute('aria-hidden', 'true');
  item.append(codes, element('span', 'sr-only', '알레르기 유발 식재료 ' + numbers.map(number => allergens[number - 1]).join(', ')));
  return item;
}

function mealCard(meal) {
  const article = element('article', 'panel meal-card');
  const head = element('div', 'meal-head');
  head.append(element('h3', 'meal-type', meal.name));
  if (meal.calories) head.append(element('span', 'calories', meal.calories.replace(/\s*kcal/i, ' kcal')));
  article.append(head);

  const dishes = lines(meal.dishes);
  if (dishes.length) {
    const menu = element('ul', 'dish-list');
    menu.append(...dishes.map(dishItem));
    article.append(menu);
  } else {
    article.append(element('p', 'missing-dishes', '등록된 요리가 없습니다.'));
  }

  const nutrients = lines(meal.nutrients);
  const origins = lines(meal.origins);
  if (nutrients.length || origins.length) {
    const details = element('details', 'meal-details');
    const summary = element('summary', '', '영양 정보 및 원산지');
    const chevron = element('i', 'glyph chevron');
    chevron.setAttribute('aria-hidden', 'true');
    summary.append(chevron);
    details.append(summary);
    for (const [label, entries] of [['영양 정보', nutrients], ['원산지', origins]]) {
      if (!entries.length) continue;
      const values = element('ul', 'detail-values');
      values.append(...entries.map(entry => element('li', '', entry)));
      details.append(element('h4', '', label), values);
    }
    article.append(details);
  }
  return article;
}

function showStatus(title, message, retry) {
  const panel = element('div', 'panel status-panel');
  const icon = element('span', 'section-icon');
  icon.setAttribute('aria-hidden', 'true');
  icon.append(element('i', 'glyph calendar'));
  panel.append(icon, element('h3', '', title));
  if (message) panel.append(element('p', '', message));
  if (retry) {
    const button = element('button', 'secondary', '다시 조회');
    button.type = 'button';
    button.addEventListener('click', retry);
    panel.append(button);
  }
  results.replaceChildren(panel);
  announcement.textContent = [title, message].filter(Boolean).join(' ');
}

function setArrows() {
  previous.disabled = Boolean(dateInput.value) && dateInput.value <= dateInput.min;
  next.disabled = Boolean(dateInput.value) && dateInput.value >= dateInput.max;
}

async function showMeals(date) {
  activeRequest?.abort();
  const request = new AbortController();
  activeRequest = request;
  dateInput.value = date;
  setArrows();
  heading.textContent = headingFormat.format(new Date(date + 'T00:00:00Z'));
  todayLabel.hidden = date !== todayFormat.format(new Date());
  results.setAttribute('aria-busy', 'true');
  showStatus('식단을 불러오고 있어요');

  try {
    const response = await fetch('/api/meals?' + new URLSearchParams({ date }), { signal: request.signal });
    const data = await response.json();
    if (request.signal.aborted) return;
    if (!response.ok) throw new Error(data.error);
    if (!data.meals.length) {
      showStatus('등록된 급식이 없어요', '다른 날짜를 선택해 식단을 확인해 주세요.');
      return;
    }
    const cards = element('div', 'meal-grid');
    cards.append(...data.meals.map(mealCard));
    results.replaceChildren(cards);
    announcement.textContent = data.meals.map(meal => meal.name).join(', ') + ' 식단을 불러왔습니다.';
  } catch {
    if (!request.signal.aborted) {
      showStatus('식단 조회에 실패했어요', '나이스 연결 상태를 확인한 뒤 다시 조회해 주세요.', () => showMeals(date));
    }
  } finally {
    if (activeRequest === request) results.setAttribute('aria-busy', 'false');
  }
}

function moveDay(offset) {
  const date = new Date((dateInput.value || todayFormat.format(new Date())) + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + offset);
  const nextDate = date.toISOString().split('T')[0];
  if (nextDate >= dateInput.min && nextDate <= dateInput.max) showMeals(nextDate);
}

dateForm.addEventListener('submit', event => {
  event.preventDefault();
  showMeals(dateInput.value);
});
dateInput.addEventListener('input', setArrows);
previous.addEventListener('click', () => moveDay(-1));
next.addEventListener('click', () => moveDay(1));
document.querySelector('#today').addEventListener('click', () => showMeals(todayFormat.format(new Date())));

showMeals(todayFormat.format(new Date()));
