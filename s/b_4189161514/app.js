const SCHOOL = { officeCode: "C10", schoolCode: "7150107", name: "부산중앙고등학교" };

const API_URL = "https://open.neis.go.kr/hub/mealServiceDietInfo";
const KEY_STORAGE_NAME = "geubsigi.neisApiKey";
const ALLERGY_STORAGE_NAME = "geubsigi.allergens";
const MEALS = [
  { code: "1", name: "조식", emoji: "🌤️" },
  { code: "2", name: "중식", emoji: "🍚" },
  { code: "3", name: "석식", emoji: "🌙" },
];
const ALLERGENS = [
  "", "난류", "우유", "메밀", "땅콩", "대두", "밀", "고등어", "게", "새우",
  "돼지고기", "복숭아", "토마토", "아황산류", "호두", "닭고기", "쇠고기", "오징어",
  "조개류", "잣",
];
const dateFormatter = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "UTC",
  year: "numeric",
  month: "long",
  day: "numeric",
  weekday: "long",
});
const dateCodeFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const weekdays = ["월", "화", "수", "목", "금", "토", "일"];

const status = document.querySelector("#status");
const meals = document.querySelector("#meals");
const mealDate = document.querySelector("#meal-date");
const datePicker = document.querySelector("#date-picker");
const previousDay = document.querySelector("#previous-day");
const nextDay = document.querySelector("#next-day");
const weekDays = document.querySelector("#week-days");
const allergyOptions = document.querySelector("#allergy-options");
const allergyStatus = document.querySelector("#allergy-status");
const keyInput = document.querySelector("#api-key");
const keyStatus = document.querySelector("#key-status");
let latestRequest = 0;
let currentDay = schoolToday();
let selectedDay = currentDay;
const selectedAllergies = readAllergies();
document.querySelector("#school-name").textContent = SCHOOL.name;
document.title = `급식이 · ${SCHOOL.name}`;

// 날짜 선택은 UTC 자정으로 계산하고, '오늘'만 학교가 있는 한국 시간으로 구합니다.
function schoolToday() {
  const parts = dateCodeFormatter.formatToParts(new Date())
    .filter((part) => part.type !== "literal").map((part) => [part.type, part.value]);
  const { year, month, day } = Object.fromEntries(parts);
  return new Date(`${year}-${month}-${day}T00:00:00Z`);
}

function shiftDay(date, count) {
  const shifted = new Date(date);
  shifted.setUTCDate(shifted.getUTCDate() + count);
  return shifted;
}

function isSupportedDay(date) {
  const year = date.getUTCFullYear();
  return year >= 1 && year <= 9999;
}

const weekButtons = weekdays.map((weekday, index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.classList.toggle("weekend", index >= 5);
  const dayNumber = document.createElement("span");
  button.append(weekday, dayNumber);
  button.addEventListener("click", () => {
    selectDay(new Date(`${button.value}T00:00:00Z`));
  });
  weekDays.append(button);
  return { button, dayNumber };
});

function selectDay(date) {
  if (!isSupportedDay(date)) return;

  const isoDate = date.toISOString().slice(0, 10);
  selectedDay = date;
  datePicker.value = isoDate;
  mealDate.dateTime = isoDate;
  mealDate.textContent = dateFormatter.format(date);
  previousDay.disabled = !isSupportedDay(shiftDay(date, -1));
  nextDay.disabled = !isSupportedDay(shiftDay(date, 1));

  const offset = (date.getUTCDay() + 6) % 7;
  weekButtons.forEach(({ button, dayNumber }, index) => {
    const day = shiftDay(date, index - offset);
    button.disabled = !isSupportedDay(day);
    button.value = button.disabled ? "" : day.toISOString().slice(0, 10);
    button.setAttribute("aria-label", dateFormatter.format(day));
    button.setAttribute("aria-pressed", String(index === offset));
    dayNumber.textContent = day.getUTCDate();
  });

  status.dataset.state = "";
  status.textContent = "급식 식단을 불러오는 중이에요…";
  meals.replaceChildren();
  loadMeals();
}

function readApiKey() {
  try {
    return localStorage.getItem(KEY_STORAGE_NAME) ?? "";
  } catch {
    return "";
  }
}

function readAllergies() {
  try {
    const saved = JSON.parse(localStorage.getItem(ALLERGY_STORAGE_NAME) ?? "[]");
    return new Set(Array.isArray(saved)
      ? saved.filter((code) => Number.isInteger(code) && code > 0 && code < ALLERGENS.length)
      : []);
  } catch {
    return new Set();
  }
}

function highlightAllergies() {
  for (const item of meals.querySelectorAll("[data-allergens]")) {
    const matches = item.dataset.allergens.split(" ").some((code) => selectedAllergies.has(Number(code)));
    item.classList.toggle("allergy-match", matches);
    item.querySelector(".allergy-warning").hidden = !matches;
  }
}

function updateApiKey(key) {
  try {
    if (key) {
      localStorage.setItem(KEY_STORAGE_NAME, key);
    } else {
      localStorage.removeItem(KEY_STORAGE_NAME);
    }
  } catch {
    keyStatus.textContent = "이 브라우저의 저장소에 접근할 수 없어요.";
    return;
  }

  keyInput.value = "";
  keyStatus.textContent = key
    ? "이 브라우저에 인증키를 저장했어요."
    : "인증키를 지웠어요. 키 없이 조회해요.";
  loadMeals();
}

async function fetchMeals(dateCode) {
  const url = new URL(API_URL);
  url.search = new URLSearchParams({
    Type: "json",
    ATPT_OFCDC_SC_CODE: SCHOOL.officeCode,
    SD_SCHUL_CODE: SCHOOL.schoolCode,
    MLSV_YMD: dateCode,
  });

  const key = readApiKey();
  if (key) url.searchParams.set("KEY", key);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);
  try {
    const response = await fetch(url, { cache: "no-store", signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const data = await response.json();
    const sections = data.mealServiceDietInfo;
    const result = data.RESULT ?? sections?.find((section) => section.head)
      ?.head.find((field) => field.RESULT)?.RESULT;

    if (result?.CODE === "INFO-200") return [];
    if (result && result.CODE !== "INFO-000") throw new Error(result.CODE);

    const rows = sections?.find((section) => Array.isArray(section.row))?.row;
    if (!rows || rows.some((row) => !row
      || !MEALS.some((meal) => meal.code === String(row.MMEAL_SC_CODE))
      || (row.DDISH_NM != null && typeof row.DDISH_NM !== "string"))) {
      throw new Error("급식 응답 형식 오류");
    }
    return rows;
  } finally {
    clearTimeout(timeout);
  }
}

function mealLines(text) {
  return typeof text === "string"
    ? text.split(/<br\s*\/?\s*>|\r?\n/gi).map((line) => line.trim()).filter(Boolean)
    : [];
}

function nutritionDetails(info) {
  const details = document.createElement("details");
  details.className = "nutrition";
  const summary = document.createElement("summary");
  summary.textContent = "영양 정보 보기";
  details.append(summary);

  const lines = mealLines(info);
  if (lines.length) {
    const list = document.createElement("ul");
    for (const line of lines) {
      const item = document.createElement("li");
      item.textContent = line;
      list.append(item);
    }
    details.append(list);
  } else {
    const message = document.createElement("p");
    message.textContent = "등록된 영양 정보가 없어요.";
    details.append(message);
  }
  return details;
}

function menuItem(line) {
  const item = document.createElement("li");
  // 나이스 식단은 괄호 안 번호 또는 점으로 끝나는 번호 목록을 붙일 수 있습니다.
  const suffix = line.match(/\(\s*(\d+(?:\s*\.\s*\d+)*\s*\.?)\s*\)$|(?<![\d.])(\d+(?:\s*\.\s*\d+)*\s*\.)$/);
  const codes = (suffix?.[1] ?? suffix?.[2])?.match(/\d+/g) ?? [];
  if (!codes.length || !codes.every((code) => ALLERGENS[Number(code)])) {
    item.textContent = line;
    return item;
  }

  item.textContent = line.slice(0, suffix.index).trimEnd();
  item.dataset.allergens = codes.join(" ");
  const warning = document.createElement("span");
  warning.className = "allergy-warning";
  warning.setAttribute("role", "img");
  warning.setAttribute("aria-label", "선택한 알레르기 포함");
  warning.textContent = "⚠";
  warning.hidden = true;
  item.prepend(warning);
  for (const code of new Set(codes)) {
    const tag = document.createElement("span");
    tag.className = "allergen";
    tag.textContent = `${code} ${ALLERGENS[Number(code)]}`;
    item.append(tag);
  }
  return item;
}

function mealCard(meal, row) {
  const card = document.createElement("section");
  card.className = "meal";
  card.dataset.meal = meal.code;

  const title = document.createElement("h2");
  const icon = document.createElement("span");
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = meal.emoji;
  title.append(icon, ` ${meal.name}`);
  card.append(title);

  if (!row) {
    const message = document.createElement("p");
    message.className = "meal-empty";
    message.textContent = "등록된 식단이 없어요.";
    card.append(message, nutritionDetails());
    return card;
  }

  const menu = document.createElement("ul");
  menu.className = "menu";
  for (const line of mealLines(row.DDISH_NM)) {
    menu.append(menuItem(line));
  }

  const calories = document.createElement("p");
  calories.className = "calories";
  calories.textContent = row.CAL_INFO ? `칼로리 · ${row.CAL_INFO}` : "칼로리 정보 없음";
  card.append(menu, calories, nutritionDetails(row.NTR_INFO));
  return card;
}

function renderMeals(rows, isSample, isToday = false) {
  status.replaceChildren();
  status.dataset.state = isSample ? "sample" : "";
  if (isSample) {
    const label = document.createElement("strong");
    label.className = "sample-label";
    label.textContent = "예시 데이터";
    status.append(label, "급식 정보를 불러오지 못했어요.");
  } else if (!rows.length) {
    status.textContent = isToday ? "오늘은 급식이 없어요" : "이날은 급식이 없어요";
  }

  const cards = rows.length ? MEALS.map((meal) => {
    const row = rows.find((entry) => String(entry.MMEAL_SC_CODE) === meal.code);
    const card = mealCard(meal, row);
    const previousDetails = meals.querySelector(`[data-meal="${meal.code}"] .nutrition`);
    card.querySelector(".nutrition").open = previousDetails?.open ?? false;
    return card;
  }) : [];
  meals.replaceChildren(...cards);
  highlightAllergies();
}

async function loadMeals() {
  const request = ++latestRequest;
  const dateCode = mealDate.dateTime.replaceAll("-", "");

  let rows;
  try {
    rows = await fetchMeals(dateCode);
  } catch {
    if (request !== latestRequest) return;
    if (typeof SAMPLE_MEALS !== "undefined") {
      renderMeals(SAMPLE_MEALS, true);
    } else {
      status.dataset.state = "";
      status.textContent = "급식 정보와 예시 파일을 불러오지 못했어요. 파일을 확인한 뒤 새로고침해 주세요.";
      meals.replaceChildren();
    }
    return;
  }
  if (request === latestRequest) renderMeals(rows, false, +selectedDay === +schoolToday());
}

document.querySelector("#key-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const key = keyInput.value.trim();
  if (key) {
    updateApiKey(key);
  } else {
    keyStatus.textContent = "인증키를 입력해 주세요.";
    keyInput.focus();
  }
});
document.querySelector("#remove-key").addEventListener("click", () => updateApiKey(""));
keyStatus.textContent = readApiKey()
  ? "이 브라우저에 저장된 인증키가 있어요."
  : "저장된 인증키가 없어요. 키 없이 조회해요.";

previousDay.addEventListener("click", () => {
  selectDay(shiftDay(selectedDay, -1));
});
nextDay.addEventListener("click", () => {
  selectDay(shiftDay(selectedDay, 1));
});
document.querySelector("#go-today").addEventListener("click", () => selectDay(schoolToday()));
datePicker.addEventListener("change", () => {
  if (datePicker.validity.valid && /^\d{4}-\d{2}-\d{2}$/.test(datePicker.value)) {
    selectDay(new Date(`${datePicker.value}T00:00:00Z`));
  } else {
    datePicker.value = mealDate.dateTime;
  }
});
document.addEventListener("keydown", (event) => {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey
    || event.target.closest?.("input, textarea, select, [contenteditable]")) return;
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  selectDay(shiftDay(selectedDay, event.key === "ArrowLeft" ? -1 : 1));
});

ALLERGENS.slice(1).forEach((name, index) => {
  const code = index + 1;
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = selectedAllergies.has(code);
  checkbox.addEventListener("change", () => {
    if (checkbox.checked) {
      selectedAllergies.add(code);
    } else {
      selectedAllergies.delete(code);
    }

    highlightAllergies();
    try {
      localStorage.setItem(ALLERGY_STORAGE_NAME, JSON.stringify([...selectedAllergies]));
      allergyStatus.textContent = "";
    } catch {
      allergyStatus.textContent = "선택을 저장할 수 없어요. 이 화면에서는 계속 적용돼요.";
    }
  });

  const label = document.createElement("label");
  label.append(checkbox, `${code} ${name}`);
  allergyOptions.append(label);
});

selectDay(selectedDay);
setInterval(() => {
  const today = schoolToday();
  const followToday = +selectedDay === +currentDay;
  const dayChanged = +today !== +currentDay;
  currentDay = today;
  if (dayChanged && followToday) {
    selectDay(today);
  } else {
    loadMeals();
  }
}, 5 * 60 * 1000);
