const SCHOOL = { officeCode: "C10", schoolCode: "7150107", name: "부산중앙고등학교" };

const API_URL = "https://open.neis.go.kr/hub/mealServiceDietInfo";
const API_KEY_STORAGE = "neis-api-key";
const ALLERGY_STORAGE = "meal-allergy-codes";
const SCHOOL_TIME_ZONE = "Asia/Seoul";
const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"];
const schoolDateParts = new Intl.DateTimeFormat("ko-KR", {
  timeZone: SCHOOL_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const dateLabel = new Intl.DateTimeFormat("ko-KR", { timeZone: "UTC", dateStyle: "full" });
const MEALS = [
  { code: "1", name: "조식", icon: "🌅" },
  { code: "2", name: "중식", icon: "🍛" },
  { code: "3", name: "석식", icon: "🌙" },
];
const ALLERGEN_NAMES = {
  1: "난류",
  2: "우유",
  3: "메밀",
  4: "땅콩",
  5: "대두",
  6: "밀",
  7: "고등어",
  8: "게",
  9: "새우",
  10: "돼지고기",
  11: "복숭아",
  12: "토마토",
  13: "아황산류",
  14: "호두",
  15: "닭고기",
  16: "쇠고기",
  17: "오징어",
  18: "조개류",
  19: "잣",
};

const dateDisplay = document.querySelector("#selected-date");
const datePicker = document.querySelector("#meal-date");
const previousDay = document.querySelector("#previous-day");
const nextDay = document.querySelector("#next-day");
const weekDays = document.querySelector("#week-days");
const refreshButton = document.querySelector("#refresh");
const status = document.querySelector("#status");
const mealCards = document.querySelector("#meal-cards");
const cardTemplate = document.querySelector("#meal-card-template");
const neisSource = document.querySelector("#neis-source");
const sampleSource = document.querySelector("#sample-source");
const apiKeyForm = document.querySelector("#api-key-form");
const apiKeyInput = document.querySelector("#api-key");
const removeApiKeyButton = document.querySelector("#remove-api-key");
const settingsStatus = document.querySelector("#settings-status");
const allergyOptions = document.querySelector("#allergy-options");
const allergyStorageStatus = document.querySelector("#allergy-storage-status");
const selectedAllergens = readSelectedAllergens();
let knownToday = getToday();
let selectedDate = knownToday;
let activeMealRequest;

document.querySelector("#school-name").textContent = SCHOOL.name;
document.title = `${SCHOOL.name} 급식`;

function readSelectedAllergens() {
  try {
    const saved = JSON.parse(localStorage.getItem(ALLERGY_STORAGE) ?? "[]");
    if (Array.isArray(saved)) {
      return new Set(saved.filter((code) => typeof code === "string" && Object.hasOwn(ALLERGEN_NAMES, code)));
    }
  } catch {
    // The current page can still use selections when storage is unavailable.
  }
  return new Set();
}

function updateDishHighlight(dish) {
  const matches = dish.dataset.allergenCodes.split(".").some((code) => selectedAllergens.has(code));
  dish.classList.toggle("allergen-match", matches);
}

function renderAllergyOptions() {
  for (const [code, name] of Object.entries(ALLERGEN_NAMES)) {
    const option = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = selectedAllergens.has(code);
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) {
        selectedAllergens.add(code);
      } else {
        selectedAllergens.delete(code);
      }

      try {
        localStorage.setItem(ALLERGY_STORAGE, JSON.stringify([...selectedAllergens]));
        allergyStorageStatus.textContent = "";
      } catch {
        allergyStorageStatus.textContent = "이 브라우저에 알레르기 선택을 저장할 수 없어요.";
      }

      mealCards.querySelectorAll("[data-allergen-codes]").forEach(updateDishHighlight);
    });

    option.append(checkbox, `${code} ${name}`);
    allergyOptions.append(option);
  }
}

function readApiKey() {
  try {
    return localStorage.getItem(API_KEY_STORAGE) ?? "";
  } catch {
    return "";
  }
}

function updateApiKey(value) {
  try {
    if (value) {
      localStorage.setItem(API_KEY_STORAGE, value);
    } else {
      localStorage.removeItem(API_KEY_STORAGE);
    }
  } catch {
    settingsStatus.textContent = "이 브라우저에서 인증키 저장소에 접근할 수 없어요.";
    return;
  }

  apiKeyInput.value = "";
  apiKeyInput.placeholder = value ? "인증키 저장됨" : "인증키 입력";
  settingsStatus.textContent = value ? "이 브라우저에 인증키를 저장했어요." : "저장된 인증키를 삭제했어요.";
  loadMeals();
}

function getToday() {
  const parts = schoolDateParts.formatToParts(new Date());
  const { year, month, day } = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${year.padStart(4, "0")}-${month}-${day}`;
}

function shiftDate(date, days) {
  const utcDate = new Date(`${date}T00:00:00Z`);
  utcDate.setUTCDate(utcDate.getUTCDate() + days);
  return utcDate.toISOString().split("T")[0];
}

function isSelectableDate(date) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) && date >= datePicker.min && date <= datePicker.max;
}

function selectDate(date) {
  if (!isSelectableDate(date) || date === selectedDate) {
    datePicker.value = selectedDate;
    return;
  }
  knownToday = getToday();
  selectedDate = date;
  loadMeals();
}

const weekButtons = WEEKDAYS.map((weekday, index) => {
  const button = document.createElement("button");
  button.type = "button";
  if (index >= 5) button.className = "weekend";
  const dayNumber = document.createElement("span");
  dayNumber.className = "week-day-number";
  button.append(weekday, dayNumber);
  button.addEventListener("click", () => selectDate(button.dataset.date));
  weekDays.append(button);
  return { button, dayNumber };
});

function showSelectedDate(today) {
  const date = new Date(`${selectedDate}T00:00:00Z`);
  const mondayOffset = (date.getUTCDay() + 6) % 7;
  dateDisplay.dateTime = selectedDate;
  dateDisplay.textContent = dateLabel.format(date);
  datePicker.value = selectedDate;
  previousDay.disabled = selectedDate === datePicker.min;
  nextDay.disabled = selectedDate === datePicker.max;

  weekButtons.forEach(({ button, dayNumber }, index) => {
    const day = shiftDate(selectedDate, index - mondayOffset);
    const utcDay = new Date(`${day}T00:00:00Z`);
    button.dataset.date = day;
    button.disabled = !isSelectableDate(day);
    button.setAttribute("aria-label", dateLabel.format(utcDay));
    button.setAttribute("aria-pressed", String(day === selectedDate));
    button.setAttribute("aria-current", day === today ? "date" : "false");
    dayNumber.textContent = `${utcDay.getUTCMonth() + 1}/${utcDay.getUTCDate()}`;
  });
}

async function fetchMeals(date, signal) {
  const url = new URL(API_URL);
  url.search = new URLSearchParams({
    Type: "json",
    ATPT_OFCDC_SC_CODE: SCHOOL.officeCode,
    SD_SCHUL_CODE: SCHOOL.schoolCode,
    MLSV_YMD: date.replaceAll("-", ""),
  });
  const apiKey = readApiKey();
  if (apiKey) url.searchParams.set("KEY", apiKey);

  const response = await fetch(url, { cache: "no-store", signal });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const data = await response.json();
  if (data.RESULT?.CODE === "INFO-200") return [];

  const rows = data.mealServiceDietInfo?.find((section) => Array.isArray(section.row))?.row;
  if (!rows) throw new Error(data.RESULT?.MESSAGE ?? "Unexpected NEIS response");
  return rows;
}

function renderDish(dish) {
  const item = document.createElement("li");
  // NEIS sends both parenthesized codes and bare dotted suffixes.
  const suffix = dish.match(/\(\s*(\d{1,2}(?:\s*\.\s*\d{1,2})*\.?)\s*\)$/)
    ?? dish.match(/(?<![\d.])(\d{1,2}(?:\s*\.\s*\d{1,2})+\.?|\d{1,2}\.)$/);
  if (!suffix || !dish.slice(0, suffix.index).trim()) {
    item.textContent = dish;
    return item;
  }

  const name = document.createElement("span");
  name.textContent = dish.slice(0, suffix.index).trimEnd();

  const tags = document.createElement("span");
  tags.className = "allergen-tags";
  tags.setAttribute("role", "group");
  tags.setAttribute("aria-label", "알레르기 정보");

  const codes = suffix[1].match(/\d+/g);
  for (const code of codes) {
    const tag = document.createElement("span");
    tag.className = "allergen-tag";
    const label = ALLERGEN_NAMES[Number(code)];
    tag.textContent = label ? `${code} ${label}` : code;
    tags.append(tag);
  }

  const warning = document.createElement("span");
  warning.className = "allergen-warning";
  warning.textContent = "⚠️ 내 알레르기";
  item.dataset.allergenCodes = codes.map((code) => String(Number(code))).join(".");
  item.append(name, warning, tags);
  updateDishHighlight(item);
  return item;
}

function splitNeisLines(value) {
  return (value ?? "")
    .split(/<br\s*\/?>|\r?\n/gi)
    .map((line) => line.trim())
    .filter(Boolean);
}

function renderNutrition(nutrition) {
  const details = document.createElement("details");
  details.className = "nutrition";
  const summary = document.createElement("summary");
  summary.textContent = "영양 정보 보기";
  details.append(summary);

  const lines = splitNeisLines(nutrition);
  if (lines.length === 0) {
    const note = document.createElement("p");
    note.className = "meal-note";
    note.textContent = "등록된 영양 정보가 없어요.";
    details.append(note);
    return details;
  }

  const list = document.createElement("ul");
  for (const line of lines) {
    const item = document.createElement("li");
    item.textContent = line;
    list.append(item);
  }
  details.append(list);
  return details;
}

function renderMenu(body, row, unavailableMessage) {
  const dishes = splitNeisLines(row?.DDISH_NM);

  if (dishes.length) {
    const list = document.createElement("ul");
    list.className = "menu-list";
    list.setAttribute("role", "list");
    for (const dish of dishes) {
      list.append(renderDish(dish));
    }
    body.append(list);
  } else {
    const note = document.createElement("p");
    note.className = "meal-note";
    note.textContent = unavailableMessage;
    body.append(note);
  }

  if (row) {
    const calories = document.createElement("p");
    calories.className = "calories";
    const icon = document.createElement("span");
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "🔥 ";
    calories.append(icon, `칼로리 ${row.CAL_INFO?.trim() || "정보 없음"}`);
    body.append(calories, renderNutrition(row.NTR_INFO));
  }
}

function renderCards(rows, unavailableMessage) {
  const cards = MEALS.map((meal) => {
    const card = cardTemplate.content.cloneNode(true);
    card.querySelector("h2").textContent = meal.name;
    card.querySelector(".meal-icon").textContent = meal.icon;
    const row = rows.find((entry) => String(entry.MMEAL_SC_CODE) === meal.code);
    renderMenu(card.querySelector(".meal-body"), row, unavailableMessage);
    return card;
  });
  mealCards.replaceChildren(...cards);
}

async function loadMeals() {
  activeMealRequest?.abort();
  const request = new AbortController();
  activeMealRequest = request;
  const timeout = setTimeout(() => request.abort(), 12000);
  const date = selectedDate;
  const today = getToday();
  showSelectedDate(today);
  refreshButton.disabled = true;
  mealCards.setAttribute("aria-busy", "true");
  neisSource.hidden = false;
  sampleSource.hidden = true;
  status.textContent = "나이스에서 식단을 불러오는 중입니다.";
  renderCards([], "식단 확인 중…");

  try {
    const rows = await fetchMeals(date, request.signal);
    if (activeMealRequest !== request) return;
    if (rows.length === 0) {
      mealCards.replaceChildren();
      status.textContent = date === today ? "오늘은 급식이 없어요" : "선택한 날짜에는 급식이 없어요";
    } else {
      renderCards(rows, "등록된 식단이 없어요.");
      status.textContent = "";
    }
  } catch {
    if (activeMealRequest !== request) return;
    renderCards(SAMPLE_MEALS, "등록된 식단이 없어요.");
    const sampleLabel = document.createElement("strong");
    sampleLabel.textContent = "예시 데이터";
    status.replaceChildren(sampleLabel, " · 나이스 급식 정보를 불러오지 못했어요.");
    neisSource.hidden = true;
    sampleSource.hidden = false;
  } finally {
    clearTimeout(timeout);
    if (activeMealRequest === request) {
      activeMealRequest = undefined;
      mealCards.setAttribute("aria-busy", "false");
      refreshButton.disabled = false;
    }
  }
}

apiKeyForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = apiKeyInput.value.trim();
  if (!value) {
    settingsStatus.textContent = "인증키를 입력해 주세요.";
    apiKeyInput.focus();
    return;
  }
  updateApiKey(value);
});
removeApiKeyButton.addEventListener("click", () => updateApiKey(""));
if (readApiKey()) apiKeyInput.placeholder = "인증키 저장됨";

previousDay.addEventListener("click", () => selectDate(shiftDate(selectedDate, -1)));
nextDay.addEventListener("click", () => selectDate(shiftDate(selectedDate, 1)));
datePicker.addEventListener("change", () => selectDate(datePicker.value));
document.querySelector("#go-to-today").addEventListener("click", () => selectDate(getToday()));
document.addEventListener("keydown", (event) => {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.target.closest?.("input, textarea, select, [contenteditable]")) return;
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  selectDate(shiftDate(selectedDate, event.key === "ArrowLeft" ? -1 : 1));
});

refreshButton.addEventListener("click", loadMeals);
renderAllergyOptions();
loadMeals();
setInterval(() => {
  if (document.hidden || activeMealRequest) return;
  const today = getToday();
  if (selectedDate === knownToday) selectedDate = today;
  knownToday = today;
  loadMeals();
}, 5 * 60 * 1000);
