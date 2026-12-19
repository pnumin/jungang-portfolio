"use strict";

const ownership = document.querySelector("#ownership");
const region = document.querySelector("#region");
const sort = document.querySelector("#sort");
const regionsToggle = document.querySelector("#toggle-regions");
const schoolsToggle = document.querySelector("#toggle-schools");
const number = new Intl.NumberFormat("ko-KR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const collator = new Intl.Collator("ko");
const publicTypes = new Set(["국립", "공립", "국립대법인", "특별법국립"]);
const regions = [...new Set(TUITION_DATA.map(row => row[2]))].sort(collator.compare);
let showRegions = false;
let showSchools = false;

for (const name of regions) {
  region.add(new Option(name, name));
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function signed(value, decimals) {
  const rounded = Number(value.toFixed(decimals));
  return (rounded > 0 ? "+" : "") + rounded.toFixed(decimals);
}

function summarize(rows) {
  let before = 0, current = 0, raised = 0, flat = 0, lowered = 0;
  for (const [, , , a, b] of rows) {
    before += a;
    current += b;
    if (b > a) raised++;
    else if (b === a) flat++;
    else lowered++;
  }
  const size = rows.length;
  return {
    size, before: size ? before / size : 0, current: size ? current / size : 0,
    diff: size ? (current - before) / size : 0, rate: before ? 100 * (current / before - 1) : 0,
    raised, flat, lowered
  };
}

function setMetric(id, value, unit) {
  const node = document.getElementById(id);
  node.replaceChildren(document.createTextNode(value));
  if (unit) node.append(el("span", "unit", unit));
}

function renderMetrics(s) {
  setMetric("avg-current", s.size ? number.format(s.current / 10000) : "—", s.size ? "만 원" : "");
  setMetric("change-rate", s.size ? signed(s.rate, 2) : "—", s.size ? "%" : "");
  setMetric("raised-count", s.size ? s.raised : "—", s.size ? "곳" : "");
  document.querySelector("#avg-reference").textContent = s.size ? "2025년 " + number.format(s.before / 10000) + "만 원" : "비교 가능한 표본 없음";
  document.querySelector("#change-amount").textContent = s.size ? "평균 " + signed(s.diff / 10000, 1) + "만 원" : "";
  document.querySelector("#raised-share").textContent = s.size ? "선택 표본의 " + (s.raised / s.size * 100).toFixed(1) + "%" : "";
}

function barRow(label, value, maximum, { past = false, count, interactive = false } = {}) {
  const row = el(interactive ? "button" : "div", "bar-row");
  if (interactive) {
    row.type = "button";
    row.setAttribute("aria-pressed", String(region.value === label));
    row.setAttribute("aria-label", label + " 지역 선택, 평균 " + number.format(value / 10000) + "만 원, " + count + "곳");
    row.addEventListener("click", () => {
      region.value = region.value === label ? "" : label;
      updateFilters();
      region.focus({ preventScroll: true });
    });
  }
  const title = el("span", "bar-name", label);
  if (count !== undefined) title.append(el("small", "", count + "곳"));
  const track = el("span", "bar-track");
  track.setAttribute("aria-hidden", "true");
  const fill = el("span", "bar-fill" + (past ? " past" : ""));
  fill.style.width = Math.max(0, 100 * value / maximum) + "%";
  track.append(fill);
  row.append(title, track, el("span", "bar-number", number.format(value / 10000)));
  return row;
}

function renderCharts(stats, rows) {
  const limit = Math.ceil(Math.max(stats.before, stats.current) / 1000000) * 1000000;
  document.querySelector("#year-bars").replaceChildren(
    barRow("2025년", stats.before, limit, { past: true }),
    barRow("2026년", stats.current, limit)
  );

  const breakdown = [["인상", "raised", stats.raised], ["동결", "flat", stats.flat], ["인하", "lowered", stats.lowered]];
  document.querySelector("#distribution-bar").replaceChildren(...breakdown.map(([, cls, count]) => {
    const segment = el("span", cls);
    segment.style.width = (100 * count / stats.size) + "%";
    return segment;
  }));
  document.querySelector("#distribution-list").replaceChildren(...breakdown.map(([label, cls, count]) => {
    const item = el("li");
    item.append(el("i", cls), document.createTextNode(label + " " + count + "곳"));
    return item;
  }));

  const groups = new Map(regions.map(name => [name, rows.filter(row => row[2] === name)]));
  const regional = [...groups].filter(([, values]) => values.length).map(([key, values]) => [key, summarize(values)]);
  regional.sort((a, b) => b[1].current - a[1].current || collator.compare(a[0], b[0]));
  const visible = showRegions ? regional : regional.slice(0, 5);
  const regionLimit = Math.ceil(regional[0][1].current / 1000000) * 1000000;
  document.querySelector("#region-bars").replaceChildren(...visible.map(([name, group]) =>
    barRow(name, group.current, regionLimit, { count: group.size, interactive: true })
  ));
  regionsToggle.hidden = regional.length <= 5;
  regionsToggle.textContent = showRegions ? "상위 5개 지역만 보기" : "전체 " + regional.length + "개 지역 보기";
  regionsToggle.setAttribute("aria-expanded", String(showRegions));
}

function renderSchools(rows) {
  const rate = row => 100 * (row[4] / row[3] - 1);
  const ordered = [...rows].sort((a, b) => {
    if (sort.value === "name") return collator.compare(a[0], b[0]);
    if (sort.value === "rate") return rate(b) - rate(a) || collator.compare(a[0], b[0]);
    return b[4] - a[4] || collator.compare(a[0], b[0]);
  });
  const visible = showSchools ? ordered : ordered.slice(0, 6);
  const body = visible.map(row => {
    const [name, type, location, oldValue, value] = row;
    const record = el("tr");
    for (const cell of [name, type, location, number.format(oldValue / 10000), number.format(value / 10000)]) {
      record.append(el("td", "", cell));
    }
    record.append(el("td", rate(row) < 0 ? "down" : "", signed(rate(row), 2) + "%"));
    return record;
  });
  document.querySelector("#schools").replaceChildren(...body);
  schoolsToggle.hidden = rows.length <= 6;
  schoolsToggle.textContent = showSchools ? "상위 6곳만 보기" : "전체 " + rows.length + "곳 보기";
  schoolsToggle.setAttribute("aria-expanded", String(showSchools));
}

function render() {
  const rows = TUITION_DATA.filter(([, type, location]) => {
    const sameType = ownership.value === "국공립" ? publicTypes.has(type) : !ownership.value || ownership.value === type;
    return sameType && (!region.value || region.value === location);
  });
  const label = ownership.value === "국공립" ? "국공립 계열" : (ownership.value || "전체 설립구분");
  document.querySelector("#selection").textContent = label + " · " + (region.value || "전체 지역") + " · " + rows.length + "곳";
  const hasRows = rows.length > 0;
  document.querySelector("#charts").hidden = !hasRows;
  document.querySelector("#school-section").hidden = !hasRows;
  document.querySelector("#empty").hidden = hasRows;
  const stats = summarize(rows);
  renderMetrics(stats);
  if (hasRows) {
    renderCharts(stats, rows);
    renderSchools(rows);
  }
}

function updateFilters() {
  showRegions = false;
  showSchools = false;
  render();
}

ownership.addEventListener("change", updateFilters);
region.addEventListener("change", updateFilters);
sort.addEventListener("change", () => { showSchools = false; render(); });
regionsToggle.addEventListener("click", () => { showRegions = !showRegions; render(); });
schoolsToggle.addEventListener("click", () => { showSchools = !showSchools; render(); });
document.querySelector("#reset").addEventListener("click", () => {
  ownership.value = "";
  region.value = "";
  sort.value = "current";
  updateFilters();
});

const tabs = [...document.querySelectorAll('[role="tab"]')];
function selectMedia(key, moveFocus = false) {
  for (const tab of tabs) {
    const selected = tab.id === "tab-" + key;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute("aria-controls")).hidden = !selected;
    if (selected && moveFocus) tab.focus();
  }
  if (key !== "video") document.querySelector("#motion").pause();
}
for (const tab of tabs) {
  tab.addEventListener("click", () => selectMedia(tab.id.slice(4)));
  tab.addEventListener("keydown", event => {
    const index = tabs.indexOf(tab);
    const next = { ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    selectMedia(tabs[next].id.slice(4), true);
  });
}
for (const link of document.querySelectorAll("[data-open]")) {
  link.addEventListener("click", () => selectMedia(link.dataset.open));
}

render();
