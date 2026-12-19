"use strict";

const endpoint = "https://open.neis.go.kr/hub/mealServiceDietInfo";
const allergenNames = [
  "", "난류", "우유", "메밀", "땅콩", "대두", "밀", "고등어", "게", "새우",
  "돼지고기", "복숭아", "토마토", "아황산류", "호두", "닭고기", "쇠고기",
  "오징어", "조개류(굴, 전복, 홍합 포함)", "잣",
];
const seoulDate = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit",
});
const fullDate = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "UTC", dateStyle: "full",
});

const form = document.querySelector("#date-form");
const input = document.querySelector("#meal-date");
const previous = document.querySelector("#previous");
const next = document.querySelector("#next");
const resultsTitle = document.querySelector("#results-title");
const resultsDate = document.querySelector("#results-date");
const announcement = document.querySelector("#announcement");
const meals = document.querySelector("#meals");
const template = document.querySelector("#meal-template");
let activeRequest;

function todayInKorea() {
  const parts = Object.fromEntries(seoulDate.formatToParts().map(({ type, value }) => [type, value]));
  return [parts.year, parts.month, parts.day].join("-");
}

function lines(value) {
  return (value ?? "").split(/<br\s*\/?>|\r?\n/i).map((line) => line.trim()).filter(Boolean);
}

function renderDish(line) {
  const item = document.createElement("li");
  const name = document.createElement("span");
  name.className = "dish-name";
  const suffix = line.match(/\s*\((\d{1,2}(?:\.\d{1,2})*\.?)\)$/)
    ?? line.match(/\s*(?<!\d)(\d{1,2}(?:\.\d{1,2})*\.)$/);
  const codes = suffix?.[1].split(".").filter(Boolean).map(Number);
  if (suffix && suffix.index > 0 && codes.every((code) => allergenNames[code])) {
    name.textContent = line.slice(0, suffix.index);
    const allergens = document.createElement("span");
    allergens.className = "allergens";
    allergens.textContent = [...new Set(codes)].map((code) => allergenNames[code]).join(" · ");
    allergens.setAttribute("aria-label", "알레르기 유발 식재료: " + allergens.textContent);
    item.append(name, allergens);
  } else {
    name.textContent = line;
    item.append(name);
  }
  return item;
}

function renderDetails(title, value) {
  const entries = lines(value);
  if (!entries.length) return null;

  const details = document.createElement("details");
  const summary = document.createElement("summary");
  summary.textContent = title;
  const list = document.createElement("ul");
  list.className = "detail-list";
  for (const entry of entries) {
    const item = document.createElement("li");
    item.textContent = entry;
    list.append(item);
  }
  details.append(summary, list);
  return details;
}

function renderMeal(row) {
  const card = template.content.firstElementChild.cloneNode(true);
  card.dataset.meal = row.MMEAL_SC_CODE;
  card.querySelector("h3").textContent = row.MMEAL_SC_NM;
  card.querySelector(".meal-icon").textContent = row.MMEAL_SC_CODE === "3" ? "☾" : "☀";
  card.querySelector(".calories").textContent = (row.CAL_INFO ?? "").replace(/kcal/i, "kcal");

  const dishes = lines(row.DDISH_NM);
  card.querySelector(".dishes").append(...(dishes.length ? dishes : ["등록된 메뉴가 없습니다."]).map(renderDish));

  const details = [
    renderDetails("영양정보", row.NTR_INFO),
    renderDetails("원산지", row.ORPLC_INFO),
  ].filter(Boolean);
  card.querySelector(".meal-details").append(...details);
  return card;
}

function showMessage(message, retry) {
  const card = document.createElement("div");
  card.className = "message";
  const text = document.createElement("p");
  text.textContent = message;
  card.append(text);
  if (retry) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "primary";
    button.textContent = "다시 조회";
    button.addEventListener("click", retry);
    card.append(button);
  }
  meals.replaceChildren(card);
  announcement.textContent = message;
}

async function getMeals(date, lunchOnly, signal) {
  const day = date.replaceAll("-", "");
  const query = new URLSearchParams({
    Type: "json",
    pIndex: "1",
    pSize: "5",
    ATPT_OFCDC_SC_CODE: "C10",
    SD_SCHUL_CODE: "7150107",
    MLSV_YMD: day,
  });
  if (lunchOnly) query.set("MMEAL_SC_CODE", "2");
  const response = await fetch(endpoint + "?" + query, { signal });
  if (!response.ok) throw new Error("NEIS HTTP " + response.status);

  const data = await response.json();
  if (data.RESULT?.CODE === "INFO-200") return [];
  const rows = data.mealServiceDietInfo?.find((section) => Array.isArray(section.row))?.row;
  if (!rows) throw new Error(data.RESULT?.CODE ?? "Unexpected NEIS response");

  return rows
    .filter((row) => row.MLSV_YMD === day && row.SD_SCHUL_CODE === "7150107" && row.ATPT_OFCDC_SC_CODE === "C10")
    .sort((a, b) => Number(a.MMEAL_SC_CODE) - Number(b.MMEAL_SC_CODE));
}

function updateDateButtons() {
  previous.disabled = input.value === input.min;
  next.disabled = input.value === input.max;
}

async function lookup(date, lunchOnly = false) {
  activeRequest?.abort();
  const request = new AbortController();
  activeRequest = request;
  resultsTitle.textContent = lunchOnly ? "오늘 점심" : "급식 메뉴";
  resultsDate.dateTime = date;
  resultsDate.textContent = fullDate.format(new Date(date + "T00:00:00Z"));
  meals.setAttribute("aria-busy", "true");
  showMessage("급식 정보를 불러오는 중입니다.");

  try {
    const signal = AbortSignal.any([request.signal, AbortSignal.timeout(10000)]);
    const rows = await getMeals(date, lunchOnly, signal);
    if (activeRequest !== request) return;
    if (rows.length) {
      meals.replaceChildren(...rows.map(renderMeal));
      announcement.textContent = rows.map((row) => row.MMEAL_SC_NM).join(", ") + " 식단을 불러왔습니다.";
    } else {
      showMessage(lunchOnly ? "오늘 등록된 점심 식단이 없습니다." : "이 날짜에 등록된 급식 정보가 없습니다.");
    }
  } catch {
    if (activeRequest === request) {
      showMessage("급식 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.", () => lookup(date, lunchOnly));
    }
  } finally {
    if (activeRequest === request) meals.setAttribute("aria-busy", "false");
  }
}

function moveDate(offset) {
  const selected = new Date((input.value || todayInKorea()) + "T00:00:00Z");
  selected.setUTCDate(selected.getUTCDate() + offset);
  const year = selected.getUTCFullYear();
  if (year < 1 || year > 9999 || !Number.isFinite(year)) return;
  chooseDate(selected.toISOString().slice(0, 10));
}

function chooseDate(date, lunchOnly = false) {
  input.value = date;
  updateDateButtons();
  lookup(date, lunchOnly);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  lookup(input.value);
});
input.addEventListener("input", updateDateButtons);
previous.addEventListener("click", () => moveDate(-1));
next.addEventListener("click", () => moveDate(1));
function showTodayLunch() {
  chooseDate(todayInKorea(), true);
}

document.querySelector("#today").addEventListener("click", showTodayLunch);
showTodayLunch();
