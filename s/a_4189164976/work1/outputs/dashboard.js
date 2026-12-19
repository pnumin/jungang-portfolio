
"use strict";

const data = window.tuitionData;
const fields = ["인문사회", "자연과학", "예체능", "공학", "의학"];
const state = { funding: "", region: "", showAllRegions: false, ranking: "rise" };
const regionSelect = document.querySelector("#region");
const rankSelect = document.querySelector("#ranking");
const fundingButtons = Array.from(document.querySelectorAll("[data-funding]"));
const expandButton = document.querySelector("#expand-regions");
const won = new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 0 });
const oneDecimal = new Intl.NumberFormat("ko-KR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const ratio = new Intl.NumberFormat("ko-KR", { signDisplay: "exceptZero", minimumFractionDigits: 2, maximumFractionDigits: 2 });

function setText(id, text) {
  document.getElementById(id).textContent = text;
}

function make(tag, text = "", className = "") {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
}

function replace(id, nodes) {
  document.getElementById(id).replaceChildren(...nodes);
}

function empty(message = "선택한 조건에 해당하는 비교 표본이 없습니다.") {
  return make("p", message, "empty");
}

function changeOf([first, second]) {
  return (second - first) / first * 100;
}

function summarize(values) {
  if (!values.length) return null;
  const sums = [0, 0];
  const counts = [0, 0, 0];

  for (const [first, second] of values) {
    sums[0] += first;
    sums[1] += second;
    const direction = Math.sign(second - first);
    counts[direction > 0 ? 0 : direction === 0 ? 1 : 2] += 1;
  }

  const average = sums.map(sum => sum / values.length);
  return { average, count: values.length, counts, rate: changeOf(average), delta: average[1] - average[0] };
}

function percent(value) {
  return `${ratio.format(value)}%`;
}

function manWon(value) {
  return oneDecimal.format(value / 10000);
}

function comparedShare(part, total) {
  return `${oneDecimal.format(part / total * 100)}%`;
}

function updateKpis(summary) {
  const range = [state.funding || "전체 설립 구분", state.region || "전체 지역"];
  const total = summary?.count ?? 0;
  setText("selection-summary", `${range.join(" · ")} · ${total}곳`);
  setText("hero-rate", summary ? percent(summary.rate) : "—");
  setText("hero-count", summary ? `동일 학교·캠퍼스 ${total}곳 비교` : "조건에 맞는 비교 표본 0곳");
  setText("kpi-2025", summary ? manWon(summary.average[0]) : "—");
  setText("kpi-2026", summary ? manWon(summary.average[1]) : "—");
  setText("kpi-rate", summary ? percent(summary.rate) : "—");
  setText("kpi-up", summary ? won.format(summary.counts[0]) : "—");
  setText("kpi-up-share", summary ? `비교 대상의 ${comparedShare(summary.counts[0], total)}` : "비교 대상 대비 비중");
  const amountLabel = summary && summary.delta
    ? `전년 대비 ${manWon(Math.abs(summary.delta))}만 원 ${summary.delta > 0 ? "상승" : "하락"}`
    : summary ? "전년 대비 동결" : "전년 대비 증감액";
  setText("kpi-amount", amountLabel);
  document.querySelector(".kpi-highlight").classList.toggle("is-negative", Boolean(summary && summary.rate < 0));
}

const regions = [...new Set(data.map(record => record.region))].sort((a, b) => a.localeCompare(b, "ko"));
regionSelect.add(new Option("전체 지역", ""));
for (const region of regions) regionSelect.add(new Option(region, region));

function makeRegionRow(region, summary, max) {
  const row = make("button", "", "region-row");
  row.type = "button";
  row.dataset.region = region;
  row.setAttribute("aria-pressed", String(state.region === region));
  row.setAttribute("aria-label", `${region} ${summary.count}곳, 평균 증감률 ${percent(summary.rate)}`);
  const label = make("span", region, "region-label");
  label.append(make("small", `${summary.count}곳`));
  const bar = make("span", "", "region-track");
  bar.setAttribute("aria-hidden", "true");
  const fill = make("i", "", summary.rate < 0 ? "region-fill negative" : "region-fill");
  fill.style.width = `${Math.abs(summary.rate) / max * 100}%`;
  bar.append(fill);
  const value = make("span", percent(summary.rate), summary.rate < 0 ? "rate negative" : "rate");
  row.append(label, bar, value);
  return row;
}

function updateRegions(filtered) {
  const buckets = new Map();
  for (const record of filtered) {
    if (!buckets.has(record.region)) buckets.set(record.region, []);
    buckets.get(record.region).push(record.tuition);
  }
  const ranked = Array.from(buckets, ([region, values]) => [region, summarize(values)])
    .sort((a, b) => b[1].rate - a[1].rate || a[0].localeCompare(b[0], "ko"));
  expandButton.hidden = ranked.length <= 6;
  expandButton.setAttribute("aria-expanded", String(state.showAllRegions && ranked.length > 6));
  expandButton.textContent = state.showAllRegions ? "상위 6개 보기" : "전체 지역 보기";
  if (!ranked.length) {
    replace("region-chart", [empty()]);
    return;
  }
  const max = Math.max(3, ...ranked.map(([, summary]) => Math.abs(summary.rate)));
  const visible = state.showAllRegions ? ranked : ranked.slice(0, 6);
  replace("region-chart", visible.map(([region, summary]) => makeRegionRow(region, summary, max)));
}

function updateDistribution(summary) {
  if (!summary) {
    replace("distribution", [empty()]);
    return;
  }
  const colors = ["#2044f3", "#9dbbff", "#a43554"];
  const labels = ["상승", "동결", "하락"];
  const list = make("ul", "", "legend-list");
  const segments = [];
  let position = 0;
  summary.counts.forEach((count, index) => {
    const start = position;
    position += count / summary.count * 100;
    if (count) segments.push(`${colors[index]} ${start}% ${position}%`);
    const item = make("li");
    const swatch = make("i");
    swatch.style.setProperty("--key", colors[index]);
    swatch.setAttribute("aria-hidden", "true");
    item.append(swatch, make("span", labels[index]), make("b", `${count}곳`),
      make("small", comparedShare(count, summary.count)));
    list.append(item);
  });
  const donut = make("div", "", "donut");
  donut.style.setProperty("--donut", `conic-gradient(${segments.join(", ")})`);
  donut.setAttribute("aria-hidden", "true");
  const center = make("div", "", "donut-center");
  center.append(make("strong", won.format(summary.count)), make("span", "비교 대상"));
  donut.append(center);
  replace("distribution", [donut, list]);
}

function updateFields(filtered) {
  const summaries = fields.map((_, i) => summarize(
    filtered.map(record => record.fields[i]).filter(pair => pair.every(value => value > 0))
  ));
  if (!summaries.some(Boolean)) {
    replace("field-chart", [empty("계열별 등록금을 비교할 수 있는 표본이 없습니다.")]);
    return;
  }
  const limit = Math.max(11000000, ...summaries.filter(Boolean).flatMap(summary => summary.average));
  const rows = summaries.map((summary, i) => {
    const row = make("div", "", "field-row");
    const label = make("span", fields[i], "field-name");
    label.append(make("small", `${summary?.count ?? 0}곳`));
    row.append(label);
    if (!summary) {
      row.append(make("span", "비교 표본 없음", "rank-name"));
      return row;
    }
    const bars = make("div", "", "field-bars");
    summary.average.forEach((amount, yearIndex) => {
      const line = make("div", "", "field-line");
      const track = make("span", "", "field-track");
      track.setAttribute("aria-hidden", "true");
      const fill = make("i", "", "field-fill");
      fill.style.width = `${amount / limit * 100}%`;
      track.append(fill);
      const value = make("b");
      value.append(make("span", `${2025 + yearIndex}년 `, "sr-only"), document.createTextNode(manWon(amount)));
      line.append(track, value);
      bars.append(line);
    });
    row.append(bars);
    return row;
  });
  replace("field-chart", rows);
}

const orderings = {
  rise: (a, b) => b.rate - a.rate,
  fall: (a, b) => a.rate - b.rate,
  amount: (a, b) => b.delta - a.delta
};

function updateRanking(filtered) {
  if (!filtered.length) {
    replace("school-ranking", [empty()]);
    return;
  }
  const sorted = filtered
    .map(record => ({ record, rate: changeOf(record.tuition), delta: record.tuition[1] - record.tuition[0] }))
    .sort((a, b) => orderings[state.ranking](a, b) || a.record.name.localeCompare(b.record.name, "ko"));
  const list = make("ol", "", "ranking");
  sorted.slice(0, 5).forEach(({ record, rate, delta }, index) => {
    const item = make("li");
    const name = make("div", "", "rank-name");
    name.append(make("strong", record.name), make("small", `${record.region} · ${record.funding}`));
    const value = make("div", "", "rank-value");
    value.append(make("strong", percent(rate), rate < 0 ? "rate negative" : "rate"),
      make("small", `${delta > 0 ? "+" : ""}${won.format(delta)}원`));
    item.append(make("span", index + 1, "rank-index"), name, value);
    list.append(item);
  });
  replace("school-ranking", [list]);
}

function render() {
  const filtered = data.filter(record =>
    (!state.funding || record.funding === state.funding) &&
    (!state.region || record.region === state.region)
  );
  fundingButtons.forEach(button =>
    button.setAttribute("aria-pressed", String(button.dataset.funding === state.funding))
  );
  regionSelect.value = state.region;
  rankSelect.value = state.ranking;
  const summary = summarize(filtered.map(record => record.tuition));
  updateKpis(summary);
  updateRegions(filtered);
  updateDistribution(summary);
  updateFields(filtered);
  updateRanking(filtered);
}

for (const button of fundingButtons) {
  button.addEventListener("click", () => {
    state.funding = button.dataset.funding;
    render();
  });
}

regionSelect.addEventListener("change", () => {
  state.region = regionSelect.value;
  render();
});

rankSelect.addEventListener("change", () => {
  state.ranking = rankSelect.value;
  render();
});

expandButton.addEventListener("click", () => {
  state.showAllRegions = !state.showAllRegions;
  render();
});

document.getElementById("region-chart").addEventListener("click", event => {
  const row = event.target.closest("button[data-region]");
  if (!row) return;
  state.region = state.region === row.dataset.region ? "" : row.dataset.region;
  render();
  regionSelect.focus({ preventScroll: true });
});

document.getElementById("reset").addEventListener("click", () => {
  Object.assign(state, { funding: "", region: "", showAllRegions: false, ranking: "rise" });
  render();
});

render();


const pdfLabels = [
  "2025–2026년 대학 등록금 요약", "등록금 증감 분포", "학교 유형과 설립 구분 비교",
  "지역별 평균 상승률", "계열별 등록금 비교", "개별 학교와 집계 기준"
];
const pdfImage = document.getElementById("pdf-page");
const previousPage = document.getElementById("previous-page");
const nextPage = document.getElementById("next-page");
let currentPage = 1;

function showPdfPage(page) {
  currentPage = page;
  pdfImage.src = "assets/report-page-" + page + ".jpg";
  pdfImage.alt = "보고서 " + page + "페이지: " + pdfLabels[page - 1];
  setText("pdf-page-status", page + " / " + pdfLabels.length);
  previousPage.disabled = page === 1;
  nextPage.disabled = page === pdfLabels.length;
}

previousPage.addEventListener("click", () => showPdfPage(currentPage - 1));
nextPage.addEventListener("click", () => showPdfPage(currentPage + 1));
