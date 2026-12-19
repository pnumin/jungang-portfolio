"use strict";

const fieldDefinitions = [
  ["💻", "컴퓨터·AI", "컴퓨터 소프트웨어 인공지능 AI 데이터 정보보안 사이버 정보통신 컴퓨팅 게임 ICT"],
  ["🤖", "기계·전자", "기계 전자 전기 로봇 반도체 자동차 메카트로닉스 모빌리티 항공우주 제어"],
  ["🏗️", "건축·환경", "건축 환경 토목 건설 도시 조경 공간정보 에너지"],
  ["🌊", "해양·물류", "해양 해사 항해 선박 조선 물류 항만 수산 운송"],
  ["🩺", "의료·건강", "의예 의학 치의 한의 약학 약과 간호 보건 물리치료 작업치료 임상병리 방사선 응급구조 치위생 재활 건강 수의 의공"],
  ["🧑‍🏫", "교육", "교육 교직 유아교육 특수교육"],
  ["💰", "경영·경제", "경영 경제 회계 세무 금융 무역 마케팅 창업 비즈니스"],
  ["🎨", "디자인·미술", "디자인 미술 회화 조형 공예 시각 애니메이션 패션 일러스트"],
  ["🎬", "미디어·방송", "미디어 방송 영상 영화 신문 언론 콘텐츠 광고 언론정보 연극"],
  ["🌏", "외국어·국제", "외국어 영어 중국어 일본어 프랑스 독일어 스페인 러시아 국제 통번역 외교"],
  ["🧬", "생명·식품", "생명 바이오 생물 유전 식품 영양 농업 축산 원예 동물"],
  ["⚖️", "사회·행정·법", "사회 행정 법학 법과 경찰 복지 정치 상담 심리 범죄 소방"],
  ["⚽", "체육·스포츠", "체육 스포츠 운동 태권도 레저 무도 골프"],
  ["🔬", "수학·과학", "수학 통계 과학 물리 화학 천문 지질 지구 해양과학"],
  ["📚", "인문·역사", "인문 철학 사학 역사 국어 국문 문학 문헌 문화재 고고 종교"],
  ["🎵", "음악·공연", "음악 공연 성악 작곡 실용음악 기악 무용 연극 뮤지컬"]
];

const subjectDefinitions = {
  국어: "국어 국문 문학 문예 커뮤니케이션 출판",
  수학: "수학 통계 데이터 컴퓨터 경제 금융",
  영어: "영어 영문 통번역 국제 관광",
  사회: "사회 정치 행정 경제 복지 법학 지리",
  역사: "역사 사학 고고 문화재 역사교육",
  물리: "물리 기계 전기 전자 반도체 항공 천문",
  화학: "화학 화공 신소재 재료 약학 식품",
  생명과학: "생명 바이오 생물 유전 간호 의학 수의 동물",
  지구과학: "지구 지질 천문 해양 대기 기상 환경",
  정보: "컴퓨터 소프트웨어 데이터 인공지능 AI 정보보안 사이버 컴퓨팅",
  미술: "미술 회화 디자인 시각 조형 공예 애니메이션",
  음악: "음악 성악 작곡 기악 뮤지컬 실용음악",
  체육: "체육 스포츠 운동 태권도 레저 재활"
};

const experienceDefinitions = [
  ["코딩 프로그래밍 개발 알고리즘 해커톤 자바 파이썬 웹 앱 개발", "컴퓨터 소프트웨어 데이터 인공지능 AI 컴퓨팅 정보보안 게임"],
  ["로봇 메이커 아두이노 드론 제작 공학 전자", "로봇 기계 전자 전기 항공우주 메카트로닉스"],
  ["봉사 돌봄 멘토링 교육 과외", "복지 교육 유아 간호 사회 상담"],
  ["의료 응급 간호 보건 헌혈", "의학 간호 보건 응급구조 작업치료 치위생"],
  ["그림 드로잉 디자인 포스터 일러스트 공예", "미술 회화 디자인 조형 공예 애니메이션"],
  ["영상 편집 방송 영화 기자 신문", "영상 미디어 방송 영화 신문 언론 광고 콘텐츠"],
  ["토론 모의재판 발표 학생회 모의유엔", "법학 사회 정치 행정 언론 외교 국제"],
  ["창업 마케팅 판매 경제 투자 회계", "경영 경제 회계 금융 무역 마케팅 창업"],
  ["실험 탐구 연구 과학", "과학 물리 화학 생명 바이오 공학"],
  ["식물 동물 생태 환경 텃밭", "생명 환경 조경 원예 농업 동물 수의"],
  ["요리 조리 베이킹 영양 급식", "식품 영양 조리 외식"],
  ["축구 농구 운동 배구 야구 달리기 수영", "체육 스포츠 운동 레저"],
  ["밴드 오케스트라 합창 연주 댄스 공연", "음악 공연 무용 기악 실용음악 뮤지컬"],
  ["독서 글쓰기 역사 문화재 답사", "문학 국문 인문 철학 사학 역사 문화재"],
  ["건축 모형 설계 도시", "건축 토목 건설 도시 조경 디자인"],
  ["해양 항해 물류 선박", "해양 항해 물류 해사 선박 항만"],
  ["영어 통역 번역 국제 언어 해외", "영어 외국어 통번역 국제 외교 관광"]
];

const groupDefinitions = [
  { key: "stable", name: "안정" },
  { key: "suitable", name: "적정" },
  { key: "reach", name: "도전" }
];
const universityMetrics = [
  { key: "신입생경쟁률", label: "신입생 경쟁률", unit: ":1", max: 20, color: "#3665ab" },
  { key: "취업률", label: "취업률 · 2025", unit: "%", max: 100, color: "#15765d" },
  { key: "평균등록금", label: "연 평균 등록금", unit: "만원", max: 1000, color: "#a8521c" },
  { key: "일인장학금", label: "1인 연간 장학금", unit: "만원", max: 800, color: "#7249a1" },
  { key: "기숙사수용률", label: "기숙사 수용률", unit: "%", max: 100, color: "#167487" }
];
const sortMetrics = {
  ratio: ["신입생경쟁률", -1], employment: ["취업률", -1], tuition: ["평균등록금", 1],
  scholarship: ["일인장학금", -1], housing: ["기숙사수용률", -1]
};

const $ = (selector) => document.querySelector(selector);
const formatNumber = new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 2 });
const collator = new Intl.Collator("ko");
const format = (value, unit = "") => value == null ? "정보 없음" : formatNumber.format(value) + unit;
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);
const normalize = (value) => value.toLowerCase().replace(/\s+/g, "");
const containsKeyword = (name, keywords) => keywords.split(" ").some((word) => name.includes(normalize(word)));
const rows = ADMISSIONS.map((row, id) => ({ ...row, id, normalized: normalize(row.모집단위) }));
const universityMap = new Map();
for (const row of rows) {
  if (!universityMap.has(row.대학명)) {
    universityMap.set(row.대학명, {
      name: row.대학명, type: row.설립, regions: new Set(), majors: new Set(),
      info: UNIV_INFO[row.대학명] ?? {}
    });
  }
  const school = universityMap.get(row.대학명);
  school.regions.add(row.지역);
  school.majors.add(row.모집단위);
}
const regions = [...new Set(rows.map((row) => row.지역))].sort(collator.compare);
const fields = new Map(fieldDefinitions.map(([, name, words]) => [name, words]));

function loadSaved(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function persist() {
  try {
    localStorage.setItem("minttung-profile", JSON.stringify(profile));
    localStorage.setItem("minttung-browse", JSON.stringify(browse));
    localStorage.setItem("minttung-saved", JSON.stringify({
      majors: [...savedMajors], universities: [...savedUniversities], compare: [...comparison]
    }));
  } catch {
    // The current session remains usable when storage is blocked.
  }
}

const profile = {
  grade: "", scale: "9", regions: [], fields: [], subjects: [], type: "all",
  experience: "", query: "", sort: "fit", ...loadSaved("minttung-profile", {})
};
const browse = { query: "", regions: ["부산"], type: "all", sort: "name", onlySaved: false, ...loadSaved("minttung-browse", {}) };
const saved = loadSaved("minttung-saved", {});
const savedMajors = new Set((saved.majors ?? []).filter((id) => rows[id]));
const savedUniversities = new Set((saved.universities ?? []).filter((name) => universityMap.has(name)));
const comparison = new Set((saved.compare ?? []).filter((id) => savedMajors.has(id)).slice(0, 3));

const profileForm = $("#profile");
const browseForm = $("#browse-filters");
let activeTab = "recommend";
let scopedUniversity = "";
let limits = {};

function setGradeLimit() {
  profileForm.elements.grade.max = profile.scale;
  profileForm.elements.grade.placeholder = profile.scale === "5" ? "예: 2.3" : "예: 3.2";
}

for (const name of ["grade", "scale", "type", "experience", "query", "sort"]) {
  profileForm.elements[name].value = profile[name];
}
for (const name of ["query", "type", "sort"]) browseForm.elements[name].value = browse[name];
browseForm.elements.onlySaved.checked = browse.onlySaved;
setGradeLimit();

function chipGroup(id, options, selected, onChange) {
  const group = document.getElementById(id);
  for (const [value, label] of options) {
    const button = document.createElement("button");
    button.className = "chip";
    button.type = "button";
    button.textContent = label;
    button.setAttribute("aria-pressed", selected.includes(value));
    button.addEventListener("click", () => {
      const index = selected.indexOf(value);
      if (index < 0) selected.push(value);
      else selected.splice(index, 1);
      button.setAttribute("aria-pressed", selected.includes(value));
      persist();
      onChange();
    });
    group.append(button);
  }
}

const regionOptions = regions.map((region) => [region, region]);
chipGroup("rec-regions", regionOptions, profile.regions, updateRecommendations);
chipGroup("browse-regions", regionOptions, browse.regions, renderUniversities);
chipGroup("fields", fieldDefinitions.map(([icon, name]) => [name, icon + " " + name]), profile.fields, updateRecommendations);
chipGroup("subjects", Object.keys(subjectDefinitions).map((name) => [name, name]), profile.subjects, updateRecommendations);

for (const form of [profileForm, browseForm]) {
  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("input", ({ target }) => {
    if (!target.name) return;
    const state = form === profileForm ? profile : browse;
    state[target.name] = target.type === "checkbox" ? target.checked : target.value;
    if (target.name === "scale") setGradeLimit();
    persist();
    if (form === profileForm) updateRecommendations();
    else renderUniversities();
  });
}

const tabButtons = [...document.querySelectorAll("[data-tab]")];
function openTab(tab, focus = false) {
  activeTab = tab;
  for (const button of tabButtons) {
    const selected = button.dataset.tab === tab;
    button.setAttribute("aria-selected", selected);
    button.tabIndex = selected ? 0 : -1;
    document.getElementById(button.dataset.tab).hidden = !selected;
    if (selected && focus) button.focus();
  }
  if (tab === "recommend") renderRecommendations();
  if (tab === "browse") renderUniversities();
  if (tab === "saved") renderSaved();
}
for (const button of tabButtons) {
  button.addEventListener("click", () => openTab(button.dataset.tab));
  button.addEventListener("keydown", (event) => {
    const index = tabButtons.indexOf(button);
    const positions = {
      ArrowRight: (index + 1) % tabButtons.length,
      ArrowLeft: (index + tabButtons.length - 1) % tabButtons.length,
      Home: 0, End: tabButtons.length - 1
    };
    if (!(event.key in positions)) return;
    event.preventDefault();
    openTab(tabButtons[positions[event.key]].dataset.tab, true);
  });
}

function midpoints(cumulative) {
  return cumulative.map((upper, index) => (upper + (cumulative[index - 1] ?? 0)) / 2);
}
function interpolate(value, from, to) {
  const next = from.findIndex((point) => point >= value);
  if (next < 0) return to[to.length - 1];
  if (next === 0) return to[0];
  const fraction = (value - from[next - 1]) / (from[next] - from[next - 1]);
  return to[next - 1] + fraction * (to[next] - to[next - 1]);
}
function convertFiveGrade(grade) {
  const five = midpoints([10, 34, 66, 90, 100]);
  const nine = midpoints([4, 11, 23, 40, 60, 77, 89, 96, 100]);
  const percentile = interpolate(grade, [1, 2, 3, 4, 5], five);
  return interpolate(percentile, nine, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
}

function fitContext() {
  const experience = profile.experience.trim();
  const normalizedExperience = normalize(experience);
  return {
    hasInput: profile.fields.length > 0 || profile.subjects.length > 0 || experience.length > 0,
    experienceWords: experienceDefinitions.filter(([triggers]) => containsKeyword(normalizedExperience, triggers)),
    literalWords: experience.toLowerCase().match(/[가-힣a-z0-9]{2,}/g)
      ?.filter((word) => !["동아리", "활동", "경험", "대회", "참가", "프로젝트"].includes(word)) ?? []
  };
}

function fitFor(major, context) {
  const fieldMatches = profile.fields.filter((name) => containsKeyword(major, fields.get(name)));
  const subjectMatches = profile.subjects.filter((name) => containsKeyword(major, subjectDefinitions[name]));
  const experienceMatches = new Set(context.literalWords.filter((word) => major.includes(word)));
  for (const [triggers, terms] of context.experienceWords) {
    if (containsKeyword(major, terms)) {
      const word = triggers.split(" ").find((term) => normalize(profile.experience).includes(term));
      experienceMatches.add(word);
    }
  }
  const reasons = [];
  let score = 0;
  if (fieldMatches.length) {
    score += 3;
    reasons.push("관심 " + fieldMatches.join(" / ") + " +3");
  }
  if (subjectMatches.length) {
    score += 2;
    reasons.push("과목 " + subjectMatches.join(" / ") + " +2");
  }
  if (experienceMatches.size) {
    score += 1.5;
    reasons.push("경험 " + [...experienceMatches].join(" / ") + " +1.5");
  }
  return { score, percent: Math.round(score / 6.5 * 100), reasons };
}

function acceptedType(actual, filter) {
  return filter === "all" || (filter === "private" ? actual === "사립" : actual !== "사립");
}

function compareNullable(a, b, direction = 1) {
  if (a == null) return b == null ? 0 : 1;
  if (b == null) return -1;
  return direction * (a - b);
}

function bucketFor(gap) {
  // Remove binary rounding noise at the grade boundaries.
  const value = Number(gap.toFixed(10));
  if (value >= 0.5) return "stable";
  if (value >= -0.5) return "suitable";
  if (value >= -1) return "reach";
  return null;
}

function recommendationOrder(a, b) {
  const nearby = Math.abs(a.gap) - Math.abs(b.gap);
  const fit = b.score - a.score;
  if (profile.sort === "near") return nearby || fit;
  if (profile.sort === "ratio") return compareNullable(a.경쟁률, b.경쟁률) || fit || nearby;
  if (profile.sort === "seats") return compareNullable(a.모집인원, b.모집인원, -1) || fit || nearby;
  return fit || nearby;
}

function updateRecommendations() {
  limits = {};
  renderRecommendations();
}

function topMajors(matches) {
  const container = $("#top-majors");
  const majors = new Map();
  for (const row of matches) {
    if (!row.percent) continue;
    if (!majors.has(row.모집단위)) majors.set(row.모집단위, { percent: row.percent, universities: new Set() });
    majors.get(row.모집단위).universities.add(row.대학명);
  }
  const ranked = [...majors].sort(([nameA, a], [nameB, b]) =>
    b.percent - a.percent || b.universities.size - a.universities.size || collator.compare(nameA, nameB)
  ).slice(0, 5);
  container.hidden = ranked.length === 0;
  container.innerHTML = ranked.length ? '<h3>🎯 나와 어울리는 학과 TOP 5</h3><div class="chips">' +
    ranked.map(([name, item]) => '<button type="button" class="chip" data-major-query="' + escapeHTML(name) + '">' +
      escapeHTML(name) + " · " + item.percent + "% · " + item.universities.size + "곳</button>").join("") +
    "</div>" : "";
}

function renderRecommendations() {
  const grade = Number(profile.grade);
  const valid = grade >= 1 && grade <= Number(profile.scale);
  const converted = profile.scale === "5";
  const comparisonGrade = valid && converted ? convertFiveGrade(grade) : grade;
  $("#scope").innerHTML = scopedUniversity ? '<div class="scope"><strong>' + escapeHTML(scopedUniversity) +
    ' 학과만 보고 있어요</strong><button class="button" type="button" data-clear-scope>✕ 전체 대학 보기</button></div>' : "";
  $("#conversion").innerHTML = valid && converted ? '<p class="conversion">내 5등급제 ' + format(grade) +
    "등급을 9등급제 " + format(comparisonGrade) + "등급으로 바꿔 비교했어요. 대략적인 환산이라 참고만 해요.</p>" : "";
  const container = $("#recommendations");
  if (!valid) {
    topMajors([]);
    $("#result-count").textContent = "";
    container.innerHTML = '<p class="empty">내신 평균 등급을 1.0~' + profile.scale + '.0 사이로 입력해 주세요.</p>';
    return;
  }

  const context = fitContext();
  const query = normalize(profile.query.trim());
  const matches = [];
  const interestCache = new Map();
  for (const row of rows) {
    if (scopedUniversity && row.대학명 !== scopedUniversity) continue;
    if (profile.regions.length && !profile.regions.includes(row.지역)) continue;
    if (!acceptedType(row.설립, profile.type) || row.컷70 == null) continue;
    const gap = row.컷70 - comparisonGrade;
    const group = bucketFor(gap);
    if (!group) continue;
    if (!interestCache.has(row.normalized)) interestCache.set(row.normalized, fitFor(row.normalized, context));
    const fit = interestCache.get(row.normalized);
    if (context.hasInput && !fit.score) continue;
    matches.push({ ...row, group, gap, ...fit });
  }

  topMajors(matches);
  const filtered = matches.filter((row) => !query || row.normalized.includes(query)).sort(recommendationOrder);
  $("#result-count").textContent = format(filtered.length, "개 전형 결과");
  container.innerHTML = '<div class="result-grid">' + groupDefinitions.map(({ key, name }) => {
    const group = filtered.filter((row) => row.group === key);
    const limit = limits[key] ?? 10;
    const cards = group.slice(0, limit).map((row) => admissionCard(row, converted)).join("");
    return '<section class="bucket ' + key + '"><h3 class="bucket-title">' + name +
      "<small>" + format(group.length, "건") + "</small></h3>" +
      (cards || '<p class="empty">이 조건에 맞는 결과가 없어요.</p>') +
      (group.length > limit ? '<button type="button" class="button more" data-more="' + key +
        '">더 보기 · ' + format(group.length - limit, "건") + "</button>" : "") + "</section>";
  }).join("") + "</div>";
}

function star(kind, key, label, isSaved) {
  return '<button type="button" class="star" data-star="' + kind + '" data-key="' + escapeHTML(key) +
    '" aria-pressed="' + isSaved + '" aria-label="' + escapeHTML(label + " 관심 목록") +
    '" title="' + escapeHTML(label + " 관심 목록") + '">' + (isSaved ? "★" : "☆") + "</button>";
}

function tag(text) {
  return '<span class="tag">' + escapeHTML(text) + "</span>";
}

function bar(value, max, color) {
  const fill = Math.max(0, Math.min(100, value / max * 100));
  return '<div class="bar" aria-hidden="true"><span style="--fill:' + fill + "%;--bar-color:" +
    color + '"></span></div>';
}

function admissionCard(row, converted) {
  return '<article class="card">' + star("major", row.id, row.대학명 + " " + row.모집단위, savedMajors.has(row.id)) +
    '<div class="card-heading"><p class="institution">' + escapeHTML(row.대학명) + "</p><h3>" + escapeHTML(row.모집단위) +
    '</h3><p class="muted">' + escapeHTML(row.전형명) + "</p></div>" +
    '<div class="tags">' + tag(row.지역) + tag(row.설립) + (converted ? '<span class="tag converted">환산 비교</span>' : "") +
    '</div><dl class="stats"><div><dt>70% 컷</dt><dd>' + format(row.컷70, "등급") + "</dd></div>" +
    "<div><dt>경쟁률</dt><dd>" + format(row.경쟁률, ":1") + "</dd></div><div><dt>모집인원</dt><dd>" +
    format(row.모집인원, "명") + '</dd></div></dl><div class="metric-line"><span>어울림</span><strong>' +
    row.percent + "%</strong></div>" + bar(row.percent, 100, "#3969b4") +
    (row.reasons.length ? '<p class="reasons">' + escapeHTML(row.reasons.join(" · ")) + "</p>" : "") + "</article>";
}

function isFavoriteUniversity(name) {
  return savedUniversities.has(name) || [...savedMajors].some((id) => rows[id].대학명 === name);
}

function renderUniversities() {
  const query = normalize(browse.query.trim());
  const schools = [...universityMap.values()].filter((school) =>
    (!query || normalize(school.name).includes(query)) &&
    (!browse.regions.length || browse.regions.some((region) => school.regions.has(region))) &&
    acceptedType(school.type, browse.type) && (!browse.onlySaved || isFavoriteUniversity(school.name))
  );
  const [metric, direction] = sortMetrics[browse.sort] ?? [];
  schools.sort((a, b) => (metric ? compareNullable(a.info[metric], b.info[metric], direction) : 0) ||
    collator.compare(a.name, b.name));
  $("#university-count").textContent = "🎓 " + format(schools.length, "개 대학");
  $("#universities").innerHTML = schools.length ? schools.map(universityCard).join("") :
    '<p class="empty">이 조건에 맞는 대학이 없어요.</p>';
}

function universityCard(school) {
  const metrics = universityMetrics.map(({ key, label, unit, max, color }) => {
    const value = school.info[key];
    return '<div><div class="metric-line"><span class="metric-label">' + label + "</span><strong>" +
      format(value, unit) + "</strong></div>" + (value == null ? "" : bar(value, max, color)) + "</div>";
  }).join("");
  return '<article class="card">' + star("university", school.name, school.name, savedUniversities.has(school.name)) +
    '<h3 class="card-heading">' + escapeHTML(school.name) + '</h3><div class="tags">' +
    tag([...school.regions].join(" · ")) + tag(school.type) + tag("재학생 " + format(school.info.재학생, "명")) +
    tag("모집단위 " + format(school.majors.size, "개")) + '</div><div class="university-metrics">' +
    metrics + '</div><button type="button" class="button primary" data-university="' + escapeHTML(school.name) +
    '">🎯 이 대학 학과 추천</button></article>';
}

function removeMajor(id) {
  savedMajors.delete(id);
  comparison.delete(id);
}

function renderSaved() {
  $("#selected-count").textContent = "비교 선택 " + comparison.size + " / 3";
  $("#saved-majors").innerHTML = savedMajors.size ? [...savedMajors].map((id) => {
    const row = rows[id];
    const checked = comparison.has(id);
    return '<div class="saved-row"><label class="check"><input type="checkbox" data-compare="' + id +
      '"' + (checked ? " checked" : comparison.size >= 3 ? " disabled" : "") + "><span><strong>" +
      escapeHTML(row.대학명 + " · " + row.모집단위) + '</strong><br><span class="muted">' +
      escapeHTML(row.전형명 + " · " + row.지역 + " · 70% 컷 " + format(row.컷70, "등급")) +
      '</span></span></label><button type="button" class="button" data-remove-major="' + id +
      '">삭제</button></div>';
  }).join("") : '<p class="empty">추천 결과에서 ☆를 눌러 관심 학과를 저장해 보세요.</p>';

  const universityList = $("#saved-universities");
  universityList.hidden = savedUniversities.size === 0;
  universityList.innerHTML = savedUniversities.size ? "<h2>저장한 대학</h2>" +
    [...savedUniversities].map((name) => '<div class="saved-row"><strong>' + escapeHTML(name) +
      '</strong><button type="button" class="button" data-star="university" data-key="' +
      escapeHTML(name) + '">삭제</button></div>').join("") : "";
  renderComparison();
}

function renderComparison() {
  const container = $("#comparison");
  container.hidden = comparison.size === 0;
  if (!comparison.size) {
    container.innerHTML = "";
    return;
  }
  const selected = [...comparison].map((id) => rows[id]);
  const definitions = [
    ["모집인원", "명", (row) => row.모집인원],
    ["경쟁률", ":1", (row) => row.경쟁률, Math.min],
    ["50% 컷", "등급", (row) => row.컷50],
    ["70% 컷", "등급", (row) => row.컷70],
    ["취업률", "%", (row) => UNIV_INFO[row.대학명]?.취업률, Math.max],
    ["연 등록금", "만원", (row) => UNIV_INFO[row.대학명]?.평균등록금, Math.min],
    ["1인 장학금", "만원", (row) => UNIV_INFO[row.대학명]?.일인장학금, Math.max],
    ["기숙사 수용률", "%", (row) => UNIV_INFO[row.대학명]?.기숙사수용률, Math.max]
  ];
  const headings = selected.map((row) => '<th scope="col">' + escapeHTML(row.대학명) + "<br>" +
    escapeHTML(row.모집단위) + '<br><small>' + escapeHTML(row.전형명) + "</small></th>").join("");
  const body = definitions.map(([label, unit, getValue, bestOf]) => {
    const values = selected.map(getValue);
    const numeric = values.filter((value) => value != null);
    const best = bestOf && numeric.length >= 2 ? bestOf(...numeric) : null;
    const cells = values.map((value) => {
      const highlighted = best !== null && best === value;
      return highlighted ? '<td class="best">👑 ' + format(value, unit) + "</td>" : "<td>" + format(value, unit) + "</td>";
    }).join("");
    return '<tr><th scope="row">' + label + "</th>" + cells + "</tr>";
  }).join("");
  container.innerHTML = '<h2>관심 학과 비교</h2><div class="table-wrap" role="region" aria-label="관심 학과 비교표" tabindex="0">' +
    '<table><thead><tr><th scope="col">항목</th>' + headings + "</tr></thead><tbody>" + body + "</tbody></table></div>";
}

$("#saved-majors").addEventListener("change", ({ target }) => {
  const id = Number(target.dataset.compare);
  if (!savedMajors.has(id)) return;
  if (target.checked && comparison.size < 3) comparison.add(id);
  else comparison.delete(id);
  persist();
  renderSaved();
  $('[data-compare="' + id + '"]')?.focus();
});

document.querySelector("main").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const action = button.dataset;

  if (action.star === "major") {
    const id = Number(action.key);
    if (savedMajors.has(id)) removeMajor(id);
    else savedMajors.add(id);
    persist();
    const pressed = savedMajors.has(id);
    button.setAttribute("aria-pressed", pressed);
    button.textContent = pressed ? "★" : "☆";
  }

  if (action.star === "university") {
    if (savedUniversities.has(action.key)) savedUniversities.delete(action.key);
    else savedUniversities.add(action.key);
    persist();
    if (activeTab === "saved") renderSaved();
    else if (browse.onlySaved && !isFavoriteUniversity(action.key)) renderUniversities();
    else {
      const pressed = savedUniversities.has(action.key);
      button.setAttribute("aria-pressed", pressed);
      button.textContent = pressed ? "★" : "☆";
    }
  }

  if (action.more) {
    const previous = limits[action.more] ?? 10;
    limits[action.more] = previous + 10;
    renderRecommendations();
    const card = document.querySelectorAll("." + action.more + " .card")[previous];
    if (card) {
      card.tabIndex = -1;
      card.focus();
    }
  }

  if (action.majorQuery !== undefined) {
    profile.query = action.majorQuery;
    profileForm.elements.query.value = profile.query;
    persist();
    updateRecommendations();
    $("#recommendations").scrollIntoView({ block: "start" });
  }

  if (action.university) {
    scopedUniversity = action.university;
    limits = {};
    openTab("recommend", true);
    $("#scope").scrollIntoView({ block: "nearest" });
  }

  if (action.clearScope !== undefined) {
    scopedUniversity = "";
    updateRecommendations();
    profileForm.elements.grade.focus();
  }

  if (action.removeMajor !== undefined) {
    removeMajor(Number(action.removeMajor));
    persist();
    renderSaved();
  }
});

renderRecommendations();
