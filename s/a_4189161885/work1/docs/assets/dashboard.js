"use strict";

const rows = TUITION_DATA;
const byId = (id) => document.getElementById(id);
const regionFilter = byId("region-filter");
const founderButtons = [...byId("founder-filter").querySelectorAll("button")];
const sortControl = byId("school-sort");
const pageSize = 10;
const fieldLabels = ["인문사회", "자연과학", "예체능", "공학", "의학"];
const ko = new Intl.Collator("ko");
const integerFormat = new Intl.NumberFormat("ko-KR");
const amountFormat = new Intl.NumberFormat("ko-KR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const pctFormat = new Intl.NumberFormat("ko-KR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const shareFormat = new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 1 });

const state = { founder: "", region: "", sort: "rise", page: 1 };

for (const region of [...new Set(rows.map((row) => row.region))].sort(ko.compare)) {
  regionFilter.add(new Option(region, region));
}

function node(tag, className, value) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (value !== undefined) el.textContent = value;
  return el;
}

function signed(value, formatter) {
  return `${value > 0 ? "+" : ""}${formatter.format(value)}`;
}

function growth([before, after]) {
  return (after / before - 1) * 100;
}

function mean(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function amount(won) {
  return amountFormat.format(won / 10000);
}

function metric(id, value, suffix) {
  const target = byId(id);
  target.textContent = value;
  if (suffix) target.append(node("small", "", suffix));
}

function emptyChart(target, message = "선택한 조건에 해당하는 비교 자료가 없습니다.") {
  target.replaceChildren(node("p", "chart-empty", message));
}

function barRow(label, value, maximum, options = {}) {
  const row = node("div", "bar-row");
  const name = node("span", "bar-label", label);
  if (options.count !== undefined) {
    name.append(node("span", "row-count", `${integerFormat.format(options.count)}곳`));
  }
  const track = node("span", "bar-track");
  const fill = node("span", options.old ? "bar-fill old" : "bar-fill");
  track.setAttribute("aria-hidden", "true");
  fill.style.width = `${(value / maximum) * 100}%`;
  track.append(fill);
  row.append(name, track, node("strong", "", amount(value)));
  if (options.axis) {
    const axis = node("span", "axis");
    axis.setAttribute("aria-hidden", "true");
    for (const n of [0, maximum / 2, maximum]) {
      axis.append(node("span", "", integerFormat.format(n / 10000)));
    }
    row.append(axis);
  }
  return row;
}

function renderSummary(filtered) {
  const total = filtered.length;
  const averageChart = byId("average-chart");
  const changeChart = byId("change-chart");
  metric("metric-count", integerFormat.format(total), "곳");
  if (!total) {
    for (const id of ["metric-mean", "metric-rate", "metric-share"]) metric(id, "—");
    byId("metric-difference").textContent = "평균 등록금 변동액";
    byId("metric-increase").textContent = "선택 범위 내 인상 학교";
    emptyChart(averageChart);
    emptyChart(changeChart);
    return;
  }

  const before = mean(filtered.map((row) => row.tuition[0]));
  const after = mean(filtered.map((row) => row.tuition[1]));
  const rates = filtered.map((row) => Math.sign(row.tuition[1] - row.tuition[0]));
  const increased = rates.filter((rate) => rate === 1).length;
  const unchanged = rates.filter((rate) => rate === 0).length;
  const decreased = total - increased - unchanged;
  const max = Math.ceil(Math.max(before, after) / 2000000) * 2000000;

  metric("metric-mean", amount(after), "만 원");
  metric("metric-rate", signed(growth([before, after]), pctFormat), "%");
  metric("metric-share", shareFormat.format(increased / total * 100), "%");
  byId("metric-difference").textContent = `${signed((after - before) / 10000, amountFormat)}만 원`;
  byId("metric-increase").textContent = `${integerFormat.format(increased)}곳 인상`;

  averageChart.replaceChildren(
    barRow("2025년", before, max, { old: true }),
    barRow("2026년", after, max, { axis: true }),
  );
  const stack = node("div", "stack");
  stack.setAttribute("aria-hidden", "true");
  const legend = node("ul", "change-legend");
  for (const [label, count, tone] of [["인상", increased, "up"], ["동결", unchanged, "same"], ["인하", decreased, "down"]]) {
    const share = count / total * 100;
    const segment = node("span", `tone-${tone}`);
    segment.style.width = `${share}%`;
    segment.title = `${label} ${integerFormat.format(count)}곳`;
    stack.append(segment);
    const item = node("li", `tone-${tone}`);
    item.append(node("span", "legend-dot"), `${label} `, node("strong", "", `${integerFormat.format(count)}곳`), node("small", "", `${shareFormat.format(share)}%`));
    legend.append(item);
  }
  changeChart.replaceChildren(stack, legend);
}

function renderRanking(target, groups, emptyMessage) {
  const sorted = groups.filter((group) => group.count).sort((a, b) => b.value - a.value || ko.compare(a.label, b.label));
  if (!sorted.length) {
    emptyChart(target, emptyMessage);
    return;
  }
  const maximum = Math.ceil(sorted[0].value / 2000000) * 2000000;
  target.replaceChildren(...sorted.map((group) => barRow(group.label, group.value, maximum, { count: group.count })));
  target.scrollTop = 0;
}

function renderGroups(filtered) {
  const regional = new Map();
  for (const row of filtered) {
    if (!regional.has(row.region)) regional.set(row.region, []);
    regional.get(row.region).push(row.tuition[1]);
  }
  const regions = Array.from(regional, ([label, values]) => ({ label, count: values.length, value: mean(values) }));
  const majors = fieldLabels.map((label, index) => {
    const eligible = filtered.map((row) => row.fields[index]).filter(([before, after]) => before > 0 && after > 0);
    return { label, count: eligible.length, value: eligible.length ? mean(eligible.map((pair) => pair[1])) : 0 };
  });
  renderRanking(byId("region-chart"), regions);
  renderRanking(byId("major-chart"), majors, "선택 범위에서 두 해 모두 금액이 확인된 계열이 없습니다.");
}

const sorters = {
  rise: (a, b) => growth(b.tuition) - growth(a.tuition),
  fall: (a, b) => growth(a.tuition) - growth(b.tuition),
  price: (a, b) => b.tuition[1] - a.tuition[1],
  name: (a, b) => ko.compare(a.school, b.school),
};

function renderTable(filtered) {
  const sorted = [...filtered].sort((a, b) => sorters[state.sort](a, b) || ko.compare(a.school, b.school));
  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  state.page = Math.min(state.page, pageCount);
  const start = (state.page - 1) * pageSize;
  const visible = sorted.slice(start, start + pageSize);
  const body = byId("school-rows");
  body.replaceChildren();
  for (const row of visible) {
    const [before, after] = row.tuition;
    const diff = after - before;
    const rate = growth(row.tuition);
    const entry = node("tr");
    const cells = [row.school, row.region, row.founder, amount(before), amount(after), signed(diff / 10000, amountFormat), `${signed(rate, pctFormat)}%`];
    for (const [index, value] of cells.entries()) {
      const cell = node("td", "", value);
      if (index >= 5 && diff !== 0) cell.dataset.trend = diff > 0 ? "up" : "down";
      entry.append(cell);
    }
    body.append(entry);
  }
  if (!visible.length) {
    const row = node("tr");
    const cell = node("td", "empty-cell", "이 조건에 해당하는 학교·캠퍼스가 없습니다. 설립구분이나 지역을 바꿔 보세요.");
    cell.colSpan = 7;
    row.append(cell);
    body.append(row);
  }
  byId("table-summary").textContent = sorted.length
    ? `전체 ${integerFormat.format(sorted.length)}곳 중 ${start + 1}–${start + visible.length}번째 · 금액 단위 만 원`
    : "비교 대상 0곳";
  byId("pagination").hidden = pageCount === 1;
  byId("page-count").textContent = `${state.page} / ${pageCount}`;
  byId("previous-page").disabled = state.page <= 1;
  byId("next-page").disabled = state.page >= pageCount;
}

function visibleRows() {
  return rows.filter((row) => (!state.founder || row.founder === state.founder) && (!state.region || row.region === state.region));
}

function render() {
  const filtered = visibleRows();
  for (const button of founderButtons) button.setAttribute("aria-pressed", String(button.dataset.founder === state.founder));
  byId("scope").textContent = `${state.founder || "전체 설립구분"} · ${state.region || "전체 지역"} · ${integerFormat.format(filtered.length)}곳`;
  byId("clear-filters").disabled = !state.founder && !state.region;
  renderSummary(filtered);
  renderGroups(filtered);
  renderTable(filtered);
}

for (const button of founderButtons) {
  button.addEventListener("click", () => {
    state.founder = button.dataset.founder;
    state.page = 1;
    render();
  });
}

regionFilter.addEventListener("change", () => {
  state.region = regionFilter.value;
  state.page = 1;
  render();
});

byId("clear-filters").addEventListener("click", () => {
  state.founder = "";
  state.region = "";
  state.page = 1;
  regionFilter.value = "";
  render();
  founderButtons[0].focus();
});

sortControl.addEventListener("change", () => {
  state.sort = sortControl.value;
  state.page = 1;
  renderTable(visibleRows());
});

byId("previous-page").addEventListener("click", () => {
  state.page -= 1;
  renderTable(visibleRows());
});

byId("next-page").addEventListener("click", () => {
  state.page += 1;
  renderTable(visibleRows());
});

const tabs = [...document.querySelectorAll(".media-tabs [role=tab]")];
const video = document.querySelector("#panel-video video");

function selectTab(activeTab) {
  for (const tab of tabs) {
    const active = tab === activeTab;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    byId(tab.getAttribute("aria-controls")).hidden = !active;
  }
  if (activeTab.id !== "tab-video") video.pause();
}

for (const tab of tabs) {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const active = event.key === "Home" ? tabs[0] : event.key === "End" ? tabs.at(-1) : tabs.find((item) => item !== tab);
    selectTab(active);
    active.focus();
  });
}

render();
