"use strict";

const $ = (selector) => document.querySelector(selector);
const { records, report, video, reportPages } = window.tuitionData;
const won = new Intl.NumberFormat("ko-KR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const signedWon = new Intl.NumberFormat("ko-KR", { minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: "exceptZero" });
const signedRate = new Intl.NumberFormat("ko-KR", { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "exceptZero" });
const collator = new Intl.Collator("ko-KR", { numeric: true });
const ownershipOrder = ["사립", "공립", "국립", "국립대법인", "특별법국립", "특별법법인"];
const fields = ["인문사회", "자연과학", "예체능", "공학", "의학"];
const shortPage = ["전체 변화와 학교 유형", "지역별 등록금", "설립유형과 계열", "대학별 사례와 비교 기준"];
const PAGE_SIZE = 8;

const schools = records.map(([name, type, ownership, region, before, after]) => {
  const [old] = before;
  const [current] = after;
  const delta = current - old;
  return { name, type, ownership, region, before, after, old, current, delta, rate: delta / old * 100 };
});
const regions = [...new Set(schools.map((school) => school.region))].sort(collator.compare);
const displayRegion = (name) => name === "전남광주" ? "전남·광주" : name;
const money = (value) => won.format(value / 10000);
const rate = (value) => signedRate.format(value) + "%";
const scaleFor = (max) => Math.max(2000000, Math.ceil(max / 2000000) * 2000000);

const controls = {
  ownership: $("#ownership"), region: $("#region"), general: $("#general-only"), search: $("#search"),
  expand: $("#region-expand"), previous: $("#previous"), next: $("#next"),
  reportPrev: $("#report-prev"), reportNext: $("#report-next")
};
let selected = schools;
let sortKey = "current";
let direction = -1;
let page = 0;
let pdfPage = 1;
let expanded = false;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function optionList(control, values, display = (v) => v) {
  for (const value of values) {
    const option = el("option", "", display(value));
    option.value = value;
    control.append(option);
  }
}

function average(items, index = 0) {
  if (items.length === 0) return null;
  let old = 0;
  let current = 0;
  for (const item of items) {
    old += item.before[index];
    current += item.after[index];
  }
  const n = items.length;
  return { n, old: old / n, current: current / n, delta: (current - old) / n, rate: (current - old) / old * 100 };
}

function bar(value, scale, past = false) {
  const track = el("span", "track");
  const fill = el("span", past ? "fill past" : "fill");
  fill.style.setProperty("--value", value / scale * 100 + "%");
  track.setAttribute("aria-hidden", "true");
  track.append(fill);
  return track;
}

function renderMetrics() {
  const result = average(selected);
  $("#mean-old").textContent = result ? money(result.old) : "—";
  $("#mean-new").textContent = result ? money(result.current) : "—";
  $("#mean-rate").textContent = result ? rate(result.rate) : "—";
  $("#mean-rate").dataset.trend = result?.rate < 0 ? "down" : "";
  $("#mean-delta").textContent = result ? "평균 증감액 " + signedWon.format(result.delta / 10000) + "만 원" : "선택한 조건에 비교 자료가 없습니다";
  const filters = [
    controls.region.value ? displayRegion(controls.region.value) : "전국",
    controls.ownership.value || "전체 설립유형",
    controls.general.checked ? "일반대학" : "전체 학교 유형"
  ];
  $("#selection").textContent = filters.join(" · ") + "  /  비교 대상 " + selected.length + "곳";
}

function renderChanges() {
  const counts = [0, 0, 0];
  for (const school of selected) {
    const index = school.delta > 0 ? 0 : school.delta === 0 ? 1 : 2;
    counts[index]++;
  }
  const total = selected.length;
  const first = total ? counts[0] / total * 100 : 0;
  const second = total ? (counts[0] + counts[1]) / total * 100 : 0;
  $("#donut").style.background = total
    ? "conic-gradient(var(--blue) 0 " + first + "%, var(--past) " + first + "% " + second + "%, var(--down) " + second + "% 100%)"
    : "#ededf2";
  $("#up-pct").textContent = total ? won.format(first) + "%" : "—";
  $("#donut").setAttribute("aria-label", total ? "상승 " + counts[0] + "곳, 동일 " + counts[1] + "곳, 하락 " + counts[2] + "곳" : "비교 대상 없음");
  const legend = $("#change-legend");
  legend.replaceChildren();
  for (const [index, label, color] of [[0, "상승", "var(--blue)"], [1, "동일", "var(--past)"], [2, "하락", "var(--down)"]]) {
    const row = el("div");
    const term = el("dt", "", label);
    term.style.setProperty("--chip", color);
    row.append(term, el("dd", "", counts[index] + "곳"));
    legend.append(row);
  }
}

function renderRegions() {
  const box = $("#region-chart");
  const data = regions.flatMap((name) => {
    const metrics = average(selected.filter((item) => item.region === name));
    return metrics ? [{ name, ...metrics }] : [];
  }).sort((a, b) => b.current - a.current);
  const hasMore = data.length > 5;
  controls.expand.hidden = !hasMore;
  controls.expand.setAttribute("aria-expanded", String(expanded && hasMore));
  controls.expand.textContent = expanded ? "상위 5개 보기" : "전체 지역 보기";
  $("#region-note").hidden = !!controls.region.value || data.length === 0;
  box.replaceChildren();
  if (!data.length) {
    box.append(el("p", "no-data", "선택한 조건에 비교 자료가 없습니다."));
    return;
  }
  const scale = scaleFor(data[0].current);
  for (const item of expanded ? data : data.slice(0, 5)) {
    const isButton = !controls.region.value;
    const row = el(isButton ? "button" : "div", "region-row");
    if (isButton) {
      row.type = "button";
      row.setAttribute("aria-label", displayRegion(item.name) + " 지역으로 필터링 · 평균 " + money(item.current) + "만 원 · " + item.n + "곳");
      row.addEventListener("click", () => {
        controls.region.value = item.name;
        updateFilters();
        controls.region.focus({ preventScroll: true });
      });
    }
    row.append(el("span", "region-name", displayRegion(item.name)), bar(item.current, scale),
      el("b", "region-amount", money(item.current)), el("span", "small-count", item.n + "곳"));
    box.append(row);
  }
}

function renderComparison(box, groups) {
  box.replaceChildren();
  const values = groups.filter((group) => group.metrics);
  if (!values.length) {
    box.append(el("p", "no-data", "선택한 조건에 비교 자료가 없습니다."));
    return;
  }
  const scale = scaleFor(Math.max(...values.flatMap(({ metrics }) => [metrics.old, metrics.current])));
  for (const { label, metrics } of groups) {
    const row = el("div", "double-row");
    const title = el("div", "double-label", label);
    const bars = el("div", "double-bars");
    if (!metrics) {
      title.append(el("span", "", "비교 자료 없음"));
    } else {
      title.append(el("span", "", metrics.n + "곳"));
      bars.append(bar(metrics.old, scale, true), el("b", "", money(metrics.old)),
        bar(metrics.current, scale), el("b", "", money(metrics.current)));
      bars.setAttribute("role", "img");
      bars.setAttribute("aria-label", label + " " + metrics.n + "곳, 2025년 " + money(metrics.old) +
        "만 원, 2026년 " + money(metrics.current) + "만 원");
    }
    row.append(title, bars);
    box.append(row);
  }
}

function renderTable() {
  const query = controls.search.value.toLocaleLowerCase("ko-KR").replace(/\s+/g, "");
  const rows = selected.filter((school) => school.name.toLocaleLowerCase("ko-KR").replace(/\s+/g, "").includes(query));
  rows.sort((a, b) => {
    const first = a[sortKey];
    const second = b[sortKey];
    const comparison = typeof first === "number" ? first - second : collator.compare(first, second);
    return direction * comparison || collator.compare(a.name, b.name);
  });
  const maxPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  page = Math.min(page, maxPages - 1);
  const body = $("#school-rows");
  body.replaceChildren();
  for (const item of rows.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)) {
    const row = el("tr");
    const name = el("th", "", item.name);
    name.scope = "row";
    const trend = item.delta > 0 ? " up" : item.delta < 0 ? " down" : "";
    row.append(name, el("td", "", displayRegion(item.region)), el("td", "", item.ownership),
      el("td", "numeric", money(item.old)), el("td", "numeric current", money(item.current)),
      el("td", "numeric" + trend, signedWon.format(item.delta / 10000)),
      el("td", "numeric" + trend, rate(item.rate)));
    body.append(row);
  }
  if (!rows.length) {
    const row = el("tr");
    const message = el("td", "no-data", query ? "검색 결과가 없습니다." : "선택한 조건에 비교 자료가 없습니다.");
    message.colSpan = 7;
    row.append(message);
    body.append(row);
  }
  $("#table-count").textContent = rows.length + "곳 · 금액 단위 만 원";
  $("#page-count").textContent = rows.length ? page + 1 + " / " + maxPages : "0 / 0";
  controls.previous.disabled = page === 0;
  controls.next.disabled = page >= maxPages - 1;
  for (const column of document.querySelectorAll("thead [data-column]")) {
    if (column.dataset.column === sortKey) {
      column.setAttribute("aria-sort", direction === 1 ? "ascending" : "descending");
    } else {
      column.removeAttribute("aria-sort");
    }
  }
}

function updateFilters() {
  selected = schools.filter((item) =>
    (!controls.ownership.value || item.ownership === controls.ownership.value) &&
    (!controls.region.value || item.region === controls.region.value) &&
    (!controls.general.checked || item.type === "대학교"));
  page = 0;
  renderMetrics();
  renderChanges();
  renderRegions();
  renderComparison($("#fields-chart"), fields.map((label, i) => ({
    label, metrics: average(selected.filter((item) => item.before[i + 1] > 0 && item.after[i + 1] > 0), i + 1)
  })));
  const types = ownershipOrder.filter((label) => selected.some((item) => item.ownership === label));
  renderComparison($("#ownership-chart"), types.map((label) => ({
    label, metrics: average(selected.filter((item) => item.ownership === label))
  })));
  renderTable();
}

function reportPosition() {
  const preview = $("#report-page");
  preview.src = "assets/report-" + pdfPage + ".png";
  preview.alt = "보고서 " + pdfPage + "쪽, " + shortPage[pdfPage - 1];
  preview.parentElement.scrollTop = 0;
  $("#report-status").textContent = pdfPage + " / " + reportPages;
  controls.reportPrev.disabled = pdfPage <= 1;
  controls.reportNext.disabled = pdfPage >= reportPages;
}

optionList(controls.ownership, ownershipOrder);
optionList(controls.region, regions, displayRegion);
for (const control of [controls.ownership, controls.region, controls.general]) {
  control.addEventListener("change", updateFilters);
}
$("#reset").addEventListener("click", () => {
  controls.ownership.value = "";
  controls.region.value = "";
  controls.general.checked = false;
  controls.search.value = "";
  expanded = false;
  updateFilters();
});
controls.expand.addEventListener("click", () => { expanded = !expanded; renderRegions(); });
controls.search.addEventListener("input", () => { page = 0; renderTable(); });
for (const button of document.querySelectorAll("[data-sort]")) {
  button.addEventListener("click", () => {
    const key = button.dataset.sort;
    direction = sortKey === key ? -direction : ["name", "region", "ownership"].includes(key) ? 1 : -1;
    sortKey = key;
    page = 0;
    renderTable();
  });
}
controls.previous.addEventListener("click", () => { page--; renderTable(); });
controls.next.addEventListener("click", () => { page++; renderTable(); });
controls.reportPrev.addEventListener("click", () => { pdfPage--; reportPosition(); });
controls.reportNext.addEventListener("click", () => { pdfPage++; reportPosition(); });
$("#open-pdf").href = report;
$("#motion-video").src = video;
$("#open-video").href = video;
reportPosition();
updateFilters();
