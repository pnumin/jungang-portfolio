const SCHOOL = { officeCode: "C10", schoolCode: "7150107", name: "부산중앙고등학교" };

const ENDPOINT = "https://open.neis.go.kr/hub/mealServiceDietInfo";
const TIME_ZONE = "Asia/Seoul";
const dateLabel = document.querySelector("#today");
const mealGrid = document.querySelector("#meals");
const cards = [...mealGrid.querySelectorAll("[data-meal]")];
const status = document.querySelector("#status");

document.querySelector("#school-name").textContent = SCHOOL.name;
document.title = `오늘의 급식 | ${SCHOOL.name}`;

function getSchoolDate(now) {
  const parts = new Intl.DateTimeFormat("en", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const { year, month, day } = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );
  return `${year}-${month}-${day}`;
}

async function fetchMeals(date) {
  const url = new URL(ENDPOINT);
  url.search = new URLSearchParams({
    Type: "json",
    pIndex: "1",
    pSize: "3",
    ATPT_OFCDC_SC_CODE: SCHOOL.officeCode,
    SD_SCHUL_CODE: SCHOOL.schoolCode,
    MLSV_YMD: date.replaceAll("-", ""),
  });
  const response = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const data = await response.json();
  const sections = data.mealServiceDietInfo ?? [];
  const result = data.RESULT ?? sections.find((section) => section.head)
    ?.head.find((entry) => entry.RESULT)?.RESULT;
  if (result?.CODE === "INFO-200") return [];
  if (result?.CODE !== "INFO-000") {
    throw new Error(result?.CODE ?? "Invalid NEIS response");
  }
  const rows = sections.find((section) => Array.isArray(section.row))?.row;
  if (!rows) throw new Error("Missing meal rows");
  return rows;
}

function renderMeal(card, meal, emptyMessage = "등록된 식단이 없습니다.") {
  const details = card.querySelector(".meal-details");
  details.replaceChildren();
  const message = document.createElement("p");
  if (!meal) {
    message.textContent = emptyMessage;
    details.append(message);
    return;
  }

  const dishes = (meal.DDISH_NM ?? "").split(/<br\s*\/?\s*>|\r?\n/i)
    .map((dish) => dish.trim())
    .filter(Boolean);
  if (dishes.length) {
    const menu = document.createElement("ul");
    for (const dish of dishes) {
      const item = document.createElement("li");
      item.textContent = dish;
      menu.append(item);
    }
    details.append(menu);
  }
  message.textContent = `칼로리 ${meal.CAL_INFO?.trim() || "정보 없음"}`;
  details.append(message);
}

async function loadToday() {
  const now = new Date();
  const date = getSchoolDate(now);
  dateLabel.dateTime = date;
  dateLabel.textContent = new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "full",
    timeZone: TIME_ZONE,
  }).format(now);

  try {
    const meals = await fetchMeals(date);
    const byCode = new Map(meals.map((meal) => [String(meal.MMEAL_SC_CODE), meal]));
    for (const card of cards) renderMeal(card, byCode.get(card.dataset.meal));
    status.textContent = "";
  } catch (error) {
    console.error("나이스 급식 조회 오류", error);
    for (const card of cards) renderMeal(card, null, "조회할 수 없습니다.");
    status.textContent = "나이스 식단을 불러오지 못했습니다. 잠시 후 새로고침해 주세요.";
  } finally {
    mealGrid.setAttribute("aria-busy", "false");
  }
}

loadToday();
