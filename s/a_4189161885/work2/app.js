const get = id => document.getElementById(id);
const dateInput = get('meal-date');
const days = get('days');
const results = get('meals');
const status = get('status');
const monthLabel = get('month-label');
const resultsTitle = get('results-title');
const korea = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' });
const displayDate = new Intl.DateTimeFormat('ko-KR', { timeZone: 'UTC', month: 'long', day: 'numeric', weekday: 'long' });
const accessibleDate = new Intl.DateTimeFormat('ko-KR', { timeZone: 'UTC', dateStyle: 'full' });
const today = () => korea.format(new Date());
const asDate = date => new Date(`${date}T00:00:00Z`);
const asDay = date => date.toISOString().slice(0, 10);
const allergenNames = ['난류', '우유', '메밀', '땅콩', '대두', '밀', '고등어', '게', '새우', '돼지고기', '복숭아', '토마토', '아황산류', '호두', '닭고기', '쇠고기', '오징어', '조개류', '잣'];
let selectedDate;
let visibleMonth;
let request;

function make(tag, className, content) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (content) element.textContent = content;
  return element;
}

function renderCalendar() {
  const year = visibleMonth.getUTCFullYear();
  const month = visibleMonth.getUTCMonth();
  const monthEnd = new Date(visibleMonth);
  monthEnd.setUTCMonth(month + 1, 0);
  monthLabel.textContent = `${year}년 ${month + 1}월`;
  days.replaceChildren();
  get('previous-month').disabled = year === 1 && month === 0;
  get('next-month').disabled = year === 9999 && month === 11;

  for (let i = 0; i < visibleMonth.getUTCDay(); i++) {
    const space = make('span');
    space.setAttribute('aria-hidden', 'true');
    days.append(space);
  }
  const current = today();
  for (let day = 1; day <= monthEnd.getUTCDate(); day++) {
    const date = new Date(visibleMonth);
    date.setUTCDate(day);
    const value = asDay(date);
    const button = make('button', 'day', String(day));
    button.type = 'button';
    button.dataset.date = value;
    button.setAttribute('aria-label', accessibleDate.format(date));
    button.setAttribute('aria-pressed', String(value === selectedDate));
    if (value === current) button.setAttribute('aria-current', 'date');
    days.append(button);
  }
}

function asLines(value) {
  return String(value ?? '').split(/<br\s*\/?\s*>|\r?\n/gi).map(line => line.trim()).filter(Boolean);
}

function mealDetails(label, value) {
  const lines = asLines(value);
  if (!lines.length) return null;
  const details = make('details');
  const list = make('ul', 'detail-list');
  for (const line of lines) list.append(make('li', '', line));
  details.append(make('summary', '', label), list);
  return details;
}

function mealCard(meal) {
  const card = make('article', 'meal panel');
  const heading = make('div', 'meal-head');
  heading.append(make('h3', '', meal.name || '급식'));
  if (meal.calories) heading.append(make('span', 'calories', meal.calories.toLowerCase()));
  const menu = make('ul', 'menu-list');
  for (const dish of asLines(meal.dishes)) {
    const allergens = dish.match(/\s+\((\d{1,2}(?:\.\d{1,2})*\.?)\)$/);
    const item = make('li');
    item.append(make('span', 'dish', allergens ? dish.slice(0, allergens.index) : dish));
    if (allergens) {
      const names = allergens[1].split('.').filter(Boolean).map(number => allergenNames[Number(number) - 1] ?? number);
      const badge = make('span', 'allergens', names.join(' · '));
      badge.setAttribute('aria-label', `알레르기 유발 식재료 ${names.join(', ')}`);
      item.append(badge);
    }
    menu.append(item);
  }
  card.append(heading, menu.childElementCount ? menu : make('p', 'no-dishes', '등록된 메뉴가 없습니다.'));
  for (const details of [mealDetails('영양 정보', meal.nutrients), mealDetails('원산지 정보', meal.origins)]) {
    if (details) card.append(details);
  }
  return card;
}

function showStatus(title, description, retry) {
  const box = make('div', 'state panel');
  box.append(make('div', 'state-symbol', retry ? '!' : '◷'), make('p', 'state-title', title));
  box.firstChild.setAttribute('aria-hidden', 'true');
  if (description) box.append(make('p', 'state-copy', description));
  if (retry) {
    const button = make('button', 'today', '다시 시도');
    button.type = 'button';
    button.addEventListener('click', () => selectDate(selectedDate));
    box.append(button);
  }
  status.replaceChildren(box);
}

async function selectDate(date, focusDay = false) {
  selectedDate = date;
  dateInput.value = date;
  visibleMonth = asDate(date);
  visibleMonth.setUTCDate(1);
  renderCalendar();
  if (focusDay) days.querySelector('[aria-pressed="true"]')?.focus();
  const dateLabel = displayDate.format(asDate(date));
  resultsTitle.textContent = dateLabel;
  get('previous-day').disabled = date === dateInput.min;
  get('next-day').disabled = date === dateInput.max;
  results.replaceChildren();
  showStatus('급식 정보를 불러오는 중입니다.');
  request?.abort();
  const controller = new AbortController();
  request = controller;

  try {
    const response = await fetch(`/api/meals?date=${encodeURIComponent(date)}`, { signal: controller.signal });
    const data = await response.json();
    if (controller.signal.aborted) return;
    if (!response.ok) {
      showStatus('급식 조회에 실패했습니다.', data.error, true);
    } else if (!data.meals.length) {
      showStatus('등록된 급식이 없습니다.', '다른 날짜를 선택해 식단을 확인해 보세요.');
    } else {
      status.replaceChildren(make('p', 'sr-only', `${dateLabel} 급식 ${data.meals.length}건을 불러왔습니다.`));
      results.replaceChildren(...data.meals.map(mealCard));
    }
  } catch {
    if (!controller.signal.aborted) showStatus('급식 조회에 실패했습니다.', '앱 서버에 연결할 수 없습니다.', true);
  }
}

function moveMonth(amount) {
  visibleMonth.setUTCMonth(visibleMonth.getUTCMonth() + amount);
  renderCalendar();
}

function moveDay(amount) {
  const date = asDate(selectedDate);
  date.setUTCDate(date.getUTCDate() + amount);
  selectDate(asDay(date));
}

days.addEventListener('click', event => {
  const day = event.target.closest('[data-date]');
  if (day) selectDate(day.dataset.date, true);
});
get('date-form').addEventListener('submit', event => {
  event.preventDefault();
  selectDate(dateInput.value);
});
get('today').addEventListener('click', () => selectDate(today()));
get('previous-month').addEventListener('click', () => moveMonth(-1));
get('next-month').addEventListener('click', () => moveMonth(1));
get('previous-day').addEventListener('click', () => moveDay(-1));
get('next-day').addEventListener('click', () => moveDay(1));
selectDate(today());
