'use strict';

const tuition = window.tuitionRows;
const fields = ['인문사회', '자연과학', '예체능', '공학', '의학'];
const $ = (id) => document.getElementById(id);
const digits = new Intl.NumberFormat('ko-KR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const integer = new Intl.NumberFormat('ko-KR');
const signedAmount = new Intl.NumberFormat('ko-KR', {
  signDisplay: 'exceptZero', minimumFractionDigits: 1, maximumFractionDigits: 1,
});
const signedRate = new Intl.NumberFormat('ko-KR', {
  signDisplay: 'exceptZero', minimumFractionDigits: 2, maximumFractionDigits: 2,
});
const fee = (amount) => digits.format(amount / 10_000);
const deltaFee = (amount) => signedAmount.format(amount / 10_000);
const asRate = (value) => `${signedRate.format(value)}%`;
const trend = (amount) => amount > 0 ? 'up' : amount < 0 ? 'down' : '';
const average = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;

const form = $('filters');
const founder = $('foundation');
const region = $('region');
const amountMode = $('amount-mode');
const rateMode = $('rate-mode');
let mode = 'amount';

for (const area of [...new Set(tuition.map((row) => row[1]))].sort((a, b) => a.localeCompare(b, 'ko'))) {
  region.add(new Option(area, area));
}

function pairedValues(rows, column) {
  return rows.map((row) => [row[2][column], row[3][column]])
    .filter(([before, after]) => before > 0 && after > 0);
}

function stats(pairs) {
  if (!pairs.length) return null;
  const before = average(pairs.map((pair) => pair[0]));
  const after = average(pairs.map((pair) => pair[1]));
  return { before, after, change: after - before, rate: 100 * (after - before) / before, count: pairs.length };
}

function renderMetrics(total) {
  $('mean-2025').textContent = total ? fee(total.before) : '—';
  $('mean-2026').textContent = total ? fee(total.after) : '—';
  $('overall-rate').textContent = total ? asRate(total.rate) : '—';
  $('overall-rate').className = total ? trend(total.rate) : '';
  $('amount-change').textContent = total ? `평균 ${deltaFee(total.change)}만 원` : '비교 가능한 금액 없음';
  for (const year of [2025, 2026]) {
    $(`count-${year}`).textContent = `비교 대상 ${integer.format(total?.count ?? 0)}곳`;
  }
}

function renderDistribution(pairs) {
  const changes = pairs.map(([a, b]) => b - a);
  const categories = [
    ['상승', 'increased', changes.filter((value) => value > 0).length],
    ['동일', 'equal', changes.filter((value) => value === 0).length],
    ['하락', 'decreased', changes.filter((value) => value < 0).length],
  ];
  $('distribution-bar').innerHTML = categories.filter(([, , count]) => count > 0)
    .map(([, cls, count]) => `<span class="${cls}" style="flex: ${count}"></span>`).join('');
  $('distribution').innerHTML = categories.map(([name, cls, count]) =>
    `<div><dt class="legend-item"><span class="swatch ${cls}" aria-hidden="true"></span>${name}</dt><dd>${pairs.length ? `${integer.format(count)}곳` : '—'}</dd></div>`).join('');
}

function renderGap(rows) {
  const comparisons = rows.filter((row) => [row[2][1], row[2][5], row[3][1], row[3][5]].every((v) => v > 0));
  if (!comparisons.length) {
    $('gap-value').textContent = '—';
    $('gap-detail').textContent = '두 계열 모두 비교 가능한 금액이 없습니다.';
    $('gap-count').textContent = '비교 대상 0곳';
    return;
  }
  const before = average(comparisons.map((row) => row[2][5] - row[2][1]));
  const after = average(comparisons.map((row) => row[3][5] - row[3][1]));
  const difference = Math.abs(after) - Math.abs(before);
  const moreExpensive = after > 0 ? '의학이 더 높음' : after < 0 ? '인문사회가 더 높음' : '두 계열의 평균이 같음';
  $('gap-value').innerHTML = `${fee(Math.abs(after))}<span>만 원</span>`;
  $('gap-detail').textContent = `${moreExpensive} · 전년 대비 격차 ${deltaFee(difference)}만 원`;
  $('gap-count').textContent = `비교 대상 ${integer.format(comparisons.length)}곳`;
}

function amountBars(item, ceiling) {
  return `<div class="chart-bars">
    <div class="track"><span class="bar prior" style="width:${100 * item.before / ceiling}%"></span></div>
    <div class="track"><span class="bar" style="width:${100 * item.after / ceiling}%"></span></div>
  </div><div class="chart-values"><span class="old-value">${fee(item.before)}</span><span>${fee(item.after)}</span></div>`;
}

function rateBar(item, min, max) {
  const scale = (value) => 100 * (value - min) / (max - min);
  const zero = scale(0);
  const end = scale(item.rate);
  const cls = item.rate < 0 ? 'negative' : item.rate === 0 ? 'zero' : '';
  return `<div class="track rate-track">
    <span class="zero-line" style="left:${zero}%"></span>
    <span class="bar rate-bar ${cls}" style="left:${Math.min(zero, end)}%;width:${Math.abs(end - zero)}%"></span>
  </div><div class="chart-values ${trend(item.rate)}">${asRate(item.rate)}</div>`;
}

function renderChart(items) {
  $('chart-title').textContent = mode === 'amount' ? '계열별 평균 등록금' : '계열별 등록금 증감률';
  const chart = $('chart');
  const valid = items.filter(Boolean);
  if (!valid.length) {
    chart.innerHTML = '<p class="empty">선택한 조건에서 두 해 모두 비교 가능한 계열 등록금이 없습니다.</p>';
    return;
  }

  const maxAmount = Math.max(...valid.flatMap((item) => [item.before, item.after]));
  const ceiling = Math.max(1_000_000, Math.ceil(maxAmount / 2_000_000) * 2_000_000);
  const rates = valid.map((item) => item.rate);
  const minRate = Math.floor(Math.min(0, ...rates));
  const maxRate = Math.max(0, Math.ceil(Math.max(...rates))) || (minRate === 0 ? 1 : 0);
  const isAmount = mode === 'amount';
  const legend = isAmount
    ? '<div class="legend-pair"><span class="legend-item"><i class="swatch old"></i>2025년</span><span class="legend-item"><i class="swatch"></i>2026년</span></div><span>단위 만 원</span>'
    : '<div class="legend-pair"><span class="legend-item"><i class="swatch increased"></i>상승</span><span class="legend-item"><i class="swatch decreased"></i>하락</span></div><span>단위 %</span>';
  const ticks = [0, 1, 2, 3, 4].map((i) => isAmount
    ? integer.format(i * ceiling / 40_000)
    : `${new Intl.NumberFormat('ko-KR', { maximumFractionDigits: 2 }).format(minRate + i * (maxRate - minRate) / 4)}%`);
  const rows = items.map((item, index) => `<div class="chart-row">
    <div class="row-label">${fields[index]}<small>${item ? `${item.count}곳` : '0곳'}</small></div>
    ${item ? (isAmount ? amountBars(item, ceiling) : rateBar(item, minRate, maxRate)) : '<div class="track"></div><div class="chart-values">—</div>'}
  </div>`).join('');

  chart.innerHTML = `<div aria-hidden="true"><div class="chart-legend">${legend}</div>${rows}
    <div class="axis"><div class="ticks">${ticks.map((label) => `<span>${label}</span>`).join('')}</div></div></div>
    <p class="sr-only">계열별 차트를 표시했습니다. 이어지는 상세 수치 표에서 정확한 값을 확인할 수 있습니다.</p>`;
}

function renderTable(items) {
  $('field-table').innerHTML = items.map((item, index) => `<tr><th scope="row">${fields[index]}</th>${item
    ? `<td>${item.count}곳</td><td>${fee(item.before)}</td><td>${fee(item.after)}</td><td class="${trend(item.rate)}">${asRate(item.rate)}</td>`
    : '<td>0곳</td><td>—</td><td>—</td><td>—</td>'}</tr>`).join('');
}

function render() {
  const rows = tuition.filter((row) => (!founder.value || row[0] === founder.value)
    && (!region.value || row[1] === region.value));
  const pairs = pairedValues(rows, 0);
  const results = fields.map((_, index) => stats(pairedValues(rows, index + 1)));
  $('selection').textContent = `등록금 비교 ${integer.format(pairs.length)}곳`;
  form.querySelector('button[type="reset"]').disabled = !(founder.value || region.value);
  renderMetrics(stats(pairs));
  renderDistribution(pairs);
  renderGap(rows);
  renderChart(results);
  renderTable(results);
}

form.addEventListener('submit', (event) => event.preventDefault());
form.addEventListener('change', render);
form.addEventListener('reset', (event) => {
  event.preventDefault();
  founder.value = '';
  region.value = '';
  render();
});

for (const [button, nextMode] of [[amountMode, 'amount'], [rateMode, 'rate']]) {
  button.addEventListener('click', () => {
    mode = nextMode;
    amountMode.setAttribute('aria-pressed', String(mode === 'amount'));
    rateMode.setAttribute('aria-pressed', String(mode === 'rate'));
    render();
  });
}

const pageSummaries = [
  '계열별 평균 등록금과 전년 대비 변화.',
  '같은 학교 안에서 인문사회와 다른 계열의 등록금 격차.',
  '전체 등록금 변화, 설립구분·권역 비교와 분석 기준.',
];
let reportPage = 1;
function showReportPage(page) {
  if (page < 1 || page > pageSummaries.length) return;
  reportPage = page;
  $('pdf-preview').src = `assets/report-${page}.webp`;
  $('pdf-preview').alt = `보고서 ${page}쪽. ${pageSummaries[page - 1]}`;
  $('pdf-page').textContent = `${page} / ${pageSummaries.length}쪽`;
  $('pdf-prev').disabled = page === 1;
  $('pdf-next').disabled = page === pageSummaries.length;
  $('pdf-viewport').scrollTop = 0;
}
$('pdf-prev').addEventListener('click', () => showReportPage(reportPage - 1));
$('pdf-next').addEventListener('click', () => showReportPage(reportPage + 1));

render();
