"use strict";

const INTERESTS = {
  "컴퓨터·AI": ["💻", "컴퓨터,소프트웨어,인공지능,ai,데이터,정보보호,사이버,코딩,게임,디지털"],
  "기계·전자": ["🤖", "기계,전자,전기,로봇,자동차,모빌리티,메카트로닉스,반도체,제어,항공,신소재"],
  "건축·환경": ["🏗️", "건축,토목,건설,환경,도시,조경,공간,에너지"],
  "해양·물류": ["🌊", "해양,해운,항해,선박,조선,물류,수산,항만,운송,무역"],
  "의료·건강": ["🩺", "의예,의학,간호,약학,치의,한의,보건,치료,재활,응급,방사선,임상,치위생,건강,의료,안경광학,치기공"],
  "교육": ["🧑‍🏫", "교육,교직,사범,유아,보육"],
  "경영·경제": ["💰", "경영,경제,회계,금융,세무,마케팅,무역,재무,비즈니스,창업"],
  "디자인·미술": ["🎨", "디자인,미술,회화,조형,공예,일러스트,만화,애니메이션,패션"],
  "미디어·방송": ["🎬", "미디어,방송,영상,영화,언론,콘텐츠,광고,신문,커뮤니케이션"],
  "외국어·국제": ["🌏", "영어,영문,일어,일본,중국,중어,불어,독어,스페인,통번역,외국어,국제,글로벌,외교"],
  "생명·식품": ["🧬", "생명,생물,바이오,식품,영양,동물,농업,식물,원예,수의,축산"],
  "사회·행정·법": ["⚖️", "사회,행정,법학,경찰,정치,복지,심리,상담,소방"],
  "체육·스포츠": ["⚽", "체육,스포츠,운동,태권도,레저,골프,경호,무도"],
  "수학·과학": ["🔬", "수학,통계,물리,화학,지구,천문,과학,나노"],
  "인문·역사": ["📚", "인문,국어,국문,문학,역사,사학과,철학,고고,문화유산,문헌,종교"],
  "음악·공연": ["🎵", "음악,실용음악,공연,연극,무용,작곡,성악,뮤지컬,피아노,악기"]
};

const SUBJECTS = {
  국어: "국어,국문,문학,문예,언어,한국어",
  수학: "수학,통계,데이터,보험계리",
  영어: "영어,영문,영미,통번역,국제",
  사회: "사회,복지,정치,행정,경제,지리",
  역사: "역사,사학과,고고,문화유산,박물관",
  물리: "물리,전자,기계,천문,반도체,전기",
  화학: "화학,화공,신소재,약학,고분자",
  생명과학: "생명,생물,바이오,유전,식품,동물",
  지구과학: "지구,천문,기상,해양,지질,환경",
  정보: "컴퓨터,소프트웨어,데이터,인공지능,ai,정보,사이버",
  미술: "미술,디자인,회화,공예,조형,애니메이션",
  음악: "음악,작곡,성악,공연,피아노,뮤지컬",
  체육: "체육,스포츠,운동,태권도,무도,레저"
};

const ACTIVITY_KEYWORDS = {
  코딩: "컴퓨터,소프트웨어,데이터,인공지능,ai,정보",
  프로그래밍: "컴퓨터,소프트웨어,데이터,인공지능,ai,정보",
  앱: "컴퓨터,소프트웨어,모바일",
  봉사: "복지,간호,보건,교육,상담",
  멘토링: "교육,상담,심리,청소년",
  로봇: "로봇,기계,전자,자동화,메카트로닉스",
  실험: "화학,물리,생명,바이오,과학",
  탐구: "과학,수학,물리,화학,생명",
  방송: "방송,영상,미디어,언론",
  영상: "영상,영화,미디어,콘텐츠",
  토론: "정치,사회,행정,법학,언론",
  독서: "문학,문예,문헌,국문",
  글쓰기: "문예,문학,국문,언론",
  창업: "창업,경영,비즈니스,마케팅",
  모의투자: "경제,금융,회계,경영",
  환경: "환경,에너지,생태,조경",
  그림: "미술,회화,디자인,조형",
  밴드: "음악,공연,작곡,실용음악",
  연극: "연극,공연,영화,연기,뮤지컬",
  축구: "체육,스포츠,운동",
  요리: "조리,식품,영양,외식",
  여행: "관광,호텔,국제,항공서비스"
};

const BUCKETS = { safe: "안정", target: "적정", reach: "도전" };
const REGION_ORDER = ["부산", "울산", "경남", "서울", "경기", "인천", "대구", "경북", "대전", "세종", "충남", "충북", "전북", "전남광주", "강원", "제주"];
const REGIONS = REGION_ORDER.filter(region => ADMISSIONS.some(row => row.지역 === region));
const REGION_LABELS = { 전남광주: "광주·전남" };
const BROWSE_METRICS = [
  { key: "신입생경쟁률", label: "신입생 경쟁률", cap: 20, unit: ":1", color: "rate" },
  { key: "취업률", label: "취업률", cap: 100, unit: "%", color: "employment" },
  { key: "평균등록금", label: "연 등록금", cap: 1000, unit: "만원", color: "tuition" },
  { key: "장학금", label: "1인 장학금", cap: 800, unit: "만원", color: "scholarship" },
  { key: "기숙사수용률", label: "기숙사 수용률", cap: 100, unit: "%", color: "housing" }
];

const STORAGE_KEY = "daehak.finder.v1";
const DEFAULT_RECOMMEND = { grade: "", scale: "9", regions: [], interests: [], subjects: [], activities: "", query: "", owner: "all", sort: "fit", university: "" };
const DEFAULT_BROWSE = { query: "", regions: ["부산"], owner: "all", sort: "rate", onlyFavorites: false };
const RECOMMEND_INPUTS = { grade: "grade", scale: "scale", activities: "activities", query: "major-search", owner: "recommend-owner", sort: "recommend-sort" };
const BROWSE_INPUTS = { query: "browse-search", owner: "browse-owner", sort: "browse-sort", onlyFavorites: "browse-favorites" };
const formatNumber = new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 2 });
const normalize = text => text.toLowerCase().replace(/\s+/g, "");
const collator = new Intl.Collator("ko");
const byId = id => document.getElementById(id);

function readStorage() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

const saved = readStorage();
const state = {
  recommend: { ...DEFAULT_RECOMMEND, ...saved.recommend },
  browse: { ...DEFAULT_BROWSE, ...saved.browse },
  favoriteMajors: new Set(saved.favoriteMajors),
  favoriteUniversities: new Set(saved.favoriteUniversities),
  comparison: (saved.comparison || []).slice(0, 3)
};

const admissions = ADMISSIONS.map((row, id) => ({ ...row, id, searchName: normalize(row.모집단위) }));
const universities = new Map();
for (const row of admissions) {
  if (!universities.has(row.대학명)) {
    universities.set(row.대학명, { name: row.대학명, region: row.지역, owner: row.설립, majors: new Set(), info: UNIV_INFO[row.대학명] || {} });
  }
  universities.get(row.대학명).majors.add(row.모집단위);
}
let activeTab = "recommend";
let shown = initialLimits();

function initialLimits() {
  return { safe: 10, target: 10, reach: 10 };
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      ...state,
      favoriteMajors: [...state.favoriteMajors],
      favoriteUniversities: [...state.favoriteUniversities]
    }));
  } catch {
    // The app remains usable when local file storage is disabled.
  }
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(text, className, action) {
  const node = element("button", className, text);
  node.type = "button";
  node.addEventListener("click", action);
  return node;
}

function display(value, unit = "") {
  return value == null ? "정보 없음" : formatNumber.format(value) + unit;
}

function chipList(id, entries, selected, onToggle) {
  const container = byId(id);
  const isActive = key => key === "" ? !selected().length : selected().includes(key);
  container.replaceChildren(...entries.map(([key, label]) => {
    const chip = button(label, "chip", () => {
      onToggle(key);
      for (const sibling of container.children) {
        sibling.setAttribute("aria-pressed", String(isActive(sibling.dataset.key)));
      }
    });
    chip.dataset.key = key;
    chip.setAttribute("aria-pressed", String(isActive(key)));
    return chip;
  }));
}

function syncInputs(config, inputs) {
  for (const [key, id] of Object.entries(inputs)) {
    const control = byId(id);
    if (control.type === "checkbox") control.checked = config[key];
    else control.value = config[key];
  }
}

function bindInputs(config, inputs, callback) {
  for (const [key, id] of Object.entries(inputs)) {
    const control = byId(id);
    const event = control.type === "checkbox" || control.tagName === "SELECT" ? "change" : "input";
    control.addEventListener(event, () => {
      config[key] = control.type === "checkbox" ? control.checked : control.value;
      callback();
    });
  }
}

function bindChips(id, entries, scope, key, callback) {
  chipList(id, entries, () => state[scope][key], value => {
    const selections = state[scope][key];
    state[scope][key] = value === "" ? [] : selections.includes(value)
      ? selections.filter(item => item !== value) : [...selections, value];
    callback();
  });
}

function ownerMatches(owner, filter) {
  if (filter === "all") return true;
  if (filter === "private") return owner === "사립";
  return ["국립", "공립", "국립대법인"].includes(owner);
}

function midpointPercentiles(cumulative) {
  return cumulative.map((limit, index) => (limit + (cumulative[index - 1] || 0)) / 2);
}

const FIVE_MIDPOINTS = midpointPercentiles([10, 34, 66, 90, 100]);
const NINE_MIDPOINTS = midpointPercentiles([4, 11, 23, 40, 60, 77, 89, 96, 100]);

function convertGrade(grade) {
  const lower = Math.floor(grade) - 1;
  const upper = Math.min(lower + 1, FIVE_MIDPOINTS.length - 1);
  const percentile = FIVE_MIDPOINTS[lower] + (grade % 1) * (FIVE_MIDPOINTS[upper] - FIVE_MIDPOINTS[lower]);
  const bracket = NINE_MIDPOINTS.findIndex(boundary => boundary >= percentile);
  const fraction = (percentile - NINE_MIDPOINTS[bracket - 1]) / (NINE_MIDPOINTS[bracket] - NINE_MIDPOINTS[bracket - 1]);
  return bracket + fraction;
}

function bucketFor(distance) {
  const rounded = Math.round(distance * 1e9) / 1e9;
  if (rounded <= -0.5) return "safe";
  if (rounded <= 0.5) return "target";
  if (rounded <= 1) return "reach";
  return null;
}

function preferenceSources(config) {
  const activity = config.activities.trim();
  const activitySources = new Map();
  for (const [term, terms] of Object.entries(ACTIVITY_KEYWORDS)) {
    if (normalize(activity).includes(normalize(term))) activitySources.set(term, terms);
  }
  for (const term of activity.split(/[\s,·/;]+/)) {
    if (term.length >= 2 && !["동아리", "대회", "활동", "참여", "경험", "프로젝트"].includes(term) && !activitySources.has(term)) {
      activitySources.set(term, term);
    }
  }
  return [
    { title: "관심", points: 3, items: config.interests.map(key => [key, INTERESTS[key]?.[1]]) },
    { title: "과목", points: 2, items: config.subjects.map(key => [key, SUBJECTS[key]]) },
    { title: "경험", points: 1.5, items: [...activitySources] }
  ].map(category => ({
    ...category,
    items: category.items.filter(([, words]) => words).map(([label, words]) => [label, words.split(",").map(normalize)])
  }));
}

function fitFor(searchName, sources) {
  let score = 0;
  const reasons = [];
  for (const category of sources) {
    const match = category.items.find(([, keywords]) => keywords.some(keyword => searchName.includes(keyword)));
    if (match) {
      score += category.points;
      reasons.push(category.title + " " + match[0] + " +" + category.points);
    }
  }
  return { score, percent: Math.round(score / 6.5 * 100), reasons };
}

function compareNumbers(left, right, direction = 1) {
  if (left == null) return right == null ? 0 : 1;
  if (right == null) return -1;
  return (left - right) * direction;
}

function recommendOrder(order, a, b) {
  const tie = (b.fit.score - a.fit.score)
    || (Math.abs(a.distance) - Math.abs(b.distance))
    || collator.compare(a.row.대학명, b.row.대학명);
  if (order === "distance") return (Math.abs(a.distance) - Math.abs(b.distance)) || tie;
  if (order === "rate") return compareNumbers(a.row.경쟁률, b.row.경쟁률) || tie;
  if (order === "seats") return compareNumbers(a.row.모집인원, b.row.모집인원, -1) || tie;
  return tie;
}

function renderUniversityContext() {
  const university = state.recommend.university;
  const node = byId("university-context");
  node.hidden = !university;
  if (!university) return;
  const clear = button("✕ 전체 대학 보기", "text-button", () => {
    state.recommend.university = "";
    updateRecommendations();
    byId("grade").focus();
  });
  node.replaceChildren(element("span", "", university + " 학과만 보고 있어요"), clear);
}

function renderRecommendations() {
  const config = state.recommend;
  const maximum = Number(config.scale);
  const grade = Number(config.grade);
  const gradeValid = config.grade !== "" && grade >= 1 && grade <= maximum;
  const converted = gradeValid && maximum === 5;
  const comparisonGrade = converted ? convertGrade(grade) : grade;

  byId("grade").max = maximum;
  byId("grade").setAttribute("aria-invalid", String(Boolean(config.grade) && !gradeValid));
  byId("grade-hint").textContent = "1.0~" + maximum.toFixed(1) + " 등급을 입력해 주세요.";
  renderUniversityContext();
  byId("conversion").hidden = !converted;
  byId("conversion").textContent = converted
    ? "내 5등급제 " + formatNumber.format(grade) + "등급을 9등급제 " + comparisonGrade.toFixed(2) + "등급으로 바꿔 비교했어요. 대략적인 환산이라 참고만 해요."
    : "";
  byId("recommend-results").hidden = !gradeValid;
  byId("top-majors").hidden = true;
  byId("result-empty").hidden = gradeValid;
  byId("result-count").textContent = "";
  if (!gradeValid) {
    byId("result-empty").textContent = config.grade
      ? "선택한 등급제의 범위 안에서 내신 등급을 입력해 주세요."
      : "내신 등급을 입력하면 안정·적정·도전 학과를 볼 수 있어요.";
    byId("recommend-results").replaceChildren();
    return;
  }

  const groups = { safe: [], target: [], reach: [] };
  const candidates = [];
  const sources = preferenceSources(config);
  const hasPreferences = config.interests.length || config.subjects.length || config.activities.trim();
  const query = normalize(config.query);
  for (const row of admissions) {
    if (row.컷70 == null || (config.university && row.대학명 !== config.university)) continue;
    if (config.regions.length && !config.regions.includes(row.지역)) continue;
    if (!ownerMatches(row.설립, config.owner)) continue;
    const distance = comparisonGrade - row.컷70;
    const bucket = bucketFor(distance);
    if (!bucket) continue;
    const fit = fitFor(row.searchName, sources);
    if (hasPreferences && !fit.score) continue;
    const item = { row, distance, fit };
    candidates.push(item);
    if (row.searchName.includes(query)) groups[bucket].push(item);
  }

  const count = Object.values(groups).reduce((sum, group) => sum + group.length, 0);
  byId("result-count").textContent = display(count, "건");
  if (!count) {
    byId("result-empty").hidden = false;
    byId("result-empty").textContent = "조건에 맞는 입결이 없어요. 지역이나 검색어를 바꿔 보세요.";
  }
  renderTopMajors(candidates);
  for (const group of Object.values(groups)) group.sort((a, b) => recommendOrder(config.sort, a, b));
  byId("recommend-results").replaceChildren(...Object.entries(groups).map(([key, group]) => recommendationColumn(key, group, converted)));
}

function renderTopMajors(items) {
  const byName = new Map();
  for (const { row, fit } of items) {
    if (!byName.has(row.모집단위)) byName.set(row.모집단위, { name: row.모집단위, fit, schools: new Set() });
    byName.get(row.모집단위).schools.add(row.대학명);
  }
  const top = [...byName.values()].sort((a, b) => b.fit.score - a.fit.score || b.schools.size - a.schools.size || collator.compare(a.name, b.name)).slice(0, 5);
  byId("top-majors").hidden = !top.length;
  byId("top-chips").replaceChildren(...top.map(item => button(
    item.name + " · " + item.fit.percent + "% · " + item.schools.size + "곳",
    "chip top-chip",
    () => {
      state.recommend.query = item.name;
      byId("major-search").value = item.name;
      updateRecommendations();
      byId("major-search").focus({ preventScroll: true });
    }
  )));
}

function recommendationColumn(key, group, converted) {
  const node = element("section", "result-column " + key);
  const heading = element("h3", "column-title");
  heading.append(element("span", "", BUCKETS[key]), element("span", "count-badge", display(group.length)));
  node.append(heading);
  if (!group.length) node.append(element("p", "empty small", "조건에 맞는 학과가 없어요."));
  for (const item of group.slice(0, shown[key])) node.append(admissionCard(item, converted));
  if (group.length > shown[key]) {
    node.append(button("더 보기", "more-button", event => {
      const marker = event.currentTarget;
      const next = group.slice(shown[key], shown[key] + 10).map(item => admissionCard(item, converted));
      marker.before(...next);
      shown[key] += 10;
      if (shown[key] >= group.length) marker.remove();
      next[0]?.querySelector("button")?.focus({ preventScroll: true });
    }));
  }
  return node;
}

function starButton(kind, key, title) {
  const savedItems = kind === "major" ? state.favoriteMajors : state.favoriteUniversities;
  const node = button("", "star-button", () => {
    if (savedItems.has(key)) {
      savedItems.delete(key);
      if (kind === "major") state.comparison = state.comparison.filter(value => value !== key);
    } else {
      savedItems.add(key);
    }
    saveState();
    updateStar(node, savedItems.has(key), title);
    if (activeTab === "favorites") renderFavorites();
    if (activeTab === "browse" && state.browse.onlyFavorites) renderUniversities();
  });
  updateStar(node, savedItems.has(key), title);
  return node;
}

function updateStar(node, starred, title) {
  node.textContent = starred ? "★" : "☆";
  node.setAttribute("aria-pressed", String(starred));
  node.setAttribute("aria-label", title + (starred ? " 관심 목록에서 제거" : " 관심 목록에 추가"));
}

function meter(percentage, color) {
  const track = element("span", "meter " + color);
  track.setAttribute("aria-hidden", "true");
  const fill = element("span", "meter-fill");
  fill.style.width = Math.max(0, Math.min(percentage, 100)) + "%";
  track.append(fill);
  return track;
}

function badges(...items) {
  const node = element("div", "tags");
  node.append(...items.map(item => element("span", "tag", item)));
  return node;
}

function admissionCard({ row, fit }, converted) {
  const card = element("article", "admission-card");
  const title = element("div", "card-heading");
  const labels = element("div");
  labels.append(element("span", "card-kicker", row.대학명), element("h4", "", row.모집단위));
  title.append(labels, starButton("major", row.id, row.대학명 + " " + row.모집단위 + " " + row.전형명));
  const tags = [REGION_LABELS[row.지역] || row.지역, row.설립];
  if (converted) tags.push("환산 비교");
  card.append(title, badges(...tags), element("p", "track-name", row.전형명));

  const stats = element("dl", "admission-stats");
  for (const [label, value] of [
    ["70% 컷", display(row.컷70, "등급")],
    ["경쟁률", display(row.경쟁률, ":1")],
    ["모집인원", display(row.모집인원, "명")]
  ]) {
    const stat = element("div");
    stat.append(element("dt", "", label), element("dd", "", value));
    stats.append(stat);
  }
  const fitLine = element("div", "fit-label");
  fitLine.append(element("span", "", "어울림"), element("strong", "", fit.percent + "%"));
  card.append(stats, fitLine, meter(fit.percent, "fit"));
  if (fit.reasons.length) card.append(element("p", "fit-reasons", fit.reasons.join(" · ")));
  return card;
}

function updateRecommendations() {
  shown = initialLimits();
  saveState();
  renderRecommendations();
}

function schoolFavoriteNames() {
  const names = new Set(state.favoriteUniversities);
  for (const id of state.favoriteMajors) {
    if (admissions[id]) names.add(admissions[id].대학명);
  }
  return names;
}

function browseOrder(order, a, b) {
  const settings = {
    rate: ["신입생경쟁률", -1], employment: ["취업률", -1], tuition: ["평균등록금", 1],
    scholarship: ["장학금", -1], housing: ["기숙사수용률", -1]
  };
  const metric = settings[order];
  return (metric ? compareNumbers(a.info[metric[0]], b.info[metric[0]], metric[1]) : 0)
    || collator.compare(a.name, b.name);
}

function renderUniversities() {
  const config = state.browse;
  const query = normalize(config.query);
  const favorites = schoolFavoriteNames();
  const filtered = [...universities.values()].filter(school =>
    normalize(school.name).includes(query)
    && (!config.regions.length || config.regions.includes(school.region))
    && ownerMatches(school.owner, config.owner)
    && (!config.onlyFavorites || favorites.has(school.name))
  ).sort((a, b) => browseOrder(config.sort, a, b));

  byId("university-count").textContent = "🎓 " + filtered.length + "개 대학";
  byId("university-list").replaceChildren(...(filtered.length
    ? filtered.map(universityCard)
    : [element("p", "empty wide", "조건에 맞는 대학이 없어요.")]));
}

function universityCard(school) {
  const card = element("article", "panel university-card");
  const heading = element("div", "card-heading");
  heading.append(element("h3", "", school.name), starButton("university", school.name, school.name));
  card.append(heading, badges(
    REGION_LABELS[school.region] || school.region,
    school.owner,
    "재학생 " + display(school.info.재학생, "명"),
    "모집단위 " + school.majors.size + "개"
  ));
  const metrics = element("div", "university-metrics");
  for (const metric of BROWSE_METRICS) {
    const raw = school.info[metric.key];
    const item = element("div", "metric");
    const line = element("div", "metric-line");
    line.append(element("span", "", metric.label), element("strong", raw == null ? "muted" : "", display(raw, metric.unit)));
    item.append(line);
    if (raw != null) item.append(meter(raw / metric.cap * 100, metric.color));
    metrics.append(item);
  }
  card.append(metrics, button("🎯 이 대학 학과 추천", "primary-button", () => {
    state.recommend.university = school.name;
    if (!state.recommend.regions.includes(school.region)) state.recommend.regions = [];
    if (!ownerMatches(school.owner, state.recommend.owner)) state.recommend.owner = "all";
    state.recommend.query = "";
    syncInputs(state.recommend, RECOMMEND_INPUTS);
    renderRecommendChips();
    saveState();
    shown = initialLimits();
    switchTab("recommend", true);
    if (!state.recommend.grade) byId("grade").focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }));
  return card;
}

function renderFavorites() {
  const list = byId("favorite-list");
  const selected = state.comparison.filter(id => state.favoriteMajors.has(id) && admissions[id]);
  state.comparison = selected;
  const majors = [...state.favoriteMajors].map(id => admissions[id]).filter(Boolean);
  const schools = [...state.favoriteUniversities].map(name => universities.get(name)).filter(Boolean);
  byId("compare-count").textContent = "비교 " + selected.length + "/3";
  if (!majors.length && !schools.length) {
    list.replaceChildren(element("p", "empty", "아직 관심 목록이 비어 있어요. 대학이나 학과의 별을 눌러 저장해 보세요."));
  } else {
    list.replaceChildren(
      ...majors.map(row => favoriteMajor(row, selected)),
      ...schools.map(school => favoriteUniversity(school))
    );
  }
  renderComparison(selected);
}

function favoriteMajor(row, selected) {
  const card = element("div", "panel favorite-row");
  const label = element("label", "favorite-label");
  const checkbox = element("input");
  checkbox.type = "checkbox";
  checkbox.checked = selected.includes(row.id);
  checkbox.disabled = selected.length >= 3 && !checkbox.checked;
  checkbox.dataset.admission = row.id;
  checkbox.addEventListener("change", () => {
    state.comparison = checkbox.checked ? [...selected, row.id] : selected.filter(id => id !== row.id);
    saveState();
    renderFavorites();
    byId("favorite-list").querySelector('[data-admission="' + row.id + '"]').focus({ preventScroll: true });
  });
  const name = element("span");
  name.append(element("strong", "", row.모집단위), element("small", "", row.대학명 + " · " + row.전형명));
  label.append(checkbox, name);
  card.append(label, starButton("major", row.id, row.대학명 + " " + row.모집단위 + " " + row.전형명));
  return card;
}

function favoriteUniversity(school) {
  const card = element("div", "panel favorite-row");
  const name = element("span", "favorite-label university-favorite");
  name.append(element("strong", "", school.name), element("small", "", (REGION_LABELS[school.region] || school.region) + " · " + school.owner));
  card.append(name, starButton("university", school.name, school.name));
  return card;
}

function renderComparison(ids) {
  byId("comparison").hidden = !ids.length;
  const table = byId("comparison-table");
  if (!ids.length) {
    table.replaceChildren();
    return;
  }
  const rows = ids.map(id => admissions[id]);
  const headings = element("tr");
  headings.append(element("th", "", "항목"));
  for (const row of rows) {
    const cell = element("th", "", row.모집단위);
    cell.scope = "col";
    cell.append(element("small", "", row.대학명 + " · " + row.전형명));
    headings.append(cell);
  }
  headings.firstChild.scope = "col";
  const thead = element("thead");
  const tbody = element("tbody");
  thead.append(headings);
  const metrics = [
    ["모집인원", "모집인원", "명", 0],
    ["경쟁률", "경쟁률", ":1", 1],
    ["50% 컷", "컷50", "등급", 0],
    ["70% 컷", "컷70", "등급", 0],
    ["취업률", "취업률", "%", -1],
    ["연 등록금", "평균등록금", "만원", 1],
    ["1인 장학금", "장학금", "만원", -1],
    ["기숙사 수용률", "기숙사수용률", "%", -1]
  ];
  for (const [label, key, unit, direction] of metrics) {
    const tr = element("tr");
    const th = element("th", "", label);
    th.scope = "row";
    tr.append(th);
    const values = rows.map(row => row[key] ?? UNIV_INFO[row.대학명]?.[key]);
    const available = values.filter(value => value != null);
    const best = direction === 1 ? Math.min(...available) : Math.max(...available);
    for (const value of values) {
      const cell = element("td", "", display(value, unit));
      if (direction && rows.length > 1 && value != null && value === best) {
        const crown = element("span", "crown", " 👑");
        crown.setAttribute("role", "img");
        crown.setAttribute("aria-label", "선택한 학과 중 가장 좋은 값");
        cell.append(crown);
      }
      tr.append(cell);
    }
    tbody.append(tr);
  }
  table.replaceChildren(thead, tbody);
}

const tabNames = ["recommend", "browse", "favorites"];

function switchTab(name, focus = false) {
  activeTab = name;
  for (const tabName of tabNames) {
    const tab = byId("tab-" + tabName);
    const selected = tabName === name;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    byId(tabName).hidden = !selected;
    if (selected && focus) tab.focus({ preventScroll: true });
  }
  if (name === "recommend") renderRecommendations();
  if (name === "browse") renderUniversities();
  if (name === "favorites") renderFavorites();
}

for (const [index, name] of tabNames.entries()) {
  const tab = byId("tab-" + name);
  tab.addEventListener("click", () => switchTab(name));
  tab.addEventListener("keydown", event => {
    const destinations = {
      ArrowLeft: (index + tabNames.length - 1) % tabNames.length,
      ArrowRight: (index + 1) % tabNames.length,
      Home: 0,
      End: tabNames.length - 1
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    switchTab(tabNames[destinations[event.key]], true);
  });
}

const regionEntries = [["", "전체 지역"], ...REGIONS.map(region => [region, REGION_LABELS[region] || region])];
function renderRecommendChips() {
  bindChips("recommend-regions", regionEntries, "recommend", "regions", updateRecommendations);
  bindChips("interests", Object.entries(INTERESTS).map(([key, [icon]]) => [key, icon + " " + key]), "recommend", "interests", updateRecommendations);
  bindChips("subjects", Object.keys(SUBJECTS).map(key => [key, key]), "recommend", "subjects", updateRecommendations);
}

byId("recommend-form").addEventListener("submit", event => event.preventDefault());
byId("reset-recommend").addEventListener("click", () => {
  Object.assign(state.recommend, DEFAULT_RECOMMEND);
  syncInputs(state.recommend, RECOMMEND_INPUTS);
  renderRecommendChips();
  updateRecommendations();
});
syncInputs(state.recommend, RECOMMEND_INPUTS);
syncInputs(state.browse, BROWSE_INPUTS);
bindInputs(state.recommend, RECOMMEND_INPUTS, updateRecommendations);
const updateBrowse = () => {
  saveState();
  renderUniversities();
};
bindInputs(state.browse, BROWSE_INPUTS, updateBrowse);
renderRecommendChips();
bindChips("browse-regions", regionEntries, "browse", "regions", updateBrowse);
switchTab(activeTab);
