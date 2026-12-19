"use strict";

const api = "https://open.neis.go.kr/hub/mealServiceDietInfo";
const dateInKorea = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit",
});
const weekdays = ["일", "월", "화", "수", "목", "금", "토"];
const allergyNames = [
  "난류", "우유", "메밀", "땅콩", "대두", "밀", "고등어", "게", "새우",
  "돼지고기", "복숭아", "토마토", "아황산류", "호두", "닭고기", "쇠고기",
  "오징어", "조개류(굴·전복·홍합 포함)", "잣",
];

const byId = (id) => document.getElementById(id);
const weekDays = byId("week-days");
const mealBody = byId("meal-body");
const mealTypes = byId("meal-types");
const allergySummary = byId("allergy-summary");
const weekCache = new Map();
let selected = koreanToday();
let mealType = "2";
let weekData = null;
let status = "loading";
let requestVersion = 0;

function koreanToday() {
  const parts = Object.fromEntries(dateInKorea.formatToParts(new Date()).map(({ type, value }) => [type, value]));
  return new Date(Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)));
}

function shiftDate(date, days) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

function dateKey(date) {
  return date.toISOString().slice(0, 10).replaceAll("-", "");
}

function mondayOf(date) {
  return shiftDate(date, -((date.getUTCDay() + 6) % 7));
}

function shortDate(date) {
  return `${date.getUTCMonth() + 1}.${String(date.getUTCDate()).padStart(2, "0")}`;
}

function fullDate(date) {
  return `${date.getUTCFullYear()}년 ${date.getUTCMonth() + 1}월 ${date.getUTCDate()}일 ${weekdays[date.getUTCDay()]}요일`;
}

function element(tag, className, content) {
  const item = document.createElement(tag);
  if (className) item.className = className;
  if (content) item.textContent = content;
  return item;
}

function button(label, className) {
  const item = element("button", className, label);
  item.type = "button";
  return item;
}

function renderWeek() {
  const start = mondayOf(selected);
  const end = shiftDate(start, 6);
  const endYear = start.getUTCFullYear() === end.getUTCFullYear() ? "" : `${end.getUTCFullYear()}.`;
  byId("week-range").textContent = `${start.getUTCFullYear()}.${shortDate(start)} – ${endYear}${shortDate(end)}`;
  const today = dateKey(koreanToday());
  const active = dateKey(selected);
  const focusedDate = weekDays.contains(document.activeElement) ? document.activeElement.dataset.date : null;
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = shiftDate(start, index);
    const key = dateKey(date);
    const item = button("", index >= 5 ? "day is-weekend" : "day");
    item.dataset.date = key;
    item.setAttribute("aria-pressed", String(key === active));
    if (key === today) item.setAttribute("aria-current", "date");
    const caption = key === today ? "오늘" : weekData ? (weekData.has(key) ? "급식 있음" : "급식 없음") : "";
    item.setAttribute("aria-label", [fullDate(date), caption].filter(Boolean).join(", "));
    item.append(
      element("span", "day-week", weekdays[date.getUTCDay()]),
      element("span", "day-number", String(date.getUTCDate())),
      element("span", "day-status", caption),
    );
    item.addEventListener("click", () => selectDate(date));
    return item;
  });
  weekDays.replaceChildren(...days);
  days.find((day) => day.dataset.date === focusedDate)?.focus({ preventScroll: true });
}

function parseDishes(text = "") {
  return String(text ?? "").split(/<br\s*\/?>|\r?\n/i).map((line) => {
    const dish = line.trim();
    // NEIS appends allergen codes in parentheses after a space. Keep suffixes such as 샐러드(10).
    const suffix = dish.match(/\s+\(([\d.]+)\)\s*$/);
    const codes = suffix ? [...new Set(suffix[1].split(".").map(Number))].filter(
      (code) => code > 0 && code <= allergyNames.length,
    ) : [];
    return { name: codes.length ? dish.slice(0, suffix.index).trim() : dish, codes };
  }).filter(({ name }) => name);
}

function renderAllergies(dishes) {
  const codes = [...new Set(dishes.flatMap((dish) => dish.codes))].sort((a, b) => a - b);
  allergySummary.replaceChildren(...codes.map((code) => element("li", "", `${code}. ${allergyNames[code - 1]}`)));
  allergySummary.hidden = !codes.length;
}

function showMessage(message, retry = false) {
  const state = element("div", "empty-state", message);
  if (retry) {
    const action = button("다시 불러오기", "today-button");
    action.addEventListener("click", () => selectDate(selected));
    state.append(action);
  }
  mealBody.replaceChildren(state);
  renderAllergies([]);
}

function renderMeal() {
  const key = dateKey(selected);
  byId("meal-title").textContent = key === dateKey(koreanToday()) ? "오늘의 식단" : "선택한 날의 식단";
  byId("meal-date").textContent = fullDate(selected);
  mealTypes.hidden = true;
  if (status === "loading") {
    showMessage("나이스에서 식단을 불러오는 중이에요.");
    return;
  }
  if (status === "error") {
    showMessage("나이스에서 식단을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.", true);
    return;
  }

  const meals = weekData.get(key) ?? [];
  if (!meals.length) {
    showMessage("이날 나이스에 등록된 급식이 없어요.");
    return;
  }

  const meal = meals.find((item) => item.MMEAL_SC_CODE === mealType)
    ?? meals.find((item) => item.MMEAL_SC_CODE === "2") ?? meals[0];
  const focusedType = mealTypes.contains(document.activeElement) ? document.activeElement.dataset.type : null;
  const options = meals.map((item) => {
    const option = button(item.MMEAL_SC_NM);
    option.dataset.type = item.MMEAL_SC_CODE;
    option.setAttribute("aria-pressed", String(item === meal));
    option.addEventListener("click", () => {
      mealType = item.MMEAL_SC_CODE;
      renderMeal();
    });
    return option;
  });
  mealTypes.replaceChildren(...options);
  mealTypes.hidden = false;
  options.find((option) => option.dataset.type === focusedType)?.focus({ preventScroll: true });

  const dishes = parseDishes(meal.DDISH_NM);
  if (!dishes.length) {
    showMessage("등록된 메뉴가 없어요.");
    return;
  }
  const list = element("ul", "menu-list");
  for (const { name, codes } of dishes) {
    const dish = element("li", "dish");
    dish.append(element("span", "dish-name", name));
    if (codes.length) {
      const badge = element("span", "dish-codes", codes.join(" · "));
      badge.setAttribute("aria-label", `알레르기 유발 식품: ${codes.map((code) => allergyNames[code - 1]).join(", ")}`);
      badge.title = badge.getAttribute("aria-label");
      dish.append(badge);
    }
    list.append(dish);
  }
  mealBody.replaceChildren(list);
  if (meal.CAL_INFO?.trim()) {
    const energy = element("p", "meal-energy");
    energy.append(element("span", "", "열량"), element("strong", "", meal.CAL_INFO.replace(/\s*kcal/i, " kcal")));
    mealBody.append(energy);
  }
  renderAllergies(dishes);
}

async function fetchMeals(dates) {
  const params = new URLSearchParams({
    Type: "json",
    pIndex: "1",
    pSize: "5",
    ATPT_OFCDC_SC_CODE: "C10",
    SD_SCHUL_CODE: "7150107",
    ...dates,
  });
  const response = await fetch(`${api}?${params}`, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`NEIS HTTP ${response.status}`);
  const data = await response.json();
  const sections = data.mealServiceDietInfo ?? [];
  const headers = sections.flatMap((section) => section.head ?? []);
  const code = data.RESULT?.CODE ?? headers.find((item) => item.RESULT)?.RESULT.CODE;
  if (code === "INFO-200") return { rows: [], total: 0 };
  const rows = sections.find((section) => Array.isArray(section.row))?.row;
  if (code !== "INFO-000" || !rows) throw new Error(`NEIS response ${code ?? "unknown"}`);
  const total = headers.find((item) => item.list_total_count != null)?.list_total_count ?? rows.length;
  return { rows, total };
}

async function fetchWeek(start) {
  const week = await fetchMeals({
    MLSV_FROM_YMD: dateKey(start),
    MLSV_TO_YMD: dateKey(shiftDate(start, 6)),
  });
  let rows = week.rows;
  // The keyless endpoint returns at most five rows, even when the week has more meals.
  if (week.total > rows.length) {
    const days = await Promise.all(Array.from({ length: 7 }, (_, offset) =>
      fetchMeals({ MLSV_YMD: dateKey(shiftDate(start, offset)) }),
    ));
    rows = days.flatMap((day) => day.rows);
  }
  const grouped = new Map();
  for (const meal of rows) {
    if (!grouped.has(meal.MLSV_YMD)) grouped.set(meal.MLSV_YMD, []);
    grouped.get(meal.MLSV_YMD).push(meal);
  }
  for (const meals of grouped.values()) {
    meals.sort((a, b) => Number(a.MMEAL_SC_CODE) - Number(b.MMEAL_SC_CODE));
  }
  return grouped;
}

async function selectDate(date) {
  selected = date;
  const version = ++requestVersion;
  const start = mondayOf(date);
  const key = dateKey(start);
  const cached = weekCache.get(key);
  const entry = cached && cached.expires > Date.now() ? cached : null;
  weekData = entry?.meals ?? null;
  status = entry ? "ready" : "loading";
  renderWeek();
  renderMeal();
  if (entry) return;

  try {
    const meals = await fetchWeek(start);
    if (version !== requestVersion) return;
    weekCache.set(key, { meals, expires: Date.now() + 5 * 60_000 });
    weekData = meals;
    status = "ready";
  } catch (error) {
    if (version !== requestVersion) return;
    console.warn("나이스 급식 조회 실패", error);
    status = "error";
  }
  renderWeek();
  renderMeal();
}

byId("allergy-guide").replaceChildren(...allergyNames.map((name) => element("li", "", name)));
byId("previous").addEventListener("click", () => selectDate(shiftDate(selected, -7)));
byId("next").addEventListener("click", () => selectDate(shiftDate(selected, 7)));
byId("today").addEventListener("click", () => selectDate(koreanToday()));
byId("hero-today").addEventListener("click", () => {
  mealType = "2";
  selectDate(koreanToday());
});
selectDate(selected);
