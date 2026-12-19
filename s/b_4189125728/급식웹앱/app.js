const SCHOOL = { officeCode: "C10", schoolCode: "7150107", name: "부산중앙고등학교" };

const API_URL = "https://open.neis.go.kr/hub/mealServiceDietInfo";
const MEAL_TYPES = [
  { code: "1", name: "조식" },
  { code: "2", name: "중식" },
  { code: "3", name: "석식" }
];
// 나이스 급식식단정보의 알레르기 번호와 식재료명
const ALLERGY_NAMES = {
  "1": "난류", "2": "우유", "3": "메밀", "4": "땅콩", "5": "대두",
  "6": "밀", "7": "고등어", "8": "게", "9": "새우", "10": "돼지고기",
  "11": "복숭아", "12": "토마토", "13": "아황산류", "14": "호두",
  "15": "닭고기", "16": "쇠고기", "17": "오징어", "18": "조개류", "19": "잣"
};
const TIME_ZONE = "Asia/Seoul";
const REFRESH_INTERVAL = 5 * 60 * 1000;
// 아래 문자열은 localStorage 항목 이름일 뿐, 실제 인증키가 아닙니다.
const KEY_STORAGE_NAME = "icecream.neis.apiKey";

const schoolName = document.querySelector("#school-name");
const dateElement = document.querySelector("#today");
const statusElement = document.querySelector("#status");
const mealContainer = document.querySelector("#meals");
const refreshButton = document.querySelector("#refresh");
const liveSource = document.querySelector("#live-source");
const sampleSource = document.querySelector("#sample-source");
const allergyNote = document.querySelector("#allergy-note");
const keyForm = document.querySelector("#key-form");
const keyInput = document.querySelector("#api-key");
const removeKeyButton = document.querySelector("#remove-key");
const keyStatus = document.querySelector("#key-status");

schoolName.textContent = SCHOOL.name;
document.title = "아이스크림 | " + SCHOOL.name;

function getToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(now);
  const get = type => parts.find(part => part.type === type).value;
  const iso = `${get("year")}-${get("month")}-${get("day")}`;
  return {
    key: iso.replaceAll("-", ""),
    iso,
    label: new Intl.DateTimeFormat("ko-KR", {
      timeZone: TIME_ZONE, year: "numeric", month: "long", day: "numeric", weekday: "long"
    }).format(now)
  };
}

function parseMenuItem(text) {
  // 맨 뒤의 숫자 괄호 또는 점으로 이어진 코드만 알레르기 정보로 분리합니다.
  // 앞쪽의 괄호 및 메뉴 이름 속 숫자는 원문 그대로 둡니다.
  const match = text.match(/\s*\(\s*(\d+(?:\s*\.\s*\d+)*\s*\.?)\s*\)$/)
    ?? text.match(/(?<![\d.])\d+(?:\s*\.\s*\d+)+\s*\.?$/)
    ?? text.match(/(?<![\d.])\d+\s*\.$/);
  if (!match) return { name: text, allergies: [] };

  const name = text.slice(0, match.index).trim();
  if (!name) return { name: text, allergies: [] };

  const codes = (match[1] ?? match[0]).match(/\d+/g);
  // 등록된 1~19 외의 번호도 누락하지 않고 미확인 코드로 표시합니다.
  const allergies = codes.map(code => ({
    code,
    name: ALLERGY_NAMES[code] ?? "미확인 코드"
  }));
  return { name, allergies };
}

function menuItems(value) {
  // 나이스의 <br/>, <br />, <BR> 및 줄바꿈을 메뉴 구분자로 처리합니다.
  return String(value ?? "").split(/<br\s*\/?>|\r\n?|\n/i)
    .map(item => item.trim()).filter(Boolean).map(parseMenuItem);
}

function setSampleMode(isSample) {
  liveSource.hidden = isSample;
  sampleSource.hidden = !isSample;
  allergyNote.hidden = isSample;
}

function renderMeals(rows = [], placeholder = "등록된 급식이 없습니다.", isSample = false) {
  mealContainer.replaceChildren();
  for (const meal of MEAL_TYPES) {
    const row = rows.find(item => String(item.MMEAL_SC_CODE) === meal.code || item.MMEAL_SC_NM === meal.name);
    const card = document.createElement("article");
    card.className = "meal-card";
    const header = document.createElement("div");
    header.className = "card-header";
    const heading = document.createElement("h2");
    heading.textContent = isSample ? meal.name + " · 예시 데이터" : meal.name;
    const calories = document.createElement("span");
    calories.className = "calories";
    calories.textContent = row?.CAL_INFO ? row.CAL_INFO : (row ? "칼로리 미등록" : "— kcal");
    header.append(heading, calories);
    card.append(header);

    const items = menuItems(row?.DDISH_NM);
    if (items.length) {
      const list = document.createElement("ul");
      list.className = "menu";
      for (const item of items) {
        const li = document.createElement("li");
        const menuName = document.createElement("span");
        menuName.className = "menu-name";
        menuName.textContent = item.name;
        li.append(menuName);

        if (item.allergies.length) {
          const tags = document.createElement("span");
          tags.className = "allergy-tags";
          tags.setAttribute("role", "group");
          tags.setAttribute("aria-label", "알레르기 유발 식재료");
          for (const allergy of item.allergies) {
            const tag = document.createElement("span");
            tag.className = "allergy-tag";
            tag.textContent = allergy.code + " " + allergy.name;
            tags.append(tag);
          }
          li.append(tags);
        }
        list.append(li);
      }
      card.append(list);
    } else {
      const message = document.createElement("p");
      message.className = "empty";
      message.textContent = row ? "등록된 메뉴가 없습니다." : placeholder;
      card.append(message);
    }
    mealContainer.append(card);
  }
}

function getStoredApiKey() {
  try {
    return (localStorage.getItem(KEY_STORAGE_NAME) ?? "").trim();
  } catch {
    // 저장소 사용이 막힌 브라우저에서도 인증키 없이 조회합니다.
    return "";
  }
}

function updateKeyStatus(message) {
  keyStatus.classList.remove("error");
  keyStatus.textContent = message ?? (getStoredApiKey()
    ? "인증키 저장됨 · 나이스 조회에 사용 중"
    : "저장된 인증키 없음 · 인증키 없이 조회 중");
}

function saveApiKey(event) {
  event.preventDefault();
  const value = keyInput.value.trim();
  if (!value) {
    keyStatus.textContent = "인증키를 입력해 주세요. 삭제하려면 키 삭제 버튼을 이용해 주세요.";
    keyStatus.classList.add("error");
    return;
  }
  try {
    localStorage.setItem(KEY_STORAGE_NAME, value);
    keyInput.value = "";
    updateKeyStatus("인증키를 저장했습니다. 급식 정보를 다시 조회합니다.");
    refreshWithSettings();
  } catch {
    keyStatus.textContent = "브라우저 저장소를 사용할 수 없어 키를 저장하지 못했습니다.";
    keyStatus.classList.add("error");
  }
}

function removeApiKey() {
  try {
    localStorage.removeItem(KEY_STORAGE_NAME);
    keyInput.value = "";
    updateKeyStatus("인증키를 삭제했습니다. 이제 인증키 없이 조회합니다.");
    refreshWithSettings();
  } catch {
    keyStatus.textContent = "인증키를 삭제하지 못했습니다. 브라우저 저장소 설정을 확인해 주세요.";
    keyStatus.classList.add("error");
  }
}

async function fetchMeals(date, signal) {
  // 키가 저장되어 있으면 나이스 요청에만 KEY를 붙입니다. 없으면 공개 샘플 조회입니다.
  const url = new URL(API_URL);
  url.search = new URLSearchParams({
    Type: "json",
    pIndex: "1",
    pSize: "5",
    ATPT_OFCDC_SC_CODE: SCHOOL.officeCode,
    SD_SCHUL_CODE: SCHOOL.schoolCode,
    MLSV_YMD: date
  });
  const apiKey = getStoredApiKey();
  if (apiKey) url.searchParams.set("KEY", apiKey);
  const response = await fetch(url, {
    signal, cache: "no-store", credentials: "omit",
    referrerPolicy: "no-referrer", redirect: "error"
  });
  if (!response.ok) throw new Error("HTTP " + response.status);
  const data = await response.json();
  if (data.RESULT?.CODE === "INFO-200") return [];
  if (data.RESULT && data.RESULT.CODE !== "INFO-000") {
    throw new Error(data.RESULT.CODE + ": " + data.RESULT.MESSAGE);
  }
  const blocks = data.mealServiceDietInfo;
  if (!Array.isArray(blocks)) throw new Error("예상하지 못한 API 응답");
  const result = blocks.find(block => block.head)?.head?.find(item => item.RESULT)?.RESULT;
  if (result?.CODE === "INFO-200") return [];
  if (result && result.CODE !== "INFO-000") throw new Error(result.MESSAGE);
  const rows = blocks.find(block => Array.isArray(block.row))?.row;
  // 응답 형식 오류를 급식이 없는 날로 잘못 표시하지 않습니다.
  if (!rows) {
    const total = blocks.find(block => Array.isArray(block.head))?.head
      ?.find(item => item.list_total_count !== undefined)?.list_total_count;
    if (total !== undefined && Number(total) === 0) return [];
    throw new Error("급식 데이터 형식이 올바르지 않습니다.");
  }
  if (rows.some(row => !row || typeof row !== "object" || !row.MLSV_YMD)) {
    throw new Error("급식 데이터 형식이 올바르지 않습니다.");
  }
  return rows.filter(row => String(row.MLSV_YMD) === date);
}

let loading = false;
let displayedDate = "";
let refreshAfterLoad = false;

function refreshWithSettings() {
  if (loading) {
    // 기존 조회가 끝나면 저장된 최신 키를 사용하여 다시 요청합니다.
    refreshAfterLoad = true;
  } else {
    loadMeals();
  }
}

async function loadMeals() {
  if (loading) return;
  loading = true;
  const today = getToday();
  displayedDate = today.key;
  dateElement.dateTime = today.iso;
  dateElement.textContent = today.label;
  refreshButton.disabled = true;
  mealContainer.setAttribute("aria-busy", "true");
  statusElement.classList.remove("error");
  setSampleMode(false);
  statusElement.textContent = "급식 정보를 불러오는 중입니다.";
  renderMeals([], "불러오는 중…");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const rows = await fetchMeals(today.key, controller.signal);
    renderMeals(rows);
    const checkedAt = new Intl.DateTimeFormat("ko-KR", {
      timeZone: TIME_ZONE, hour: "numeric", minute: "2-digit"
    }).format(new Date());
    statusElement.textContent = rows.length
      ? `최종 조회 ${checkedAt}`
      : `오늘은 급식이 없어요 · 최종 조회 ${checkedAt}`;
  } catch (error) {
    // 요청 URL이나 API 오류 상세에 인증키가 포함될 수 있으므로 기록하지 않습니다.
    console.warn("급식 정보 조회 실패");
    setSampleMode(true);
    renderMeals(SAMPLE_MEALS, "등록된 예시 급식이 없습니다.", true);
    statusElement.textContent = "예시 데이터 · 급식 정보를 불러오지 못했습니다. 아래 식단은 실제 급식이 아닙니다.";
    statusElement.classList.add("error");
  } finally {
    clearTimeout(timeout);
    mealContainer.setAttribute("aria-busy", "false");
    refreshButton.disabled = false;
    loading = false;
    if (refreshAfterLoad || getToday().key !== displayedDate) {
      refreshAfterLoad = false;
      loadMeals();
    }
  }
}

keyForm.addEventListener("submit", saveApiKey);
removeKeyButton.addEventListener("click", removeApiKey);
window.addEventListener("storage", event => {
  if (event.key === KEY_STORAGE_NAME || event.key === null) {
    updateKeyStatus();
    refreshWithSettings();
  }
});
updateKeyStatus();
refreshButton.addEventListener("click", loadMeals);
window.addEventListener("online", loadMeals);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && getToday().key !== displayedDate) loadMeals();
});
setInterval(() => {
  if (!document.hidden) loadMeals();
}, REFRESH_INTERVAL);
setInterval(() => {
  if (getToday().key !== displayedDate) loadMeals();
}, 15000);

loadMeals();
