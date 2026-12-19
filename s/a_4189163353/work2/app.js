const form = document.querySelector('#meal-form')
const input = document.querySelector('#meal-date')
const status = document.querySelector('#status')
const heading = document.querySelector('#result-title')
const meals = document.querySelector('#meals')
const allergenGuide = document.querySelector('#allergens')
const shortcuts = [...document.querySelectorAll('[data-offset]')]
const allergens = [
  '난류', '우유', '메밀', '땅콩', '대두', '밀', '고등어', '게', '새우', '돼지고기',
  '복숭아', '토마토', '아황산류', '호두', '닭고기', '쇠고기', '오징어',
  '조개류(굴, 전복, 홍합 포함)', '잣',
]

const seoulDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul', dateStyle: 'short' })
const displayDate = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'UTC', month: 'long', day: 'numeric', weekday: 'long',
})

let currentRequest
let displayedDate

function dateAt(offset) {
  const today = seoulDate.format(new Date())
  const date = new Date(`${today}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + offset)
  return date.toISOString().slice(0, 10)
}

function element(tag, text, className) {
  const node = document.createElement(tag)
  if (text) node.textContent = text
  if (className) node.className = className
  return node
}

function list(items, className) {
  const node = element('ul', '', className)
  for (const item of items) node.append(element('li', item))
  return node
}

function details(label, items) {
  const node = element('details')
  node.append(element('summary', label), list(items, 'details-list'))
  return node
}

function mealCard(meal) {
  const card = element('article', '', 'meal-card')
  const header = element('header', '', 'meal-header')
  header.dataset.meal = meal.type
  header.append(element('h3', meal.name || '급식'))
  if (meal.calories) header.append(element('span', meal.calories, 'calories'))
  card.append(header)

  const menu = element('ul', '', 'dishes')
  for (const dish of meal.dishes) {
    const item = element('li')
    const match = dish.match(/^(.*?)\s+\(([1-9]\d?(?:\.[1-9]\d?)*)\)$/)
    if (match && match[2].split('.').every(code => Number(code) <= allergens.length)) {
      item.append(element('span', match[1]))
      const codes = element('span', match[2].replaceAll('.', ' · '), 'allergy-codes')
      codes.setAttribute('aria-label', `알레르기 번호 ${match[2].replaceAll('.', ', ')}`)
      item.append(codes)
    } else {
      item.textContent = dish
    }
    menu.append(item)
  }
  card.append(menu.children.length ? menu : element('p', '등록된 메뉴가 없습니다.', 'menu-empty'))
  if (meal.nutrition.length) card.append(details('영양 정보', meal.nutrition))
  if (meal.origin.length) card.append(details('원산지 정보', meal.origin))
  return card
}

function updateShortcuts() {
  for (const button of shortcuts) {
    button.setAttribute('aria-pressed', String(input.value === dateAt(Number(button.dataset.offset))))
  }
}

async function loadMeals() {
  currentRequest?.abort()
  const controller = new AbortController()
  currentRequest = controller
  const date = input.value
  displayedDate = date
  updateShortcuts()
  heading.textContent = `${date.slice(0, 4)}년 ${displayDate.format(new Date(date))} 식단`
  status.className = 'notice'
  status.textContent = '급식 정보를 불러오는 중입니다.'
  meals.replaceChildren()
  allergenGuide.hidden = true
  allergenGuide.open = false

  try {
    const response = await fetch(`/api/meals?date=${encodeURIComponent(date)}`, { signal: controller.signal })
    const data = await response.json()
    if (controller.signal.aborted) return
    if (!response.ok) throw new Error(data.error)
    if (data.meals.length === 0) {
      status.textContent = '이 날짜에 등록된 급식이 없습니다.'
      return
    }
    meals.replaceChildren(...data.meals.map(mealCard))
    allergenGuide.hidden = false
    status.className = 'visually-hidden'
    status.textContent = `급식 ${data.meals.length}건을 불러왔습니다.`
  } catch (error) {
    if (controller.signal.aborted) return
    status.className = 'notice error'
    status.textContent = error.message?.startsWith('나이스')
      ? error.message : '급식 정보를 불러오지 못했습니다. 잠시 후 다시 조회해 주세요.'
  }
}

for (const name of allergens) document.querySelector('#allergen-list').append(element('li', name))
form.addEventListener('submit', event => {
  event.preventDefault()
  loadMeals()
})
input.addEventListener('input', () => {
  updateShortcuts()
  if (input.value === displayedDate) return
  currentRequest?.abort()
  heading.textContent = '급식 식단'
  meals.replaceChildren()
  allergenGuide.hidden = true
  status.className = 'notice'
  status.textContent = '급식 조회 버튼을 눌러 선택한 날짜의 식단을 확인하세요.'
})
for (const button of shortcuts) {
  button.addEventListener('click', () => {
    input.value = dateAt(Number(button.dataset.offset))
    form.requestSubmit()
  })
}
input.value = dateAt(0)
form.requestSubmit()
