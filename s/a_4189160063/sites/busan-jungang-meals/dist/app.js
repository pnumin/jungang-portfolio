"use strict";

const endpoint = "https://open.neis.go.kr/hub/mealServiceDietInfo";
const allergyNames = [
  "", "난류", "우유", "메밀", "땅콩", "대두", "밀", "고등어", "게", "새우",
  "돼지고기", "복숭아", "토마토", "아황산류", "호두", "닭고기", "쇠고기",
  "오징어", "조개류", "잣"
];
const koreanDate = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "UTC", month: "long", day: "numeric", weekday: "long"
});
const seoulDate = new Intl.DateTimeFormat("en", {
  timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit"
});
const dates = document.querySelector("#dates");
const input = document.querySelector("#date-input");
const result = document.querySelector("#result");
const resultDate = document.querySelector("#result-date");
const announcement = document.querySelector("#announcement");
const previous = document.querySelector("#previous");
const next = document.querySelector("#next");

let chosenDate;
let calendarYear;
let calendarMonth;
let activeRequest;

function todayInSeoul() {
  const parts = Object.fromEntries(seoulDate.formatToParts().map(({ type, value }) => [type, value]));
  return [parts.year, parts.month, parts.day].join("-");
}

function utcDate(year, month, day) {
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  return date;
}

function monthKey(year, month) {
  return [String(year).padStart(4, "0"), String(month).padStart(2, "0")].join("-");
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function renderCalendar() {
  const year = calendarYear;
  const month = calendarMonth;
  const today = todayInSeoul();
  const firstWeekday = utcDate(year, month, 1).getUTCDay();
  const monthLength = utcDate(year, month + 1, 0).getUTCDate();
  document.querySelector("#month").textContent = year + "년 " + month + "월";
  previous.disabled = year === 1 && month === 1;
  next.disabled = year === 9999 && month === 12;
  dates.replaceChildren();

  for (let gap = 0; gap < firstWeekday; gap += 1) {
    const spacer = element("span");
    spacer.setAttribute("aria-hidden", "true");
    dates.append(spacer);
  }

  for (let day = 1; day <= monthLength; day += 1) {
    const key = monthKey(year, month) + "-" + String(day).padStart(2, "0");
    const weekday = (firstWeekday + day - 1) % 7;
    const button = element("button", "", String(day));
    button.type = "button";
    button.dataset.date = key;
    button.classList.toggle("sunday", weekday === 0);
    button.classList.toggle("saturday", weekday === 6);
    button.setAttribute("aria-label", koreanDate.format(utcDate(year, month, day)));
    button.setAttribute("aria-pressed", String(key === chosenDate));
    if (key === today) button.setAttribute("aria-current", "date");
    dates.append(button);
  }
}

function moveMonth(offset) {
  const firstDay = utcDate(calendarYear, calendarMonth + offset, 1);
  calendarYear = firstDay.getUTCFullYear();
  calendarMonth = firstDay.getUTCMonth() + 1;
  renderCalendar();
}

function lines(value) {
  return String(value ?? "").split(/<br\s*\/?>|\r?\n/iu).map(line => line.trim()).filter(Boolean);
}

function dishItem(dish) {
  const match = dish.match(/(?:\s+\((\d{1,2}(?:\.\d{1,2})*\.?)\)|(?<!\d)((?:\d{1,2}\.)+))$/u);
  const codes = (match?.[1] ?? match?.[2] ?? "").split(".").filter(Boolean).map(Number);
  if (!codes.length || codes.some(code => !allergyNames[code])) return element("li", "", dish);

  const item = element("li");
  item.append(
    element("span", "", dish.slice(0, match.index).trimEnd()),
    element("span", "allergens", "알레르기 · " + [...new Set(codes)].map(code => allergyNames[code]).join(", "))
  );
  return item;
}

function mealDetails(label, value) {
  const entries = lines(value);
  if (!entries.length) return null;
  const details = element("details");
  const list = element("ul");
  list.append(...entries.map(entry => element("li", "", entry)));
  details.append(element("summary", "", label), list);
  return details;
}

function mealCard(row) {
  const article = element("article", "meal");
  const title = element("div", "meal-title");
  title.append(element("h3", "", row.MMEAL_SC_NM || "식단"));
  if (row.CAL_INFO?.trim()) title.append(element("span", "calories", row.CAL_INFO.trim()));
  const dishes = lines(row.DDISH_NM);
  const list = element("ul", "dishes");
  list.append(...dishes.map(dishItem));
  article.append(title, dishes.length ? list : element("p", "", "등록된 메뉴가 없어요."));
  for (const details of [mealDetails("영양정보", row.NTR_INFO), mealDetails("원산지", row.ORPLC_INFO)]) {
    if (details) article.append(details);
  }
  return article;
}

function showMessage(title, description, canRetry = false) {
  const message = element("div", "placeholder");
  message.append(element("strong", "", title));
  if (description) message.append(element("span", "", description));
  if (canRetry) {
    const retry = element("button", "lookup", "다시 조회");
    retry.type = "button";
    retry.addEventListener("click", () => selectDate(chosenDate));
    message.append(retry);
  }
  result.replaceChildren(message);
  announcement.textContent = [title, description].filter(Boolean).join(" ");
}

async function selectDate(date) {
  const [year, month, day] = date.split("-").map(Number);
  chosenDate = date;
  input.value = date;
  if (year !== calendarYear || month !== calendarMonth) {
    calendarYear = year;
    calendarMonth = month;
    renderCalendar();
  } else {
    for (const button of dates.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(button.dataset.date === date));
    }
  }
  resultDate.textContent = koreanDate.format(utcDate(year, month, day)) + " · " + year + "년";

  activeRequest?.abort();
  const request = new AbortController();
  activeRequest = request;
  result.setAttribute("aria-busy", "true");
  showMessage("식단을 불러오는 중이에요.");

  const query = new URLSearchParams({
    Type: "json", pIndex: "1", pSize: "5",
    ATPT_OFCDC_SC_CODE: "C10", SD_SCHUL_CODE: "7150107", MLSV_YMD: date.replaceAll("-", "")
  });

  try {
    const response = await fetch(endpoint + "?" + query, {
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(12000)])
    });
    if (!response.ok) throw new Error("급식 API HTTP " + response.status);
    const payload = await response.json();
    if (request.signal.aborted) return;
    const sections = Array.isArray(payload.mealServiceDietInfo) ? payload.mealServiceDietInfo : [];
    const code = payload.RESULT?.CODE ??
      sections.flatMap(section => section.head ?? []).find(entry => entry.RESULT)?.RESULT.CODE;
    if (code && code !== "INFO-000" && code !== "INFO-200") throw new Error(code);
    const rows = sections.find(section => Array.isArray(section.row))?.row;
    if (code === "INFO-200" || (rows && !rows.length)) {
      showMessage("등록된 식단이 없어요.", "다른 날짜를 선택해 보세요.");
    } else if (rows?.length) {
      result.replaceChildren(...rows.map(mealCard));
      announcement.textContent = rows.map(row => row.MMEAL_SC_NM || "식단").join(", ") + " 조회 완료";
    } else {
      throw new Error("급식 API 응답 형식을 확인할 수 없습니다.");
    }
  } catch {
    if (request.signal.aborted) return;
    showMessage("식단을 불러오지 못했어요.", "인터넷 연결을 확인한 후 다시 조회해 주세요.", true);
  } finally {
    if (activeRequest === request) result.setAttribute("aria-busy", "false");
  }
}

previous.addEventListener("click", () => moveMonth(-1));
next.addEventListener("click", () => moveMonth(1));
document.querySelector("#today").addEventListener("click", () => selectDate(todayInSeoul()));
dates.addEventListener("click", event => {
  const date = event.target.closest("button")?.dataset.date;
  if (date) selectDate(date);
});
document.querySelector("#date-form").addEventListener("submit", event => {
  event.preventDefault();
  selectDate(input.value);
});

selectDate(todayInSeoul());
