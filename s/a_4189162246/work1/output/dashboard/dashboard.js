"use strict";

const byId = (id) => document.getElementById(id);
const number = new Intl.NumberFormat("ko-KR");
const money = new Intl.NumberFormat("ko-KR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const percent = new Intl.NumberFormat("ko-KR", { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "exceptZero" });
const signedMoney = new Intl.NumberFormat("ko-KR", { minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: "exceptZero" });
const collator = new Intl.Collator("ko-KR");
const pageSize = 8;
let tablePage = 0;
let tablePages = 1;
let pdfPage = 0;

const pdfTitles = [
  "핵심 요약", "등록금 분포", "계열별 등록금", "지역과 설립유형",
  "대학별 등록금", "학교별 계열과 분석 기준", "2026년 순위 1–39위", "2026년 순위 40–78위",
];

function regionName(region) {
  return ["광주", "전남", "전남광주"].includes(region) ? "광주·전남" : region;
}

function makeIndex(rows) {
  return new Map(rows.map(([name, type, region, tuition]) => [
    name, { name, type, region: regionName(region), tuition: tuition > 0 ? tuition : null },
  ]));
}

const earlier = makeIndex(window.tuitionData[2025]);
const later = makeIndex(window.tuitionData[2026]);
const names = [...new Set([...earlier.keys(), ...later.keys()])];
const filters = byId("filters");
const typeSelect = byId("type");
const regionSelect = byId("region");
const queryInput = byId("query");
const sortSelect = byId("sort");

function addOptions(element, entries) {
  for (const entry of [...new Set(entries)].sort(collator.compare)) {
    element.add(new Option(entry, entry));
  }
}

const allRecords = [...earlier.values(), ...later.values()];
addOptions(typeSelect, allRecords.map((school) => school.type));
addOptions(regionSelect, allRecords.map((school) => school.region));

function normalizeQuery(text) {
  return text.normalize("NFKC").toLocaleLowerCase("ko-KR").replace(/\s+/g, "");
}

function visibleSchools() {
  const type = typeSelect.value;
  const region = regionSelect.value;
  const query = normalizeQuery(queryInput.value);
  const matches = (school) => school
    && (!type || school.type === type)
    && (!region || school.region === region);
  const results = [];
  for (const name of names) {
    if (query && !normalizeQuery(name).includes(query)) continue;
    const old = earlier.get(name);
    const current = later.get(name);
    const previous = matches(old) ? old : null;
    const recent = matches(current) ? current : null;
    if (!previous && !recent) continue;
    const a = previous?.tuition ?? null;
    const b = recent?.tuition ?? null;
    const rate = a !== null && b !== null ? (b - a) / a * 100 : null;
    results.push({ ...(recent ?? previous), a, b, rate });
  }
  return results;
}

function summary(rows) {
  let oldTotal = 0;
  let currentTotal = 0;
  const counts = { raised: 0, flat: 0, lowered: 0 };
  for (const { a, b } of rows) {
    if (a === null || b === null) continue;
    oldTotal += a;
    currentTotal += b;
    if (b > a) counts.raised++;
    else if (b < a) counts.lowered++;
    else counts.flat++;
  }
  const count = counts.raised + counts.flat + counts.lowered;
  return {
    ...counts, count,
    a: count ? oldTotal / count : null,
    b: count ? currentTotal / count : null,
    delta: count ? (currentTotal - oldTotal) / count : null,
    rate: count ? (currentTotal - oldTotal) / oldTotal * 100 : null,
  };
}

function setMetric(id, formatted, units = "") {
  const element = byId(id);
  element.textContent = formatted ?? "—";
  if (formatted !== null && units) {
    const span = document.createElement("span");
    span.className = "unit";
    span.textContent = units;
    element.append(span);
  }
}

const formatMoney = (amount) => amount === null ? null : money.format(amount / 10_000);
const formatRate = (rate) => rate === null ? null : percent.format(rate) + "%";

function node(tag, className, text) {
  const child = document.createElement(tag);
  child.className = className;
  if (text !== undefined) child.textContent = text;
  return child;
}

function barChart(result) {
  const chart = byId("average-chart");
  chart.replaceChildren();
  if (!result.count) {
    chart.setAttribute("aria-label", "두 해를 비교할 수 있는 등록금이 없습니다.");
    chart.append(node("p", "chart-empty", "두 해를 비교할 수 있는 등록금이 없습니다."));
    return;
  }
  const values = [result.a / 10_000, result.b / 10_000];
  const rawStep = Math.max(...values) / 4;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const step = magnitude * [1, 2, 2.5, 5, 10].find((s) => s >= rawStep / magnitude);
  const max = step * 4;
  chart.setAttribute("aria-label", `2025년 평균 ${money.format(values[0])}만원, 2026년 평균 ${money.format(values[1])}만원`);
  for (const [i, value] of values.entries()) {
    const track = node("div", "bar-track");
    const bar = node("div", `bar-fill ${i === 0 ? "prior" : "current"}`);
    bar.style.setProperty("--fill", `${value / max * 100}%`);
    track.append(bar);
    const row = node("div", "bar-row");
    row.append(node("span", "bar-year", `${2025 + i}년`), track, node("span", "bar-value", money.format(value)));
    chart.append(row);
  }
  const axis = node("div", "axis");
  for (let i = 0; i <= 4; i++) axis.append(node("span", "", number.format(i * step)));
  chart.append(axis);
}

function movementChart({ count, raised, flat, lowered }) {
  const ring = byId("ring");
  const up = count ? raised / count * 100 : 0;
  const steady = count ? (raised + flat) / count * 100 : 0;
  ring.style.setProperty("--ring-colors", count
    ? `conic-gradient(var(--raised) 0 ${up}%, var(--flat) ${up}% ${steady}%, var(--lowered) ${steady}% 100%)`
    : "#e0eaf3");
  ring.setAttribute("aria-label", `비교 대상 ${count}곳 중 인상 ${raised}곳, 동결 ${flat}곳, 인하 ${lowered}곳`);
  byId("ring-count").textContent = number.format(count);
  byId("raised").textContent = `${number.format(raised)}곳`;
  byId("flat").textContent = `${number.format(flat)}곳`;
  byId("lowered").textContent = `${number.format(lowered)}곳`;
}

function sortRows(rows) {
  const sort = sortSelect.value;
  const key = { current: "b", prior: "a", increase: "rate", decrease: "rate" }[sort];
  const direction = sort === "decrease" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const alphabetical = collator.compare(a.name, b.name);
    if (!key || a[key] === b[key]) return alphabetical;
    if (a[key] === null) return 1;
    if (b[key] === null) return -1;
    return direction * (a[key] - b[key]);
  });
}

function renderTable(rows, commonCount) {
  const ordered = sortRows(rows);
  tablePages = Math.max(1, Math.ceil(ordered.length / pageSize));
  tablePage = Math.min(tablePage, tablePages - 1);
  const start = tablePage * pageSize;
  const slice = ordered.slice(start, start + pageSize);
  const tbody = byId("school-rows");
  tbody.replaceChildren();
  for (const row of slice) {
    const line = document.createElement("tr");
    const name = node("th", "", row.name);
    name.scope = "row";
    const changeClass = row.rate > 0 ? "increase" : row.rate < 0 ? "decrease" : "";
    line.append(name, node("td", "", row.type), node("td", "", row.region),
      node("td", "numeric", formatMoney(row.a) ?? "—"),
      node("td", "numeric", formatMoney(row.b) ?? "—"),
      node("td", `numeric ${changeClass}`, formatRate(row.rate) ?? "—"));
    tbody.append(line);
  }
  if (!slice.length) {
    const line = document.createElement("tr");
    const message = node("td", "empty-row", "선택한 조건에 맞는 학교·캠퍼스가 없습니다.");
    message.colSpan = 6;
    line.append(message);
    tbody.append(line);
  }
  byId("table-summary").textContent = `목록 ${number.format(rows.length)}곳 · 두 해 비교 ${number.format(commonCount)}곳`;
  byId("table-range").textContent = slice.length ? `${start + 1}–${start + slice.length} / ${number.format(rows.length)}곳` : "0곳";
  byId("table-page").textContent = `${tablePage + 1} / ${tablePages}`;
  byId("table-prev").disabled = tablePage === 0;
  byId("table-next").disabled = tablePage === tablePages - 1;
}

function render() {
  const rows = visibleSchools();
  const result = summary(rows);
  const scope = [typeSelect.value || "전체 학교 종류", regionSelect.value || "전체 지역"];
  byId("scope").textContent = `${scope.join(" · ")}  /  공통 비교 대상 ${number.format(result.count)}곳`;
  setMetric("average-prior", formatMoney(result.a), "만원");
  setMetric("average-current", formatMoney(result.b), "만원");
  setMetric("delta", result.delta === null ? null : signedMoney.format(result.delta / 10_000), "만원");
  setMetric("rate", formatRate(result.rate));
  barChart(result);
  movementChart(result);
  renderTable(rows, result.count);
}

function filterChanged() {
  tablePage = 0;
  render();
}

typeSelect.addEventListener("change", filterChanged);
regionSelect.addEventListener("change", filterChanged);
queryInput.addEventListener("input", filterChanged);
sortSelect.addEventListener("change", filterChanged);
filters.addEventListener("submit", (event) => event.preventDefault());
filters.addEventListener("reset", (event) => {
  event.preventDefault();
  typeSelect.value = "";
  regionSelect.value = "";
  queryInput.value = "";
  filterChanged();
});
byId("table-prev").addEventListener("click", () => { tablePage--; render(); });
byId("table-next").addEventListener("click", () => { tablePage++; render(); });
byId("table-prev").disabled = true;
byId("table-next").disabled = true;

function renderPdf() {
  const image = byId("pdf-page-image");
  image.src = `report-pages/${pdfPage + 1}.png`;
  image.alt = `등록금 시각화 보고서 ${pdfPage + 1}쪽, ${pdfTitles[pdfPage]}`;
  image.parentElement.scrollTop = 0;
  byId("pdf-page-label").textContent = `${pdfPage + 1} / ${pdfTitles.length}쪽`;
  byId("pdf-prev").disabled = pdfPage === 0;
  byId("pdf-next").disabled = pdfPage === pdfTitles.length - 1;
}

byId("pdf-prev").addEventListener("click", () => { pdfPage--; renderPdf(); });
byId("pdf-next").addEventListener("click", () => { pdfPage++; renderPdf(); });
byId("method").addEventListener("toggle", () => {
  if (byId("method").open) byId("method").scrollIntoView({ block: "nearest" });
});
document.querySelector('a[href="#method"]').addEventListener("click", () => { byId("method").open = true; });

render();
renderPdf();
