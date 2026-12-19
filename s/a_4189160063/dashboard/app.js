"use strict";

const data = window.TUITION_DATA;
const regionOrder = ["서울", "경기", "인천", "강원", "대전", "세종", "충북", "충남", "광주", "전남·광주", "전북", "대구", "경북", "부산", "울산", "경남", "제주"];
const ownershipOrder = ["사립", "공립", "국립", "국립대법인", "특별법국립", "특별법법인"];
const fieldNames = ["인문사회", "자연과학", "예체능", "공학", "의학"];
const titles = [
  "대학 등록금 시각화 보고서 표지", "전년 대비 평균 등록금과 인상 비중", "설립유형별 등록금 격차",
  "지역별 등록금 수준", "계열별 등록금 수준과 변화", "학교별 등록금 인상 상위",
  "2026년 등록금 분포", "분석 기준과 자료"
];
const byId = id => document.getElementById(id);
const ownership = byId("ownership");
const region = byId("region");
const schoolSearch = byId("school-search");
const tableSort = byId("table-sort");
const collator = new Intl.Collator("ko");
const decimal = new Intl.NumberFormat("ko-KR", {minimumFractionDigits: 1, maximumFractionDigits: 1});
const pageSize = 10;
let selectedRows = data;
let chartMode = "fields";
let tablePage = 0;
let pdfPage = 0;

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function optionList(target, order, key) {
  const available = new Set(data.map(row => row[key]));
  for (const label of new Set([...order, ...available])) {
    if (available.has(label)) target.add(new Option(label, label));
  }
}

function mean(values) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
}

function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function amount(value) {
  return value === null ? "—" : decimal.format(value / 10000);
}

function signed(value, places = 2) {
  const rounded = Number(value.toFixed(places));
  return (rounded > 0 ? "+" : "") + rounded.toFixed(places);
}

function stat(id, value, unit = "") {
  const element = byId(id);
  element.textContent = value;
  if (unit && value !== "—") element.append(node("small", unit));
}

function empty(parent, label) {
  parent.replaceChildren(node("p", label, "empty"));
}

function bars(parent, series, maximum = null) {
  const peak = maximum ?? Math.max(...series.map(item => item.value ?? 0), 1);
  const list = node("div", undefined, "bar-list");
  for (const item of series) {
    const row = node("div", undefined, "bar-row");
    const label = node("span", item.name, "bar-label");
    if (item.count !== undefined) label.append(node("small", item.count + "개"));
    const track = node("span", undefined, "bar-track");
    track.setAttribute("aria-hidden", "true");
    const fill = node("span", undefined, item.old ? "bar-fill old" : "bar-fill");
    fill.style.setProperty("--bar", (item.value ?? 0) / peak * 100 + "%");
    track.append(fill);
    row.append(label, track, node("span", amount(item.value), "bar-value"));
    list.append(row);
  }
  parent.replaceChildren(list);
}

function renderYears(matched, oldAverage, newAverage) {
  const parent = byId("year-chart");
  byId("change-caption").textContent = matched.length + "개 공통 학교·캠퍼스 평균";
  if (!matched.length) {
    empty(parent, "두 해에 공통으로 비교할 수 있는 등록금이 없습니다.");
    return;
  }
  bars(parent, [
    {name: "2025년", value: oldAverage, old: true},
    {name: "2026년", value: newAverage}
  ], Math.max(1e7, oldAverage, newAverage));
  const note = node("p", undefined, "year-note");
  note.append("평균 증감액 ", node("strong", signed((newAverage - oldAverage) / 10000, 1) + "만원"));
  parent.append(note);
}

function renderChange(matched, up, same, down) {
  const parent = byId("change-chart");
  const total = matched.length;
  if (!total) {
    empty(parent, "선택한 조건에서 인상 여부를 비교할 수 없습니다.");
    return;
  }
  const layout = node("div", undefined, "change-layout");
  const chart = node("div", undefined, "donut");
  chart.style.setProperty("--up", up / total * 100 + "%");
  chart.style.setProperty("--flat", (up + same) / total * 100 + "%");
  chart.setAttribute("aria-hidden", "true");
  const hole = node("div", undefined, "donut-inner");
  hole.append(node("strong", (100 * up / total).toFixed(1) + "%"), node("span", "인상 비중"));
  chart.append(hole);
  const legend = node("ul", undefined, "legend");
  for (const [label, count, color] of [["인상", up, ""], ["동결", same, "flat"], ["인하", down, "down"]]) {
    const item = node("li");
    const dot = node("span", undefined, "dot " + color);
    dot.setAttribute("aria-hidden", "true");
    item.append(dot, node("span", label), node("strong", count + "개 · " + (100 * count / total).toFixed(1) + "%"));
    legend.append(item);
  }
  layout.append(chart, legend);
  parent.replaceChildren(layout);
}

function renderBreakdown() {
  const parent = byId("breakdown-chart");
  const showFields = chartMode === "fields";
  byId("breakdown-note").textContent = showFields ? "계열별 양수인 공시 금액의 단순평균 · 단위 만원" : "지역별 학교·캠퍼스 등록금의 단순평균 · 단위 만원";
  if (!selectedRows.length) {
    empty(parent, "선택한 설립유형과 지역에 해당하는 등록금이 없습니다.");
    return;
  }
  let series;
  if (showFields) {
    series = fieldNames.map((name, index) => {
      const values = selectedRows.map(row => row.fields[index]).filter(value => value > 0);
      return {name, value: mean(values), count: values.length};
    });
  } else {
    const grouped = new Map();
    for (const row of selectedRows) {
      if (!grouped.has(row.region)) grouped.set(row.region, []);
      grouped.get(row.region).push(row.fee2026);
    }
    series = [...grouped].map(([name, values]) => ({name, value: mean(values), count: values.length}));
    series.sort((a, b) => b.value - a.value || collator.compare(a.name, b.name));
  }
  bars(parent, series, Math.max(1.2e7, ...series.map(item => item.value ?? 0)));
}

function rowRate(row) {
  return row.fee2025 === null ? null : (row.fee2026 / row.fee2025 - 1) * 100;
}

function renderTable() {
  const term = schoolSearch.value.replace(/\s+/g, "").toLocaleLowerCase("ko");
  const rows = selectedRows.filter(row => row.name.replace(/\s+/g, "").toLocaleLowerCase("ko").includes(term));
  rows.sort((a, b) => {
    if (tableSort.value === "fee" && a.fee2026 !== b.fee2026) return b.fee2026 - a.fee2026;
    if (tableSort.value === "rate") {
      const left = rowRate(a) ?? -Infinity;
      const right = rowRate(b) ?? -Infinity;
      if (left !== right) return right - left;
    }
    return collator.compare(a.name, b.name);
  });
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  tablePage = Math.min(tablePage, pages - 1);
  const offset = tablePage * pageSize;
  const body = byId("school-rows");
  body.replaceChildren();
  for (const row of rows.slice(offset, offset + pageSize)) {
    const tr = node("tr");
    const rate = rowRate(row);
    for (const value of [row.name, row.ownership, row.region, amount(row.fee2025), amount(row.fee2026)]) {
      tr.append(node("td", value));
    }
    tr.append(node("td", rate === null ? "—" : signed(rate) + "%", rate > 0 ? "rate-up" : ""));
    body.append(tr);
  }
  if (!rows.length) {
    const cell = node("td", "조건에 맞는 학교·캠퍼스가 없습니다.", "empty-row");
    cell.colSpan = 6;
    const tr = node("tr");
    tr.append(cell);
    body.append(tr);
  }
  byId("table-count").textContent = rows.length ? "총 " + rows.length + "개 중 " + (offset + 1) + "–" + Math.min(offset + pageSize, rows.length) + "개" : "검색 결과 0개";
  byId("table-page").textContent = (tablePage + 1) + " / " + pages;
  byId("table-prev").disabled = tablePage === 0;
  byId("table-next").disabled = tablePage >= pages - 1;
}

function renderFilters() {
  selectedRows = data.filter(row =>
    (!ownership.value || row.ownership === ownership.value) &&
    (!region.value || row.region === region.value)
  );
  const current = selectedRows.map(row => row.fee2026);
  const matched = selectedRows.filter(row => row.fee2025 !== null);
  const from = mean(matched.map(row => row.fee2025));
  const to = mean(matched.map(row => row.fee2026));
  const up = matched.filter(row => row.fee2026 > row.fee2025).length;
  const same = matched.filter(row => row.fee2026 === row.fee2025).length;
  const down = matched.length - up - same;
  byId("selection").textContent = [ownership.value || "전체 설립유형", region.value || "전국", current.length + "개 학교·캠퍼스"].join(" · ");
  stat("current-average", amount(mean(current)), "만원");
  stat("current-median", amount(median(current)), "만원");
  stat("change-rate", from === null ? "—" : signed((to / from - 1) * 100) + "%");
  stat("raised-count", matched.length ? String(up) : "—", "개");
  byId("current-count").textContent = "2026년 등록금이 양수인 " + current.length + "개";
  byId("match-count").textContent = "두 해 공통 비교 " + matched.length + "개";
  byId("raised-share").textContent = matched.length ? "공통 비교 대상의 " + (100 * up / matched.length).toFixed(1) + "%" : "두 해 공통 비교 대상 없음";
  renderYears(matched, from, to);
  renderChange(matched, up, same, down);
  renderBreakdown();
  tablePage = 0;
  renderTable();
}

function renderPdfPage() {
  const index = pdfPage + 1;
  const img = byId("pdf-preview");
  img.src = "dashboard/assets/report-" + index + ".webp";
  img.alt = index + "쪽. " + titles[pdfPage];
  byId("pdf-count").textContent = index + " / " + titles.length + "쪽";
  byId("pdf-prev").disabled = pdfPage === 0;
  byId("pdf-next").disabled = index === titles.length;
}

const mediaTabs = [byId("tab-pdf"), byId("tab-video")];
const video = byId("report-video");

function selectMedia(index) {
  mediaTabs.forEach((tab, i) => {
    const active = i === index;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    byId(tab.getAttribute("aria-controls")).hidden = !active;
  });
  if (index === 0) video.pause();
}

optionList(ownership, ownershipOrder, "ownership");
optionList(region, regionOrder, "region");
byId("filters").addEventListener("submit", event => event.preventDefault());
byId("filters").addEventListener("reset", event => {
  event.preventDefault();
  ownership.value = "";
  region.value = "";
  renderFilters();
});
ownership.addEventListener("change", renderFilters);
region.addEventListener("change", renderFilters);
for (const button of document.querySelectorAll("[data-chart]")) {
  button.addEventListener("click", () => {
    chartMode = button.dataset.chart;
    for (const control of document.querySelectorAll("[data-chart]")) {
      control.setAttribute("aria-pressed", String(control === button));
    }
    renderBreakdown();
  });
}
for (const [element, event] of [[schoolSearch, "input"], [tableSort, "change"]]) {
  element.addEventListener(event, () => { tablePage = 0; renderTable(); });
}
byId("table-prev").addEventListener("click", () => { tablePage--; renderTable(); });
byId("table-next").addEventListener("click", () => { tablePage++; renderTable(); });
byId("pdf-prev").addEventListener("click", () => { pdfPage--; renderPdfPage(); });
byId("pdf-next").addEventListener("click", () => { pdfPage++; renderPdfPage(); });
mediaTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectMedia(index));
  tab.addEventListener("keydown", event => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const other = event.key === "Home" ? 0 : event.key === "End" ? 1 : 1 - index;
    selectMedia(other);
    mediaTabs[other].focus();
  });
});
video.addEventListener("error", () => { byId("video-error").hidden = false; });
video.querySelector("source").addEventListener("error", () => { byId("video-error").hidden = false; });
renderFilters();
renderPdfPage();
