const SCHOOL = { officeCode: "C10", schoolCode: "7150107", name: "부산중앙고등학교" };
const API_URL = "https://open.neis.go.kr/hub/mealServiceDietInfo";
const KEY_STORAGE_NAME = "busan-jungang.neis-api-key";
const ALLERGY_STORAGE_NAME = "busan-jungang.allergens";
const ALLERGENS = [
  null, "난류", "우유", "메밀", "땅콩", "대두", "밀", "고등어", "게", "새우",
  "돼지고기", "복숭아", "토마토", "아황산류", "호두", "닭고기", "쇠고기", "오징어", "조개류", "잣",
];
const dateFormatter = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "long",
  day: "numeric",
  weekday: "long",
});
const datePartsFormatter = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const today = document.querySelector("#today");
const dateInput = document.querySelector("#meal-date");
const previousDate = document.querySelector("#previous-date");
const nextDate = document.querySelector("#next-date");
const goToday = document.querySelector("#go-today");
const weekDays = document.querySelector("#week-days");
const menuTitle = document.querySelector("#menu-title");
const refresh = document.querySelector("#refresh");
const status = document.querySelector("#status");
const source = document.querySelector("#meal-source");
const meals = document.querySelector("#meals");
const cards = document.querySelectorAll("[data-meal]");
const settingsForm = document.querySelector("#api-settings");
const keyInput = document.querySelector("#api-key");
const saveKey = document.querySelector("#save-key");
const removeKey = document.querySelector("#remove-key");
const keyStatus = document.querySelector("#key-status");
const allergyOptions = document.querySelector("#allergy-options");
const allergyStatus = document.querySelector("#allergy-status");

let selectedDate = getSchoolToday();
let activeRequest;
let displayedMeals = [];
const selectedAllergens = new Set();
let apiKey = "";
try {
  apiKey = localStorage.getItem(KEY_STORAGE_NAME)?.trim() ?? "";
  keyStatus.textContent = apiKey ? "이 브라우저에 저장된 키를 사용합니다." : "저장된 키가 없습니다.";
} catch {
  keyStatus.textContent = "이 브라우저의 저장소에 접근할 수 없습니다.";
}
try {
  const stored = JSON.parse(localStorage.getItem(ALLERGY_STORAGE_NAME) ?? "[]");
  if (Array.isArray(stored)) {
    for (const code of stored) {
      if (Number.isInteger(code) && ALLERGENS[code]) selectedAllergens.add(code);
    }
  }
} catch {
  allergyStatus.textContent = "저장된 알레르기 선택을 불러올 수 없습니다.";
}

ALLERGENS.slice(1).forEach((name, index) => {
  const code = index + 1;
  const label = document.createElement("label");
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = selectedAllergens.has(code);
  checkbox.addEventListener("change", () => {
    if (checkbox.checked) selectedAllergens.add(code);
    else selectedAllergens.delete(code);
    try {
      localStorage.setItem(ALLERGY_STORAGE_NAME, JSON.stringify([...selectedAllergens]));
      allergyStatus.textContent = "";
    } catch {
      allergyStatus.textContent = "이 브라우저에 알레르기 선택을 저장할 수 없습니다.";
    }
    if (!activeRequest) renderMeals(displayedMeals);
  });
  label.append(checkbox, `${code} ${name}`);
  allergyOptions.append(label);
});

document.querySelector("#school-name").textContent = SCHOOL.name;
document.title = `${SCHOOL.name} 오늘의 급식`;

const weekButtons = Array.from("월화수목금토일", (label, index) => {
  const button = document.createElement("button");
  button.type = "button";
  if (index >= 5) button.className = "weekend";
  const dayNumber = document.createElement("span");
  button.append(label, dayNumber);
  button.addEventListener("click", () => selectDate(button.dataset.date));
  weekDays.append(button);
  return { button, dayNumber };
});

function getSchoolToday() {
  const parts = Object.fromEntries(datePartsFormatter.formatToParts(new Date())
    .map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function shiftDate(date, days) {
  const shifted = new Date(`${date}T00:00:00Z`);
  shifted.setUTCDate(shifted.getUTCDate() + days);
  return shifted.toISOString().split("T")[0];
}

function isSupportedDate(date) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= "0001-01-01" && date <= "9999-12-31";
}

function selectDate(date) {
  if (!isSupportedDate(date) || date === selectedDate) return;
  selectedDate = date;
  loadMeals();
}

function renderDate(date, isToday) {
  const selectedDay = new Date(`${date}T00:00:00Z`);
  const daysSinceMonday = (selectedDay.getUTCDay() + 6) % 7;
  today.textContent = dateFormatter.format(selectedDay);
  today.dateTime = date;
  dateInput.value = date;
  previousDate.disabled = !isSupportedDate(shiftDate(date, -1));
  nextDate.disabled = !isSupportedDate(shiftDate(date, 1));
  menuTitle.textContent = isToday ? "오늘 식단" : `${selectedDay.getUTCMonth() + 1}월 ${selectedDay.getUTCDate()}일 식단`;

  weekButtons.forEach(({ button, dayNumber }, index) => {
    const day = shiftDate(date, index - daysSinceMonday);
    const supported = isSupportedDate(day);
    button.disabled = !supported;
    button.dataset.date = day;
    button.setAttribute("aria-pressed", String(day === date));
    button.setAttribute("aria-label", supported ? dateFormatter.format(new Date(`${day}T00:00:00Z`)) : "선택할 수 없는 날짜");
    dayNumber.textContent = supported ? String(Number(day.slice(-2))) : "–";
  });
}

function paragraph(className, text) {
  const element = document.createElement("p");
  element.className = className;
  element.textContent = text;
  return element;
}

function splitMealLines(text) {
  return (text ?? "").split(/<br\s*\/?\s*>|\r\n?|\n/i)
    .map((line) => line.trim()).filter(Boolean);
}

function renderNutrition(value, open) {
  const details = document.createElement("details");
  details.className = "nutrition";
  details.open = open;
  const summary = document.createElement("summary");
  summary.textContent = "영양 정보 보기";
  details.append(summary);

  const nutrients = splitMealLines(value);
  if (!nutrients.length) {
    details.append(paragraph("note", "등록된 영양 정보가 없습니다."));
    return details;
  }

  const list = document.createElement("ul");
  for (const nutrient of nutrients) {
    const item = document.createElement("li");
    item.textContent = nutrient;
    list.append(item);
  }
  details.append(list);
  return details;
}

function parseDish(dish) {
  const suffix = dish.match(/\(\s*(\d+(?:\s*\.\s*\d+)*\.?)\s*\)$/)
    ?? dish.match(/(?<![\d.])(\d+(?:\s*\.\s*\d+)+\.?|\d+\.)$/);
  if (!suffix) return { name: dish, codes: [] };

  const name = dish.slice(0, suffix.index).trimEnd();
  const codes = suffix[1].match(/\d+/g).map(Number);
  if (!name || codes.some((code) => !ALLERGENS[code])) {
    return { name: dish, codes: [] };
  }
  return { name, codes };
}

function renderMeals(rows) {
  displayedMeals = rows;
  for (const card of cards) {
    const content = card.querySelector(".meal-content");
    const row = rows.find((meal) => String(meal.MMEAL_SC_CODE) === card.dataset.meal);
    if (!row) {
      content.replaceChildren(paragraph("note", "등록된 식단이 없습니다."));
      continue;
    }

    const dishes = splitMealLines(row.DDISH_NM);
    const menu = document.createElement("ul");
    menu.className = "menu";
    for (const dish of dishes) {
      const { name, codes } = parseDish(dish);
      const item = document.createElement("li");
      const dishName = document.createElement("span");
      dishName.className = "dish-name";
      dishName.textContent = name;
      if (codes.some((code) => selectedAllergens.has(code))) {
        item.className = "dish-warning";
        const warning = document.createElement("span");
        warning.setAttribute("role", "img");
        warning.setAttribute("aria-label", "선택한 알레르기 포함");
        warning.textContent = "⚠️";
        dishName.prepend(warning, " ");
      }
      item.append(dishName);
      for (const code of codes) {
        const tag = document.createElement("span");
        tag.className = selectedAllergens.has(code) ? "allergen-tag is-match" : "allergen-tag";
        tag.textContent = `${code} ${ALLERGENS[code]}`;
        item.append(" ", tag);
      }
      menu.append(item);
    }
    const calorieInfo = row.CAL_INFO?.trim();
    content.replaceChildren(
      dishes.length ? menu : paragraph("note", "등록된 메뉴가 없습니다."),
      paragraph("calories", calorieInfo ? `칼로리 · ${calorieInfo}` : "칼로리 정보 없음"),
      renderNutrition(row.NTR_INFO, content.querySelector(".nutrition")?.open ?? false),
    );
  }
}

async function loadMeals() {
  activeRequest?.abort();
  const request = new AbortController();
  activeRequest = request;
  const date = selectedDate;
  const isToday = date === getSchoolToday();
  renderDate(date, isToday);

  const url = new URL(API_URL);
  url.search = new URLSearchParams({
    Type: "json",
    ATPT_OFCDC_SC_CODE: SCHOOL.officeCode,
    SD_SCHUL_CODE: SCHOOL.schoolCode,
    MLSV_YMD: date.replaceAll("-", ""),
  });
  if (apiKey) url.searchParams.set("KEY", apiKey);

  refresh.disabled = true;
  saveKey.disabled = true;
  removeKey.disabled = true;
  meals.setAttribute("aria-busy", "true");
  status.textContent = "급식 정보를 불러오는 중입니다.";
  for (const card of cards) card.querySelector(".meal-content").replaceChildren();

  const timeout = setTimeout(() => request.abort(), 10000);
  try {
    const response = await fetch(url, { cache: "no-store", signal: request.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    if (activeRequest !== request) return;
    const sections = data.mealServiceDietInfo ?? [];
    const result = data.RESULT ?? sections.find((section) => section.head)?.head
      .find((entry) => entry.RESULT)?.RESULT;
    const rows = result?.CODE === "INFO-200" ? [] : sections
      .find((section) => Array.isArray(section.row))?.row;
    if (!rows || (result && !["INFO-000", "INFO-200"].includes(result.CODE))) {
      throw new Error(result?.CODE ?? "Unexpected API response");
    }
    renderMeals(rows);
    status.textContent = rows.length ? "" : isToday ? "오늘은 급식이 없어요" : "선택한 날짜에는 급식이 없어요";
    source.hidden = false;
  } catch {
    if (activeRequest !== request) return;
    renderMeals(SAMPLE_MEALS);
    status.textContent = "예시 데이터 · 나이스 급식 정보를 불러오지 못해 예시 식단을 표시합니다.";
    source.hidden = true;
  } finally {
    clearTimeout(timeout);
    if (activeRequest === request) {
      activeRequest = undefined;
      meals.setAttribute("aria-busy", "false");
      refresh.disabled = false;
      saveKey.disabled = false;
      removeKey.disabled = !apiKey;
    }
  }
}

settingsForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (saveKey.disabled) return;
  const enteredKey = keyInput.value.trim();
  if (!enteredKey) {
    keyStatus.textContent = "저장할 인증키를 입력해 주세요.";
    return;
  }

  try {
    localStorage.setItem(KEY_STORAGE_NAME, enteredKey);
  } catch {
    keyStatus.textContent = "브라우저에 인증키를 저장할 수 없습니다.";
    return;
  }

  apiKey = enteredKey;
  keyInput.value = "";
  keyStatus.textContent = "이 브라우저에 인증키를 저장했습니다.";
  loadMeals();
});

removeKey.addEventListener("click", () => {
  try {
    localStorage.removeItem(KEY_STORAGE_NAME);
  } catch {
    keyStatus.textContent = "저장된 인증키를 삭제할 수 없습니다.";
    return;
  }

  apiKey = "";
  keyInput.value = "";
  keyStatus.textContent = "저장된 키를 삭제했습니다.";
  loadMeals();
});

refresh.addEventListener("click", loadMeals);
previousDate.addEventListener("click", () => selectDate(shiftDate(selectedDate, -1)));
nextDate.addEventListener("click", () => selectDate(shiftDate(selectedDate, 1)));
dateInput.addEventListener("change", () => {
  if (dateInput.validity.valid && dateInput.value) selectDate(dateInput.value);
  dateInput.value = selectedDate;
});
goToday.addEventListener("click", () => selectDate(getSchoolToday()));
document.addEventListener("keydown", (event) => {
  if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.target.closest?.("input, textarea, select") || event.target.isContentEditable) return;
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  selectDate(shiftDate(selectedDate, event.key === "ArrowLeft" ? -1 : 1));
});
loadMeals();
