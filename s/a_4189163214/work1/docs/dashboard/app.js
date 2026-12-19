'use strict';

const data = window.tuitionData;
const media = {
  video: 'media/tuition-motion.mp4',
  pdf: 'media/tuition-report.pdf',
};
const reportTitles = ['전체 요약', '학교별 분포', '설립유형과 학교종류', '지역별 비교', '계열별 비교', '대학·캠퍼스 사례', '표본 및 계산 방법'];
const fields = ['인문사회', '자연과학', '예체능', '공학', '의학'];
const regionOrder = ['서울', '부산', '대구', '인천', '대전', '울산', '세종',
  '경기', '강원', '충북', '충남', '전북', '전남광주', '경북', '경남', '제주'];
const mainTypes = ['사립', '국립', '공립'];
const pageSize = 10;
const get = id => document.getElementById(id);
const region = get('region');
const filterForm = document.querySelector('.filters');
const search = get('school-search');
const sort = get('sort');
const moneyFormat = new Intl.NumberFormat('ko-KR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const integerFormat = new Intl.NumberFormat('ko-KR');
const ko = new Intl.Collator('ko-KR');
let filtered = data;
let page = 1;

for (const name of regionOrder) region.add(new Option(name, name));

function element(tag, className = '', text = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.textContent = text;
  return node;
}

const money = amount => moneyFormat.format(amount / 10000);
const rate = (before, after) => ((after - before) / before) * 100;

function signed(number, digits = 2) {
  const rounded = Math.abs(number).toFixed(digits);
  if (Number(rounded) === 0) return rounded;
  return (number < 0 ? '−' : '+') + rounded;
}

function summarize(records) {
  const totals = { before: 0, after: 0, up: 0, same: 0, down: 0, count: records.length };
  for (const row of records) {
    totals.before += row.before;
    totals.after += row.after;
    if (row.after > row.before) totals.up++;
    else if (row.after < row.before) totals.down++;
    else totals.same++;
  }
  if (totals.count) {
    totals.before /= totals.count;
    totals.after /= totals.count;
  }
  return totals;
}

function kpi(id, value, unit = '') {
  const output = get(id);
  output.textContent = value;
  if (unit) output.append(element('small', '', unit));
}

function renderSummary(stats, type, area) {
  const { before, after, count, up } = stats;
  get('selection-label').textContent = (type || '전체 설립유형') + ' · ' + (area || '전체 지역') + ' · ' + count + '곳';
  kpi('school-count', integerFormat.format(count), '곳');
  kpi('avg-before', count ? money(before) : '—', count ? '만원' : '');
  kpi('avg-after', count ? money(after) : '—', count ? '만원' : '');
  kpi('rate-change', count ? signed(rate(before, after)) : '—', count ? '%' : '');
  get('amount-change').textContent = count
    ? '2025년 대비 ' + signed((after - before) / 10000, 1) + '만원'
    : '선택 조건에 해당하는 자료 없음';
  const percent = count ? up * 100 / count : 0;
  get('rise-ring').style.setProperty('--rise', percent + '%');
  get('rise-percent').textContent = count ? percent.toFixed(1) + '%' : '—';
  get('rise-count').textContent = count ? count + '곳 중 ' + up + '곳' : '자료 없음';
}

function scaleFor(amounts) {
  return Math.max(1000000, Math.ceil(Math.max(0, ...amounts) / 1000000) * 1000000);
}

function bar(label, amount, scale, old = false) {
  const row = element('div', 'bar-row');
  if (label) row.append(label);
  const track = element('span', 'bar-track');
  track.setAttribute('aria-hidden', 'true');
  const fill = element('span', old ? 'bar-fill before' : 'bar-fill');
  fill.style.setProperty('--width', amount / scale * 100 + '%');
  track.append(fill);
  row.append(track, element('span', 'bar-value', money(amount)));
  return row;
}

function renderYears(stats) {
  const chart = get('year-chart');
  const changes = get('change-summary');
  chart.replaceChildren();
  changes.replaceChildren();
  if (!stats.count) {
    chart.append(element('p', 'empty', '이 조건에 해당하는 학교·캠퍼스가 없습니다.'));
    return;
  }
  const max = scaleFor([stats.before, stats.after]);
  chart.append(
    bar(element('span', 'bar-label', '2025년'), stats.before, max, true),
    bar(element('span', 'bar-label', '2026년'), stats.after, max),
  );
  const axis = element('div', 'bar-axis');
  axis.setAttribute('aria-hidden', 'true');
  axis.append(element('span', '', '0'), element('span', '', integerFormat.format(max / 10000)));
  chart.append(axis);
  for (const [label, count] of [['상승', stats.up], ['동일', stats.same], ['하락', stats.down]]) {
    const item = element('span', '', label + ' ' + count + '곳');
    item.prepend(element('i'));
    changes.append(item);
  }
}

function renderRegions(rows) {
  const chart = get('region-chart');
  chart.replaceChildren();
  get('region-caption').textContent = region.value
    ? region.value + ' · 2026년 평균'
    : '2026년 평균 상위 5개 지역 · 지역명을 눌러 필터링';
  if (!rows.length) {
    chart.append(element('p', 'empty', '표시할 지역 평균이 없습니다.'));
    return;
  }
  const groups = new Map();
  for (const row of rows) {
    if (!groups.has(row.region)) groups.set(row.region, []);
    groups.get(row.region).push(row);
  }
  const ranked = Array.from(groups, ([name, entries]) => ({ name, ...summarize(entries) }))
    .sort((a, b) => b.after - a.after || ko.compare(a.name, b.name)).slice(0, 5);
  const max = scaleFor(ranked.map(row => row.after));
  for (const row of ranked) {
    const name = region.value
      ? element('span', 'bar-label', row.name)
      : element('button', 'bar-label region-label', row.name);
    if (!region.value) {
      name.type = 'button';
      name.setAttribute('aria-label', row.name + '으로 필터링');
      name.addEventListener('click', () => {
        region.value = row.name;
        render();
        region.focus({ preventScroll: true });
      });
    }
    name.append(element('small', '', row.count + '곳'));
    chart.append(bar(name, row.after, max));
  }
}

function renderFields(rows) {
  const chart = get('fields-chart');
  chart.replaceChildren();
  if (!rows.length) {
    chart.append(element('p', 'empty', '표시할 계열별 자료가 없습니다.'));
    return;
  }
  const averages = fields.map((label, i) => {
    const pairs = rows.map(row => ({ before: row.fields[0][i], after: row.fields[1][i] }))
      .filter(row => row.before > 0 && row.after > 0);
    return { label, ...summarize(pairs) };
  });
  const max = scaleFor(averages.flatMap(field => [field.before, field.after]));
  for (const field of averages) {
    const line = element('div', 'field-row');
    const name = element('span', 'bar-label', field.label);
    name.append(element('small', '', field.count + '곳'));
    const pair = element('div');
    if (field.count) {
      for (const [year, amount] of [['2025년', field.before], ['2026년', field.after]]) {
        const average = bar(null, amount, max, year === '2025년');
        average.lastChild.prepend(element('span', 'sr-only', year + ' '));
        pair.append(average);
      }
    } else {
      pair.append(element('span', 'empty', '비교 가능한 자료 없음'));
    }
    line.append(name, pair);
    chart.append(line);
  }
}

const searchKey = value => value.toLocaleLowerCase('ko-KR').replace(/\s+/g, '');
const comparators = {
  after: (a, b) => b.after - a.after,
  rate: (a, b) => rate(b.before, b.after) - rate(a.before, a.after),
  name: (a, b) => ko.compare(a.name, b.name),
};

function renderTable() {
  const query = searchKey(search.value);
  const order = comparators[sort.value];
  const results = filtered.filter(row => searchKey(row.name).includes(query))
    .sort((a, b) => order(a, b) || ko.compare(a.name, b.name));
  const pages = Math.max(1, Math.ceil(results.length / pageSize));
  page = Math.max(1, Math.min(page, pages));
  const start = (page - 1) * pageSize;
  const body = get('table-body');
  body.replaceChildren();
  for (const row of results.slice(start, start + pageSize)) {
    const entry = element('tr');
    const title = element('th', '', row.name);
    title.scope = 'row';
    const difference = rate(row.before, row.after);
    entry.append(title,
      element('td', '', row.type), element('td', '', row.region),
      element('td', '', money(row.before)), element('td', '', money(row.after)),
      element('td', difference > 0 ? 'gain' : difference < 0 ? 'loss' : '', signed(difference) + '%'));
    body.append(entry);
  }
  if (!results.length) {
    const entry = element('tr');
    const message = element('td', 'empty', query ? '검색어에 맞는 학교·캠퍼스가 없습니다.' : '이 필터에 해당하는 학교·캠퍼스가 없습니다.');
    message.colSpan = 6;
    entry.append(message);
    body.append(entry);
  }
  get('table-count').textContent = results.length
    ? results.length + '곳 중 ' + (start + 1) + '–' + Math.min(start + pageSize, results.length) + '곳 표시'
    : '0곳';
  get('page-status').textContent = page + ' / ' + pages + ' 페이지';
  get('prev').disabled = page === 1;
  get('next').disabled = page === pages;
}

function render() {
  const type = filterForm.elements.founding.value;
  const area = region.value;
  filtered = data.filter(row => {
    const matchesType = !type || (type === '기타' ? !mainTypes.includes(row.type) : row.type === type);
    return matchesType && (!area || row.region === area);
  });
  const stats = summarize(filtered);
  renderSummary(stats, type, area);
  renderYears(stats);
  renderRegions(filtered);
  renderFields(filtered);
  page = 1;
  renderTable();
}

filterForm.addEventListener('change', render);
filterForm.addEventListener('reset', () => setTimeout(render, 0));
for (const [control, event] of [[search, 'input'], [sort, 'change']]) {
  control.addEventListener(event, () => { page = 1; renderTable(); });
}
get('prev').addEventListener('click', () => { page--; renderTable(); });
get('next').addEventListener('click', () => { page++; renderTable(); });

function showMedia(kind) {
  const pdf = kind === 'pdf';
  get('show-video').setAttribute('aria-pressed', String(!pdf));
  get('show-pdf').setAttribute('aria-pressed', String(pdf));
  get('video-pane').hidden = pdf;
  get('pdf-pane').hidden = !pdf;
  if (pdf) {
    get('report-video').pause();
    if (!get('report-pdf').hasAttribute('src')) showReportPage(1);
  }
  const link = get('open-media');
  link.href = media[kind];
  const arrow = element('span', '', '↗');
  arrow.setAttribute('aria-hidden', 'true');
  link.replaceChildren((pdf ? 'PDF' : 'MP4') + ' 새 탭에서 열기 ', arrow);
}

const pdfPage = get('pdf-page');
for (const [index, title] of reportTitles.entries()) {
  const number = index + 1;
  pdfPage.add(new Option(number + ' / ' + reportTitles.length + '쪽 · ' + title, number));
}

function showReportPage(number) {
  if (number < 1 || number > reportTitles.length) return;
  const preview = get('report-pdf');
  preview.alt = '등록금 분석 보고서 ' + number + '쪽 · ' + reportTitles[number - 1];
  preview.src = 'dashboard/report/page-' + number + '.webp';
  preview.parentElement.scrollTop = 0;
  pdfPage.value = number;
  get('pdf-prev').disabled = number === 1;
  get('pdf-next').disabled = number === reportTitles.length;
}

pdfPage.addEventListener('change', () => showReportPage(Number(pdfPage.value)));
get('pdf-prev').addEventListener('click', () => showReportPage(Number(pdfPage.value) - 1));
get('pdf-next').addEventListener('click', () => showReportPage(Number(pdfPage.value) + 1));
get('show-video').addEventListener('click', () => showMedia('video'));
get('show-pdf').addEventListener('click', () => showMedia('pdf'));
const nav = [...document.querySelectorAll('nav a')];
function updateNav() {
  for (const link of nav) {
    if (link.hash === (location.hash || '#overview')) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange', updateNav);
updateNav();
render();
