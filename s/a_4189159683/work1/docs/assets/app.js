"use strict";

const { schools, excluded } = window.tuitionData;
const publicTypes = new Set(["국립", "공립"]);
const isPublic = (school) => publicTypes.has(school.type);
const difference = (school) => school.current - school.previous;
const filterSchools = {
  all: () => true,
  private: (school) => school.type === "사립",
  public: isPublic,
};
const labels = { all: "전체 대학교", private: "사립대", public: "공립(국립 포함)" };
const comparisonSort = {
  low: (a, b) => a.current - b.current,
  high: (a, b) => b.current - a.current,
  change: (a, b) => difference(b) - difference(a),
  decrease: (a, b) => difference(a) - difference(b),
};

const byId = (id) => document.getElementById(id);
const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
const sortInput = byId("school-sort");
const schoolRows = byId("school-rows");
const amounts = new Intl.NumberFormat("ko-KR", {
  minimumFractionDigits: 1, maximumFractionDigits: 1,
});
const signedAmounts = new Intl.NumberFormat("ko-KR", {
  minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: "exceptZero",
});
const signedRates = new Intl.NumberFormat("ko-KR", {
  style: "percent", minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "exceptZero",
});
const inTenThousands = (amount) => amounts.format(amount / 10000);
const signedAmount = (amount) => signedAmounts.format(amount / 10000);
const mean = (items, key) => items.reduce((sum, item) => sum + item[key], 0) / items.length;
const upperChartLimit = Math.ceil(Math.max(...schools.flatMap(({ previous, current }) => [previous, current])) / 1000000) * 1000000;

const element = (tag, text, className) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
};

function setMetric(id, value) {
  byId(id).replaceChildren(document.createTextNode(value), element("span", "만 원"));
}

const averageBars = [2025, 2026].map((year) => {
  const row = element("div", undefined, "bar-row");
  const track = element("div", undefined, "bar-track");
  const fill = element("span", undefined, "bar-fill");
  const value = element("span", undefined, "bar-value");
  track.setAttribute("aria-hidden", "true");
  track.append(fill);
  row.append(element("span", year + "년"), track, value);
  byId("average-bars").append(row);
  return { fill, value };
});

function renderAverages(previous, current) {
  [previous, current].forEach((amount, index) => {
    const { fill, value } = averageBars[index];
    fill.style.setProperty("--width", (amount / upperChartLimit) * 100 + "%");
    value.textContent = inTenThousands(amount);
  });
}

function renderDistribution(items) {
  const counts = { up: 0, same: 0, down: 0 };
  for (const school of items) {
    const change = difference(school);
    const direction = change === 0 ? "same" : change > 0 ? "up" : "down";
    counts[direction] += 1;
  }

  const stack = byId("change-stack");
  const legend = byId("change-legend");
  const entries = Object.entries({ up: "상승", same: "동일", down: "하락" });
  const segments = [];
  const details = [];

  for (const [direction, title] of entries) {
    const count = counts[direction];
    if (count > 0) {
      const segment = element("span");
      segment.dataset.direction = direction;
      segment.style.setProperty("--share", count);
      segments.push(segment);
    }
    const item = element("div");
    item.append(element("dt", title, direction), element("dd", count + "곳"));
    details.push(item);
  }

  stack.replaceChildren(...segments);
  stack.setAttribute("aria-label", entries.map(([direction, title]) => title + " " + counts[direction] + "곳").join(", "));
  legend.replaceChildren(...details);
  byId("distribution-count").textContent = items.length + "곳";
}

function renderTable(items) {
  const sorted = [...items].sort(comparisonSort[sortInput.value]);
  schoolRows.replaceChildren(...sorted.map((school) => {
    const row = element("tr");
    const name = element("th", school.name);
    name.scope = "row";
    const type = element("td");
    type.append(element("span", school.type, "type-tag" + (isPublic(school) ? " public" : "")));
    const change = difference(school);
    const style = change === 0 ? "change-same" : change > 0 ? "change-up" : "change-down";
    row.append(name, type, element("td", inTenThousands(school.previous)),
      element("td", inTenThousands(school.current), "current"),
      element("td", signedAmount(change), style),
      element("td", signedRates.format(change / school.previous), style));
    return row;
  }));
}

let activeFilter = "all";
function selectedSchools() {
  return schools.filter(filterSchools[activeFilter]);
}

function renderComparison() {
  const selected = selectedSchools();
  const previous = mean(selected, "previous");
  const current = mean(selected, "current");
  const change = current - previous;
  const ranked = [...selected].sort(comparisonSort.low);
  const low = ranked[0];
  const high = ranked.at(-1);

  byId("selection-status").textContent = labels[activeFilter] + " " + selected.length + "곳";
  setMetric("current-mean", inTenThousands(current));
  setMetric("average-change", signedAmount(change));
  setMetric("range-amount", inTenThousands(high.current - low.current));

  byId("previous-mean").textContent = "2025년 " + inTenThousands(previous) + "만 원";
  byId("average-rate").textContent = "평균 등록금 " + signedRates.format(change / previous);
  byId("range-label").textContent = "최저 " + inTenThousands(low.current) + " · 최고 " + inTenThousands(high.current) + "만 원";

  renderAverages(previous, current);
  renderDistribution(selected);
  renderTable(selected);
}

for (const button of filterButtons) {
  const key = button.dataset.filter;
  button.querySelector("span").textContent = schools.filter(filterSchools[key]).length;
  button.addEventListener("click", () => {
    if (activeFilter === key) return;
    activeFilter = key;
    for (const option of filterButtons) {
      option.setAttribute("aria-pressed", String(option === button));
    }
    renderComparison();
  });
}
sortInput.addEventListener("change", () => renderTable(selectedSchools()));
byId("excluded-schools").textContent = excluded.join(", ");
renderComparison();

const report = byId("report-viewer");
const reportImage = byId("report-image");
const pageDescriptions = [
  "부산 공학계열 등록금과 국립·사립대 및 전국 평균 비교",
  "학교별 2025년과 2026년 공학계열 등록금",
  "학교별 전년 대비 증감액과 증감률 및 자료 출처",
];
let pageNumber = 1;
let readerTrigger;

function renderReportPage(nextPage) {
  if (nextPage < 1 || nextPage > pageDescriptions.length) return;
  pageNumber = nextPage;
  reportImage.src = "assets/report-" + pageNumber + ".webp";
  reportImage.alt = pageNumber + "쪽. " + pageDescriptions[pageNumber - 1];
  report.querySelector(".reader-page").scrollTop = 0;
  byId("report-count").textContent = pageNumber + " / " + pageDescriptions.length + "쪽";
  byId("report-prev").disabled = pageNumber === 1;
  byId("report-next").disabled = pageNumber === pageDescriptions.length;
}
for (const button of document.querySelectorAll("[data-open-report]")) {
  button.addEventListener("click", () => {
    readerTrigger = button;
    renderReportPage(1);
    report.showModal();
  });
}
byId("report-prev").addEventListener("click", () => renderReportPage(pageNumber - 1));
byId("report-next").addEventListener("click", () => renderReportPage(pageNumber + 1));
report.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  renderReportPage(pageNumber + (event.key === "ArrowLeft" ? -1 : 1));
});
report.addEventListener("close", () => readerTrigger?.focus());
