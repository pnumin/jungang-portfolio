"use strict";

const $ = (selector) => document.querySelector(selector);
const collator = new Intl.Collator("ko");
const money = new Intl.NumberFormat("ko-KR", {
  minimumFractionDigits: 1, maximumFractionDigits: 1,
});
const percent = new Intl.NumberFormat("ko-KR", {
  minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "exceptZero",
});
const fields = ["인문사회", "자연과학", "예체능", "공학", "의학"];
const media = {
  video: "./assets/media/tuition-motion.mp4",
  report: "./assets/media/tuition-report.pdf",
};
const rows = Object.fromEntries(Object.entries(window.tuitionData).map(([year, values]) => [
  year, values.map(([name, type, owner, region, tuition, ...fieldTuition]) => ({
    name, type, owner, region, tuition, fieldTuition,
  })),
]));

const regionSelect = $("#region");
const ownerSelect = $("#owner");
const search = $("#school-search");
const sort = $("#school-sort");
const pageSize = 8;
const chartLimit = 6;
let chartType = "region";
let expanded = false;
let schoolPage = 1;
let presentedSchools = [];

for (const region of [...new Set(Object.values(rows).flat().map((row) => row.region))].sort(collator.compare)) {
  regionSelect.add(new Option(region, region));
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function average(values) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
}

function rate(previous, current) {
  return previous === null || !previous || current === null
    ? null : ((current - previous) / previous) * 100;
}

function moneyLabel(value) {
  return value === null ? "—" : money.format(value / 10000);
}

function percentLabel(value) {
  return value === null ? "—" : percent.format(value) + "%";
}

function rateTone(value) {
  return value > 0 ? "positive" : value < 0 ? "negative" : "";
}

function joinSchools(previous, current) {
  const byYear = [previous, current].map((source) => new Map(source.map((row) => [row.name, row])));
  return [...new Set([...byYear[0].keys(), ...byYear[1].keys()])].map((name) => {
    const first = byYear[0].get(name);
    const second = byYear[1].get(name);
    const before = first?.tuition ?? null;
    const after = second?.tuition ?? null;
    return {
      ...(second ?? first), before, after, rate: rate(before, after),
      difference: before === null || after === null ? null : after - before,
    };
  });
}

function displayMetric(id, result, unit = "") {
  const node = $("#" + id);
  node.textContent = result;
  if (result !== "—" && unit) node.append(element("small", unit));
}

function renderSummary(previous, current, matched) {
  const a = average(previous.map((row) => row.tuition));
  const b = average(current.map((row) => row.tuition));
  displayMetric("mean-2025", moneyLabel(a), "만원");
  displayMetric("mean-2026", moneyLabel(b), "만원");
  $("#count-2025").textContent = `유효 자료 ${previous.length}곳`;
  $("#count-2026").textContent = `유효 자료 ${current.length}곳`;
  const metrics = {
    "overall-change": rate(a, b),
    "matched-change": rate(
      average(matched.map((row) => row.before)),
      average(matched.map((row) => row.after)),
    ),
  };
  for (const [id, value] of Object.entries(metrics)) {
    $("#" + id).className = `metric-value ${rateTone(value)}`;
    displayMetric(id, percentLabel(value));
  }
  $("#matched-count").textContent = matched.length
    ? `같은 학교·캠퍼스 ${matched.length}곳` : "공통 비교 대상 없음";
}

function breakdownValues(previous, current) {
  if (chartType === "field") {
    return fields.map((label, i) => ({
      label,
      values: [previous, current].map((year) => average(
        year.map((row) => row.fieldTuition[i]).filter((value) => value > 0),
      )),
    })).filter(({ values }) => values.some((value) => value !== null));
  }

  const grouped = [previous, current].map((year) => {
    const groups = new Map();
    for (const row of year) {
      const key = row[chartType];
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(row.tuition);
    }
    return groups;
  });
  return [...new Set([...grouped[0].keys(), ...grouped[1].keys()])].map((label) => ({
    label, values: grouped.map((map) => average(map.get(label) ?? [])),
  }));
}

function renderBreakdown(previous, current) {
  const title = { region: "지역별", owner: "설립구분별", field: "계열별" }[chartType];
  $("#breakdown-title").textContent = title + " 평균 등록금";
  $("#breakdown-description").textContent = "2026년 평균이 높은 순 · 단위 만원";
  const grouped = breakdownValues(previous, current).sort((a, b) =>
    (b.values[1] ?? -1) - (a.values[1] ?? -1) || collator.compare(a.label, b.label));
  const container = $("#breakdown");
  container.replaceChildren();
  const more = $("#chart-more");
  more.hidden = grouped.length <= chartLimit;
  more.setAttribute("aria-expanded", String(expanded));
  more.textContent = expanded ? "접기" : `지역 전체 보기 (${grouped.length})`;
  if (!grouped.length) {
    container.append(element("p", "선택한 조건에 표시할 등록금 자료가 없습니다.", "empty"));
    return;
  }
  const maximum = Math.max(...grouped.flatMap(({ values }) => values.map((value) => value ?? 0)));
  for (const { label, values } of expanded ? grouped : grouped.slice(0, chartLimit)) {
    const row = element("div", undefined, "chart-row");
    const bars = element("div", undefined, "paired-bars");
    const displayed = element("div", undefined, "bar-values");
    for (const [i, value] of values.entries()) {
      const track = element("div", undefined, "bar-track");
      const bar = element("i", undefined, i ? "bar-fill current" : "bar-fill");
      bar.style.setProperty("--width", `${100 * (value ?? 0) / maximum}%`);
      track.append(bar);
      bars.append(track);
      displayed.append(element(i ? "strong" : "span", moneyLabel(value)));
    }
    row.setAttribute("role", "img");
    row.setAttribute("aria-label", `${label}, 2025년 ${moneyLabel(values[0])}, 2026년 ${moneyLabel(values[1])}, 단위 만원`);
    row.append(element("span", label, "chart-row-label"), bars, displayed);
    container.append(row);
  }
}

function renderDistribution(matched) {
  const container = $("#distribution");
  container.replaceChildren();
  if (!matched.length) {
    container.append(element("p", "두 해에 모두 유효한 등록금이 있는 곳이 없습니다.", "empty"));
    return;
  }
  const counts = [
    { title: "상승", count: matched.filter((row) => row.difference > 0).length, color: "var(--blue)" },
    { title: "동일", count: matched.filter((row) => row.difference === 0).length, color: "var(--flat)" },
    { title: "하락", count: matched.filter((row) => row.difference < 0).length, color: "var(--down)" },
  ];
  const total = matched.length;
  const donut = element("div", undefined, "donut");
  donut.setAttribute("aria-hidden", "true");
  donut.style.setProperty("--up", `${100 * counts[0].count / total}%`);
  donut.style.setProperty("--unchanged", `${100 * (counts[0].count + counts[1].count) / total}%`);
  const hole = element("div", undefined, "donut-hole");
  hole.append(element("strong", total + "곳"), element("span", "공통 비교 대상"));
  donut.append(hole);
  const list = element("ul", undefined, "direction-list");
  list.setAttribute("aria-label", `공통 비교 대상 ${total}곳의 등록금 변동`);
  for (const item of counts) {
    const name = element("span", undefined, "direction-label");
    const icon = element("i", undefined, "swatch");
    icon.style.setProperty("--dot", item.color);
    name.append(icon, document.createTextNode(item.title));
    const row = element("li");
    row.append(name, element("strong", item.count + "곳"),
      element("span", (100 * item.count / total).toFixed(1) + "%", "direction-pct"));
    list.append(row);
  }
  container.append(donut, list);
}

function renderSchools() {
  const query = search.value.toLocaleLowerCase("ko").trim().replace(/\s+/g, "");
  const ordering = sort.value;
  const shown = presentedSchools
    .filter(({ name }) => name.toLocaleLowerCase("ko").replace(/\s+/g, "").includes(query))
    .sort((a, b) => {
      if (ordering !== "name") {
        const left = a[ordering === "current" ? "after" : ordering];
        const right = b[ordering === "current" ? "after" : ordering];
        if (left !== right) {
          if (left === null) return 1;
          if (right === null) return -1;
          return right - left;
        }
      }
      return collator.compare(a.name, b.name);
    });
  $("#school-count").textContent = `${shown.length}곳`;
  const body = $("#schools-body");
  body.replaceChildren();

  const pages = Math.max(1, Math.ceil(shown.length / pageSize));
  schoolPage = Math.min(schoolPage, pages);
  if (!shown.length) {
    const cell = element("td", "조건에 맞는 학교·캠퍼스가 없습니다.", "empty");
    cell.colSpan = 6;
    const row = element("tr");
    row.append(cell);
    body.append(row);
  }
  for (const school of shown.slice((schoolPage - 1) * pageSize, schoolPage * pageSize)) {
    const row = element("tr");
    row.append(
      element("td", school.name.replace(" _", " ")), element("td", school.owner),
      element("td", school.region), element("td", moneyLabel(school.before)),
      element("td", moneyLabel(school.after)), element("td", percentLabel(school.rate), rateTone(school.rate)),
    );
    body.append(row);
  }
  $("#pagination").hidden = pages === 1;
  $("#previous-page").disabled = schoolPage === 1;
  $("#next-page").disabled = schoolPage === pages;
  $("#page-number").textContent = `${schoolPage} / ${pages}`;
}

function filteredRows() {
  return [rows[2025], rows[2026]].map((year) => year.filter((row) =>
    (!ownerSelect.value || row.owner === ownerSelect.value) &&
    (!regionSelect.value || row.region === regionSelect.value)));
}

function updateFilters() {
  const [previous, current] = filteredRows();
  presentedSchools = joinSchools(previous, current);
  const matched = presentedSchools.filter(({ difference }) => difference !== null);
  schoolPage = 1;
  expanded = false;
  const scope = [ownerSelect.value, regionSelect.value].filter(Boolean).join(" · ") || "전체 학교·캠퍼스";
  $("#comparison-scope").textContent = scope;
  $("#filter-status").textContent = `${scope}. 2025년 ${previous.length}곳, 2026년 ${current.length}곳`;
  renderSummary(previous, current, matched);
  renderBreakdown(previous, current);
  renderDistribution(matched);
  renderSchools();
}

ownerSelect.addEventListener("change", updateFilters);
regionSelect.addEventListener("change", updateFilters);
$("#reset-filters").addEventListener("click", () => {
  ownerSelect.value = "";
  regionSelect.value = "";
  search.value = "";
  updateFilters();
});
for (const button of document.querySelectorAll("[data-chart]")) {
  button.addEventListener("click", () => {
    chartType = button.dataset.chart;
    for (const option of document.querySelectorAll("[data-chart]")) {
      option.setAttribute("aria-pressed", String(option === button));
    }
    expanded = false;
    renderBreakdown(...filteredRows());
  });
}
$("#chart-more").addEventListener("click", () => {
  expanded = !expanded;
  renderBreakdown(...filteredRows());
});
search.addEventListener("input", () => { schoolPage = 1; renderSchools(); });
sort.addEventListener("change", () => { schoolPage = 1; renderSchools(); });
$("#previous-page").addEventListener("click", () => { schoolPage--; renderSchools(); });
$("#next-page").addEventListener("click", () => { schoolPage++; renderSchools(); });

const video = $("#motion-video");
video.src = media.video;
video.poster = "./assets/media/video-poster.jpg";
const tabs = [...document.querySelectorAll('[role="tab"]')];
const reportTopics = ["전체 변화", "학교 유형과 설립구분", "지역", "계열", "인상 상위 학교 및 집계 기준"];
let reportPage = 1;

function renderReport() {
  const image = $("#report-image");
  image.alt = `보고서 ${reportPage}쪽, ${reportTopics[reportPage - 1]}`;
  image.src = `./assets/report-pages/page-${reportPage}.webp`;
  $("#report-position").textContent = `${reportPage} / ${reportTopics.length}`;
  $("#report-prev").disabled = reportPage === 1;
  $("#report-next").disabled = reportPage === reportTopics.length;
  $(".report-preview").scrollTop = 0;
}

$("#report-prev").addEventListener("click", () => { reportPage--; renderReport(); });
$("#report-next").addEventListener("click", () => { reportPage++; renderReport(); });

function showMedia(type) {
  for (const tab of tabs) {
    const chosen = tab.id === `tab-${type}`;
    tab.setAttribute("aria-selected", String(chosen));
    tab.tabIndex = chosen ? 0 : -1;
    document.getElementById(tab.getAttribute("aria-controls")).hidden = !chosen;
  }
  if (type === "report") {
    video.pause();
    if (!$("#report-image").hasAttribute("src")) renderReport();
  }
  $("#media-link").href = media[type];
}
for (const tab of tabs) {
  tab.addEventListener("click", () => showMedia(tab.id.slice(4)));
  tab.addEventListener("keydown", (event) => {
    const movement = { ArrowLeft: 1, ArrowRight: 1, Home: 0, End: 1 };
    if (!(event.key in movement)) return;
    const next = event.key === "Home" || event.key === "End"
      ? tabs[movement[event.key]] : tabs[(tabs.indexOf(tab) + 1) % tabs.length];
    event.preventDefault();
    showMedia(next.id.slice(4));
    next.focus();
  });
}
function updateNavigation() {
  const section = location.hash || "#overview";
  for (const item of document.querySelectorAll("nav a")) {
    if (item.getAttribute("href") === section) item.setAttribute("aria-current", "location");
    else item.removeAttribute("aria-current");
  }
}
window.addEventListener("hashchange", updateNavigation);
showMedia("video");
updateFilters();
updateNavigation();


