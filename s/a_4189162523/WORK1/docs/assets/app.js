"use strict";

const byId = (id) => document.getElementById(id);
const decimal = new Intl.NumberFormat("ko-KR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const percentage = new Intl.NumberFormat("ko-KR", {
  style: "percent", minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "exceptZero"
});
const signedAmount = new Intl.NumberFormat("ko-KR", {
  minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: "exceptZero"
});
const ownershipOrder = ["사립", "공립", "국립", "국립대법인", "특별법국립", "특별법법인"];
const records = window.tuitionRecords.map(([name, ownership, region, prior, current]) => ({
  name, ownership, region, prior, current, rate: current / prior - 1
}));
const regions = [...new Set(records.map((item) => item.region))].sort((a, b) => a.localeCompare(b, "ko"));
const regionSelect = byId("region");
const ownershipSelect = byId("ownership");
const schoolSearch = byId("school-search");
const regionExpand = byId("region-expand");
const sortableColumns = [...document.querySelectorAll("th[data-key]")];
const pageSize = 10;
const chartRegionLimit = 6;
const amountUnit = 100_000; // The source values are stored as tenths of a won.
const maxTuition = Math.ceil(Math.max(...records.map((r) => Math.max(r.prior, r.current))) / (200 * amountUnit)) * 200;
const media = {
  pdf: {
    title: "대학등록금 시각화 보고서",
    url: "./assets/tuition-report.pdf"
  },
  video: {
    title: "대학등록금 모션그래픽",
    url: "./assets/tuition-motion.mp4"
  }
};
const reportPages = [
  "대학교 평균 등록금 변화",
  "사립·국립 등록금 격차",
  "지역별 등록금 수준과 상승률",
  "수도권과 비수도권 비교",
  "학교 유형별 등록금",
  "대학·캠퍼스별 분포와 분석 기준"
];

let selectedRecords = records;
let sortKey = "name";
let sortDirection = 1;
let page = 1;
let regionMetric = "amount";
let expanded = false;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function amount(value) {
  return decimal.format(value / amountUnit);
}

function summary(rows) {
  const sums = { prior: 0, current: 0, raised: 0, equal: 0, lower: 0 };
  for (const row of rows) {
    sums.prior += row.prior;
    sums.current += row.current;
    if (row.current > row.prior) sums.raised++;
    else if (row.current === row.prior) sums.equal++;
    else sums.lower++;
  }
  const count = rows.length;
  return {
    count, raised: sums.raised, equal: sums.equal, lower: sums.lower,
    prior: count ? sums.prior / count : null,
    current: count ? sums.current / count : null,
    rate: count ? sums.current / sums.prior - 1 : null
  };
}

function grouped(rows, key) {
  const groups = new Map();
  for (const row of rows) {
    if (!groups.has(row[key])) groups.set(row[key], []);
    groups.get(row[key]).push(row);
  }
  return [...groups].map(([name, group]) => ({ name, ...summary(group) }));
}

function bar(position, width, variant, zero) {
  const track = element("span", "bar-track");
  track.setAttribute("aria-hidden", "true");
  const fill = element("span", "bar-fill " + variant);
  fill.style.setProperty("--start", position + "%");
  fill.style.setProperty("--width", width + "%");
  if (zero !== undefined) {
    track.style.setProperty("--zero", zero + "%");
    track.append(element("span", "baseline"));
  }
  track.append(fill);
  return track;
}

function chartRow(item) {
  const row = element("div", "chart-row");
  const label = element("div");
  label.append(element("strong", "", item.name), element("small", "", item.count + "건"));
  const bars = element("div", "chart-bars");
  const values = element("div", "bar-values");
  row.append(label, bars, values);
  return { row, bars, values };
}

function showAmounts(target, data) {
  if (!data.length) return target.replaceChildren(element("p", "empty", "선택한 조건에 해당하는 데이터가 없습니다."));
  const rows = data.map((item) => {
    const { row, bars, values } = chartRow(item);
    bars.append(bar(0, item.prior / amountUnit / maxTuition * 100, "prior"),
      bar(0, item.current / amountUnit / maxTuition * 100, "current"));
    const prior = element("span", "", amount(item.prior) + " /");
    const current = element("b", "", amount(item.current));
    prior.prepend(element("span", "visually-hidden", "2025년 "));
    current.prepend(element("span", "visually-hidden", "2026년 "));
    values.append(prior, current);
    return row;
  });
  target.replaceChildren(...rows);
}

function showRates(target, data, allGroups) {
  if (!data.length) return target.replaceChildren(element("p", "empty", "선택한 조건에 해당하는 데이터가 없습니다."));
  const lower = Math.min(0, ...allGroups.map((group) => group.rate));
  const higher = Math.max(0, ...allGroups.map((group) => group.rate));
  const scale = higher - lower || 1;
  const zero = -lower / scale * 100;
  const rows = data.map((item) => {
    const { row, bars, values } = chartRow(item);
    const position = (Math.min(0, item.rate) - lower) / scale * 100;
    bars.append(bar(position, Math.abs(item.rate) / scale * 100, item.rate < 0 ? "down" : "current", zero));
    values.append(element("b", item.rate < 0 ? "negative" : "", percentage.format(item.rate)));
    return row;
  });
  target.replaceChildren(...rows);
}

function renderRegionChart() {
  const byRegion = grouped(selectedRecords, "region");
  const byRate = regionMetric === "rate";
  byRegion.sort((a, b) => (byRate ? b.rate - a.rate : b.current - a.current) || a.name.localeCompare(b.name, "ko"));
  const shown = expanded ? byRegion : byRegion.slice(0, chartRegionLimit);
  const legend = byId("region-legend");
  if (byRate) {
    legend.replaceChildren(element("span", "key current", "인상"), element("span", "key down", "인하"),
      element("span", "legend-unit", "단위 %"));
    showRates(byId("region-chart"), shown, byRegion);
  } else {
    legend.replaceChildren(element("span", "key prior", "2025년"), element("span", "key current", "2026년"),
      element("span", "legend-unit", "단위 만 원"));
    showAmounts(byId("region-chart"), shown);
  }
  regionExpand.hidden = byRegion.length <= chartRegionLimit;
  regionExpand.setAttribute("aria-expanded", String(expanded));
  regionExpand.textContent = expanded ? "접기" : "전체 " + byRegion.length + "개 지역 보기";
}

function renderDashboard() {
  const ownership = ownershipSelect.value;
  const region = regionSelect.value;
  selectedRecords = records.filter((row) => (!ownership || row.ownership === ownership) && (!region || row.region === region));
  const stats = summary(selectedRecords);
  byId("selection-summary").textContent = [ownership, region].filter(Boolean).concat("비교 대상 " + stats.count + "건").join(" · ");
  byId("kpi-2025").textContent = stats.count ? amount(stats.prior) : "—";
  byId("kpi-2026").textContent = stats.count ? amount(stats.current) : "—";
  byId("kpi-rate").textContent = stats.count ? percentage.format(stats.rate) : "—";
  byId("kpi-rate").classList.toggle("negative", stats.rate < 0);
  byId("kpi-delta").textContent = stats.count ? signedAmount.format((stats.current - stats.prior) / amountUnit) + "만 원" : "";
  byId("kpi-raised").textContent = stats.count ? String(stats.raised) : "—";
  byId("kpi-breakdown").textContent = stats.count ? "동결 " + stats.equal + "건 · 인하 " + stats.lower + "건" : "";
  renderRegionChart();
  const byOwnership = grouped(selectedRecords, "ownership").sort((a, b) => b.current - a.current);
  showAmounts(byId("ownership-chart"), byOwnership);
  renderTable();
}

function schoolRow(record) {
  const row = element("tr");
  const rateStyle = record.rate > 0 ? " positive" : record.rate < 0 ? " negative" : "";
  row.append(element("td", "", record.name), element("td", "", record.ownership), element("td", "", record.region),
    element("td", "numeric", amount(record.prior)), element("td", "numeric", amount(record.current)),
    element("td", "numeric" + rateStyle, percentage.format(record.rate)));
  return row;
}

function renderTable() {
  const search = schoolSearch.value.normalize("NFKC").toLocaleLowerCase("ko").replaceAll(/\s+/g, "");
  const found = selectedRecords.filter((row) => row.name.normalize("NFKC").toLocaleLowerCase("ko").replaceAll(/\s+/g, "").includes(search));
  found.sort((a, b) => sortDirection * (sortKey === "name" ? a.name.localeCompare(b.name, "ko") : a[sortKey] - b[sortKey])
    || a.name.localeCompare(b.name, "ko"));
  const pages = Math.ceil(found.length / pageSize);
  page = Math.max(1, Math.min(page, pages));
  const shown = found.slice((page - 1) * pageSize, page * pageSize);
  if (shown.length) {
    byId("school-rows").replaceChildren(...shown.map(schoolRow));
  } else {
    const row = element("tr");
    const cell = element("td", "empty", search ? "검색어에 맞는 대학이 없습니다." : "선택한 조건에 해당하는 데이터가 없습니다.");
    cell.colSpan = 6;
    row.append(cell);
    byId("school-rows").replaceChildren(row);
  }
  byId("table-count").textContent = "조회 결과 " + found.length + "건";
  byId("table-page").textContent = (pages ? page : 0) + " / " + pages;
  byId("prev-page").disabled = page <= 1;
  byId("next-page").disabled = page >= pages;
  for (const column of sortableColumns) {
    if (column.dataset.key === sortKey) column.setAttribute("aria-sort", sortDirection === 1 ? "ascending" : "descending");
    else column.removeAttribute("aria-sort");
  }
}

function addOptions(select, values) {
  for (const value of values) select.add(new Option(value, value));
}

function reportViewer() {
  const viewer = element("div", "report-viewer");
  const toolbar = element("div", "report-toolbar");
  const previous = element("button", "button", "이전 쪽");
  const next = element("button", "button", "다음 쪽");
  const position = element("span", "report-position");
  const viewport = element("div", "report-viewport");
  const image = element("img", "report-page");
  let index = 0;
  previous.type = next.type = "button";
  position.setAttribute("aria-live", "polite");
  viewport.tabIndex = 0;
  viewport.setAttribute("role", "region");
  viewport.setAttribute("aria-label", "PDF 보고서 페이지");
  toolbar.append(previous, position, next);
  viewport.append(image);
  viewer.append(toolbar, viewport);
  function renderPage() {
    const page = index + 1;
    image.src = "./assets/report/page-" + page + ".png";
    image.alt = page + "쪽 · " + reportPages[index];
    position.textContent = page + " / " + reportPages.length + "쪽";
    previous.disabled = index === 0;
    next.disabled = page === reportPages.length;
    viewport.scrollTop = 0;
  }
  previous.addEventListener("click", () => { index--; renderPage(); });
  next.addEventListener("click", () => { index++; renderPage(); });
  renderPage();
  return viewer;
}

function setupMedia() {
  const dialog = byId("media-dialog");
  const mount = byId("media-player");
  const error = byId("media-error");
  let trigger;
  for (const button of document.querySelectorAll("[data-media]")) {
    button.addEventListener("click", () => {
      trigger = button;
      const kind = button.dataset.media;
      const file = media[kind];
      byId("dialog-title").textContent = file.title;
      byId("media-file").href = file.url;
      byId("media-file").textContent = kind === "pdf" ? "원본 PDF 열기 ↗" : "MP4 직접 열기 ↗";
      error.hidden = true;
      if (kind === "pdf") {
        mount.replaceChildren(reportViewer());
        dialog.showModal();
        return;
      }
      const player = element("video");
      player.title = file.title;
      player.controls = true;
      player.playsInline = true;
      player.preload = "metadata";
      player.addEventListener("error", () => { error.hidden = false; });
      player.src = file.url;
      mount.replaceChildren(player);
      dialog.showModal();
      player.play().catch(() => { /* Browser controls remain available. */ });
    });
  }
  dialog.addEventListener("close", () => {
    mount.querySelector("video")?.pause();
    mount.replaceChildren();
    trigger?.focus();
  });
}

addOptions(ownershipSelect, ownershipOrder.filter((value) => records.some((record) => record.ownership === value)));
addOptions(regionSelect, regions);
byId("hero-count").textContent = records.length;
for (const select of [ownershipSelect, regionSelect]) {
  select.addEventListener("change", () => { page = 1; expanded = false; renderDashboard(); });
}
document.querySelector(".filters").addEventListener("reset", (event) => {
  event.preventDefault();
  ownershipSelect.value = "";
  regionSelect.value = "";
  page = 1;
  expanded = false;
  renderDashboard();
});
for (const radio of document.querySelectorAll("[name=region-metric]")) {
  radio.addEventListener("change", () => { regionMetric = radio.value; renderRegionChart(); });
}
regionExpand.addEventListener("click", () => { expanded = !expanded; renderRegionChart(); });
schoolSearch.addEventListener("input", () => { page = 1; renderTable(); });
byId("prev-page").addEventListener("click", () => { page--; renderTable(); });
byId("next-page").addEventListener("click", () => { page++; renderTable(); });
for (const header of sortableColumns) {
  header.querySelector("button").addEventListener("click", () => {
    const key = header.dataset.key;
    sortDirection = key === sortKey ? -sortDirection : key === "name" ? 1 : -1;
    sortKey = key;
    page = 1;
    renderTable();
  });
}
setupMedia();
renderDashboard();
