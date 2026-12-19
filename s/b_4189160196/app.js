"use strict";

const $ = (selector) => document.querySelector(selector);
const numberFormat = new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 2 });
const subjectTerms = {
  국어: "국어 국문 문예 문학 문헌 문창 한국어 언어 미디어",
  수학: "수학 통계 데이터 컴퓨터 소프트웨어 금융 경제 보험 인공지능",
  영어: "영어 영문 영미 통번역 국제 외국어 글로벌 무역",
  사회: "사회 행정 정치 법학 정책 복지 심리 경영 경제 미디어 인권",
  역사: "역사 사학 고고 문화재 문화유산 박물관 인문",
  물리: "물리 기계 전기 전자 반도체 우주 항공 에너지 광학",
  화학: "화학 화공 신소재 약학 제약 소재 환경 식품",
  생명과학: "생명 생물 바이오 의학 간호 약학 식품 동물 원예 농학 유전 수의",
  지구과학: "지구 지질 대기 기상 해양 천문 환경 지리 기후",
  정보: "컴퓨터 소프트웨어 데이터 인공지능 AI 정보 보안 디지털 코딩 ICT",
  미술: "미술 회화 조형 공예 디자인 애니메이션 만화 영상 건축",
  음악: "음악 작곡 성악 기악 피아노 관현악 공연 뮤지컬 실용음악",
  체육: "체육 스포츠 운동 재활 건강 무용 태권도 레저 경호",
};
const interests = [
  ["💻", "컴퓨터·AI", "컴퓨터 AI 인공지능 소프트웨어 코딩 데이터 정보 보안 ICT 디지털 전산 게임"],
  ["🤖", "기계·전자", "기계 전기 전자 반도체 로봇 메카트로닉스 제어 모빌리티 자동차 항공"],
  ["🏗️", "건축·환경", "건축 도시 토목 건설 환경 조경 지리 기후 에너지 안전"],
  ["🌊", "해양·물류", "해양 해운 항해 해사 선박 조선 수산 물류 유통 항만 교통"],
  ["🩺", "의료·건강", "의학 의예 의생명 간호 약학 치의 치예 보건 물리치료 작업치료 방사선 임상병리 응급 의료 재활 건강 한의 수의 위생 안경"],
  ["🧑‍🏫", "교육", "교육 교직 유아교육 초등 특수교육 사범 교원 보육 아동"],
  ["💰", "경영·경제", "경영 경제 회계 금융 세무 무역 창업 마케팅 비즈니스 관광 호텔 보험"],
  ["🎨", "디자인·미술", "디자인 미술 회화 조형 공예 패션 시각 산업디자인 애니메이션 만화 웹툰 일러스트"],
  ["🎬", "미디어·방송", "미디어 방송 광고 영상 영화 언론 콘텐츠 커뮤니케이션 사진 뉴미디어 애니메이션"],
  ["🌏", "외국어·국제", "언어 영어 영문 영미 일어 일본 중어 중국 독어 프랑스 스페인 러시아 통번역 외국어 글로벌 국제 무역 아랍"],
  ["🧬", "생명·식품", "생명 생물 바이오 식품 영양 조리 동물 수산 농업 농학 원예 유전 생태 스마트팜"],
  ["⚖️", "사회·행정·법", "사회 행정 법학 정치 경찰 정책 복지 심리 상담 인권 공공 법무"],
  ["⚽", "체육·스포츠", "체육 스포츠 운동 태권도 레저 생활체육 재활 무용 경호"],
  ["🔬", "수학·과학", "수학 통계 물리 화학 천문 지질 과학 수리 소재 신소재 데이터"],
  ["📚", "인문·역사", "인문 철학 역사 사학 고고 문헌 문학 국어 국문 문화재 문화유산 종교 윤리"],
  ["🎵", "음악·공연", "음악 공연 실용음악 작곡 기악 성악 피아노 관현악 연극 뮤지컬 무용 국악 연기"],
];
const activityTerms = [
  ["코딩 프로그래밍 개발 파이썬 앱 게임 인공지능 AI", "컴퓨터 소프트웨어 인공지능 AI 데이터 정보 보안 게임 ICT"],
  ["로봇 메이커 자동차 드론 전자 회로", "기계 전자 전기 로봇 자동차 항공 반도체 모빌리티"],
  ["건축 모형 환경 캠페인 기후 업사이클링", "건축 도시 조경 환경 지리 기후 에너지 토목"],
  ["봉사 멘토링 돌봄 학생회 리더십", "복지 봉사 교육 간호 보건 행정 사회 상담 아동 유아"],
  ["응급처치 응급 간호 병원 약품 건강", "간호 의학 보건 응급 약학 임상 의료 재활"],
  ["창업 판매 주식 회계 경영 마케팅", "경영 경제 회계 금융 무역 창업 마케팅 비즈니스"],
  ["그림 미술 디자인 포스터 웹툰 공예", "디자인 미술 회화 조형 공예 패션 웹툰 만화 건축"],
  ["영상 방송 촬영 편집 신문 기자", "영상 방송 미디어 영화 언론 광고 콘텐츠 사진"],
  ["영어 번역 국제 교류 통역 외국어", "영어 영문 통번역 외국어 글로벌 국제 언어 무역"],
  ["텃밭 요리 베이킹 실험 생명 식물 과학", "식품 영양 조리 농학 원예 화학 생명 생물 과학 바이오"],
  ["토론 모의재판 모의 재판 인권 정책", "법학 정치 사회 정책 심리 행정 경찰"],
  ["축구 농구 배구 야구 운동 체육 태권도 스포츠", "체육 스포츠 운동 재활 태권도 레저"],
  ["독서 글쓰기 문학 역사 답사", "문예 문학 국문 역사 사학 문헌 철학 문화재 인문"],
  ["노래 합창 밴드 연주 공연 연극 댄스 음악", "음악 공연 국악 연극 뮤지컬 연기 무용 기악 성악"],
  ["바다 해양 물류 선박 수산", "해양 해사 물류 수산 항해 조선 해운"],
  ["데이터 통계 수학 물리 천문", "수학 통계 데이터 물리 천문 과학"],
];

const metrics = [
  { key: "신입생경쟁률", label: "신입생 경쟁률", max: 20, unit: ":1", color: "#4e90e1" },
  { key: "취업률", label: "취업률", max: 100, unit: "%", color: "#38a68d" },
  { key: "평균등록금", label: "연 등록금", max: 1000, unit: "만원", color: "#8e79d4" },
  { key: "1인당장학금", label: "1인 장학금", max: 800, unit: "만원", color: "#e5a542" },
  { key: "기숙사수용률", label: "기숙사 수용률", max: 100, unit: "%", color: "#e3819e" },
];
const comparisonMetrics = [
  { key: "모집인원", label: "모집인원", unit: "명" },
  { key: "경쟁률", label: "경쟁률", unit: ":1", better: Math.min },
  { key: "컷50", label: "50% 컷", unit: "등급" },
  { key: "컷70", label: "70% 컷", unit: "등급" },
  ...metrics.slice(1).map((metric) => ({
    ...metric,
    university: true,
    better: metric.key === "평균등록금" ? Math.min : Math.max,
  })),
];
const lanes = [
  { key: "safe", label: "안정", icon: "🌱" },
  { key: "fit", label: "적정", icon: "🎯" },
  { key: "reach", label: "도전", icon: "🚀" },
];
const recommendForm = $("#recommend-form");
const browseForm = $("#browse-form");
const regions = [...new Set(ADMISSIONS.map((row) => row.지역))].sort(koreanOrder);
const universities = new Map();
const admissionsById = new Map();
const entries = ADMISSIONS.map((row) => {
  const id = JSON.stringify(Object.values(row));
  const entry = { row, id, major: normalize(row.모집단위) };
  admissionsById.set(id, entry);
  if (!universities.has(row.대학명)) {
    universities.set(row.대학명, {
      name: row.대학명, region: row.지역, ownership: row.설립,
      info: UNIV_INFO[row.대학명], majors: new Set(),
    });
  }
  universities.get(row.대학명).majors.add(row.모집단위);
  return entry;
});
const storageKey = "matching-i-v1";
const stored = readStorage();
const state = {
  tab: "recommend",
  recommend: { grade: "", scale: "9", activity: "", ownership: "", keyword: "", order: "fit", ...stored.recommend },
  browse: { keyword: "", ownership: "", order: "ratio", onlySaved: false, ...stored.browse },
  regions: new Set(stored.regions || []),
  browseRegions: new Set(stored.browseRegions || ["부산"]),
  interests: new Set(stored.interests || []),
  subjects: new Set(stored.subjects || []),
  savedMajors: new Set((stored.savedMajors || []).filter((id) => admissionsById.has(id))),
  savedUniversities: new Set((stored.savedUniversities || []).filter((name) => universities.has(name))),
  selection: new Set(),
  scope: stored.scope && universities.has(stored.scope) ? stored.scope : "",
};
const visibleLimits = { safe: 10, fit: 10, reach: 10 };
let recommendationGroups;

function koreanOrder(first, second) {
  return first.localeCompare(second, "ko");
}

function normalize(value) {
  return String(value ?? "").toLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]/gu, "");
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function readStorage() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || {};
  } catch {
    return {};
  }
}

function persist() {
  const { recommend, browse, regions, browseRegions, interests, subjects, savedMajors, savedUniversities, scope } = state;
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      recommend, browse, scope,
      regions: [...regions], browseRegions: [...browseRegions], interests: [...interests], subjects: [...subjects],
      savedMajors: [...savedMajors], savedUniversities: [...savedUniversities],
    }));
  } catch {
    $("#status").textContent = "이 브라우저에서 앱 설정을 저장할 수 없어요.";
  }
}

function formatValue(value, unit = "") {
  return value == null ? "정보 없음" : numberFormat.format(value) + unit;
}

function metricOrder(first, second, direction = 1) {
  if (first == null) return second == null ? 0 : 1;
  if (second == null) return -1;
  return (first - second) * direction;
}

function matchesOwnership(actual, desired) {
  return !desired || (desired === "private" ? actual === "사립" : /^(국립|공립)/.test(actual));
}

function restoreForm(form, values) {
  for (const [key, value] of Object.entries(values)) {
    const control = form.elements.namedItem(key);
    if (!control) continue;
    if (control.type === "checkbox") control.checked = value;
    else control.value = value;
  }
}

function drawChips(selector, stateKey, options) {
  $(selector).innerHTML = options.map(([value, label]) => (
    `<button class="chip" type="button" data-chip="${stateKey}" data-value="${escapeHtml(value)}"
      aria-pressed="${state[stateKey].has(value)}">${escapeHtml(label)}</button>`
  )).join("");
}

function handleFormInput(event, context) {
  const input = event.target;
  if (!input.name) return;
  state[context][input.name] = input.type === "checkbox" ? input.checked : input.value;
  persist();
  if (context === "recommend") {
    updateGradeRange();
    renderRecommendations(true);
  } else {
    renderBrowse();
  }
}

function updateGradeRange() {
  const max = state.recommend.scale === "5" ? 5 : 9;
  $("#grade").max = max;
  $("#grade-hint").textContent = `입력 범위 1.0~${max}.0`;
}

function interpolate(value, from, to) {
  const last = from.length - 1;
  if (value <= from[0]) return to[0];
  if (value >= from[last]) return to[last];
  const upper = from.findIndex((point) => point >= value);
  const lower = upper - 1;
  return to[lower] + (value - from[lower]) * (to[upper] - to[lower]) / (from[upper] - from[lower]);
}

function gradeMidpoints(cumulative) {
  return cumulative.map((top, index) => (top + (cumulative[index - 1] ?? 0)) / 2);
}

function convertGrade(value) {
  const midpoints5 = gradeMidpoints([10, 34, 66, 90, 100]);
  const midpoints9 = gradeMidpoints([4, 11, 23, 40, 60, 77, 89, 96, 100]);
  const percentile = interpolate(value, [1, 2, 3, 4, 5], midpoints5);
  return interpolate(percentile, midpoints9, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
}

function buildFitRules() {
  const activity = normalize(state.recommend.activity);
  const matchedActivities = activityTerms.map(([triggers, terms]) => ({
    label: triggers.split(" ").filter((trigger) => activity.includes(normalize(trigger))).join("·"),
    terms,
  })).filter(({ label }) => label);
  return [
    { label: "관심", points: 3, rules: interests.filter(([, label]) => state.interests.has(label))
      .map(([, label, terms]) => ({ label, terms })) },
    { label: "과목", points: 2, rules: [...state.subjects].filter((label) => subjectTerms[label])
      .map((label) => ({ label, terms: subjectTerms[label] })) },
    { label: "경험", points: 1.5, rules: matchedActivities },
  ].map((category) => ({
    ...category,
    rules: category.rules.map(({ label, terms }) => ({ label, words: terms.split(" ").map(normalize) })),
  }));
}

function calculateFit(major, categories) {
  let points = 0;
  const reasons = [];
  for (const category of categories) {
    const matches = category.rules.filter(({ words }) => words.some((word) => major.includes(word)));
    if (!matches.length) continue;
    points += category.points;
    reasons.push(`${category.label} ${matches.map(({ label }) => label).join(", ")} +${category.points}`);
  }
  return { points, percent: Math.round(points / 6.5 * 100), reasons };
}

function gradeLane(difference) {
  const epsilon = 1e-9;
  if (difference >= 0.5 - epsilon) return "safe";
  if (difference >= -0.5 - epsilon) return "fit";
  return difference >= -1 - epsilon ? "reach" : null;
}

function renderRecommendations(resetLimits = false) {
  if (resetLimits) for (const lane of lanes) visibleLimits[lane.key] = 10;
  const { grade, scale, activity, ownership, keyword, order } = state.recommend;
  const numericGrade = Number(grade);
  const valid = numericGrade >= 1 && numericGrade <= Number(scale);
  const converted = scale === "5";
  const comparisonGrade = converted && valid ? convertGrade(numericGrade) : numericGrade;
  const conversion = $("#conversion-notice");
  conversion.hidden = !(valid && converted);
  conversion.textContent = conversion.hidden ? "" :
    `내 5등급제 ${numericGrade}등급을 9등급제 ${comparisonGrade.toFixed(2)}등급으로 바꿔 비교했어요. 대략적인 환산이라 참고만 해요.`;
  renderScope();

  if (!valid) {
    recommendationGroups = null;
    $("#top-majors").hidden = true;
    $("#result-count").textContent = "";
    $("#recommendations").innerHTML = `<p class="surface empty">${grade ?
      `내신 평균 등급을 1.0~${Number(scale)}.0 사이로 입력해 주세요.` :
      "내신 평균 등급을 입력하면 안정 · 적정 · 도전 학과가 여기에 표시돼요."}</p>`;
    return;
  }

  const fitRules = buildFitRules();
  const requireFit = state.interests.size || state.subjects.size || activity.trim();
  const majorFit = new Map();
  const search = normalize(keyword);
  const results = [];
  for (const entry of entries) {
    const { row, major } = entry;
    if (state.scope && state.scope !== row.대학명) continue;
    if (state.regions.size && !state.regions.has(row.지역)) continue;
    if (!matchesOwnership(row.설립, ownership) || !major.includes(search) || row.컷70 == null) continue;
    const difference = row.컷70 - comparisonGrade;
    const lane = gradeLane(difference);
    if (!lane) continue;
    if (!majorFit.has(major)) majorFit.set(major, calculateFit(major, fitRules));
    const fit = majorFit.get(major);
    if (requireFit && !fit.points) continue;
    results.push({ ...entry, fit, distance: Math.abs(difference), lane });
  }

  const sort = {
    fit: (a, b) => b.fit.points - a.fit.points,
    grade: (a, b) => a.distance - b.distance,
    ratio: (a, b) => metricOrder(a.row.경쟁률, b.row.경쟁률),
    seats: (a, b) => metricOrder(a.row.모집인원, b.row.모집인원, -1),
  }[order];
  results.sort((a, b) => sort(a, b) || b.fit.points - a.fit.points || a.distance - b.distance ||
    koreanOrder(a.row.대학명, b.row.대학명) || koreanOrder(a.row.모집단위, b.row.모집단위));
  recommendationGroups = { safe: [], fit: [], reach: [] };
  for (const result of results) recommendationGroups[result.lane].push(result);
  $("#result-count").textContent = `${numberFormat.format(results.length)}개 전형 결과`;
  renderTopMajors(results);
  $("#recommendations").innerHTML = `<div class="result-grid">${lanes.map(({ key, label, icon }) => (
    `<section class="lane lane-${key}" aria-labelledby="lane-${key}-title">
      <div class="lane-heading"><h3 id="lane-${key}-title">${icon} ${label}</h3>
      <span>${numberFormat.format(recommendationGroups[key].length)}개</span></div>
      <div class="result-list" id="lane-${key}-cards"></div>
    </section>`
  )).join("")}</div>`;
  for (const { key } of lanes) renderLane(key, converted);
}

function renderScope() {
  const scope = $("#university-scope");
  scope.hidden = !state.scope;
  scope.innerHTML = state.scope ? `<strong>${escapeHtml(state.scope)} 학과만 보고 있어요</strong>
    <button class="secondary" type="button" data-clear-scope>✕ 전체 대학 보기</button>` : "";
}

function renderTopMajors(results) {
  const groups = new Map();
  for (const { row, fit } of results) {
    if (!fit.points) continue;
    if (!groups.has(row.모집단위)) groups.set(row.모집단위, { fit, universities: new Set() });
    groups.get(row.모집단위).universities.add(row.대학명);
  }
  const top = [...groups].sort(([nameA, a], [nameB, b]) => b.fit.points - a.fit.points ||
    b.universities.size - a.universities.size || koreanOrder(nameA, nameB)).slice(0, 5);
  const box = $("#top-majors");
  box.hidden = !top.length;
  box.innerHTML = top.length ? `<h3>🎯 나와 어울리는 학과 TOP 5</h3><div class="chips">${top.map(([name, group]) => (
    `<button type="button" class="chip top-chip" data-major-search="${escapeHtml(name)}">
      ${escapeHtml(name)} <span>${group.fit.percent}%</span> <small>${group.universities.size}곳</small></button>`
  )).join("")}</div>` : "";
}

function bar(label, value, unit, max, color) {
  const display = formatValue(value, unit);
  const fill = Math.max(0, Math.min(100, value / max * 100));
  return `<div class="meter-label"><span>${label}</span><strong${value == null ? ' class="metric-missing"' : ""}>${display}</strong></div>
    ${value == null ? "" : `<div class="meter-track" aria-hidden="true"><span class="meter-fill"
      style="--fill:${fill}%${color ? `;--bar:${color}` : ""}"></span></div>`}`;
}

function starButton(kind, value, label) {
  const saved = kind === "major" ? state.savedMajors.has(value) : state.savedUniversities.has(value);
  const action = saved ? "관심 목록에서 삭제" : "관심 목록에 저장";
  return `<button type="button" class="star" data-star="${kind}" data-value="${escapeHtml(value)}" data-label="${escapeHtml(label)}"
    aria-pressed="${saved}" aria-label="${escapeHtml(label)} ${action}" title="${action}">${saved ? "★" : "☆"}</button>`;
}

function recommendationCard({ row, id, fit }, converted) {
  return `<article class="surface result-card">
    <div class="card-top"><div><p class="school-name">${escapeHtml(row.대학명)}</p><h4>${escapeHtml(row.모집단위)}</h4></div>
      ${starButton("major", id, `${row.대학명} ${row.모집단위} ${row.전형명}`)}</div>
    <div class="tags"><span class="tag">${escapeHtml(row.지역)}</span><span class="tag">${escapeHtml(row.설립)}</span>
      ${converted ? '<span class="tag converted">환산 비교</span>' : ""}</div>
    <p class="admission-type">${escapeHtml(row.전형명)}</p>
    <div class="mini-metrics">
      <div><span>70% 컷</span><strong>${formatValue(row.컷70, "등급")}</strong></div>
      <div><span>경쟁률</span><strong>${formatValue(row.경쟁률, ":1")}</strong></div>
      <div><span>모집인원</span><strong>${formatValue(row.모집인원, "명")}</strong></div>
    </div>
    <div class="fit-meter">${bar("어울림", fit.percent, "%", 100)}</div>
    ${fit.reasons.length ? `<p class="fit-reasons">${escapeHtml(fit.reasons.join(" · "))}</p>` : ""}
  </article>`;
}

function renderLane(key, converted) {
  const results = recommendationGroups[key];
  const last = visibleLimits[key];
  const target = $(`#lane-${key}-cards`);
  target.innerHTML = results.length
    ? results.slice(0, last).map((result) => recommendationCard(result, converted)).join("") +
      (results.length > last ? `<button class="secondary more" type="button" data-more="${key}">더 보기 · ${numberFormat.format(results.length - last)}개</button>` : "")
    : '<p class="empty">이 구간에 조건이 맞는 학과가 없어요.</p>';
}

function renderBrowse() {
  const { keyword, ownership, onlySaved, order } = state.browse;
  const search = normalize(keyword);
  const orderKey = {
    ratio: "신입생경쟁률", employment: "취업률", tuition: "평균등록금",
    grant: "1인당장학금", dorm: "기숙사수용률",
  }[order];
  const cards = [...universities.values()].filter((school) =>
    (!state.browseRegions.size || state.browseRegions.has(school.region)) &&
    matchesOwnership(school.ownership, ownership) && normalize(school.name).includes(search) &&
    (!onlySaved || isInterestedUniversity(school.name))
  );
  cards.sort((a, b) => (orderKey ?
    metricOrder(a.info?.[orderKey], b.info?.[orderKey], order === "tuition" ? 1 : -1) : 0) ||
    koreanOrder(a.name, b.name));
  $("#university-count").textContent = `🎓 ${cards.length}개 대학`;
  $("#university-cards").innerHTML = cards.length ? cards.map(universityCard).join("") :
    '<p class="surface empty">조건에 맞는 대학이 없어요. 검색어나 지역을 바꿔보세요.</p>';
}

function isInterestedUniversity(name) {
  return state.savedUniversities.has(name) ||
    [...state.savedMajors].some((id) => admissionsById.get(id).row.대학명 === name);
}

function universityCard({ name, region, ownership, info, majors }) {
  return `<article class="surface university-card">
    <div class="card-top"><div><h3>${escapeHtml(name)}</h3></div>${starButton("university", name, name)}</div>
    <div class="tags"><span class="tag">${escapeHtml(region)}</span><span class="tag">${escapeHtml(ownership)}</span>
      <span class="tag">재학생 ${formatValue(info?.재학생, "명")}</span><span class="tag">모집단위 ${majors.size}개</span></div>
    <div class="university-metrics">${metrics.map(({ key, label, unit, max, color }) => (
      `<div>${bar(label, info?.[key], unit, max, color)}</div>`
    )).join("")}</div>
    <button class="secondary" type="button" data-recommend-school="${escapeHtml(name)}">🎯 이 대학 학과 추천</button>
  </article>`;
}

function renderSaved() {
  const savedSchools = $("#saved-universities");
  savedSchools.innerHTML = state.savedUniversities.size ? `<section class="surface saved-schools">
    <h2>별표를 누른 대학</h2><div class="chips">${[...state.savedUniversities].sort(koreanOrder).map((name) =>
    `<button class="chip" type="button" data-recommend-school="${escapeHtml(name)}">${escapeHtml(name)} · 학과 추천</button>
      ${starButton("university", name, name)}`).join("")}</div></section>` : "";

  const saved = $("#saved-majors");
  saved.innerHTML = state.savedMajors.size ? `<div class="saved-grid">${[...state.savedMajors].map((id) => {
    const { row } = admissionsById.get(id);
    const checked = state.selection.has(id);
    return `<div class="surface saved-row">
      <label class="saved-check"><input type="checkbox" data-compare="${escapeHtml(id)}"${checked ? " checked" : ""}>
        <div><strong>${escapeHtml(row.모집단위)}</strong>
        <span>${escapeHtml(row.대학명)} · ${escapeHtml(row.전형명)}</span></div></label>
      ${starButton("major", id, `${row.대학명} ${row.모집단위} ${row.전형명}`)}
    </div>`;
  }).join("")}</div>` : '<p class="surface empty">추천받기에서 학과의 별표를 눌러 담아보세요.</p>';
  renderComparison();
}

function renderComparison() {
  const selected = [...state.selection].map((id) => admissionsById.get(id).row);
  $("#selection-count").textContent = state.savedMajors.size ?
    `${selected.length} / 3개 선택${selected.length === 3 ? " · 다른 학과를 비교하려면 선택을 하나 해제해 주세요." : ""}` : "";
  for (const checkbox of document.querySelectorAll("[data-compare]")) {
    checkbox.disabled = !checkbox.checked && selected.length >= 3;
  }
  $("#comparison").innerHTML = !selected.length ? "" :
    `<div class="surface table-wrap" tabindex="0" aria-label="관심 학과 비교표"><table>
      <caption>관심 학과 비교</caption>
      <thead><tr><th scope="col">비교 항목</th>${selected.map((row) =>
        `<th scope="col">${escapeHtml(row.모집단위)}<small>${escapeHtml(row.대학명)} · ${escapeHtml(row.전형명)}</small></th>`
      ).join("")}</tr></thead>
      <tbody>${comparisonMetrics.map(({ key, label, unit, university, better }) => {
    const values = selected.map((row) => university ? UNIV_INFO[row.대학명]?.[key] : row[key]);
    const present = values.filter((value) => value != null);
    const winner = better && present.length > 1 ? better(...present) : null;
    return `<tr><th scope="row">${label}</th>${values.map((value) => {
      const best = winner !== null && value === winner;
      return `<td${best ? ' class="best-value"' : ""}>${best ? '<span aria-label="비교 우수 값">👑</span> ' : ""}${formatValue(value, unit)}</td>`;
    }).join("")}</tr>`;
  }).join("")}</tbody></table></div>`;
}

function restoreTabFocus(tab) {
  $(`#tab-${tab}`).focus({ preventScroll: true });
}

function switchTab(tab, focus = false) {
  state.tab = tab;
  for (const button of document.querySelectorAll("[data-tab]")) {
    const active = button.dataset.tab === tab;
    button.setAttribute("aria-selected", active);
    button.tabIndex = active ? 0 : -1;
    document.getElementById(button.dataset.tab).hidden = !active;
  }
  if (tab === "recommend") renderRecommendations();
  if (tab === "browse") renderBrowse();
  if (tab === "saved") renderSaved();
  if (focus) restoreTabFocus(tab);
}

function toggleStar(button) {
  const { star, value, label } = button.dataset;
  const list = star === "major" ? state.savedMajors : state.savedUniversities;
  const added = !list.has(value);
  if (added) list.add(value);
  else list.delete(value);
  if (star === "major" && !added) state.selection.delete(value);
  persist();
  if (state.tab === "saved") renderSaved();
  else if (state.tab === "browse" && state.browse.onlySaved) renderBrowse();
  else {
    const action = added ? "관심 목록에 저장" : "관심 목록에서 삭제";
    button.textContent = added ? "★" : "☆";
    button.setAttribute("aria-pressed", added);
    button.setAttribute("aria-label", `${label} ${action}`);
    button.title = action;
  }
  $("#status").textContent = `${label} · ${added ? "저장했어요." : "삭제했어요."}`;
}

function chooseSchool(name) {
  state.scope = name;
  state.regions.clear();
  state.recommend.ownership = "";
  state.recommend.keyword = "";
  restoreForm(recommendForm, state.recommend);
  drawChips("#recommend-regions", "regions", regions.map((region) => [region, region]));
  persist();
  for (const { key } of lanes) visibleLimits[key] = 10;
  switchTab("recommend");
  if ($("#grade").validity.valid) focusResults();
  else {
    $("#grade").focus();
    $("#status").textContent = `${name} 학과를 추천받으려면 내신 평균 등급을 입력해 주세요.`;
  }
}

function focusResults() {
  $("#results-heading").focus({ preventScroll: true });
  $("#results").scrollIntoView({ block: "start" });
}

function renderAudit() {
  const unmatched = [...universities.values()].filter((school) => !school.info)
    .map((school) => school.name).sort(koreanOrder);
  $("#link-summary").textContent = `입결 자료 대학·캠퍼스 ${universities.size}곳 중 ${universities.size - unmatched.length}곳 연결 · 미연결 ${unmatched.length}곳`;
  $("#unmatched-universities").innerHTML = unmatched.length ?
    `<ul class="audit-list">${unmatched.map((name) => `<li>${escapeHtml(name)}</li>`).join("")}</ul>` :
    "<p>연결되지 않은 대학이 없어요. 공시 값이 비어 있거나 0인 항목에는 ‘정보 없음’을 표시해요.</p>";
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const { tab, chip, value, star, more, majorSearch, recommendSchool } = button.dataset;
  if (tab) switchTab(tab);
  if (chip) {
    const group = state[chip];
    if (group.has(value)) group.delete(value);
    else group.add(value);
    button.setAttribute("aria-pressed", group.has(value));
    persist();
    if (chip === "browseRegions") renderBrowse();
    else renderRecommendations(true);
  }
  if (star) toggleStar(button);
  if (more) {
    const firstNewCard = visibleLimits[more];
    visibleLimits[more] += 10;
    renderLane(more, state.recommend.scale === "5");
    $(`#lane-${more}-cards`).children[firstNewCard]?.querySelector(".star").focus();
  }
  if (majorSearch) {
    state.recommend.keyword = majorSearch;
    recommendForm.elements.namedItem("keyword").value = majorSearch;
    persist();
    renderRecommendations(true);
    focusResults();
  }
  if (recommendSchool) chooseSchool(recommendSchool);
  if ("clearScope" in button.dataset) {
    state.scope = "";
    persist();
    renderRecommendations(true);
    focusResults();
  }
});

$(".tabs").addEventListener("keydown", (event) => {
  const tabs = [...document.querySelectorAll("[data-tab]")];
  const index = tabs.indexOf(event.target);
  if (index < 0) return;
  const next = {
    ArrowLeft: (index - 1 + tabs.length) % tabs.length, ArrowRight: (index + 1) % tabs.length,
    Home: 0, End: tabs.length - 1,
  }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  switchTab(tabs[next].dataset.tab, true);
});

recommendForm.addEventListener("input", (event) => handleFormInput(event, "recommend"));
recommendForm.addEventListener("submit", (event) => {
  event.preventDefault();
  renderRecommendations();
  focusResults();
});
browseForm.addEventListener("input", (event) => handleFormInput(event, "browse"));
browseForm.addEventListener("submit", (event) => event.preventDefault());
$("#saved-majors").addEventListener("change", (event) => {
  const checkbox = event.target;
  const id = checkbox.dataset.compare;
  if (!id) return;
  if (checkbox.checked && state.selection.size < 3) state.selection.add(id);
  else {
    state.selection.delete(id);
    checkbox.checked = false;
  }
  renderComparison();
});

const regionChips = regions.map((region) => [region, region]);
restoreForm(recommendForm, state.recommend);
restoreForm(browseForm, state.browse);
drawChips("#recommend-regions", "regions", regionChips);
drawChips("#browse-regions", "browseRegions", regionChips);
drawChips("#interests", "interests", interests.map(([icon, name]) => [name, `${icon} ${name}`]));
drawChips("#subjects", "subjects", Object.keys(subjectTerms).map((name) => [name, name]));
updateGradeRange();
renderAudit();
switchTab("recommend");
