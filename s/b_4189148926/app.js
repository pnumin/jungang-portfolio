"use strict";

const interests = {
  "컴퓨터·AI": ["💻", "컴퓨터 소프트웨어 데이터 인공지능 정보보호 정보통신 정보공학 디지털 보안 코딩 게임 AI"],
  "기계·전자": ["🤖", "기계 전자 전기 로봇 메카트로닉스 반도체 자동차 모빌리티 제어 항공우주"],
  "건축·환경": ["🏗️", "건축 실내건축 도시 토목 환경 조경 공간 건설 에너지"],
  "해양·물류": ["🌊", "해양 해운 항해 기관시스템 선박 조선 물류 항만 수산"],
  "의료·건강": ["🩺", "의예 의학 치의 한의 간호 약학 약과학 보건 건강 물리치료 작업치료 방사선 임상병리 재활 응급 안경 치위생 수의"],
  "교육": ["🧑‍🏫", "교육 교직 교과 유아 특수교육 사범"],
  "경영·경제": ["💰", "경영 경제 회계 세무 금융 무역 비즈니스 보험 마케팅 창업"],
  "디자인·미술": ["🎨", "디자인 미술 회화 조형 공예 만화 애니메이션 패션 일러스트 시각예술"],
  "미디어·방송": ["🎬", "미디어 방송 영상 영화 언론 광고 콘텐츠 커뮤니케이션 사진"],
  "외국어·국제": ["🌏", "영어 일본 중국 독어 불어 프랑스 러시아 스페인 어문 통번역 국제 외국어 글로벌"],
  "생명·식품": ["🧬", "생명 바이오 식품 영양 농학 원예 축산 동물 생물 유전 미생물"],
  "사회·행정·법": ["⚖️", "사회 행정 정치 법학 경찰 소방 복지 공공 심리 인권 법률"],
  "체육·스포츠": ["⚽", "체육 스포츠 운동 태권도 레저 골프 무도"],
  "수학·과학": ["🔬", "수학 통계 물리 화학 과학 천문 지질 생물"],
  "인문·역사": ["📚", "인문 철학 역사 사학 고고 국어 문예 문학 문화재 윤리"],
  "음악·공연": ["🎵", "음악 공연 연극 무용 뮤지컬 작곡 성악 피아노 관현악 실용음악"],
};

const subjects = {
  국어: "국어 국문 문예 문학 언어 언론",
  수학: "수학 통계 데이터 금융 계리 컴퓨터",
  영어: "영어 영문 국제 통번역 글로벌",
  사회: "사회 복지 행정 경제 법학 정치 공공",
  역사: "역사 사학 고고 문화재 박물관",
  물리: "물리 기계 전자 전기 항공 반도체",
  화학: "화학 화공 신소재 고분자 약학",
  생명과학: "생명 바이오 생물 유전 식품 간호",
  지구과학: "지구 지질 해양 천문 대기 환경",
  정보: "컴퓨터 소프트웨어 데이터 인공지능 정보 보안 코딩 AI",
  미술: "미술 디자인 회화 조형 공예 만화",
  음악: "음악 작곡 성악 피아노 공연",
  체육: "체육 스포츠 운동 태권도 레저",
};

const activities = {
  코딩: "컴퓨터 소프트웨어 데이터 인공지능 정보 게임 AI",
  봉사: "복지 간호 보건 교육 사회 재활",
  로봇: "로봇 기계 전자 메카트로닉스 제어",
  실험: "과학 화학 물리 생명 바이오",
  토론: "정치 법학 행정 철학 언론 사회",
  학생회: "행정 사회 정치 경영 공공",
  방송: "방송 미디어 광고 영상 언론",
  영상: "영상 영화 미디어 콘텐츠",
  독서: "문헌 문학 문예 국어 철학",
  밴드: "음악 공연 작곡 실용음악",
  그림: "미술 회화 디자인 조형",
  운동: "체육 스포츠 운동 재활",
  축구: "체육 스포츠 운동 레저",
  창업: "경영 창업 경제 마케팅 비즈니스",
  환경: "환경 생태 조경 에너지",
  요리: "식품 조리 영양 외식",
  영어: "영어 국제 통번역 글로벌",
};

const $ = (id) => document.getElementById(id);
const norm = (value) => value.toLowerCase().replace(/\s+/g, "");
const ko = (a, b) => a.localeCompare(b, "ko");
const text = (value) => String(value).replace(/[&<>"']/g, (ch) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[ch]);
const formatter = new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 2 });
const format = (value, unit = "") => value == null ? "정보 없음" : formatter.format(value) + unit;
const unique = (items) => [...new Set(items)];
const baseName = (name) => name.replace(/\([^()]+\)$/, "").trim();
const excel = Object.entries(UNIV_INFO);
const groupBy = (items, key) => {
  const groups = new Map();
  for (const item of items) {
    const value = key(item);
    if (!groups.has(value)) groups.set(value, []);
    groups.get(value).push(item);
  }
  return groups;
};
const namesInExcel = groupBy(excel, ([, info]) => norm(info.학교명));
const basesInExcel = groupBy(excel, ([, info]) => norm(baseName(info.학교명)));

function findUniversity(name) {
  const campus = name.match(/^(.*)\((제\d+캠퍼스|분교)\)$/);
  const expectedCampus = campus ? campus[2] : "본교";
  const school = norm(campus ? campus[1] : name);
  const exact = (namesInExcel.get(school) || []).find(([, info]) => info.캠퍼스 === expectedCampus);
  if (exact) return exact[0];

  // A campus qualifier must match its campus row. Never substitute a main campus.
  if (!campus) {
    const namedBranch = (namesInExcel.get(school) || []).filter(([, info]) => info.학교명 !== baseName(info.학교명));
    if (namedBranch.length === 1) return namedBranch[0][0];
  }
  const aliases = (basesInExcel.get(school) || []).filter(([, info]) => info.캠퍼스 === expectedCampus);
  return aliases.length === 1 ? aliases[0][0] : null;
}

const admissions = ADMISSIONS.map((data, id) => ({
  ...data, id, majorKey: norm(data.모집단위), university: findUniversity(data.대학명) ?? data.대학명,
}));
const byUniversity = groupBy(admissions, (record) => record.university);
const universities = new Map(excel.map(([name, info]) => [name, { ...info, name }]));
for (const [name, records] of byUniversity) {
  const first = records[0];
  if (!universities.has(name)) universities.set(name, { name, 지역: first.지역, 설립: first.설립 });
}
for (const [name, university] of universities) {
  const records = byUniversity.get(name) || [];
  university.majors = new Set(records.map((row) => row.majorKey).filter(Boolean)).size;
  university.searchNames = unique([name, ...records.map((row) => row.대학명)]).map(norm);
}
const regions = unique(admissions.map((row) => row.지역).concat(excel.map(([, info]) => info.지역))).sort(ko);

const storageKey = "dream-university-v1";
function readState() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || {};
  } catch {
    return {};
  }
}
const saved = readState();
const inputDefaults = {
  grade: "", scale: "9", "rec-owner": "", "rec-order": "fit", experience: "", "major-search": "",
  "univ-search": "", "browse-owner": "", "browse-order": "rate", "browse-starred": false,
};
const chipDefaults = { "rec-regions": [], fields: [], subjects: [], "browse-regions": ["부산"] };
const settings = { ...inputDefaults, ...saved.settings };
for (const [id, values] of Object.entries(chipDefaults)) {
  settings[id] = Array.isArray(settings[id]) ? settings[id] : values;
}
const favoriteMajors = new Set((Array.isArray(saved.majors) ? saved.majors : []).filter((id) => admissions[id]));
const favoriteUniversities = new Set((Array.isArray(saved.universities) ? saved.universities : []).filter((name) => universities.has(name)));
const comparing = new Set((Array.isArray(saved.comparing) ? saved.comparing : []).filter((id) => favoriteMajors.has(id)).slice(0, 3));
const pageSize = 10;
const browsePage = 24;
let limits = [pageSize, pageSize, pageSize];
let browseLimit = browsePage;
let universityScope = null;
let active = "recommend";

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({
      settings, majors: [...favoriteMajors], universities: [...favoriteUniversities], comparing: [...comparing],
    }));
  } catch {
    // The app still works for the current session when browser storage is unavailable.
  }
}

function renderChips(id, entries) {
  $(id).innerHTML = entries.map(([value, label]) => {
    const pressed = settings[id].includes(value);
    return '<button type="button" class="chip" data-chip="' + text(id) + '" data-value="' +
      text(value) + '" aria-pressed="' + pressed + '">' + text(label) + '</button>';
  }).join("");
}

function ownerMatches(owner, filter) {
  if (!filter) return true;
  if (filter === "private") return owner === "사립";
  return ["국립", "공립", "국립대법인", "특별법국립"].includes(owner);
}

function midpoints(cumulative) {
  return cumulative.map((end, index) => ((cumulative[index - 1] || 0) + end) / 2);
}
const fiveMid = midpoints([10, 34, 66, 90, 100]);
const nineMid = midpoints([4, 11, 23, 40, 60, 77, 89, 96, 100]);

function convertGrade(grade) {
  const left = Math.floor(grade) - 1;
  const right = Math.min(left + 1, fiveMid.length - 1);
  const percent = fiveMid[left] + (grade - left - 1) * (fiveMid[right] - fiveMid[left]);
  const upper = nineMid.findIndex((point) => point >= percent);
  if (upper < 0) return 9;
  if (upper === 0) return 1;
  return upper + (percent - nineMid[upper - 1]) / (nineMid[upper] - nineMid[upper - 1]);
}

function category(grade, cutoff) {
  if (cutoff == null) return -1;
  const gap = Math.round((cutoff - grade) * 1e9) / 1e9;
  if (gap >= 0.5) return 0;
  if (gap >= -0.5) return 1;
  return gap >= -1 ? 2 : -1;
}

function tokens(value) {
  return value.split(/[\s,;/·|]+/).map(norm).filter(Boolean);
}
function containsKeyword(major, word) {
  // A short Latin acronym should not match the middle of another Latin word.
  if (/^[a-z]+$/.test(word)) return major.split(/[^a-z]+/).includes(word);
  return major.includes(word);
}
function matchInputs() {
  const typed = tokens(settings.experience).filter((word) => !["동아리", "활동", "경험", "참여"].includes(word));
  const associated = Object.keys(activities).filter((word) => norm(settings.experience).includes(word));
  return [
    { label: "관심", weight: 3, values: settings.fields.map((key) => [key, tokens(interests[key][1])]) },
    { label: "과목", weight: 2, values: settings.subjects.map((key) => [key, tokens(subjects[key])]) },
    { label: "경험", weight: 1.5, values: unique([...associated, ...typed]).map((word) => [word, activities[word] ? tokens(activities[word]) : [word]]) },
  ];
}
function affinity(major, inputs) {
  let score = 0;
  const reasons = [];
  for (const { label, weight, values } of inputs) {
    const matches = values.filter(([, words]) => words.some((word) => containsKeyword(major, word)));
    if (!matches.length) continue;
    score += weight;
    reasons.push(label + " " + matches.map(([name]) => name).join(", ") + " +" + weight);
  }
  return { score, percent: Math.round(score / 6.5 * 100), reasons };
}

function numericOrder(a, b, descending = false) {
  if (a == null) return b == null ? 0 : 1;
  if (b == null) return -1;
  return descending ? b - a : a - b;
}
function recommendationOrder(a, b) {
  const sort = settings["rec-order"];
  let difference;
  switch (sort) {
    case "gap": difference = a.distance - b.distance; break;
    case "rate": difference = numericOrder(a.경쟁률, b.경쟁률); break;
    case "size": difference = numericOrder(a.모집인원, b.모집인원, true); break;
    default: difference = b.fit.score - a.fit.score;
  }
  return difference || b.fit.score - a.fit.score || a.distance - b.distance || ko(a.대학명, b.대학명) || a.id - b.id;
}

function starButton(type, value, selected, label) {
  return '<button type="button" class="star" data-star="' + type + '" data-value="' +
    text(value) + '" aria-pressed="' + selected + '" aria-label="' +
    text(label + " 관심 저장") + '">' + (selected ? "★" : "☆") + '</button>';
}
function tags(values) {
  return '<div class="tags">' + values.map((value) => '<span class="tag">' + text(value) + '</span>').join("") + '</div>';
}
function metric(label, value, unit, full, color) {
  const bar = value == null ? "" : '<div class="track" aria-hidden="true"><span style="width:' +
    Math.max(0, Math.min(100, value / full * 100)) + '%;--bar:' + color + '"></span></div>';
  return '<div class="metric"><div class="metric-label"><span>' + label + '</span><strong>' +
    format(value, unit) + '</strong></div>' + bar + '</div>';
}
function recCard(record, converted) {
  const metrics = [["70% 컷", record.컷70, "등급"], ["경쟁률", record.경쟁률, ":1"], ["모집인원", record.모집인원, "명"]];
  return '<article class="card"><div class="card-head"><div><p class="school">' + text(record.대학명) +
    '</p><h3>' + text(record.모집단위) + '</h3></div>' +
    starButton("major", record.id, favoriteMajors.has(record.id), record.대학명 + " " + record.모집단위) +
    '</div>' + tags([record.지역, record.설립, record.전형명, ...(converted ? ["환산 비교"] : [])]) +
    '<dl class="quick-metrics">' + metrics.map(([label, value, unit]) =>
      '<div><dt>' + label + '</dt><dd>' + format(value, unit) + '</dd></div>').join("") + '</dl>' +
    metric("어울림", record.fit.percent, "%", 100, "var(--accent)") +
    '<p class="muted">' + text(record.fit.reasons.join(" · ") || "일치한 관심 낱말 없음") + '</p></article>';
}

function renderTop(results) {
  const majors = [];
  for (const [name, rows] of groupBy(results, (row) => row.majorKey)) {
    const top = rows.reduce((best, row) => row.fit.score > best.fit.score ? row : best);
    majors.push({ name, label: top.모집단위, percent: top.fit.percent, count: new Set(rows.map((row) => row.university)).size });
  }
  majors.sort((a, b) => b.percent - a.percent || b.count - a.count || ko(a.label, b.label));
  $("top-majors").hidden = !majors.length;
  $("major-chips").innerHTML = majors.slice(0, 5).map((major) =>
    '<button type="button" class="chip" data-major="' + text(major.label) + '" aria-pressed="' +
    (norm(settings["major-search"]) === major.name) + '">' +
    text(major.label) + ' · ' + major.percent + '% · ' + major.count + '곳</button>').join("");
}

function renderRecommendations() {
  const converted = settings.scale === "5";
  const limit = converted ? 5 : 9;
  $("grade").max = String(limit);
  $("scope").innerHTML = universityScope ? '<div class="scope"><strong>' + text(universityScope) +
    ' 학과만 보고 있어요</strong><button type="button" class="action" data-clear-scope>✕ 전체 대학 보기</button></div>' : "";
  const input = Number(settings.grade);
  $("conversion").hidden = true;
  if (!settings.grade || !Number.isFinite(input) || input < 1 || input > limit) {
    $("top-majors").hidden = true;
    $("recommend-columns").replaceChildren();
    $("rec-status").textContent = "내신 평균을 1.0~" + limit + ".0 사이로 입력하면 추천 결과가 나타나요.";
    return;
  }
  const grade = converted ? convertGrade(input) : input;
  if (converted) {
    $("conversion").hidden = false;
    $("conversion").textContent = "내 5등급제 " + format(input) + "등급을 9등급제 " +
      grade.toFixed(2) + "등급으로 바꿔 비교했어요. 대략적인 환산이라 참고만 해요.";
  }
  const inputs = matchInputs();
  const hasInterests = settings.fields.length || settings.subjects.length || settings.experience.trim().length;
  const matching = [];
  const scores = new Map();
  for (const record of universityScope ? (byUniversity.get(universityScope) || []) : admissions) {
    if (settings["rec-regions"].length && !settings["rec-regions"].includes(record.지역)) continue;
    if (!ownerMatches(record.설립, settings["rec-owner"])) continue;
    const band = category(grade, record.컷70);
    if (band < 0) continue;
    if (!scores.has(record.majorKey)) scores.set(record.majorKey, affinity(record.majorKey, inputs));
    const fit = scores.get(record.majorKey);
    if (hasInterests && fit.score === 0) continue;
    matching.push({ ...record, fit, band, distance: Math.abs(grade - record.컷70) });
  }
  renderTop(matching);
  const keyword = norm(settings["major-search"]);
  const lanes = [[], [], []];
  const filtered = matching.filter((record) => !keyword || record.majorKey.includes(keyword)).sort(recommendationOrder);
  for (const record of filtered) lanes[record.band].push(record);
  $("rec-status").textContent = filtered.length ? "추천 결과 " + format(filtered.length, "건") : "현재 등급과 필터에 맞는 학과가 없어요.";
  $("recommend-columns").innerHTML = lanes.map((records, index) => {
    const label = ["안정", "적정", "도전"][index];
    const cards = records.slice(0, limits[index]).map((record) => recCard(record, converted)).join("");
    const more = records.length > limits[index] ? '<div class="more-row"><button type="button" class="action" data-more="' +
      index + '" data-lane-page="' + limits[index] + '" aria-label="' + label + ' 결과 더 보기">더 보기</button></div>' : "";
    return '<section class="lane lane-' + index + '"><h2>' + label + '<span>' + format(records.length, "건") +
      '</span></h2>' + (cards || '<p class="empty">해당 학과가 없어요.</p>') + more + '</section>';
  }).join("");
}

const universityMetrics = [
  ["경쟁률", "경쟁률", ":1", 20, "#60763e"],
  ["취업률", "취업률", "%", 100, "#387592"],
  ["등록금", "연 등록금", "만원", 1000, "#aa6140"],
  ["장학금", "1인 장학금", "만원", 800, "#6e5890"],
  ["기숙사", "기숙사 수용률", "%", 100, "#3e8171"],
];
const browseSorts = {
  rate: ["경쟁률", true], employment: ["취업률", true], tuition: ["등록금", false],
  grant: ["장학금", true], dorm: ["기숙사", true],
};

function universityCard(university) {
  return '<article class="card"><div class="card-head"><h3>' + text(university.name) + '</h3>' +
    starButton("university", university.name, favoriteUniversities.has(university.name), university.name) + '</div>' +
    tags([university.지역, university.설립, "재학생 " + format(university.재학생, "명"), "모집단위 " + format(university.majors, "개")]) +
    universityMetrics.map(([key, label, unit, full, color]) => metric(label, university[key], unit, full, color)).join("") +
    '<button type="button" class="action primary" data-scope="' + text(university.name) + '">' +
    '🎯 이 대학 학과 추천</button></article>';
}
function renderBrowse() {
  const keyword = norm(settings["univ-search"]);
  const region = settings["browse-regions"];
  const starredWithMajor = new Set([...favoriteMajors].map((id) => admissions[id].university));
  const selectedOrder = browseSorts[settings["browse-order"]];
  const results = [...universities.values()].filter((university) =>
    (!keyword || university.searchNames.some((name) => name.includes(keyword))) &&
    (!region.length || region.includes(university.지역)) &&
    ownerMatches(university.설립, settings["browse-owner"]) &&
    (!settings["browse-starred"] || favoriteUniversities.has(university.name) || starredWithMajor.has(university.name))
  ).sort((a, b) => {
    if (!selectedOrder) return ko(a.name, b.name);
    const [key, descending] = selectedOrder;
    return numericOrder(a[key], b[key], descending) || ko(a.name, b.name);
  });
  $("browse-count").textContent = "🎓 " + format(results.length, "개 대학");
  $("university-cards").innerHTML = results.slice(0, browseLimit).map(universityCard).join("") ||
    '<p class="empty">조건에 맞는 대학이 없어요. 지역이나 검색어를 확인해 주세요.</p>';
  $("browse-more").innerHTML = results.length > browseLimit ?
    '<button type="button" class="action" data-browse-more>더 보기</button>' : "";
}

const compareMetrics = [
  ["모집인원", "명", (row) => row.모집인원],
  ["경쟁률", ":1", (row) => row.경쟁률, "low"],
  ["50% 컷", "등급", (row) => row.컷50],
  ["70% 컷", "등급", (row) => row.컷70],
  ["취업률", "%", (row, info) => info.취업률, "high"],
  ["연 등록금", "만원", (row, info) => info.등록금, "low"],
  ["1인 장학금", "만원", (row, info) => info.장학금, "high"],
  ["기숙사 수용률", "%", (row, info) => info.기숙사, "high"],
];
function renderComparison() {
  const records = [...comparing].map((id) => admissions[id]);
  $("compare-status").textContent = "비교할 학과를 최대 3곳 선택하세요. " + records.length + "/3 선택";
  $("comparison").innerHTML = records.length ? '<h2 id="comparison-title">선택 학과 비교</h2>' +
    '<p class="table-hint muted" id="comparison-hint">비교표를 옆으로 밀면 나머지 대학을 볼 수 있어요.</p>' +
    '<div class="table-scroll" tabindex="0" role="region" aria-labelledby="comparison-title" aria-describedby="comparison-hint"><table>' +
    '<thead><tr><th scope="col">비교 항목</th>' + records.map((row) =>
      '<th scope="col">' + text(row.대학명) + '<br>' + text(row.모집단위) + '<br><span class="muted">' +
      text(row.전형명) + '</span></th>').join("") + '</tr></thead><tbody>' +
    compareMetrics.map(([label, unit, getValue, direction]) => {
      const values = records.map((row) => getValue(row, universities.get(row.university) || {}));
      const known = values.filter((number) => number != null);
      const best = direction === "low" ? Math.min(...known) : Math.max(...known);
      return '<tr><th scope="row">' + label + '</th>' + values.map((value) =>
        '<td>' + format(value, unit) + (direction && known.length > 1 && best === value ?
          ' <span role="img" aria-label="비교에서 가장 좋은 값">👑</span>' : "") + '</td>').join("") + '</tr>';
    }).join("") + '</tbody></table></div>' : "";
}
function renderFavorites() {
  $("favorite-list").innerHTML = [...favoriteMajors].map((id) => {
    const row = admissions[id];
    return '<div class="card saved-row"><label><input type="checkbox" data-compare="' + id + '"' +
      (comparing.has(id) ? " checked" : "") + '><span><strong>' + text(row.대학명) + ' · ' + text(row.모집단위) +
      '</strong><br><span class="muted">' + text(row.지역 + " · " + row.전형명) + '</span></span></label>' +
      starButton("major", id, true, row.대학명 + " " + row.모집단위) + '</div>';
  }).join("") || '<p class="empty">추천 화면에서 학과 옆 별을 눌러 저장하세요.</p>';
  renderComparison();
  $("saved-universities").innerHTML = favoriteUniversities.size ?
    '<div class="section-heading"><h2>저장한 대학</h2></div><div class="saved-list">' +
    [...favoriteUniversities].map((name) => '<div class="card saved-row"><strong>' + text(name) + '</strong>' +
      starButton("university", name, true, name) + '</div>').join("") + '</div>' : "";
}

const tabs = ["recommend", "browse", "favorites"];
function renderActive() {
  if (active === "recommend") renderRecommendations();
  if (active === "browse") renderBrowse();
  if (active === "favorites") renderFavorites();
}
function switchTab(next, focus = false) {
  active = next;
  for (const id of tabs) {
    const selected = id === next;
    $("tab-" + id).setAttribute("aria-selected", String(selected));
    $("tab-" + id).tabIndex = selected ? 0 : -1;
    $(id).hidden = !selected;
  }
  renderActive();
  if (focus) $("tab-" + next).focus();
}
for (const [index, tab] of tabs.entries()) {
  const button = $("tab-" + tab);
  button.addEventListener("click", () => switchTab(tab));
  button.addEventListener("keydown", (event) => {
    const destinations = { ArrowLeft: (index + 2) % 3, ArrowRight: (index + 1) % 3, Home: 0, End: 2 };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    switchTab(tabs[destinations[event.key]], true);
  });
}

for (const id of Object.keys(inputDefaults)) {
  const input = $(id);
  if (input.type === "checkbox") input.checked = settings[id];
  else input.value = settings[id];
  input.addEventListener("input", () => {
    settings[id] = input.type === "checkbox" ? input.checked : input.value;
    limits = [pageSize, pageSize, pageSize];
    browseLimit = browsePage;
    save();
    renderActive();
  });
}
$("recommend-form").addEventListener("submit", (event) => event.preventDefault());
$("browse-form").addEventListener("submit", (event) => event.preventDefault());
const regionEntries = regions.map((name) => [name, name]);
renderChips("rec-regions", regionEntries);
renderChips("browse-regions", regionEntries);
renderChips("fields", Object.entries(interests).map(([key, [emoji]]) => [key, emoji + " " + key]));
renderChips("subjects", Object.keys(subjects).map((key) => [key, key]));

document.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  const { chip, value, star, major, more, scope } = button.dataset;
  if (chip) {
    const pressed = !settings[chip].includes(value);
    settings[chip] = pressed ? [...settings[chip], value] : settings[chip].filter((item) => item !== value);
    button.setAttribute("aria-pressed", String(pressed));
    limits = [pageSize, pageSize, pageSize];
    browseLimit = browsePage;
    save();
    renderActive();
  }
  if (star) {
    const isMajor = star === "major";
    const set = isMajor ? favoriteMajors : favoriteUniversities;
    const key = isMajor ? Number(value) : value;
    if (set.has(key)) {
      set.delete(key);
      if (isMajor) comparing.delete(key);
    } else {
      set.add(key);
    }
    save();
    if (active === "favorites" || (active === "browse" && settings["browse-starred"])) {
      renderActive();
    } else {
      button.setAttribute("aria-pressed", String(set.has(key)));
      button.textContent = set.has(key) ? "★" : "☆";
    }
  }
  if (major !== undefined) {
    settings["major-search"] = major;
    $("major-search").value = major;
    limits = [pageSize, pageSize, pageSize];
    save();
    renderRecommendations();
    $("major-search").focus({ preventScroll: true });
  }
  if (more !== undefined) {
    const nextIndex = limits[Number(more)];
    limits[Number(more)] += pageSize;
    renderRecommendations();
    document.querySelectorAll(".lane-" + more + " .star")[nextIndex]?.focus();
  }
  if (button.hasAttribute("data-browse-more")) {
    const nextIndex = browseLimit;
    browseLimit += browsePage;
    renderBrowse();
    $("university-cards").querySelectorAll(".star")[nextIndex]?.focus();
  }
  if (scope) {
    universityScope = scope;
    settings["major-search"] = "";
    settings["rec-regions"] = [];
    settings["rec-owner"] = "";
    $("major-search").value = "";
    $("rec-owner").value = "";
    renderChips("rec-regions", regionEntries);
    limits = [pageSize, pageSize, pageSize];
    save();
    switchTab("recommend", true);
    window.scrollTo(0, 0);
  }
  if (button.hasAttribute("data-clear-scope")) {
    universityScope = null;
    limits = [pageSize, pageSize, pageSize];
    renderRecommendations();
    $("major-search").focus();
  }
});
$("favorite-list").addEventListener("change", (event) => {
  const input = event.target;
  if (!input.matches("[data-compare]")) return;
  const id = Number(input.dataset.compare);
  if (input.checked && comparing.size === 3) {
    input.checked = false;
    $("compare-status").textContent = "이미 3곳을 골랐어요. 다른 학과를 선택하려면 한 곳의 체크를 해제하세요.";
    return;
  }
  if (input.checked) comparing.add(id);
  else comparing.delete(id);
  save();
  renderComparison();
});
switchTab("recommend");

