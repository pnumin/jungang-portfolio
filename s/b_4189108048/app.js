const SCHOOL = { officeCode: "C10", schoolCode: "7150107", name: "부산중앙고등학교" };

const API_URL = "https://open.neis.go.kr/hub/mealServiceDietInfo";
const MEALS = [
  { code: "1", name: "조식", icon: "☀" },
  { code: "2", name: "중식", icon: "🍚" },
  { code: "3", name: "석식", icon: "☾" },
];
const mealsElement = document.querySelector("#meals");
const statusElement = document.querySelector("#status");
const refreshButton = document.querySelector("#refresh");
const API_KEY_STORAGE = "neis.meal.apiKey";
const keyForm = document.querySelector("#api-key-form");
const keyInput = document.querySelector("#api-key");
const keyStatus = document.querySelector("#key-status");
let requestVersion = 0;
let activeController = null;

function getSavedApiKey() {
  try {
    return (localStorage.getItem(API_KEY_STORAGE) || "").trim();
  } catch {
    return "";
  }
}

function updateKeyStatus() {
  try {
    keyStatus.textContent = localStorage.getItem(API_KEY_STORAGE)
      ? "인증키가 이 브라우저에 저장되어 있습니다."
      : "저장된 인증키가 없습니다. 키 없이 조회합니다.";
  } catch {
    keyStatus.textContent = "브라우저 저장소를 사용할 수 없어 키 없이 조회합니다.";
  }
}

keyForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = keyInput.value.trim();
  if (!value) {
    keyStatus.textContent = "인증키를 입력해 주세요. 저장된 키를 지우려면 삭제를 눌러 주세요.";
    return;
  }
  try {
    localStorage.setItem(API_KEY_STORAGE, value);
  } catch {
    keyInput.value = "";
    keyStatus.textContent = "인증키를 저장하지 못했습니다. 브라우저의 저장소 설정을 확인해 주세요.";
    return;
  }
  keyInput.value = "";
  updateKeyStatus();
  loadMeals();
});

document.querySelector("#delete-api-key").addEventListener("click", () => {
  keyInput.value = "";
  try {
    localStorage.removeItem(API_KEY_STORAGE);
  } catch {
    keyStatus.textContent = "인증키를 삭제하지 못했습니다. 브라우저의 저장소 설정을 확인해 주세요.";
    return;
  }
  updateKeyStatus();
  loadMeals();
});

document.querySelector("#settings").addEventListener("toggle", (event) => {
  if (!event.currentTarget.open) keyInput.value = "";
});
window.addEventListener("storage", (event) => {
  if (event.key === ALLERGY_STORAGE || event.key === null) {
    selectedAllergens = readAllergies();
    syncAllergyControls();
    renderMeals(currentRows, currentPlaceholder, currentIsSample);
  }
  if (event.key === API_KEY_STORAGE || event.key === null) {
    keyInput.value = "";
    updateKeyStatus();
    loadMeals();
  }
});
updateKeyStatus();


let displayedDate = "";
let showingSample = false;
let selectedDate = koreanToday();
let followToday = true;
let currentRows = [];
let currentPlaceholder = "등록된 급식이 없습니다.";
let currentIsSample = false;
const ALLERGY_STORAGE = "neis.meal.allergens";
let selectedAllergens = readAllergies();
const allergyInputs = new Map();

function koreanToday() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date());
  const part = (type) => parts.find((entry) => entry.type === type).value;
  return `${part("year")}${part("month")}${part("day")}`;
}

function isoDate(date) {
  return `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}`;
}

function shiftDate(date, days) {
  const value = new Date(`${isoDate(date)}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10).replaceAll("-", "");
}

function isValidDate(date) {
  if (!/^\d{8}$/.test(date) || date < "19000101" || date > "21001231") return false;
  const value = new Date(`${isoDate(date)}T12:00:00Z`);
  return !Number.isNaN(value.getTime()) && value.toISOString().slice(0, 10) === isoDate(date);
}

function weekMonday(date) {
  const weekday = new Date(`${isoDate(date)}T12:00:00Z`).getUTCDay();
  return shiftDate(date, -((weekday + 6) % 7));
}

function effectiveDate() {
  return followToday ? koreanToday() : selectedDate;
}

function showDate(date) {
  const element = document.querySelector("#today");
  element.dateTime = isoDate(date);
  element.textContent = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul", year: "numeric", month: "long", day: "numeric", weekday: "long",
  }).format(new Date(`${isoDate(date)}T12:00:00+09:00`));
  document.querySelector("#meal-date").value = isoDate(date);
  document.querySelector("#meal-title-label").textContent = date === koreanToday() ? "오늘의 급식" : "선택한 날의 급식";
  document.querySelector("#previous-date").disabled = date === "19000101";
  document.querySelector("#next-date").disabled = date === "21001231";
  renderWeek(date);
}

function renderWeek(date) {
  const monday = weekMonday(date);
  const weekdays = ["월", "화", "수", "목", "금", "토", "일"];
  const container = document.querySelector("#week-days");
  if (!container.children.length) {
    weekdays.forEach(() => {
      const button = document.createElement("button");
      button.type = "button";
      button.addEventListener("click", () => setSelectedDate(button.dataset.date));
      container.append(button);
    });
  }
  weekdays.forEach((name, index) => {
    const day = shiftDate(monday, index);
    const button = container.children[index];
    button.dataset.date = day;
    button.textContent = `${name} ${Number(day.slice(6, 8))}`;
    button.className = `week-day${index >= 5 ? " weekend" : ""}${day === date ? " selected" : ""}`;
    button.disabled = !isValidDate(day);
    button.setAttribute("aria-label", `${isoDate(day)} ${name}요일${day === koreanToday() ? ", 오늘" : ""}`);
    button.setAttribute("aria-pressed", String(day === date));
    if (day === koreanToday()) button.setAttribute("aria-current", "date");
    else button.removeAttribute("aria-current");
  });
  const label = monday === weekMonday(koreanToday()) ? "이번 주" : "선택한 주";
  document.querySelector("#week-label").textContent = `${label} · ${isoDate(monday)} ~ ${isoDate(shiftDate(monday, 6))}`;
}

function setSelectedDate(date) {
  if (!isValidDate(date)) return;
  selectedDate = date;
  followToday = date === koreanToday();
  showingSample = false;
  showDate(date);
  // Clear the previous date immediately, before the new response arrives.
  renderMeals([], "급식을 불러오는 중입니다.");
  loadMeals();
}

function setupDateControls() {
  document.querySelector("#previous-date").addEventListener("click", () => setSelectedDate(shiftDate(effectiveDate(), -1)));
  document.querySelector("#next-date").addEventListener("click", () => setSelectedDate(shiftDate(effectiveDate(), 1)));
  document.querySelector("#go-today").addEventListener("click", () => setSelectedDate(koreanToday()));
  document.querySelector("#meal-date").addEventListener("change", (event) => {
    const date = event.currentTarget.value.replaceAll("-", "");
    if (isValidDate(date)) setSelectedDate(date);
    else showDate(effectiveDate());
  });
  document.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const target = event.target;
    if (target?.isContentEditable || target?.closest?.("input, textarea, select, [role='textbox'], [role='slider']")) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    setSelectedDate(shiftDate(effectiveDate(), event.key === "ArrowLeft" ? -1 : 1));
  });
}

function readAllergies() {
  try {
    const values = JSON.parse(localStorage.getItem(ALLERGY_STORAGE) || "[]");
    return new Set(Array.isArray(values) ? values.filter((value) => Number.isInteger(value) && value >= 1 && value <= 19) : []);
  } catch {
    return new Set();
  }
}

function syncAllergyControls() {
  for (const [code, input] of allergyInputs) input.checked = selectedAllergens.has(code);
  document.querySelector("#allergy-status").textContent = selectedAllergens.size
    ? `${selectedAllergens.size}개 선택 · 해당 번호가 있는 메뉴에 ⚠ 표시를 붙입니다.`
    : "선택한 알레르기가 없습니다.";
}

function setupAllergyControls() {
  const container = document.querySelector("#allergy-options");
  for (const [number, name] of Object.entries(ALLERGENS)) {
    const code = Number(number);
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = number;
    input.addEventListener("change", () => {
      if (input.checked) selectedAllergens.add(code);
      else selectedAllergens.delete(code);
      syncAllergyControls();
      try {
        localStorage.setItem(ALLERGY_STORAGE, JSON.stringify([...selectedAllergens].sort((a, b) => a - b)));
      } catch {
        document.querySelector("#allergy-status").textContent = "브라우저에 저장하지 못해 현재 화면에만 적용합니다.";
      }
      renderMeals(currentRows, currentPlaceholder, currentIsSample);
    });
    const text = document.createElement("span");
    text.textContent = `${number} ${name}`;
    label.append(input, text);
    container.append(label);
    allergyInputs.set(code, input);
  }
  syncAllergyControls();
}

// Convert the API's <br/> separators to individual menu lines.
// Display every value with textContent so API content cannot insert live HTML.
function menuLines(value) {
  return String(value || "").split(/<br\s*\/?\s*>|\r?\n/gi).map((line) => {
    const parsed = new DOMParser().parseFromString(line, "text/html");
    return (parsed.body.textContent || "").trim();
  }).filter(Boolean);
}

// NEIS allergy numbers are preserved as readable labels beside each menu.
const ALLERGENS = Object.freeze({
  1: "난류", 2: "우유", 3: "메밀", 4: "땅콩", 5: "대두",
  6: "밀", 7: "고등어", 8: "게", 9: "새우", 10: "돼지고기",
  11: "복숭아", 12: "토마토", 13: "아황산류", 14: "호두",
  15: "닭고기", 16: "쇠고기", 17: "오징어", 18: "조개류", 19: "잣",
});

function parseMenu(line) {
  let name = line.trim();
  const numbers = [];
  // Accept (1.5.6), (1.5.6.), (1), or an unparenthesized 1.5.6. suffix.
  // Only recognized allergy numbers at the end are separated from the name.
  while (true) {
    const match = name.match(/\s*(?:\(([\d.\s,]+)\)|((?:\d+\s*\.\s*)+\d*))\s*$/);
    if (!match) break;
    const codes = (match[1] ?? match[2]).split(/[.,\s]+/).filter(Boolean).map(Number);
    const remaining = name.slice(0, match.index).trim();
    if (!remaining || !codes.length || codes.some((code) => !ALLERGENS[code])) break;
    numbers.unshift(...codes);
    name = remaining;
  }
  return { name, allergens: [...new Set(numbers)] };
}

function renderMeals(rows = [], placeholder = "등록된 급식이 없습니다.", isSample = false) {
  currentRows = rows;
  currentPlaceholder = placeholder;
  currentIsSample = isSample;
  mealsElement.replaceChildren();
  for (const meal of MEALS) {
    const card = document.createElement("article");
    card.className = "meal-card";
    const header = document.createElement("header");
    const icon = document.createElement("span");
    icon.className = "meal-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = meal.icon;
    const title = document.createElement("h2");
    title.textContent = meal.name;
    header.append(icon, title);
    card.append(header);

    const matches = rows.filter((row) => String(row.MMEAL_SC_CODE) === meal.code);
    const lines = matches.flatMap((row) => menuLines(row.DDISH_NM));
    if (lines.length) {
      const list = document.createElement("ul");
      list.className = "menu";
      for (const line of lines) {
        const item = document.createElement("li");
        const menu = parseMenu(line);
        const name = document.createElement("span");
        name.className = "menu-name";
        name.textContent = menu.name;
        const flagged = menu.allergens.filter((code) => selectedAllergens.has(code));
        if (flagged.length) {
          item.classList.add("allergen-warning");
          const warning = document.createElement("span");
          warning.className = "allergen-alert";
          warning.textContent = "⚠";
          warning.setAttribute("role", "img");
          warning.setAttribute("aria-label", `선택한 알레르기 포함: ${flagged.map((code) => `${code} ${ALLERGENS[code]}`).join(", ")}`);
          item.append(warning);
        }
        item.append(name);
        if (menu.allergens.length) {
          const tags = document.createElement("span");
          tags.className = "allergen-tags";
          tags.setAttribute("role", "group");
          tags.setAttribute("aria-label", "알레르기 유발 식품");
          for (const code of menu.allergens) {
            const tag = document.createElement("span");
            tag.className = `allergen-tag${selectedAllergens.has(code) ? " is-selected" : ""}`;
            tag.textContent = `${code} ${ALLERGENS[code]}`;
            tags.append(tag);
          }
          item.append(tags);
        }
        list.append(item);
      }
      card.append(list);
    } else {
      const message = document.createElement("p");
      message.className = "placeholder";
      message.textContent = placeholder;
      card.append(message);
    }
    const calories = document.createElement("p");
    calories.className = "calories";
    const values = matches.map((row) => row.CAL_INFO).filter(Boolean);
    calories.textContent = `${isSample ? "예시 데이터 · " : ""}칼로리 · ${values.length ? values.join(" / ") : "정보 없음"}`;
    card.append(calories);
    const nutrition = document.createElement("details");
    nutrition.className = "nutrition";
    const summary = document.createElement("summary");
    summary.textContent = "영양 정보 보기";
    nutrition.append(summary);
    const nutritionLines = matches.flatMap((row) => menuLines(row.NTR_INFO));
    if (nutritionLines.length) {
      const list = document.createElement("ul");
      list.className = "nutrition-list";
      for (const line of nutritionLines) {
        const item = document.createElement("li");
        item.textContent = line;
        list.append(item);
      }
      nutrition.append(list);
    } else {
      const message = document.createElement("p");
      message.className = "nutrition-empty";
      message.textContent = "등록된 영양 정보가 없습니다.";
      nutrition.append(message);
    }
    card.append(nutrition);
    mealsElement.append(card);
  }
}

async function loadMeals() {
  const version = ++requestVersion;
  activeController?.abort();
  const controller = new AbortController();
  activeController = controller;
  selectedDate = effectiveDate();
  const date = selectedDate;
  const isToday = date === koreanToday();
  const emptyMessage = isToday ? "오늘은 급식이 없어요" : "선택한 날은 급식이 없어요";
  refreshButton.disabled = true;
  mealsElement.setAttribute("aria-busy", "true");
  statusElement.classList.remove("error");
  statusElement.textContent = showingSample
    ? "예시 데이터 · 선택한 날짜의 실제 급식 정보를 다시 확인하고 있어요."
    : "급식을 불러오고 있어요.";
  showDate(date);
  if (date !== displayedDate) {
    showingSample = false;
    displayedDate = date;
    renderMeals([], "급식을 불러오는 중입니다.");
    statusElement.textContent = "급식을 불러오고 있어요.";
  }
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const params = new URLSearchParams({
      Type: "json", pIndex: "1", pSize: "5",
      ATPT_OFCDC_SC_CODE: SCHOOL.officeCode,
      SD_SCHUL_CODE: SCHOOL.schoolCode,
      MLSV_YMD: date,
    });
    const apiKey = getSavedApiKey();
    if (apiKey) params.set("KEY", apiKey);
    const response = await fetch(`${API_URL}?${params}`, {
      signal: controller.signal, cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer",
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const blocks = data.mealServiceDietInfo;
    const result = data.RESULT || blocks?.flatMap((block) => block.head || []).find((head) => head.RESULT)?.RESULT;
    let rows = [];
    if (result?.CODE === "INFO-200") {
      rows = [];
    } else {
      if (result && result.CODE !== "INFO-000") throw new Error(result.CODE);
      const rowBlock = blocks?.find((block) => Array.isArray(block.row));
      if (!rowBlock) throw new Error("Unexpected API response");
      rows = rowBlock.row.filter((row) => row.MLSV_YMD === date);
    }
    // A late response may never overwrite the newly selected date.
    if (version !== requestVersion || effectiveDate() !== date) return;
    showingSample = false;
    renderMeals(rows, rows.length ? "등록된 급식이 없습니다." : emptyMessage);
    const updated = new Intl.DateTimeFormat("ko-KR", {
      timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit",
    }).format(new Date());
    statusElement.textContent = rows.length
      ? `${updated} 업데이트 · ${isToday ? "오늘의" : "선택한 날의"} 식단입니다.`
      : `${updated} 확인 · ${emptyMessage}`;
  } catch {
    // Never log a request URL or error object that might include the API key.
    if (version !== requestVersion || effectiveDate() !== date) return;
    showingSample = true;
    renderMeals(SAMPLE_MEALS, "", true);
    statusElement.classList.add("error");
    statusElement.textContent = "예시 데이터 · 인터넷 또는 API 연결 문제로 예시 식단을 표시합니다. 선택한 날짜의 실제 급식이 아닙니다. 새로고침하면 다시 조회합니다.";
  } finally {
    clearTimeout(timeout);
    if (version === requestVersion) {
      activeController = null;
      refreshButton.disabled = false;
      mealsElement.setAttribute("aria-busy", "false");
      if (effectiveDate() !== date) loadMeals();
    }
  }
}

document.querySelector("#school-name").textContent = SCHOOL.name;
document.title = `${SCHOOL.name} | 오늘의 급식`;
refreshButton.addEventListener("click", loadMeals);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) loadMeals();
});
setInterval(() => { if (!document.hidden) loadMeals(); }, 5 * 60 * 1000);
setupDateControls();
setupAllergyControls();
loadMeals();
