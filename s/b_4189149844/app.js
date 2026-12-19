(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const regions = ["부산", "경남", "울산", "서울", "경기", "인천", "강원", "대전", "세종", "충북", "충남", "대구", "경북", "전북", "전남광주", "제주"];
  const regionLabel = (name) => name === "전남광주" ? "전남·광주" : name;
  const interests = {
    "컴퓨터·AI": ["💻", "컴퓨터 소프트웨어 데이터 인공지능 AI 정보보안 정보통신 전산 사이버 정보시스템 디지털융합"],
    "기계·전자": ["🤖", "기계 자동차 전기 전자 반도체 로봇 메카트로닉스 모빌리티 항공우주"],
    "건축·환경": ["🏗️", "건축 토목 환경 조경 도시 건설 공간정보 인테리어"],
    "해양·물류": ["🌊", "해양 해운 항해 선박 조선 물류 운항 해사 항만 수산"],
    "의료·건강": ["🩺", "의예 의학 치의 한의 간호 약학 제약 물리치료 작업치료 임상병리 방사선 응급구조 보건 재활 치위생 의료 안경광학 언어치료"],
    "교육": ["🧑‍🏫", "교육 유아교육 특수교육 교직 사범 아동보육"],
    "경영·경제": ["💰", "경영 경제 회계 세무 금융 무역 통상 유통 마케팅 창업 호텔경영"],
    "디자인·미술": ["🎨", "디자인 미술 회화 조형 공예 일러스트 애니메이션 패션 만화 웹툰"],
    "미디어·방송": ["🎬", "미디어 방송 언론 신문 영상 콘텐츠 영화 광고 홍보 커뮤니케이션"],
    "외국어·국제": ["🌏", "영어 영문 중국어 중문 일본어 일문 불어 불문 독어 독문 스페인 러시아 외국어 글로벌 국제 한국어 통번역"],
    "생명·식품": ["🧬", "생명 바이오 생물 식품 영양 축산 원예 산림 동물 농생명 제과 조리"],
    "사회·행정·법": ["⚖️", "사회 복지 행정 법학 법무 경찰 정치 공공 소방 범죄 심리 아동 가족"],
    "체육·스포츠": ["⚽", "체육 스포츠 태권도 운동 무도 레저 경호"],
    "수학·과학": ["🔬", "수학 통계 물리 화학 천문 지구과학 지질 과학 반도체 신소재"],
    "인문·역사": ["📚", "인문 역사 사학 철학 문헌 문예 문화재 고고 국어 국문 윤리 종교"],
    "음악·공연": ["🎵", "음악 공연 실용음악 성악 작곡 피아노 연극 뮤지컬 무용 관현악 국악"]
  };
  const subjects = {
    "국어": "국어 국문 문예 문학 언론 미디어 한국어",
    "수학": "수학 통계 데이터 경제 금융 회계 산업공학",
    "영어": "영어 영문 통번역 국제 글로벌",
    "사회": "사회 복지 행정 법학 정치 경제 심리 공공 지리",
    "역사": "역사 사학 고고 문화재 한국학",
    "물리": "물리 기계 전자 전기 반도체 천문 신소재",
    "화학": "화학 화공 제약 약학 신소재 환경",
    "생명과학": "생명 바이오 생물 의예 간호 식품 동물",
    "지구과학": "지구 지질 환경 해양 천문 대기",
    "정보": "컴퓨터 소프트웨어 데이터 인공지능 AI 정보보안 전산 정보통신",
    "미술": "미술 디자인 조형 공예 회화 일러스트 웹툰",
    "음악": "음악 실용음악 작곡 성악 피아노 공연",
    "체육": "체육 스포츠 운동 태권도 재활 레저"
  };
  const activities = {
    "코딩": "컴퓨터 소프트웨어 데이터 인공지능 AI 정보보안 전산",
    "프로그래밍": "컴퓨터 소프트웨어 데이터 인공지능 AI 전산",
    "개발": "컴퓨터 소프트웨어 데이터 인공지능 AI 전산",
    "봉사": "복지 사회 간호 보건 교육 재활",
    "로봇": "로봇 기계 전자 메카트로닉스",
    "그림": "미술 디자인 조형 웹툰 회화",
    "독서": "국문 문예 문헌 국어 문학",
    "토론": "정치 법학 행정 사회 언론",
    "학생회": "행정 정치 경영 공공 교육",
    "방송": "미디어 방송 영상 언론 콘텐츠",
    "영상": "미디어 영상 영화 방송 콘텐츠",
    "실험": "화학 생명 바이오 물리 제약 과학",
    "탐구": "과학 화학 물리 생명 지구 수학",
    "창업": "창업 경영 경제 마케팅 무역",
    "요리": "조리 식품 영양 제과 외식",
    "축구": "스포츠 체육 운동 레저",
    "농구": "스포츠 체육 운동 레저",
    "합창": "음악 성악 실용음악 공연",
    "밴드": "음악 실용음악 공연",
    "연극": "연극 공연 영화 뮤지컬",
    "환경": "환경 조경 도시 산림 생태",
    "멘토링": "교육 아동 심리 복지",
    "또래상담": "심리 상담 복지 교육",
    "물류": "물류 해운 유통 무역",
    "댄스": "무용 공연 체육 실용음악"
  };

  const recDefaults = {
    grade: "3.5", scale: "9", regions: [], interests: [], subjects: [],
    experience: "", type: "all", query: "", sort: "fit"
  };
  const browseDefaults = { query: "", regions: ["부산"], type: "all", sort: "rate", starred: false };
  const tiers = [
    { key: "safe", label: "안정", range: "0.5등급 이상 좋음" },
    { key: "match", label: "적정", range: "70% 컷과 ±0.5 이내" },
    { key: "reach", label: "도전", range: "0.5 초과~1.0등급 부족" }
  ];
  const collator = new Intl.Collator("ko", { numeric: true });
  const numbers = new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 2 });
  const format = (value, suffix = "") => value == null ? "정보 없음" : numbers.format(value) + suffix;
  const asGrade = (value) => value == null ? "정보 없음" : value.toFixed(2);
  const escape = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  const normalize = (value) => String(value).normalize("NFKC").toLowerCase().replace(/\s+/g, "");
  const STORAGE_KEY = "ipsi-2026-v1";

  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {};
  } catch {
    // A local-file browser can restrict storage. The current session still works.
  }
  let rec = { ...recDefaults, ...saved.rec };
  const browse = { ...browseDefaults, ...saved.browse };
  const favoriteMajors = new Set(saved.majors ?? []);
  const favoriteSchools = new Set(saved.schools ?? []);
  const selected = new Set((saved.selected ?? []).filter((id) => favoriteMajors.has(id)).slice(0, 3));
  let activeTab = "recommend";
  let schoolScope = null;
  const exactMajor = () => rec.exactMajor || null;
  const initialLimits = () => Object.fromEntries(tiers.map(({ key }) => [key, 10]));
  let limits = initialLimits();
  let recommendationCache = null;

  const universities = new Map();
  const records = ADMISSIONS.map((row, index) => {
    const school = row.대학명;
    if (!universities.has(school)) {
      universities.set(school, {
        index: universities.size, name: school, region: row.지역, type: row.설립,
        majors: new Set(), info: UNIV_INFO[school] ?? {}
      });
    }
    const university = universities.get(school);
    university.majors.add(row.모집단위);
    return { ...row, id: index, university, normalizedMajor: normalize(row.모집단위) };
  });
  const schools = Array.from(universities.values());

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        rec, browse, majors: [...favoriteMajors], schools: [...favoriteSchools], selected: [...selected]
      }));
    } catch {
      // Storage is optional for rendering and interactions.
    }
  }

  function renderChips(container, values, group, choices, labels = (value) => value) {
    container.innerHTML = values.map((value) =>
      `<button type="button" class="chip" data-action="chip" data-group="${group}" data-value="${escape(value)}" aria-pressed="${choices.includes(value)}">${escape(labels(value))}</button>`
    ).join("");
  }

  function updateGradeHelp() {
    $("#grade").max = rec.scale;
    $("#grade-help").textContent = `1.0~${rec.scale}.0 사이의 평균 등급`;
  }

  function fillInputs() {
    for (const key of ["grade", "scale", "experience", "type", "query", "sort"]) {
      $("#recommend-form").elements.namedItem(key).value = rec[key];
    }
    for (const key of ["query", "type", "sort"]) {
      $("#browse-form").elements.namedItem(key).value = browse[key];
    }
    $("#browse-starred").checked = browse.starred;
    updateGradeHelp();
    renderChips($("#recommend-regions"), regions, "rec-regions", rec.regions, regionLabel);
    renderChips($("#browse-regions"), regions, "browse-regions", browse.regions, regionLabel);
    renderChips($("#interest-chips"), Object.keys(interests), "interests", rec.interests, (name) => interests[name][0] + " " + name);
    renderChips($("#subject-chips"), Object.keys(subjects), "subjects", rec.subjects);
  }

  function setTab(tab, scroll = false) {
    activeTab = tab;
    for (const control of document.querySelectorAll("[data-tab]")) {
      const current = control.dataset.tab === tab;
      control.setAttribute("aria-selected", String(current));
      control.tabIndex = current ? 0 : -1;
      document.getElementById(control.dataset.tab).hidden = !current;
    }
    if (tab === "recommend") renderRecommendations();
    if (tab === "browse") renderUniversities();
    if (tab === "favorites") renderFavorites();
    if (scroll) window.scrollTo(0, 0);
  }

  function gradeMidpoints(cumulative) {
    return cumulative.map((last, index) => (last + (cumulative[index - 1] ?? 0)) / 2);
  }

  const fiveMidpoints = gradeMidpoints([10, 34, 66, 90, 100]);
  const nineMidpoints = gradeMidpoints([4, 11, 23, 40, 60, 77, 89, 96, 100]);

  function convertFiveGrade(grade) {
    const lower = Math.floor(grade) - 1;
    const fraction = grade - Math.floor(grade);
    const percentile = fiveMidpoints[lower] + fraction * ((fiveMidpoints[lower + 1] ?? 95) - fiveMidpoints[lower]);
    const upper = nineMidpoints.findIndex((midpoint) => midpoint >= percentile);
    return upper + (percentile - nineMidpoints[upper - 1]) / (nineMidpoints[upper] - nineMidpoints[upper - 1]);
  }

  function matchesType(type, selection) {
    if (selection === "all") return true;
    return selection === "private" ? type === "사립" : type !== "사립";
  }

  function keywords(text) {
    return text.trim().split(/\s+/).map(normalize);
  }

  function matchers() {
    const make = (label, entries) => entries.map(([name, words]) => ({ label, name, words: keywords(words) }));
    const activityText = normalize(rec.experience);
    const activityMatches = Object.entries(activities).filter(([name]) => activityText.includes(normalize(name)));
    const knownLabels = new Set(activityMatches.map(([name]) => name));
    for (const term of rec.experience.match(/[\p{L}\p{N}]{2,}/gu) ?? []) {
      if (!knownLabels.has(term) && !["동아리", "활동", "경험", "참여", "프로젝트"].includes(term)) {
        activityMatches.push([term, term]);
      }
    }
    return [
      { points: 3, candidates: make("관심", rec.interests.map((name) => [name, interests[name][1]])) },
      { points: 2, candidates: make("과목", rec.subjects.map((name) => [name, subjects[name]])) },
      { points: 1.5, candidates: make("경험", activityMatches) }
    ];
  }

  function fitness(major, groups) {
    let points = 0;
    const reasons = [];
    for (const group of groups) {
      const hit = group.candidates.find((candidate) => candidate.words.some((term) => major.includes(term)));
      if (hit) {
        points += group.points;
        reasons.push(`${hit.label} ${hit.name} +${group.points}`);
      }
    }
    return { points, fit: Math.round(points * 100 / 6.5), reasons };
  }

  function compareNumbers(left, right, direction = 1) {
    if (left == null) return right == null ? 0 : 1;
    if (right == null) return -1;
    return (left - right) * direction;
  }

  function recommendationSort(left, right) {
    const order = {
      fit: (a, b) => b.points - a.points,
      near: (a, b) => a.distance - b.distance,
      rate: (a, b) => compareNumbers(a.row.경쟁률, b.row.경쟁률),
      seats: (a, b) => compareNumbers(a.row.모집인원, b.row.모집인원, -1)
    };
    return order[rec.sort](left, right) || left.distance - right.distance ||
      collator.compare(left.row.대학명, right.row.대학명) || left.row.id - right.row.id;
  }

  function classify(delta) {
    const difference = Math.round(delta * 1e8) / 1e8;
    if (difference >= 0.5) return "safe";
    if (difference >= -0.5) return "match";
    if (difference >= -1) return "reach";
    return null;
  }

  function calculateRecommendations() {
    const input = Number(rec.grade);
    const valid = Boolean(String(rec.grade).trim()) && Number.isFinite(input) && input >= 1 && input <= Number(rec.scale);
    if (!valid) return { valid };
    const grade = rec.scale === "5" ? convertFiveGrade(input) : input;
    const groups = matchers();
    const requireMatch = Boolean(rec.interests.length || rec.subjects.length || rec.experience.trim());
    const results = { safe: [], match: [], reach: [] };
    const top = new Map();
    const query = normalize(rec.query);
    const fitnessByMajor = new Map();
    for (const row of records) {
      if (row.컷70 == null || (schoolScope && row.대학명 !== schoolScope) ||
          (rec.regions.length && !rec.regions.includes(row.지역)) || !matchesType(row.설립, rec.type)) continue;
      const delta = row.컷70 - grade;
      const tier = classify(delta);
      if (!tier) continue;
      if (!fitnessByMajor.has(row.normalizedMajor)) {
        fitnessByMajor.set(row.normalizedMajor, fitness(row.normalizedMajor, groups));
      }
      const fit = fitnessByMajor.get(row.normalizedMajor);
      if (requireMatch && fit.points === 0) continue;
      if (fit.points) {
        if (!top.has(row.모집단위)) top.set(row.모집단위, { name: row.모집단위, ...fit, schools: new Set() });
        top.get(row.모집단위).schools.add(row.대학명);
      }
      const searchHit = exactMajor() ? row.모집단위 === exactMajor() : row.normalizedMajor.includes(query);
      if (searchHit) results[tier].push({ row, distance: Math.abs(delta), ...fit });
    }
    for (const entries of Object.values(results)) entries.sort(recommendationSort);
    const topFive = [...top.values()].sort((a, b) =>
      b.points - a.points || b.schools.size - a.schools.size || collator.compare(a.name, b.name)
    ).slice(0, 5);
    return { valid, grade, input, results, topFive, requireMatch };
  }

  function star(action, id, pressed, title) {
    const label = `${title} 관심 ${pressed ? "해제" : "저장"}`;
    return `<button type="button" class="star-button" data-action="${action}" data-id="${id}" data-title="${escape(title)}" aria-pressed="${pressed}" aria-label="${escape(label)}" title="${escape(label)}"><span aria-hidden="true">${pressed ? "★" : "☆"}</span></button>`;
  }

  function admissionCard({ row, fit, reasons }) {
    const major = escape(row.모집단위);
    return `<article class="admission-card">
      <div class="card-heading"><div><p class="school-name">${escape(row.대학명)}</p><h5>${major}</h5></div>
        ${star("star-major", row.id, favoriteMajors.has(row.id), row.대학명 + " " + row.모집단위)}
      </div>
      <div class="tag-list"><span class="tag">${escape(regionLabel(row.지역))}</span><span class="tag">${escape(row.설립)}</span>
        ${rec.scale === "5" ? '<span class="tag converted">환산 비교</span>' : ""}
      </div>
      <p class="track-name">${escape(row.전형명)}</p>
      <dl class="admission-metrics">
        <div><dt>70% 컷</dt><dd>${asGrade(row.컷70)}</dd></div>
        <div><dt>경쟁률</dt><dd>${format(row.경쟁률, ":1")}</dd></div>
        <div><dt>모집인원</dt><dd>${format(row.모집인원, "명")}</dd></div>
      </dl>
      <div class="fit-heading"><span>어울림</span><strong>${fit}%</strong></div>
      <progress class="fit-track" value="${fit}" max="100" aria-label="어울림 ${fit}%"></progress>
      ${reasons.length ? `<p class="fit-reasons">${escape(reasons.join(" · "))}</p>` : ""}
    </article>`;
  }

  function renderTier({ key, label, range }, entries) {
    return `<section class="tier ${key}" aria-labelledby="tier-${key}">
      <header class="tier-header"><div><h4 id="tier-${key}"><span class="tier-dot"></span>${label}</h4><span class="tier-count">${numbers.format(entries.length)}</span></div><p>${range}</p></header>
      <div class="tier-list">
        ${entries.length ? entries.slice(0, limits[key]).map(admissionCard).join("") : '<p class="empty compact">조건에 맞는 학과가 없어요.</p>'}
        ${entries.length > limits[key] ? `<button type="button" class="more-button" data-action="more" data-id="${key}" aria-label="${label} 학과 더 보기">더 보기 <span>+</span></button>` : ""}
      </div>
    </section>`;
  }

  function renderRecommendations() {
    recommendationCache ??= calculateRecommendations();
    const { valid, grade, input, results, topFive, requireMatch } = recommendationCache;
    const scope = $("#school-scope");
    scope.hidden = !schoolScope;
    $("#scope-label").textContent = schoolScope ? `${schoolScope} 학과만 보고 있어요` : "";
    const conversion = $("#conversion");
    conversion.hidden = !valid || rec.scale !== "5";
    conversion.textContent = conversion.hidden ? "" :
      `내 5등급제 ${numbers.format(input)}등급을 9등급제 ${grade.toFixed(2)}등급으로 바꿔 비교했어요. 대략적인 환산이라 참고만 해요.`;
    $("#grade").setAttribute("aria-invalid", String(!valid && Boolean(rec.grade)));
    const topContainer = $("#top-majors");
    if (!valid) {
      topContainer.innerHTML = '<p class="muted">내신 등급을 입력해 주세요.</p>';
      $("#result-count").textContent = "";
      $("#recommend-results").innerHTML = `<p class="empty full-width">내신 평균 등급을 1.0~${rec.scale}.0 사이로 입력해 주세요.</p>`;
      return;
    }
    topContainer.innerHTML = topFive.length ? topFive.map(({ name, fit, schools: offered }) =>
      `<button type="button" class="top-chip" data-action="top-major" data-value="${escape(name)}" aria-pressed="${exactMajor() === name}"><strong>${escape(name)}</strong><span>${fit}% · ${offered.size}곳</span></button>`
    ).join("") : `<p class="muted">${requireMatch ? "현재 조건에 맞는 학과가 없어요." : "관심 분야, 과목 또는 경험을 입력하면 어울리는 학과를 보여 드려요."}</p>`;
    const total = Object.values(results).reduce((sum, entries) => sum + entries.length, 0);
    $("#result-count").textContent = `${numbers.format(total)}건`;
    $("#recommend-results").innerHTML = tiers.map((tier) => renderTier(tier, results[tier.key])).join("");
  }

  function refreshRecommendations() {
    recommendationCache = null;
    limits = initialLimits();
    save();
    if (activeTab === "recommend") renderRecommendations();
  }

  const metrics = [
    { sort: "rate", label: "신입생 경쟁률", key: "신입생 경쟁률", unit: ":1", max: 20, color: "blue", direction: -1 },
    { sort: "employment", label: "취업률", key: "취업률", unit: "%", max: 100, color: "green", direction: -1 },
    { sort: "tuition", label: "평균 등록금", key: "평균 등록금", unit: "만원", max: 1000, color: "orange", direction: 1 },
    { sort: "aid", label: "1인 장학금", key: "학생 1인당 연간 장학금", unit: "만원", max: 800, color: "purple", direction: -1 },
    { sort: "housing", label: "기숙사 수용률", key: "기숙사 수용률", unit: "%", max: 100, color: "teal", direction: -1 }
  ];

  function renderMetric(metric, info) {
    const value = info[metric.key];
    return `<div class="school-metric">
      <div><span>${metric.label}</span><strong>${format(value, metric.unit)}</strong></div>
      ${value == null ? "" : `<progress class="school-track ${metric.color}" value="${Math.min(value, metric.max)}" max="${metric.max}" aria-label="${metric.label} ${format(value, metric.unit)}"></progress>`}
    </div>`;
  }

  function universityCard(school) {
    return `<article class="university-card">
      <div class="card-heading"><h4>${escape(school.name)}</h4>
        ${star("star-school", school.index, favoriteSchools.has(school.name), school.name)}
      </div>
      <div class="tag-list">
        <span class="tag">${escape(regionLabel(school.region))}</span><span class="tag">${escape(school.type)}</span>
        <span class="tag">재학생 ${format(school.info.재학생, "명")}</span>
        <span class="tag">모집단위 ${format(school.majors.size, "개")}</span>
      </div>
      <div class="school-metrics">${metrics.map((metric) => renderMetric(metric, school.info)).join("")}</div>
      <button type="button" class="outline-button" data-action="scope-school" data-id="${school.index}">🎯 이 대학 학과 추천</button>
    </article>`;
  }

  function isSchoolStarred(name) {
    return favoriteSchools.has(name) || [...favoriteMajors].some((id) => records[id]?.대학명 === name);
  }

  function renderUniversities() {
    const query = normalize(browse.query);
    const metric = metrics.find(({ sort }) => sort === browse.sort);
    const results = schools.filter((school) =>
      normalize(school.name).includes(query) && matchesType(school.type, browse.type) &&
      (!browse.regions.length || browse.regions.includes(school.region)) &&
      (!browse.starred || isSchoolStarred(school.name))
    );
    results.sort((a, b) => {
      const comparison = metric ? compareNumbers(a.info[metric.key], b.info[metric.key], metric.direction) : 0;
      return comparison || collator.compare(a.name, b.name);
    });
    $("#university-count").textContent = `🎓 ${numbers.format(results.length)}개 대학`;
    $("#university-list").innerHTML = results.length ? results.map(universityCard).join("") :
      '<p class="empty full-width">조건에 맞는 대학이 없어요. 검색어나 지역을 바꿔 보세요.</p>';
  }

  const comparisons = [
    { label: "모집인원", value: (row) => row.모집인원, unit: "명" },
    { label: "경쟁률", value: (row) => row.경쟁률, unit: ":1", better: Math.min },
    { label: "50% 컷", value: (row) => row.컷50, grade: true },
    { label: "70% 컷", value: (row) => row.컷70, grade: true },
    { label: "취업률", value: (row) => row.university.info.취업률, unit: "%", better: Math.max },
    { label: "연 등록금", value: (row) => row.university.info["평균 등록금"], unit: "만원", better: Math.min },
    { label: "1인 장학금", value: (row) => row.university.info["학생 1인당 연간 장학금"], unit: "만원", better: Math.max },
    { label: "기숙사 수용률", value: (row) => row.university.info["기숙사 수용률"], unit: "%", better: Math.max }
  ];

  function renderComparison() {
    const entries = [...selected].map((id) => records[id]).filter(Boolean);
    $("#selected-count").textContent = `${entries.length}/3 선택`;
    const comparison = $("#comparison");
    if (!entries.length) {
      comparison.innerHTML = '<p class="empty">저장한 학과의 체크 상자를 선택하면 비교표가 표시돼요.</p>';
      return;
    }
    comparison.innerHTML = `<div class="table-scroll" tabindex="0" role="region" aria-label="학과 비교표"><table>
      <thead><tr><th scope="col">비교 항목</th>${entries.map((row) => `<th scope="col"><span>${escape(row.대학명)}</span>${escape(row.모집단위)}<small>${escape(row.전형명)}</small></th>`).join("")}</tr></thead>
      <tbody>${comparisons.map(({ label, value, unit, grade, better }) => {
        const values = entries.map(value);
        const usable = values.filter((field) => field != null);
        const best = better && usable.length >= 2 ? better(...usable) : null;
        return `<tr><th scope="row">${label}</th>${values.map((field) => {
          const crown = best != null && field === best ? ' <span title="가장 좋은 값" aria-label="가장 좋은 값">👑</span>' : "";
          return `<td>${grade ? asGrade(field) : format(field, unit)}${crown}</td>`;
        }).join("")}</tr>`;
      }).join("")}</tbody>
    </table></div>`;
  }

  function renderFavorites() {
    const entries = [...favoriteMajors].map((id) => records[id]).filter(Boolean);
    $("#favorite-majors").innerHTML = entries.length ? entries.map((row) =>
      `<div class="saved-item">
        <label class="saved-check"><input type="checkbox" data-compare-id="${row.id}" ${selected.has(row.id) ? "checked" : selected.size >= 3 ? "disabled" : ""}>
          <span><strong>${escape(row.모집단위)}</strong><small>${escape(row.대학명)} · ${escape(row.전형명)}</small></span>
        </label>
        ${star("star-major", row.id, true, row.대학명 + " " + row.모집단위)}
      </div>`
    ).join("") : '<p class="empty">추천 결과에서 별을 누르면 이곳에 학과가 모여요.</p>';
    const savedUniversities = [...favoriteSchools].map((name) => universities.get(name)).filter(Boolean);
    $("#favorite-universities").innerHTML = savedUniversities.length ? savedUniversities.map((school) =>
      `<div class="saved-item"><div><strong>${escape(school.name)}</strong><small>${escape(regionLabel(school.region))} · ${escape(school.type)}</small></div>
        <div class="saved-actions"><button type="button" class="outline-button" data-action="scope-school" data-id="${school.index}">학과 추천</button>
        ${star("star-school", school.index, true, school.name)}</div>
      </div>`
    ).join("") : '<p class="empty">대학 둘러보기에서 별을 누르면 이곳에 대학이 모여요.</p>';
    renderComparison();
  }

  function updateFavoriteCount() {
    const count = favoriteMajors.size + favoriteSchools.size;
    $("#favorite-count").hidden = count === 0;
    $("#favorite-count").textContent = count;
  }

  function toggleStar(button, isMajor) {
    const index = Number(button.dataset.id);
    const value = isMajor ? index : schools[index].name;
    const collection = isMajor ? favoriteMajors : favoriteSchools;
    const pressed = !collection.has(value);
    if (pressed) collection.add(value);
    else {
      collection.delete(value);
      if (isMajor) selected.delete(value);
    }
    save();
    updateFavoriteCount();
    if (activeTab === "favorites") renderFavorites();
    else if (activeTab === "browse" && browse.starred) renderUniversities();
    else {
      const label = `${button.dataset.title} 관심 ${pressed ? "해제" : "저장"}`;
      button.setAttribute("aria-pressed", pressed);
      button.setAttribute("aria-label", label);
      button.title = label;
      button.firstElementChild.textContent = pressed ? "★" : "☆";
    }
  }

  function toggleChip(button) {
    const group = button.dataset.group;
    const preferences = group === "browse-regions" ? browse : rec;
    const field = group.endsWith("regions") ? "regions" : group;
    const value = button.dataset.value;
    const current = preferences[field];
    const pressed = !current.includes(value);
    preferences[field] = pressed ? [...current, value] : current.filter((item) => item !== value);
    button.setAttribute("aria-pressed", pressed);
    if (preferences === rec) refreshRecommendations();
    else {
      save();
      renderUniversities();
    }
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.tab) {
      setTab(button.dataset.tab);
      return;
    }
    const { action, id, value } = button.dataset;
    switch (action) {
      case "chip":
        toggleChip(button);
        break;
      case "top-major":
        rec.exactMajor = exactMajor() === value ? null : value;
        rec.query = exactMajor() || "";
        $("#major-query").value = rec.query;
        refreshRecommendations();
        [...$("#top-majors").querySelectorAll("button")].find((option) => option.dataset.value === value)?.focus();
        break;
      case "more": {
        const tier = tiers.find(({ key }) => key === id);
        const previousCount = limits[id];
        limits[id] += 10;
        const existing = button.closest(".tier");
        existing.outerHTML = renderTier(tier, recommendationCache.results[id]);
        $("#tier-" + id).closest(".tier").querySelectorAll(".star-button")[previousCount]?.focus();
        break;
      }
      case "star-major":
        toggleStar(button, true);
        break;
      case "star-school":
        toggleStar(button, false);
        break;
      case "scope-school":
        schoolScope = schools[Number(id)].name;
        rec.query = "";
        rec.exactMajor = null;
        // A scoped search takes precedence over conflicting region and school-type filters.
        if (rec.regions.length && !rec.regions.includes(schools[Number(id)].region)) rec.regions = [];
        if (!matchesType(schools[Number(id)].type, rec.type)) rec.type = "all";
        fillInputs();
        refreshRecommendations();
        setTab("recommend", true);
        $("#tab-recommend").focus();
        break;
      default:
        break;
    }
  });

  $(".tabs").addEventListener("keydown", (event) => {
    const tabs = Array.from(document.querySelectorAll("[data-tab]"));
    const index = tabs.indexOf(event.target);
    if (index < 0) return;
    const next = { ArrowLeft: (index + tabs.length - 1) % tabs.length, ArrowRight: (index + 1) % tabs.length,
      Home: 0, End: tabs.length - 1 }[event.key];
    if (next == null) return;
    event.preventDefault();
    tabs[next].focus();
    setTab(tabs[next].dataset.tab);
  });

  $("#reset-recommend").addEventListener("click", () => {
    rec = { ...recDefaults };
    schoolScope = null;
    fillInputs();
    refreshRecommendations();
  });

  $("#clear-scope").addEventListener("click", () => {
    schoolScope = null;
    refreshRecommendations();
    $("#major-query").focus();
  });

  document.addEventListener("input", (event) => {
    const input = event.target;
    if (input.form === $("#recommend-form") && input.name) {
      rec[input.name] = input.value;
      if (input.name === "query") rec.exactMajor = null;
      if (input.name === "scale") updateGradeHelp();
      refreshRecommendations();
    }
    if (input.form === $("#browse-form") && input.name) {
      browse[input.name] = input.type === "checkbox" ? input.checked : input.value;
      save();
      renderUniversities();
    }
  });

  $("#favorites").addEventListener("change", (event) => {
    const input = event.target;
    if (input.dataset.compareId == null) return;
    const id = Number(input.dataset.compareId);
    if (input.checked && selected.size < 3) selected.add(id);
    else if (!input.checked) selected.delete(id);
    input.checked = selected.has(id);
    for (const checkbox of $("#favorite-majors").querySelectorAll("[data-compare-id]")) {
      checkbox.disabled = selected.size >= 3 && !checkbox.checked;
    }
    save();
    renderComparison();
  });

  for (const form of document.querySelectorAll("form")) {
    form.addEventListener("submit", (event) => event.preventDefault());
  }

  fillInputs();
  updateFavoriteCount();
  setTab("recommend");
})();
