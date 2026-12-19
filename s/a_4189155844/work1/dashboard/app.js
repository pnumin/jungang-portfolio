'use strict';

const $ = id => document.getElementById(id);
const region = $('region');
const scope = $('scope');
const search = $('search');
const sort = $('sort');
const pageSize = 10;
let page = 0;
let selected = [];

const amount = new Intl.NumberFormat('ko-KR', {
  minimumFractionDigits: 1, maximumFractionDigits: 1
});
const won = new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 1 });
const fields = ['인문사회', '자연과학', '예체능', '공학', '의학'];
const regionOrder = [
  '서울', '부산', '대구', '인천', '전남·광주', '대전', '울산', '세종',
  '경기', '강원', '충북', '충남', '전북', '경북', '경남', '제주'
];
const palette = ['#ff377e', '#aeb9db', '#947dff'];
const ownershipNames = { all: '설립 유형 전체', private: '사립', public: '국·공립' };

function escapeHTML(input) {
  const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(input).replace(/[&<>"']/g, character => escapes[character]);
}

function tuitionRate(previous, current) {
  return (current - previous) / previous * 100;
}

function percent(number) {
  return `${number > 0 ? '+' : ''}${number.toFixed(2)}%`;
}

function average(pairs) {
  const totals = pairs.reduce((sum, pair) => [sum[0] + pair[0], sum[1] + pair[1]], [0, 0]);
  return totals.map(total => total / pairs.length);
}

function emptyState(message = '선택한 조건에 해당하는 학교·캠퍼스가 없습니다.') {
  return `<p class="empty">${message}</p>`;
}

function chartBar(value, maximum, color) {
  const length = Math.max(0, Math.min(100, value / maximum * 100));
  return `<div class="track" aria-hidden="true"><span class="fill" style="--length:${length}%;--tone:${color}"></span></div>`;
}

function metric(title, value, unit, note, tone = '') {
  return `<article class="metric panel"><p class="metric-title">${title}</p>
    <p class="metric-value ${tone}">${value}${unit ? `<span class="metric-unit">${unit}</span>` : ''}</p>
    <p class="metric-note">${note}</p></article>`;
}

function renderSummary(rows) {
  const canCompare = rows.length > 0;
  const [previous, current] = average(rows.map(row => row.values));
  const change = current - previous;
  const rate = canCompare ? percent(tuitionRate(previous, current)) : '—';
  const changeAmount = canCompare ? `${change > 0 ? '+' : ''}${amount.format(change / 10000)}만 원` : '비교 대상 없음';
  $('metrics').innerHTML = [
    metric('2025년 평균 등록금', canCompare ? amount.format(previous / 10000) : '—', canCompare ? '만 원' : '', '전년도'),
    metric('2026년 평균 등록금', canCompare ? amount.format(current / 10000) : '—', canCompare ? '만 원' : '', '올해', 'accent'),
    metric('평균 증감률', rate, '', changeAmount, canCompare && change > 0 ? 'positive' : canCompare && change < 0 ? 'negative' : ''),
    metric('비교 학교·캠퍼스', rows.length, '곳', '두 해 모두 비교 가능')
  ].join('');

  if (!canCompare) {
    $('trend-chart').innerHTML = emptyState();
    $('movement-chart').innerHTML = emptyState();
    return;
  }

  const maximum = Math.ceil(Math.max(previous, current) / 2_000_000) * 2_000_000;
  $('trend-chart').innerHTML = [
    ['2025년', previous, '#7794cc'],
    ['2026년', current, palette[0]]
  ].map(([year, value, color]) => `<div class="bar-row"><span class="bar-label">${year}</span>
    ${chartBar(value, maximum, color)}<span class="bar-value">${amount.format(value / 10000)}</span></div>`).join('') +
    `<div class="axis" aria-hidden="true"><span>0</span><span>${won.format(maximum / 20000)}</span><span>${won.format(maximum / 10000)}</span></div>`;

  const counts = [0, 0, 0];
  for (const { values: [before, after] } of rows) {
    counts[after > before ? 0 : after === before ? 1 : 2] += 1;
  }
  const rates = counts.map(count => count / rows.length * 100);
  const arc = `conic-gradient(${palette[0]} 0 ${rates[0]}%,${palette[1]} ${rates[0]}% ${rates[0] + rates[1]}%,${palette[2]} ${rates[0] + rates[1]}% 100%)`;
  $('movement-chart').innerHTML = `<div class="ring-layout">
    <div class="ring" style="--ring:${arc}" aria-hidden="true"><div class="ring-center"><strong>${rates[0].toFixed(1)}%</strong>상승</div></div>
    <div class="legend">${counts.map((count, i) => `<div class="legend-row"><i class="legend-dot" style="--tone:${palette[i]}"></i>
      <span>${['상승', '동일', '하락'][i]}</span><span><strong>${count}곳</strong><span class="legend-rate">${rates[i].toFixed(1)}%</span></span>
    </div>`).join('')}</div></div>`;
}

function renderFields(rows) {
  const values = fields.map((name, index) => {
    const pairs = rows.map(row => row.fields[index]).filter(([previous, current]) => previous > 0 && current > 0);
    return { name, count: pairs.length, average: pairs.length ? average(pairs) : null };
  });
  const maximum = Math.max(1, ...values.flatMap(field => field.average || []));
  $('field-chart').innerHTML = maximum === 1 ? emptyState('두 해 모두 등록금이 있는 계열 자료가 없습니다.') :
    `<div class="field-legend"><span><i class="legend-dot" style="--tone:#7794cc"></i>2025년</span>
      <span><i class="legend-dot" style="--tone:${palette[0]}"></i>2026년</span></div>
      ${values.map(({ name, count, average: mean }) => {
        if (!mean) return `<div class="field-row"><span>${name}</span><span class="bar-label">비교 자료 없음</span><span>—</span></div>`;
        return `<div class="field-row"><span>${name}<small>${count}곳</small></span>
          <div aria-label="2025년 ${amount.format(mean[0] / 10000)}만 원, 2026년 ${amount.format(mean[1] / 10000)}만 원" role="img"
            title="2025년 ${amount.format(mean[0] / 10000)}만 원 · 2026년 ${amount.format(mean[1] / 10000)}만 원">
            ${chartBar(mean[0], maximum, '#7794cc')}${chartBar(mean[1], maximum, palette[0])}</div>
          <span class="bar-value" aria-hidden="true">${amount.format(mean[1] / 10000)}</span></div>`;
      }).join('')}`;
}

function renderRegions(rows) {
  const groups = new Map();
  for (const row of rows) {
    const list = groups.get(row.region) || [];
    list.push(row.values);
    groups.set(row.region, list);
  }
  const values = Array.from(groups, ([name, pairs]) => ({ name, average: average(pairs) }))
    .sort((a, b) => b.average[1] - a.average[1]);
  const maximum = Math.max(1, ...values.map(value => value.average[1]));
  $('region-chart').innerHTML = values.length === 0 ? emptyState() : `<div class="region-list" tabindex="0" aria-label="지역별 평균 등록금 목록">
    ${values.map(({ name, average: [previous, current] }) => {
      const change = tuitionRate(previous, current);
      return `<div class="bar-row region-row"><span class="bar-label">${escapeHTML(name)}</span>
        ${chartBar(current, maximum, '#5a92de')}<span class="bar-value">${amount.format(current / 10000)}</span>
        <span class="bar-value ${change > 0 ? 'positive' : change < 0 ? 'negative' : ''}">${percent(change)}</span></div>`;
    }).join('')}</div>`;
}

function renderTable() {
  const key = search.value.trim().toLocaleLowerCase('ko').replace(/\s+/g, '');
  const rows = selected.filter(row => row.name.toLocaleLowerCase('ko').replace(/\s+/g, '').includes(key));
  const tie = (a, b) => a.name.localeCompare(b.name, 'ko');
  const rate = row => tuitionRate(...row.values);
  const sorts = {
    rate: (a, b) => rate(b) - rate(a) || tie(a, b),
    'low-rate': (a, b) => rate(a) - rate(b) || tie(a, b),
    tuition: (a, b) => b.values[1] - a.values[1] || tie(a, b),
    name: tie
  };
  rows.sort(sorts[sort.value]);
  const start = page * pageSize;
  const visible = rows.slice(start, start + pageSize);
  $('table-body').innerHTML = visible.length === 0 ? `<tr><td colspan="6">${emptyState('검색 또는 필터 조건에 맞는 학교가 없습니다.')}</td></tr>` :
    visible.map(row => {
      const change = rate(row);
      return `<tr><td>${escapeHTML(row.name)}</td><td>${escapeHTML(row.region)}</td><td>${escapeHTML(row.ownership)}</td>
        <td>${won.format(row.values[0])}원</td><td>${won.format(row.values[1])}원</td>
        <td class="${change > 0 ? 'positive' : change < 0 ? 'negative' : ''}">${percent(change)}</td></tr>`;
    }).join('');
  $('table-count').textContent = `${rows.length}곳`;
  $('page-info').textContent = rows.length ? `${start + 1}–${start + visible.length} / ${rows.length}곳` : '0곳';
  $('prev').disabled = page === 0;
  $('next').disabled = start + pageSize >= rows.length;
}

function render() {
  const owner = document.querySelector('input[name="ownership"]:checked').value;
  selected = tuitionData.filter(row =>
    (scope.value === 'all' || row.type === '대학교') &&
    (owner === 'all' || row.group === owner) &&
    (region.value === 'all' || row.region === region.value)
  );
  const regionName = region.value === 'all' ? '전체 지역' : region.value;
  const scopeName = scope.options[scope.selectedIndex].text;
  $('context').textContent = `${scopeName} · ${ownershipNames[owner]} · ${regionName} · ${selected.length}곳`;
  page = 0;
  renderSummary(selected);
  renderFields(selected);
  renderRegions(selected);
  renderTable();
}

const availableRegions = new Set(tuitionData.map(row => row.region));
for (const name of regionOrder) {
  if (availableRegions.delete(name)) region.add(new Option(name, name));
}
for (const name of availableRegions) region.add(new Option(name, name));
for (const control of [scope, region, ...document.querySelectorAll('input[name="ownership"]')]) {
  control.addEventListener('change', render);
}
$('reset').addEventListener('click', () => {
  region.value = 'all';
  scope.value = 'university';
  search.value = '';
  sort.value = 'rate';
  document.querySelector('input[name="ownership"][value="all"]').checked = true;
  render();
});
search.addEventListener('input', () => { page = 0; renderTable(); });
sort.addEventListener('change', () => { page = 0; renderTable(); });
$('prev').addEventListener('click', () => { page -= 1; renderTable(); });
$('next').addEventListener('click', () => { page += 1; renderTable(); });
render();
