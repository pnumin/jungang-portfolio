(function () {
'use strict';

const interests = {
  '💻 컴퓨터·AI': '컴퓨터 소프트웨어 인공지능 AI 데이터 정보보호 사이버보안 코딩 프로그래밍 전산 ICT 빅데이터',
  '🤖 기계·전자': '기계 전자 전기 반도체 로봇 자동차 모빌리티 메카트로닉스 항공우주 제어',
  '🏗️ 건축·환경': '건축 토목 도시 환경 조경 건설 공간 지리',
  '🌊 해양·물류': '해양 해사 선박 조선 물류 항해 해운 수산 유통',
  '🩺 의료·건강': '의예 의학 의과 치의 한의 간호 보건 약학 제약 물리치료 작업치료 임상병리 방사선 응급구조 재활 치위생 안경광학 언어치료',
  '🧑‍🏫 교육': '교육 유아 특수교육 사범 교직',
  '💰 경영·경제': '경영 경제 무역 회계 세무 금융 재무 창업 마케팅 보험 통상',
  '🎨 디자인·미술': '디자인 미술 회화 조형 공예 시각 패션 일러스트 만화 웹툰 애니메이션',
  '🎬 미디어·방송': '미디어 영상 영화 방송 언론 커뮤니케이션 광고 홍보 콘텐츠 사진',
  '🌏 외국어·국제': '외국어 국제 영어 영문 일본어 일어 중국어 중어 독어 불어 프랑스 스페인 러시아 베트남 아랍 통번역 글로벌',
  '🧬 생명·식품': '생명 생물 식품 영양 바이오 농학 축산 원예 미생물 동물 식물',
  '⚖️ 사회·행정·법': '사회 행정 경찰 법학 정치 복지 공공 소방 범죄 상담 심리',
  '⚽ 체육·스포츠': '체육 스포츠 운동 태권도 무도 레저',
  '🔬 수학·과학': '수학 통계 과학 물리 화학 천문 지질 지구과학',
  '📚 인문·역사': '인문 역사 사학 철학 문학 국어 고고 문화유산 문헌정보',
  '🎵 음악·공연': '음악 공연 실용음악 연극 뮤지컬 무용 작곡 성악 관현악 피아노 국악'
};
const subjects = {
  국어: '국어 국문 문예창작 문학 언어 출판', 수학: '수학 통계 데이터 경제 금융 산업공학',
  영어: '영어 영문 국제 통번역 관광 글로벌', 사회: '사회 행정 정치 경제 법학 지리 복지',
  역사: '역사 사학 고고 문화재 박물관 문화유산',
  물리: '물리 기계 전자 전기 항공 광학 반도체', 화학: '화학 화공 화학공학 신소재 약학 제약',
  생명과학: '생명 생물 바이오 의학 간호 유전 축산 동물 식품',
  지구과학: '지구 지질 천문 해양 환경 대기', 정보: '컴퓨터 소프트웨어 데이터 인공지능 AI 정보보호 전산 보안 프로그래밍',
  미술: '미술 회화 디자인 공예 조형 만화 웹툰', 음악: '음악 작곡 성악 기악 공연 국악',
  체육: '체육 스포츠 운동 태권도 무용 레저'
};
const activities = {
  코딩: '컴퓨터 소프트웨어 AI 데이터 인공지능 프로그래밍 전산', 프로그래밍: '컴퓨터 소프트웨어 전산 게임 AI 데이터',
  봉사: '사회복지 복지 간호 보건 교육 상담 재활', 로봇: '로봇 기계 전자 메카트로닉스 제어',
  실험: '과학 화학 물리 생명 바이오 화공', 토론: '법학 정치 사회 행정 철학 언론',
  방송: '방송 미디어 영상 언론 영화 콘텐츠', 영상: '영상 미디어 영화 콘텐츠 애니메이션',
  그림: '미술 디자인 회화 조형 웹툰', 그림그리기: '미술 회화 디자인 조형',
  밴드: '음악 실용음악 작곡 공연', 합창: '음악 성악 공연', 연극: '연극 공연 영화 뮤지컬',
  운동: '체육 스포츠 운동 재활', 축구: '스포츠 체육 운동', 환경: '환경 생태 조경 해양',
  독서: '문학 국어 문헌정보 철학', 글쓰기: '문예창작 국어 언론 문학', 창업: '창업 경영 경제 마케팅',
  외국어: '외국어 국제 영어 통번역 글로벌', 요리: '식품 조리 외식 영양',
  간호: '간호 보건 의료 재활', 교육: '교육 유아 상담', 연구: '과학 연구 생명 데이터'
};
const tierNames = ['안정', '적정', '도전'];
const metrics = [
  {key:'신입생경쟁률', label:'신입생 경쟁률', max:20, unit:':1', color:'#3769df'},
  {key:'취업률', label:'취업률', max:100, unit:'%', color:'#17876c'},
  {key:'평균등록금', label:'연 등록금', max:1000, unit:'만원', color:'#b76416'},
  {key:'일인장학금', label:'1인 장학금', max:800, unit:'만원', color:'#7a51ba'},
  {key:'기숙사수용률', label:'기숙사 수용률', max:100, unit:'%', color:'#087d9a'}
];

const $ = id => document.getElementById(id);
const locale = new Intl.Collator('ko');
const format = new Intl.NumberFormat('ko-KR', {maximumFractionDigits:2});
const number = (value, unit = '') => value == null ? '정보 없음' : `${format.format(value)}${unit}`;
const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[char]);
const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase().replace(/\s+/g,'');
const nameSort = (a,b) => locale.compare(a,b);
const regionLabel = region => region === '전남광주' ? '전남·광주' : region;
const infoFor = name => Object.hasOwn(UNIV_INFO, name) ? UNIV_INFO[name] : {};
const missing = '정보 없음';
const blank = message => `<p class="empty">${esc(message)}</p>`;

const admissions = ADMISSIONS.map((row, id) => ({...row, id, majorKey:normalize(row.모집단위)}));
const universities = new Map();
for (const row of admissions) {
  if (!universities.has(row.대학명)) {
    universities.set(row.대학명, {name:row.대학명, regions:new Set(), ownership:new Set(), majors:new Set()});
  }
  const university = universities.get(row.대학명);
  if (row.지역) university.regions.add(row.지역);
  if (row.설립) university.ownership.add(row.설립);
  if (row.모집단위) university.majors.add(row.모집단위);
}
const regions = [...new Set(admissions.map(row => row.지역).filter(Boolean))].sort(nameSort);

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(`icecream.${key}`)) ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key, value) {
  try {
    localStorage.setItem(`icecream.${key}`, JSON.stringify(value));
  } catch {
    // The app still works in memory when storage is unavailable.
  }
}
const rec = {
  grade:'3.0', scale:'9', ownership:'', experience:'', query:'', sort:'fit',
  regions:[], interests:[], subjects:[], campus:'', ...load('recommend', {})
};
const explore = {
  query:'', ownership:'', sort:'ratio', only:false, regions:['부산'], ...load('explore', {})
};
const favoriteMajors = new Set(load('majors', []).filter(id => admissions[id]));
const favoriteUniversities = new Set(load('universities', []).filter(name => universities.has(name)));
const selected = new Set(load('compare', []).filter(id => favoriteMajors.has(id)).slice(0,3));
const limits = {안정:10, 적정:10, 도전:10};
let active = 'recommend';

function activate(tab) {
  active = tab;
  document.querySelectorAll('[data-tab]').forEach(button => {
    const current = button.dataset.tab === tab;
    $(button.dataset.tab).hidden = !current;
    if (current) button.setAttribute('aria-current','page');
    else button.removeAttribute('aria-current');
  });
  renderActive();
}

function bindInputs(state, key, inputs, onChange) {
  for (const [id, property] of Object.entries(inputs)) {
    const element = $(id);
    const checkbox = element.type === 'checkbox';
    if (checkbox) element.checked = state[property];
    else element.value = state[property];
    element.addEventListener(element.tagName === 'SELECT' || checkbox ? 'change' : 'input', () => {
      state[property] = checkbox ? element.checked : element.value;
      save(key, state);
      onChange();
    });
  }
}
function mountChips(id, names, state, key, property, onChange, label = value => value) {
  const group = $(id);
  group.innerHTML = names.map(name => (
    `<button type="button" class="chip" data-value="${esc(name)}" aria-pressed="${state[property].includes(name)}">${esc(label(name))}</button>`
  )).join('');
  group.addEventListener('click', event => {
    const button = event.target.closest('button[data-value]');
    if (!button) return;
    const value = button.dataset.value;
    const values = state[property];
    const index = values.indexOf(value);
    if (index < 0) values.push(value);
    else values.splice(index,1);
    button.setAttribute('aria-pressed',index < 0);
    save(key,state);
    onChange();
  });
}
function resetResults() {
  for (const tier of tierNames) limits[tier] = 10;
  renderRecommendations();
}

function midpoints(cumulative) {
  return cumulative.map((x,i) => (x + (cumulative[i-1] ?? 0))/2);
}
const midpoint5 = midpoints([10,34,66,90,100]);
const midpoint9 = midpoints([4,11,23,40,60,77,89,96,100]);
function convertGrade(grade) {
  const index = Math.floor(grade)-1;
  const percentile = midpoint5[index] + (grade-index-1)*((midpoint5[index+1] ?? midpoint5[index])-midpoint5[index]);
  const upper = midpoint9.findIndex(value => value >= percentile);
  if (upper <= 0) return upper === 0 ? 1 : 9;
  return upper + (percentile-midpoint9[upper-1])/(midpoint9[upper]-midpoint9[upper-1]);
}
function tierIndex(gap) {
  const difference = Math.round(gap * 1e10) / 1e10;
  if (difference >= .5) return 0;
  if (difference >= -.5) return 1;
  if (difference >= -1) return 2;
  return -1;
}
function ownershipMatches(value, filter) {
  if (!filter) return true;
  if (filter === 'private') return value === '사립';
  return /^(국립|공립)/.test(value ?? '');
}
function compareNumber(a,b,direction) {
  if (a == null) return b == null ? 0 : 1;
  if (b == null) return -1;
  return (a-b)*direction;
}
function orderedGroups(mapping, names, label, points) {
  return {label, points, terms:names.map(name => ({
    name:name.replace(/^\S+ /,''),
    keys:mapping[name].split(' ').map(normalize)
  }))};
}
function fitGroups() {
  const experience = normalize(rec.experience);
  const tokens = Object.keys(activities).filter(word => experience.includes(normalize(word)));
  return [
    orderedGroups(interests,rec.interests,'관심',3),
    orderedGroups(subjects,rec.subjects,'과목',2),
    orderedGroups(activities,tokens,'경험',1.5)
  ];
}
function getFit(majorKey, groups) {
  let points = 0;
  const reasons = [];
  for (const {label, terms, points:weight} of groups) {
    const matches = terms.filter(({keys}) => keys.some(key => majorKey.includes(key)));
    if (matches.length) {
      points += weight;
      reasons.push(`${label} ${matches.map(term => term.name).join(', ')} +${weight}`);
    }
  }
  return {points, reasons, percent:Math.round(points/6.5*100)};
}
function metric(label, value, max, unit = '', color = '#3568dc') {
  const bar = value == null ? '' : `<div class="metric-track" aria-hidden="true"><span class="metric-fill" style="width:${Math.min(100,Math.max(0,value/max*100))}%;--bar:${color}"></span></div>`;
  return `<div class="metric"><div class="metric-label"><span>${esc(label)}</span><strong>${number(value,unit)}</strong></div>${bar}</div>`;
}
function star(type, value, pressed, label) {
  return `<button class="star" type="button" data-action="${type}" data-value="${esc(value)}" aria-pressed="${pressed}" aria-label="${esc(label)} 관심 저장">${pressed ? '★' : '☆'}</button>`;
}
function tag(value) {
  return `<span class="tag">${esc(value || missing)}</span>`;
}
function recommendationCard({row, fit}, converted) {
  return `<article class="card">
    <div class="card-head"><div><p class="uni-name">${esc(row.대학명)}</p><h3>${esc(row.모집단위 || missing)}</h3>
    <p class="secondary">${esc(row.전형명 || missing)}</p></div>${star('major-star',row.id,favoriteMajors.has(row.id),`${row.대학명} ${row.모집단위}`)}</div>
    <div class="tags">${tag(regionLabel(row.지역))}${tag(row.설립)}${converted ? tag('환산 비교') : ''}</div>
    <dl class="stats"><div><dt>70% 컷</dt><dd>${number(row.컷70)}</dd></div><div><dt>경쟁률</dt><dd>${number(row.경쟁률,':1')}</dd></div><div><dt>모집인원</dt><dd>${number(row.모집인원,'명')}</dd></div></dl>
    ${metric('어울림',fit.percent,100,'%')}
    <p class="reason">${esc(fit.reasons.join(' · ') || '일치한 관심 키워드 없음')}</p>
  </article>`;
}
function renderScope() {
  const scope = $('scope');
  scope.hidden = !rec.campus;
  scope.innerHTML = rec.campus ? `<strong>${esc(rec.campus)} 학과만 보고 있어요</strong>
    <button type="button" class="action" data-action="clear-scope">✕ 전체 대학 보기</button>` : '';
  $('ownership').disabled = !!rec.campus;
  $('rec-region-field').disabled = !!rec.campus;
}
function renderTopMajors(results) {
  const grouped = new Map();
  for (const {row, fit} of results) {
    if (!row.모집단위 || !fit.points) continue;
    if (!grouped.has(row.모집단위)) grouped.set(row.모집단위,{fit, schools:new Set()});
    grouped.get(row.모집단위).schools.add(row.대학명);
  }
  const top = [...grouped].sort(([a,aa],[b,bb]) => (
    bb.fit.points-aa.fit.points || bb.schools.size-aa.schools.size || nameSort(a,b)
  )).slice(0,5);
  $('top-majors').hidden = !top.length;
  $('top-majors').innerHTML = top.length ? `<h3>🎯 나와 어울리는 학과 TOP 5</h3>
    <div class="chips">${top.map(([name,{fit, schools}]) =>
    `<button class="chip" type="button" data-action="major-search" data-value="${esc(name)}">${esc(name)} · <b>${fit.percent}%</b> · ${schools.size}곳</button>`
  ).join('')}</div>` : '';
}
function renderRecommendations() {
  renderScope();
  const useConversion = rec.scale === '5';
  const gradeInput = $('grade');
  gradeInput.max = rec.scale === '5' ? '5' : '9';
  const conversion = $('conversion');
  const message = $('grade-message');
  conversion.hidden = true;
  const grade = Number(rec.grade);
  if (!rec.grade || !gradeInput.validity.valid) {
    message.hidden = false;
    message.textContent = `내신 평균 등급을 1.0~${gradeInput.max}.0 사이에서 소수점 한 자리까지 입력해 주세요.`;
    renderTopMajors([]);
    $('results').replaceChildren();
    return;
  }
  message.hidden = true;
  const rating = useConversion ? convertGrade(grade) : grade;
  if (useConversion) {
    conversion.hidden = false;
    conversion.textContent = `내 5등급제 ${format.format(grade)}등급을 9등급제 ${rating.toFixed(2)}등급으로 바꿔 비교했어요. 대략적인 환산이라 참고만 해요.`;
  }
  const query = normalize(rec.query);
  const groups = fitGroups();
  const needsFit = rec.interests.length || rec.subjects.length || rec.experience.trim();
  const results = [];
  for (const row of admissions) {
    if (row.컷70 == null || (query && !row.majorKey.includes(query))) continue;
    if (rec.campus ? row.대학명 !== rec.campus :
      ((rec.regions.length && !rec.regions.includes(row.지역)) || !ownershipMatches(row.설립,rec.ownership))) continue;
    const gap = row.컷70-rating;
    const index = tierIndex(gap);
    if (index < 0) continue;
    const fit = getFit(row.majorKey,groups);
    if (needsFit && !fit.points) continue;
    results.push({row,fit,gap,index});
  }
  const criteria = {
    fit:(a,b) => b.fit.points-a.fit.points,
    close:(a,b) => Math.abs(a.gap)-Math.abs(b.gap),
    ratio:(a,b) => compareNumber(a.row.경쟁률,b.row.경쟁률,1),
    seats:(a,b) => compareNumber(a.row.모집인원,b.row.모집인원,-1)
  };
  results.sort((a,b) => criteria[rec.sort](a,b) || Math.abs(a.gap)-Math.abs(b.gap) || a.row.id-b.row.id);
  renderTopMajors(results);
  const lanes = [[],[],[]];
  for (const item of results) lanes[item.index].push(item);
  $('results').innerHTML = lanes.map((items,index) => {
    const tier = tierNames[index];
    const cards = items.slice(0,limits[tier]).map(item => recommendationCard(item,useConversion)).join('');
    return `<section class="lane" data-tier="${tier}" aria-label="${tier}">
      <h3 class="lane-title">${tier}<span>${number(items.length,'건')}</span></h3>
      ${cards || blank('추천 조건에 맞는 학과가 없어요.')}
      ${items.length > limits[tier] ? `<button type="button" class="action more" data-action="more" data-value="${tier}">더 보기</button>` : ''}
    </section>`;
  }).join('');
}

function starredSchools() {
  return new Set([...favoriteUniversities,...[...favoriteMajors].map(id => admissions[id].대학명)]);
}
function universityCard(university) {
  const {name, regions, ownership, majors} = university;
  const values = infoFor(name);
  return `<article class="univ-card">
    <div class="card-head"><div><h3>${esc(name)}</h3></div>${star('univ-star',name,favoriteUniversities.has(name),name)}</div>
    <div class="tags">${[...regions].map(region => tag(regionLabel(region))).join('')}${[...ownership].map(tag).join('')}
    ${tag(`재학생 ${number(values.재학생,'명')}`)}${tag(`모집단위 ${number(majors.size,'개')}`)}</div>
    ${metrics.map(({key,label,max,unit,color}) => metric(label,values[key],max,unit,color)).join('')}
    <button type="button" class="action" data-action="campus" data-value="${esc(name)}">🎯 이 대학 학과 추천</button>
  </article>`;
}
function renderExplore() {
  const query = normalize(explore.query);
  const starred = starredSchools();
  const items = [...universities.values()].filter(({name, regions, ownership}) => (
    normalize(name).includes(query)
    && (!explore.regions.length || explore.regions.some(region => regions.has(region)))
    && (!explore.ownership || [...ownership].some(value => ownershipMatches(value,explore.ownership)))
    && (!explore.only || starred.has(name))
  ));
  const fields = {ratio:'신입생경쟁률',employment:'취업률',tuition:'평균등록금',scholarship:'일인장학금',dorm:'기숙사수용률'};
  items.sort((a,b) => {
    const key = fields[explore.sort];
    const order = key ? compareNumber(infoFor(a.name)[key], infoFor(b.name)[key], explore.sort === 'tuition' ? 1 : -1) : 0;
    return order || nameSort(a.name,b.name);
  });
  $('univ-count').textContent = `🎓 ${items.length}개 대학`;
  $('univ-cards').innerHTML = items.map(universityCard).join('') || blank('검색 조건에 맞는 대학이 없어요.');
}

function renderComparison() {
  const rows = [...selected].map(id => admissions[id]);
  if (!rows.length) {
    $('comparison').replaceChildren();
    return;
  }
  const criteria = [
    ['모집인원','명', row => row.모집인원,0],
    ['경쟁률',':1',row => row.경쟁률,1],
    ['50% 컷','',row => row.컷50,0],
    ['70% 컷','',row => row.컷70,0],
    ['취업률','%',row => infoFor(row.대학명).취업률,-1],
    ['연 등록금','만원',row => infoFor(row.대학명).평균등록금,1],
    ['1인 장학금','만원',row => infoFor(row.대학명).일인장학금,-1],
    ['기숙사 수용률','%',row => infoFor(row.대학명).기숙사수용률,-1]
  ];
  $('comparison').innerHTML = `<table><caption>선택한 학과 ${rows.length}곳 비교</caption>
    <thead><tr><th scope="col">항목</th>${rows.map(row => `<th scope="col">${esc(row.대학명)}<br>${esc(row.모집단위)}<br><small>${esc(row.전형명)}</small></th>`).join('')}</tr></thead>
    <tbody>${criteria.map(([label,unit,get,direction]) => {
      const values = rows.map(get);
      const valid = values.filter(value => value != null).sort((a,b) => compareNumber(a,b,direction));
      return `<tr><th scope="row">${label}</th>${values.map(value => {
        const best = rows.length > 1 && direction && value != null && value === valid[0];
        return `<td${best ? ' class="best"' : ''}>${best ? '<span aria-label="비교 우수 값">👑</span> ' : ''}${number(value,unit)}</td>`;
      }).join('')}</tr>`;
    }).join('')}</tbody></table>`;
}
function renderFavorites() {
  $('saved-majors').innerHTML = [...favoriteMajors].map(id => {
    const row = admissions[id];
    return `<div class="saved-row"><label class="check-label">
    <input type="checkbox" data-compare="${id}" ${selected.has(id) ? 'checked' : ''}>
    <span><strong>${esc(row.모집단위)}</strong><small>${esc(row.대학명)} · ${esc(row.전형명)}</small></span></label>
    ${star('major-star',id,true,`${row.대학명} ${row.모집단위}`)}</div>`;
  }).join('') || blank('추천 카드에서 별을 눌러 관심 학과를 저장하세요.');
  $('saved-univs').innerHTML = [...favoriteUniversities].sort(nameSort).map(name =>
    `<div class="saved-row"><strong>${esc(name)}</strong>
    <button type="button" class="action" data-action="campus" data-value="${esc(name)}">🎯 이 대학 학과 추천</button>
    ${star('univ-star',name,true,name)}</div>`
  ).join('') || blank('대학 둘러보기에서 별을 눌러 관심 대학을 저장하세요.');
  for (const box of $('saved-majors').querySelectorAll('[data-compare]')) {
    box.disabled = selected.size >= 3 && !box.checked;
  }
  renderComparison();
}
function renderActive() {
  if (active === 'recommend') renderRecommendations();
  else if (active === 'explore') renderExplore();
  else renderFavorites();
}
function updateStar(action,value) {
  const major = action === 'major-star';
  const key = major ? Number(value) : value;
  const collection = major ? favoriteMajors : favoriteUniversities;
  if (collection.has(key)) {
    collection.delete(key);
    if (major) selected.delete(key);
  } else collection.add(key);
  save(major ? 'majors' : 'universities',[...collection]);
  if (major) save('compare',[...selected]);
  renderActive();
  document.querySelector(`#${active} [data-action="${action}"][data-value="${CSS.escape(value)}"]`)?.focus({preventScroll:true});
}

document.querySelectorAll('[data-tab]').forEach(button => button.addEventListener('click',() => activate(button.dataset.tab)));
document.querySelectorAll('form').forEach(form => form.addEventListener('submit',event => event.preventDefault()));
bindInputs(rec,'recommend', {grade:'grade',scale:'scale',ownership:'ownership',experience:'experience','major-query':'query','rec-sort':'sort'},resetResults);
bindInputs(explore,'explore', {'univ-query':'query','univ-ownership':'ownership','univ-sort':'sort','only-favorites':'only'},renderExplore);
mountChips('regions',regions,rec,'recommend','regions',resetResults,regionLabel);
mountChips('interests',Object.keys(interests),rec,'recommend','interests',resetResults);
mountChips('subjects',Object.keys(subjects),rec,'recommend','subjects',resetResults);
mountChips('univ-regions',regions,explore,'explore','regions',renderExplore,regionLabel);

document.querySelector('main').addEventListener('click',event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const {action,value} = button.dataset;
  if (action === 'major-star' || action === 'univ-star') updateStar(action,value);
  if (action === 'more') {
    const previous = limits[value];
    limits[value] += 10;
    renderRecommendations();
    document.querySelectorAll(`[data-tier="${value}"] .star`)[previous]?.focus({preventScroll:true});
  }
  if (action === 'major-search') {
    $('major-query').value = rec.query = value;
    save('recommend',rec);
    resetResults();
    $('major-query').focus({preventScroll:true});
  }
  if (action === 'campus') {
    $('major-query').value = rec.query = '';
    rec.campus = value;
    save('recommend',rec);
    resetResults();
    activate('recommend');
    $('report-title').scrollIntoView({block:'center'});
  }
  if (action === 'clear-scope') {
    rec.campus = '';
    save('recommend',rec);
    resetResults();
    $('ownership').focus({preventScroll:true});
  }
});
$('saved-majors').addEventListener('change',event => {
  const box = event.target.closest('[data-compare]');
  if (!box) return;
  const id = Number(box.dataset.compare);
  if (box.checked && selected.size < 3) selected.add(id);
  if (!box.checked) selected.delete(id);
  save('compare',[...selected]);
  for (const input of $('saved-majors').querySelectorAll('[data-compare]')) {
    input.disabled = selected.size >= 3 && !input.checked;
  }
  renderComparison();
});

const unmatched = [...universities.keys()].filter(name => !Object.hasOwn(UNIV_INFO,name)).sort(nameSort);
$('audit-title').textContent = `대학 정보 연결 확인 · 미연결 ${unmatched.length}곳`;
$('audit').innerHTML = `<p>입결 대학·캠퍼스 ${universities.size}곳 중 ${universities.size-unmatched.length}곳의 대학알리미 공시 행을 연결했어요.</p>
  ${unmatched.length ? `<ul>${unmatched.map(name => `<li>${esc(name)}</li>`).join('')}</ul>` : ''}
  <p>엑셀의 학교명과 본분교명을 확인하세요. 같은 학교명의 본교 또는 이름에 표시된 캠퍼스 행을 사용해요.</p>`;
activate('recommend');
})();
