'use strict';

const years = window.tuitionData;
const selectors = id => document.getElementById(id);
const keys = [...new Set([...Object.keys(years[2025]), ...Object.keys(years[2026])])];
const entries = keys.map(key => ({ old: years[2025][key], current: years[2026][key] }));
const area = region => ['광주', '전남', '전남광주'].includes(region) ? '전남광주' : region;
const meta = row => row.current || row.old;
const common = entries.filter(row => row.old && row.current);
const isUniversity = row => meta(row)[1] === '대학교';
const scopes = {
  all: common,
  university: common.filter(isUniversity),
  seoul: common.filter(row => isUniversity(row) && area(meta(row)[3]) === '서울'),
  outside: common.filter(row => isUniversity(row) && area(meta(row)[3]) !== '서울'),
};
const comma = new Intl.NumberFormat('ko-KR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const int = new Intl.NumberFormat('ko-KR');
const kr = new Intl.Collator('ko-KR', { numeric: true });
const amount = value => value === null ? '—' : comma.format(value / 10000);
const signed = (value, places) => !Number.isFinite(value) ? '—' : (value > 0 ? '+' : '') + value.toFixed(places);
const rawValue = (row, index) => Number.isFinite(row?.[index]) && row[index] > 0 ? row[index] : null;

function measure(rows, index = 5) {
  const good = rows.filter(row => rawValue(row.old, index) !== null && rawValue(row.current, index) !== null);
  if (!good.length) return { n: 0, old: null, current: null, rate: null, trend: [0, 0, 0] };
  let past = 0;
  let current = 0;
  const trend = [0, 0, 0];
  good.forEach(row => {
    const [a, b] = [row.old[index], row.current[index]];
    past += a;
    current += b;
    trend[b > a ? 0 : b === a ? 1 : 2]++;
  });
  return { n: good.length, old: past / good.length, current: current / good.length, rate: 100 * (current - past) / past, trend };
}

function element(name, className, value) {
  const node = document.createElement(name);
  if (className) node.className = className;
  if (value !== undefined) node.textContent = value;
  return node;
}

function legend(items) {
  const row = element('div', 'chart-legend');
  items.forEach(([label, color]) => {
    const item = element('span');
    const mark = element('i', 'swatch ' + color);
    mark.setAttribute('aria-hidden', 'true');
    item.append(mark, document.createTextNode(label));
    row.append(item);
  });
  return row;
}

function comparisonChart(target, rows) {
  const max = Math.max(1, ...rows.flatMap(item => [item.stats.old || 0, item.stats.current || 0]));
  const list = element('div', 'chart-list');
  for (const { label, stats } of rows) {
    const item = element('div', 'chart-row');
    const header = element('div', 'chart-label');
    const right = stats.n ? int.format(stats.n) + '곳 · ' + signed(stats.rate, 2) + '%' : '비교 가능 0곳';
    header.append(element('strong', '', label), element('small', '', right));
    item.append(header);
    if (!stats.n) {
      item.append(element('p', 'empty', '두 해 모두 양수인 금액이 없습니다.'));
    } else {
      const pair = element('div', 'chart-pair');
      for (const [year, value, klass] of [[2025, stats.old, 'past'], [2026, stats.current, 'current']]) {
        const barRow = element('div', 'bar-row');
        const track = element('div', 'track');
        const bar = element('div', 'bar ' + klass);
        track.setAttribute('aria-hidden', 'true');
        bar.style.width = value / max * 100 + '%';
        track.append(bar);
        const reading = element('span', 'reading');
        reading.append(element('span', 'sr-only', year + '년 '), document.createTextNode(amount(value)));
        barRow.append(track, reading);
        pair.append(barRow);
      }
      item.append(pair);
    }
    list.append(item);
  }
  target.replaceChildren(legend([['2025년', 'past'], ['2026년', 'current']]), list);
}

const highlights = [
  { label: '서울 소재 대학교', stats: measure(scopes.seoul) },
  { label: '전국 대학교', stats: measure(scopes.university) },
  { label: '서울 외 대학교', stats: measure(scopes.outside) },
];
for (const { label, stats } of highlights) {
  const stat = element('article', 'stat');
  const value = element('strong', '', amount(stats.current));
  value.append(element('small', '', '만 원'));
  const detail = element('p', '', stats.n + '곳 · ');
  detail.append(element('span', 'positive', '전년 대비 ' + signed(stats.rate, 2) + '%'));
  stat.append(element('h2', '', label), value, detail);
  selectors('key-stats').append(stat);
}
comparisonChart(selectors('overview-chart'), highlights);

function renderMovements() {
  const labels = [['상승', 'rise'], ['동일', 'same'], ['하락', 'fall']];
  const list = element('div', 'chart-list');
  for (const [name, scope] of [['전국 모든 학교 유형', 'all'], ['서울 소재 대학교', 'seoul']]) {
    const stats = measure(scopes[scope]);
    const item = element('div', 'chart-row');
    const line = element('div', 'chart-label');
    line.append(element('strong', '', name), element('small', '', stats.n + '곳 비교'));
    const stack = element('div', 'stack');
    stack.setAttribute('aria-hidden', 'true');
    const caption = element('div', 'stack-legend');
    labels.forEach(([label, color], i) => {
      const bar = element('div', color);
      bar.style.width = (stats.trend[i] / stats.n) * 100 + '%';
      stack.append(bar);
      caption.append(element('span', '', label + ' ' + stats.trend[i] + '곳'));
    });
    item.append(line, stack, caption);
    list.append(item);
  }
  selectors('movement-chart').replaceChildren(legend(labels), list);
}
renderMovements();

const allTypes = ['대학교', '교육대학', '사이버대학(대학)', '산업대학', '방송통신대학', '각종학교(대학)', '기술대학'];
comparisonChart(selectors('type-chart'), allTypes.map(label => ({
  label, stats: measure(common.filter(row => meta(row)[1] === label)),
})));
const fields = ['인문사회', '자연과학', '예체능', '공학', '의학'];
function renderFields() {
  const group = scopes[selectors('field-scope').value];
  comparisonChart(selectors('field-chart'), fields.map((label, i) => ({ label, stats: measure(group, i + 6) })));
}
selectors('field-scope').addEventListener('change', renderFields);
renderFields();

for (const [id, options] of [
  ['region', [...new Set(entries.map(row => area(meta(row)[3])))].sort(kr.compare)],
  ['school-type', allTypes],
  ['founder', [...new Set(entries.map(row => meta(row)[2]))].sort(kr.compare)],
]) {
  for (const option of options) selectors(id).add(new Option(option, option));
}

const filters = selectors('filters');
const sortedHeaders = [...document.querySelectorAll('[data-sort-head]')];
const listState = { page: 1, key: 'name', asc: true };
const pageSize = 15;
const searchable = name => name.normalize('NFC').toLowerCase().replace(/\s/g, '').replace(/대학교/g, '대');
let pages = 1;
function renderSchools() {
  const q = searchable(selectors('query').value);
  const region = selectors('region').value;
  const type = selectors('school-type').value;
  const founder = selectors('founder').value;
  const index = Number(selectors('measure').value) - 2;
  const filtered = entries.filter(row => {
    const item = meta(row);
    return (!q || searchable(item[0]).includes(q)) &&
      (!region || area(item[3]) === region) &&
      (!type || item[1] === type) &&
      (!founder || item[2] === founder);
  }).map(row => {
    const a = rawValue(row.old, index);
    const b = rawValue(row.current, index);
    const delta = a !== null && b !== null ? b - a : null;
    return { name: meta(row)[0], type: meta(row)[1], founder: meta(row)[2], region: area(meta(row)[3]),
      old: a, new: b, delta, rate: delta === null ? null : delta / a * 100 };
  });
  filtered.sort((a, b) => {
    const av = a[listState.key], bv = b[listState.key];
    if (av === null || bv === null) return av === bv ? kr.compare(a.name, b.name) : av === null ? 1 : -1;
    const cmp = typeof av === 'string' ? kr.compare(av, bv) : av - bv;
    return cmp ? (listState.asc ? cmp : -cmp) : kr.compare(a.name, b.name);
  });
  pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  listState.page = Math.min(listState.page, pages);
  const offset = (listState.page - 1) * pageSize;
  const table = selectors('school-rows');
  table.replaceChildren();
  for (const row of filtered.slice(offset, offset + pageSize)) {
    const tr = element('tr');
    const name = element('td', '', row.name);
    const color = row.delta > 0 ? 'positive' : row.delta < 0 ? 'negative' : '';
    name.append(element('small', '', row.type));
    tr.append(name, element('td', '', row.region), element('td', '', row.founder),
      element('td', '', amount(row.old)), element('td', '', amount(row.new)),
      element('td', color, row.delta === null ? '—' : (row.delta > 0 ? '+' : '') + amount(row.delta)),
      element('td', color, row.rate === null ? '—' : signed(row.rate, 2) + '%'));
    table.append(tr);
  }
  if (!filtered.length) {
    const tr = element('tr');
    const cell = element('td', 'no-results', '조건에 맞는 학교·캠퍼스가 없습니다.');
    cell.colSpan = 7;
    tr.append(cell);
    table.append(tr);
  }
  selectors('results-count').textContent = '총 ' + int.format(filtered.length) + '곳';
  selectors('page-status').textContent = listState.page + ' / ' + pages;
  selectors('previous').disabled = listState.page === 1;
  selectors('next').disabled = listState.page === pages;
  for (const header of sortedHeaders) {
    const selected = header.dataset.sortHead === listState.key;
    if (selected) header.setAttribute('aria-sort', listState.asc ? 'ascending' : 'descending');
    else header.removeAttribute('aria-sort');
    header.querySelector('span').textContent = selected ? (listState.asc ? '↑' : '↓') : '';
  }
}

filters.addEventListener('submit', event => event.preventDefault());
filters.addEventListener('input', () => { listState.page = 1; renderSchools(); });
filters.addEventListener('reset', () => {
  listState.page = 1;
  listState.key = 'name';
  listState.asc = true;
  setTimeout(renderSchools, 0);
});
document.querySelectorAll('[data-sort]').forEach(button => button.addEventListener('click', () => {
  const key = button.dataset.sort;
  listState.asc = key === listState.key ? !listState.asc : key === 'name';
  listState.key = key;
  listState.page = 1;
  renderSchools();
}));
selectors('previous').addEventListener('click', () => { listState.page--; renderSchools(); });
selectors('next').addEventListener('click', () => { listState.page++; renderSchools(); });
renderSchools();

const video = selectors('tuition-video');
const chapterButtons = [...document.querySelectorAll('[data-time]')];
function selectChapter() {
  let current = chapterButtons[0];
  for (const button of chapterButtons) if (Number(button.dataset.time) <= video.currentTime) current = button;
  for (const button of chapterButtons) {
    if (button === current) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  }
}
for (const button of chapterButtons) {
  button.addEventListener('click', () => {
    video.currentTime = Number(button.dataset.time);
    selectChapter();
    video.play().catch(() => { if (video.error) selectors('video-error').hidden = false; });
  });
}
for (const name of ['timeupdate', 'seeked', 'loadedmetadata']) video.addEventListener(name, selectChapter);
video.addEventListener('error', () => { selectors('video-error').hidden = false; });
video.querySelector('source').addEventListener('error', () => { selectors('video-error').hidden = false; });

const panels = [...document.querySelectorAll('[data-panel]')];
const navigation = [...document.querySelectorAll('[data-page]')];
const menu = new Set(navigation.map(link => link.dataset.page));
function route(scroll) {
  const hash = location.hash.slice(1);
  if (hash === 'main-content') return;
  const next = menu.has(hash) ? hash : 'overview';
  for (const panel of panels) panel.hidden = panel.dataset.panel !== next;
  for (const link of navigation) {
    if (link.dataset.page === next) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (next !== 'video') video.pause();
  if (scroll) window.scrollTo(0, 0);
}
window.addEventListener('hashchange', () => route(true));
route(false);
document.querySelector('[data-play-video]').addEventListener('click', event => {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  location.hash = 'video';
  route(true);
  video.play().catch(() => { if (video.error) selectors('video-error').hidden = false; });
});
