import { meals, schools } from './neis.js';

const allergenNames = [
  '', '난류', '우유', '메밀', '땅콩', '대두', '밀', '고등어', '게', '새우', '돼지고기',
  '복숭아', '토마토', '아황산류', '호두', '닭고기', '쇠고기', '오징어', '조개류', '잣',
];

const example = [{
  name: '중식',
  calories: '684 kcal',
  dishes: [
    { name: '현미밥', codes: [] },
    { name: '얼갈이된장국', codes: [5, 6] },
    { name: '간장닭볶음', codes: [5, 6, 15] },
    { name: '시금치무침', codes: [5, 6] },
    { name: '배추김치', codes: [9] },
    { name: '플레인 요구르트', codes: [2] },
  ],
}];

const get = id => document.getElementById(id);
const form = get('lookup');
const schoolInput = get('school');
const dateInput = get('date');
const schoolResults = get('school-results');
const schoolOptions = get('school-options');
const schoolStatus = get('school-status');
const menu = get('menu');
const mode = get('mode');
const highlights = new Set();
const useLocalServer = document.documentElement.dataset.neisTransport === 'server';
const dateFormatter = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric', weekday: 'long',
});
const seoulToday = () => new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
}).format();
let currentSchool;
let schoolRequest;
let mealRequest;
let searchTimer;
let choices = [];
let activeChoice = -1;
let view = { sample: true, meals: example };

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

async function request(dataset, values, signal) {
  const params = new URLSearchParams(values);
  if (!useLocalServer) {
    const query = dataset === 'schools' ? schools : meals;
    return query(params, { signal });
  }
  const response = await fetch('./api/' + dataset + '?' + params, { signal });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || '조회에 실패했어요. 다시 시도해 주세요.');
  return data;
}

function checkedDate() {
  return dateInput.validity.valid && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.value) ? dateInput.value : '';
}

function renderMeals() {
  const date = checkedDate();
  const context = date ? dateFormatter.format(new Date(date + 'T00:00:00Z')) : '날짜를 선택해 주세요';
  get('menu-date').textContent = view.sample ? '예시로 보는 급식' : context;
  mode.textContent = view.sample ? '예시 식단' : currentSchool?.name ?? '';
  mode.hidden = !mode.textContent;
  menu.replaceChildren();

  if (view.message) {
    menu.append(element('p', 'state', view.message));
    return;
  }
  let matches = 0;
  for (const meal of view.meals) {
    const section = element('section', 'meal');
    const bar = element('div', 'meal-bar');
    bar.append(element('h3', '', meal.name));
    if (meal.calories) bar.append(element('span', 'calories', meal.calories));
    section.append(bar);
    const list = element('ul', 'dish-list');
    for (const dish of meal.dishes) {
      const row = element('li', 'dish');
      if (dish.codes.some(code => highlights.has(code))) {
        row.classList.add('match');
        matches++;
      }
      row.append(element('span', 'dish-name', dish.name));
      const tags = element('div', 'tags');
      for (const code of dish.codes) {
        tags.append(element('span', highlights.has(code) ? 'tag match' : 'tag', allergenNames[code]));
      }
      if (!dish.codes.length) tags.append(element('span', 'no-tags', '알레르기 표기 없음'));
      row.append(tags);
      list.append(row);
    }
    section.append(list);
    if (!meal.dishes.length) section.append(element('p', 'state', '등록된 메뉴가 없어요.'));
    menu.append(section);
  }
  if (highlights.size) {
    menu.prepend(element('p', 'highlights', matches ? `선택한 식품이 표시된 메뉴 ${matches}개` : '선택한 식품이 표시된 메뉴가 없어요.'));
  }
}

async function loadMeals() {
  mealRequest?.abort();
  if (!currentSchool || !checkedDate()) {
    view = { message: !currentSchool ? '학교를 검색한 후 목록에서 선택해 주세요.' : '조회할 날짜를 선택해 주세요.' };
    renderMeals();
    return;
  }
  const controller = new AbortController();
  mealRequest = controller;
  view = { message: '나이스에서 급식 메뉴를 불러오는 중이에요…' };
  renderMeals();
  try {
    const { meals } = await request('meals', {
      office: currentSchool.office, school: currentSchool.code, date: dateInput.value,
    }, controller.signal);
    if (controller.signal.aborted) return;
    view = meals.length ? { meals } : { message: '선택한 날짜에 등록된 급식 정보가 없어요.' };
  } catch (error) {
    if (controller.signal.aborted) return;
    view = { message: error instanceof TypeError ? '급식 조회 서버에 연결하지 못했어요.' : error.message };
  }
  renderMeals();
}

function closeSchools() {
  clearTimeout(searchTimer);
  schoolRequest?.abort();
  schoolResults.hidden = true;
  schoolInput.setAttribute('aria-expanded', 'false');
  schoolInput.removeAttribute('aria-activedescendant');
}

function openSchools() {
  schoolResults.hidden = false;
  schoolInput.setAttribute('aria-expanded', 'true');
}

function selectSchool(school) {
  currentSchool = school;
  schoolInput.value = school.name;
  closeSchools();
  schoolInput.focus();
  loadMeals();
}

function markChoice(index) {
  activeChoice = index;
  const options = [...schoolOptions.children];
  options.forEach((node, i) => node.setAttribute('aria-selected', String(i === index)));
  const active = options[index];
  if (active) {
    schoolInput.setAttribute('aria-activedescendant', active.id);
    active.scrollIntoView({ block: 'nearest' });
  } else {
    schoolInput.removeAttribute('aria-activedescendant');
  }
}

async function searchSchools(page = 1) {
  clearTimeout(searchTimer);
  schoolRequest?.abort();
  const query = schoolInput.value.trim();
  const controller = new AbortController();
  schoolRequest = controller;
  openSchools();
  schoolStatus.textContent = query.length < 2 ? '학교 이름을 두 글자 이상 입력해 주세요.' : '학교를 검색하는 중이에요…';
  if (page === 1) {
    choices = [];
    schoolOptions.replaceChildren();
    markChoice(-1);
  }
  if (query.length < 2) return;

  try {
    const data = await request('schools', { q: query, page }, controller.signal);
    if (controller.signal.aborted) return;
    choices.push(...data.schools);
    schoolStatus.textContent = choices.length ? '' : '검색 결과가 없어요. 학교 이름을 다시 확인해 주세요.';
    if (data.narrowSearch) schoolStatus.textContent = '학교 이름을 더 자세히 입력하면 결과를 좁힐 수 있어요.';
    schoolOptions.replaceChildren();
    choices.forEach((school, index) => {
      const option = element('li');
      option.id = 'school-option-' + index;
      option.setAttribute('role', 'option');
      option.append(element('strong', '', school.name));
      if (school.location) option.append(element('small', '', school.location));
      option.addEventListener('click', () => selectSchool(school));
      schoolOptions.append(option);
    });
    if (data.hasMore) {
      const more = element('li', '', '학교 더 보기');
      more.id = 'school-option-more';
      more.setAttribute('role', 'option');
      more.addEventListener('click', () => searchSchools(page + 1));
      schoolOptions.append(more);
    }
    markChoice(-1);
  } catch (error) {
    if (controller.signal.aborted) return;
    schoolStatus.textContent = error instanceof TypeError ? '학교 조회 서버에 연결하지 못했어요.' : error.message;
  }
}

schoolInput.addEventListener('input', event => {
  const hadSchool = Boolean(currentSchool);
  currentSchool = undefined;
  closeSchools();
  if (hadSchool) loadMeals();
  if (!event.isComposing && schoolInput.value.trim().length >= 2) {
    searchTimer = setTimeout(searchSchools, 300);
  }
});
schoolInput.addEventListener('compositionend', () => {
  clearTimeout(searchTimer);
  if (schoolInput.value.trim().length >= 2) searchTimer = setTimeout(searchSchools, 300);
});
schoolInput.addEventListener('keydown', event => {
  if (event.isComposing || event.keyCode === 229) return;
  if (event.key === 'Escape') closeSchools();
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    if (schoolResults.hidden) {
      searchSchools();
      return;
    }
    const count = schoolOptions.childElementCount;
    if (!count) return;
    const direction = event.key === 'ArrowDown' ? 1 : -1;
    markChoice(activeChoice < 0 && direction < 0 ? count - 1 : (activeChoice + direction + count) % count);
  }
  if (event.key === 'Enter') {
    event.preventDefault();
    if (!schoolResults.hidden && activeChoice >= 0) schoolOptions.children[activeChoice]?.click();
    else if (currentSchool) loadMeals();
    else searchSchools();
  }
});
get('school-search').addEventListener('click', () => {
  schoolInput.focus();
  searchSchools();
});
document.addEventListener('click', event => {
  if (!event.target.closest('.school-field')) closeSchools();
}, { capture: true });
form.addEventListener('focusout', event => {
  if (event.relatedTarget && !event.relatedTarget.closest('.school-field')) closeSchools();
});
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!currentSchool) {
    schoolInput.focus();
    searchSchools();
  }
  loadMeals();
});

function stepDate(offset) {
  const date = new Date((checkedDate() || seoulToday()) + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + offset);
  if (date.getUTCFullYear() < 1 || date.getUTCFullYear() > 9999) return;
  dateInput.value = date.toISOString().slice(0, 10);
  loadMeals();
}

get('previous').addEventListener('click', () => stepDate(-1));
get('next').addEventListener('click', () => stepDate(1));
get('today').addEventListener('click', () => {
  dateInput.value = seoulToday();
  loadMeals();
});
dateInput.addEventListener('change', loadMeals);

const allergens = get('allergens');
allergenNames.forEach((name, code) => {
  if (!code) return;
  const button = element('button');
  button.type = 'button';
  button.setAttribute('aria-pressed', 'false');
  if (code === 18) button.title = '조개류 (굴, 전복, 홍합 포함)';
  button.append(element('span', '', String(code)), document.createTextNode(name));
  button.addEventListener('click', () => {
    if (highlights.has(code)) highlights.delete(code);
    else highlights.add(code);
    button.setAttribute('aria-pressed', String(highlights.has(code)));
    renderMeals();
  });
  allergens.append(button);
});

dateInput.value = seoulToday();
renderMeals();
