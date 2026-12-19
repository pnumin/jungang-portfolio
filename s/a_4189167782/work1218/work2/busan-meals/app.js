const form = document.querySelector('#date-form');
const input = document.querySelector('#date');
const dateLabel = document.querySelector('#date-label');
const status = document.querySelector('#status');
const results = document.querySelector('#meals');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');

const todayFormatter = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul', dateStyle: 'short' });
const labelFormatter = new Intl.DateTimeFormat('ko-KR', { timeZone: 'UTC', dateStyle: 'full' });
const allergens = [null, '난류', '우유', '메밀', '땅콩', '대두', '밀', '고등어', '게', '새우', '돼지고기', '복숭아', '토마토', '아황산류', '호두', '닭고기', '쇠고기', '오징어', '조개류', '잣'];
const errorMessages = {
  'missing-key': '나이스 인증키를 설정하면 이 화면에서 식단을 조회할 수 있습니다.',
  'invalid-key': '나이스 인증키를 확인한 뒤 서버를 다시 실행해 주세요.',
  'invalid-date': '유효한 날짜를 선택해 주세요.',
};
let pending;

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content) node.textContent = content;
  if (className) node.className = className;
  return node;
}

function lines(value) {
  return (value || '').split(/<br\s*\/?\s*>|[\r\n]+/i).map((line) => line.trim()).filter(Boolean);
}

function detail(label, value) {
  const entries = lines(value);
  if (!entries.length) return null;
  const container = element('details');
  const list = element('ul');
  for (const entry of entries) list.append(element('li', entry));
  container.append(element('summary', label), list);
  return container;
}

function mealCard(meal) {
  const card = element('article', '', 'meal');
  const heading = element('div', '', 'meal-heading');
  heading.append(element('h3', meal.name || '급식'));
  if (meal.calories) heading.append(element('span', meal.calories, 'calories'));
  card.append(heading);

  const items = element('ul', '', 'dishes');
  for (const line of lines(meal.dishes)) {
    const item = element('li');
    const match = line.match(/\s*\(((?:\d{1,2}\.)*\d{1,2}\.?)\)\s*$/);
    const names = match?.[1].split('.').filter(Boolean).map((code) => allergens[Number(code)]);
    if (names?.length && names.every(Boolean) && line.slice(0, match.index).trim()) {
      item.append(element('span', line.slice(0, match.index).trim()));
      item.append(element('small', `알레르기 · ${names.join(', ')}`));
    } else {
      item.textContent = line;
    }
    items.append(item);
  }
  card.append(items.children.length ? items : element('p', '등록된 메뉴가 없습니다.', 'no-dishes'));
  for (const entry of [detail('영양 정보', meal.nutrition), detail('원산지 정보', meal.origins)]) {
    if (entry) card.append(entry);
  }
  return card;
}

function showMessage(title, description, action) {
  const message = element('div', '', 'message');
  message.append(element('h3', title));
  if (description) message.append(element('p', description));
  if (action) message.append(action);
  results.replaceChildren(message);
  status.textContent = [title, description].filter(Boolean).join(' ');
}

function showError(code) {
  if (code === 'missing-key') {
    const link = element('a', '나이스 인증키 신청 ↗', 'action-link');
    link.href = 'https://open.neis.go.kr/portal/guide/actKeyPage.do';
    link.target = '_blank';
    link.rel = 'noopener';
    showMessage('급식 조회 설정이 필요합니다', errorMessages[code], link);
    return;
  }
  const retry = element('button', '다시 조회', 'action-link');
  retry.type = 'button';
  retry.addEventListener('click', () => form.requestSubmit());
  showMessage('식단을 불러오지 못했습니다', errorMessages[code] || '나이스 서버 연결을 확인하고 다시 시도해 주세요.', retry);
}

async function lookup(date) {
  pending?.abort();
  const controller = new AbortController();
  pending = controller;
  dateLabel.textContent = labelFormatter.format(new Date(`${date}T00:00:00Z`));
  results.setAttribute('aria-busy', 'true');
  showMessage('식단을 불러오는 중입니다');

  try {
    const response = await fetch(`/api/meals?${new URLSearchParams({ date })}`, { signal: controller.signal });
    const data = await response.json();
    if (pending !== controller) return;
    if (!response.ok) return showError(data.error);
    if (!data.meals.length) return showMessage('등록된 식단이 없습니다', '다른 날짜를 선택하거나 학교 공식 식단표를 확인해 보세요.');
    results.replaceChildren(...data.meals.map(mealCard));
    status.textContent = `급식 ${data.meals.length}건을 불러왔습니다.`;
  } catch {
    if (pending === controller) showError('upstream');
  } finally {
    if (pending === controller) results.removeAttribute('aria-busy');
  }
}

function updateButtons() {
  previous.disabled = input.value === input.min;
  next.disabled = input.value === input.max;
}

function shift(days) {
  const date = new Date(`${input.validity.valid ? input.value : todayFormatter.format(new Date())}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  input.value = date.toISOString().slice(0, 10);
  form.requestSubmit();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  updateButtons();
  lookup(input.value);
});
input.addEventListener('input', updateButtons);
previous.addEventListener('click', () => shift(-1));
next.addEventListener('click', () => shift(1));
document.querySelector('#today').addEventListener('click', () => {
  input.value = todayFormatter.format(new Date());
  form.requestSubmit();
});

input.value = todayFormatter.format(new Date());
form.requestSubmit();
