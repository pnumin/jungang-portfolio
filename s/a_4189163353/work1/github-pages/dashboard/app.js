"use strict";

const get = (id) => document.getElementById(id);
const [previous, current] = [2025, 2026].map((year) =>
  window.tuitionSource[year].map(([key, ownership, region, fee, ...fields]) =>
    ({ key, name: key.replace(" _", " "), ownership, region, fee, fields })),
);
const fields = ["인문사회", "자연과학", "예체능", "공학", "의학"];
const regions = [...new Set([...previous, ...current].map((row) => row.region))]
  .sort((a, b) => a.localeCompare(b, "ko"));
const sourceOwnership = new Set([...previous, ...current].map((row) => row.ownership));
const preferredOwnership = ["사립", "공립", "국립", "국립대법인", "특별법국립", "특별법법인"];
const ownerships = [
  ...preferredOwnership.filter((value) => sourceOwnership.has(value)),
  ...[...sourceOwnership].filter((value) => !preferredOwnership.includes(value)),
];
const colors = ["#eaf2f4", "#d9ebef", "#b7d9e2", "#83b6c7", "#377690", "#245873", "#153d54"];
const colorLabels = ["525 미만", "525–650", "650–775", "775–900", "900–1,025", "1,025–1,150", "1,150 이상"];
const number = new Intl.NumberFormat("ko-KR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const rate = new Intl.NumberFormat("ko-KR", { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "exceptZero" });
let allRegions = false;

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function fillOptions(select, values) {
  for (const value of values) {
    const option = element("option", value);
    option.value = value;
    select.append(option);
  }
}

function summary(rows, getValue = (row) => row.fee) {
  let total = 0;
  let count = 0;
  for (const row of rows) {
    const value = getValue(row);
    if (value > 0) {
      total += value;
      count += 1;
    }
  }
  return { average: count ? total / count : null, count };
}

function amount(value) {
  return value == null ? "—" : number.format(value / 10000);
}

function changeRate(value) {
  return value == null ? "—" : `${rate.format(value)}%`;
}

function compare(label, before, after, getValue) {
  return { label, before: summary(before, getValue), after: summary(after, getValue) };
}

function barChart(container, rows) {
  container.replaceChildren();
  const available = rows.filter((row) => row.before.count || row.after.count);
  if (!available.length) {
    container.append(element("p", "선택 조건에 해당하는 등록금 자료가 없습니다.", "empty"));
    return;
  }
  const max = Math.ceil(Math.max(...available.flatMap(({ before, after }) =>
    [before.average ?? 0, after.average ?? 0])) / 2000000) * 2000000;
  for (const { label, before, after } of available) {
    const row = element("div", null, "bar-row");
    row.title = `${label}  2025년 ${amount(before.average)}만원 (${before.count}건), 2026년 ${amount(after.average)}만원 (${after.count}건)`;
    row.append(element("span", label, "bar-label"));
    const pair = element("div", null, "bar-pair");
    pair.setAttribute("aria-hidden", "true");
    const values = element("div", null, "bar-values");
    [[before, 2025, "prior"], [after, 2026, "current"]].forEach(([year, date, color]) => {
      const track = element("div", null, "bar-lane");
      const mark = element("span", null, `bar-mark ${color}`);
      mark.style.width = `${(year.average ?? 0) / max * 100}%`;
      track.append(mark);
      pair.append(track);
      const labelNode = element(date === 2026 ? "strong" : "span");
      labelNode.append(element("span", `${date}년 `, "sr-only"), document.createTextNode(amount(year.average)));
      values.append(labelNode);
    });
    row.append(pair, values);
    container.append(row);
  }
}

function heatmap(after, selectedRegions) {
  const table = get("heatmap");
  const heading = element("tr");
  for (const label of ["지역", ...fields]) {
    const th = element("th", label);
    th.scope = "col";
    heading.append(th);
  }
  table.tHead.replaceChildren(heading);
  const body = table.tBodies[0];
  body.replaceChildren();
  for (const region of selectedRegions) {
    const row = element("tr");
    const heading = element("th", region);
    heading.scope = "row";
    const schools = after.filter((school) => school.region === region);
    row.append(heading);
    fields.forEach((_, i) => {
      const stat = summary(schools, (school) => school.fields[i]);
      const cell = element("td");
      if (stat.count) {
        const band = Math.max(0, Math.min(6, Math.floor((stat.average / 10000 - 400) / 125)));
        cell.style.background = colors[band];
        cell.style.color = band >= 4 ? "white" : "var(--ink)";
        cell.append(element("strong", amount(stat.average)), element("small", `(${stat.count})`));
      } else {
        cell.style.background = "#f4f5f6";
        cell.append(element("span", "—"));
        cell.setAttribute("aria-label", "자료 없음");
      }
      row.append(cell);
    });
    body.append(row);
  }
}

function ranking(pairs) {
  const top = pairs.filter(({ old, now }) => now.fee > old.fee)
    .sort((a, b) => b.change - a.change || a.now.name.localeCompare(b.now.name, "ko"))
    .slice(0, 10);
  const body = get("ranking");
  body.replaceChildren();
  if (!top.length) {
    const row = element("tr");
    const cell = element("td", "선택한 조건에서 등록금이 오른 동일 학교·캠퍼스가 없습니다.", "empty");
    cell.colSpan = 5;
    row.append(cell);
    body.append(row);
    return;
  }
  for (const { old, now, change } of top) {
    const row = element("tr");
    const name = element("th", now.name);
    name.scope = "row";
    row.append(name);
    for (const value of [now.region, amount(old.fee), amount(now.fee), changeRate(change)]) {
      row.append(element("td", value));
    }
    body.append(row);
  }
}

function render() {
  const ownership = get("ownership").value;
  const region = get("region").value;
  const activeRegions = region ? [region] : regions;
  const matches = (row) => (!ownership || row.ownership === ownership) && (!region || row.region === region);
  const before = previous.filter(matches);
  const after = current.filter(matches);
  const oldByName = new Map(before.filter((school) => school.fee > 0).map((school) => [school.key, school]));
  const pairs = [];
  for (const now of after) {
    const old = oldByName.get(now.key);
    if (old && now.fee > 0) pairs.push({ old, now, change: (now.fee / old.fee - 1) * 100 });
  }
  const m0 = summary(before);
  const m1 = summary(after);
  const pairOld = summary(pairs.map(({ old }) => old)).average;
  const pairNow = summary(pairs.map(({ now }) => now)).average;
  const growth = pairs.length ? (pairNow / pairOld - 1) * 100 : null;
  const up = pairs.filter(({ now, old }) => now.fee > old.fee).length;
  const down = pairs.filter(({ now, old }) => now.fee < old.fee).length;
  const flat = pairs.length - up - down;

  get("filter-scope").textContent = `${ownership || "전체 설립유형"} · ${region || "전체 지역"}`;
  get("avg-now").textContent = m1.count ? `${amount(m1.average)}만원` : "—";
  const priorText = m0.count ? `2025년 ${amount(m0.average)}만원` : "2025년 자료 없음";
  get("avg-before").textContent = `${priorText} · 2026년 ${m1.count}곳`;
  get("avg-change").textContent = changeRate(growth);
  get("matched-fees").textContent = pairs.length
    ? `${pairs.length}곳 · ${amount(pairOld)} → ${amount(pairNow)}만원`
    : "두 해에 공통으로 비교할 수 있는 자료 없음";
  get("share-up").textContent = pairs.length ? `${number.format(100 * up / pairs.length)}%` : "—";
  get("directions").textContent = pairs.length ? `인상 ${up}곳 · 동결 ${flat}곳 · 인하 ${down}곳` : "동일 학교 비교 기준";
  get("summary-announcement").textContent = `${get("filter-scope").textContent}. 2026년 집계 ${m1.count}곳. 동일 학교 비교 ${pairs.length}곳.`;

  const regionRows = activeRegions.map((label) =>
    compare(label, before.filter((row) => row.region === label), after.filter((row) => row.region === label)))
    .filter(({ before, after }) => before.count || after.count)
    .sort((a, b) => (b.after.average ?? -1) - (a.after.average ?? -1) || a.label.localeCompare(b.label, "ko"));
  barChart(get("region-chart"), allRegions ? regionRows : regionRows.slice(0, 6));
  const more = get("region-more");
  more.hidden = regionRows.length <= 6;
  more.textContent = allRegions ? "지역 목록 접기" : `전체 ${regionRows.length}개 지역 보기`;
  more.setAttribute("aria-expanded", String(allRegions));
  barChart(get("field-chart"), fields.map((label, i) =>
    compare(label, before, after, (row) => row.fields[i])));
  heatmap(after, activeRegions);
  ranking(pairs);
}

fillOptions(get("ownership"), ownerships);
fillOptions(get("region"), regions);
colors.forEach((color, i) => {
  const key = element("span");
  const swatch = element("i");
  swatch.style.background = color;
  key.append(swatch, document.createTextNode(colorLabels[i]));
  get("heat-legend").append(key);
});
get("filters").addEventListener("submit", (event) => event.preventDefault());
get("filters").addEventListener("change", () => {
  allRegions = false;
  render();
});
get("filters").addEventListener("reset", (event) => {
  event.preventDefault();
  get("ownership").value = "";
  get("region").value = "";
  allRegions = false;
  render();
});
get("region-more").addEventListener("click", () => {
  allRegions = !allRegions;
  render();
});
render();

const reportPages = ["전체 등록금 변화", "지역별 등록금", "계열과 설립유형별 등록금",
  "등록금 인상률 상위 학교", "지역과 계열 히트맵", "학교 유형별 등록금과 집계 기준"];
let page = 0;
function showPage(index) {
  if (index < 0 || index >= reportPages.length) return;
  page = index;
  get("pdf-preview").src = `dashboard/pdf/page-${page + 1}.png`;
  get("pdf-preview").alt = `시각화 보고서 ${page + 1}페이지, ${reportPages[page]}`;
  get("pdf-count").textContent = `${page + 1} / ${reportPages.length}`;
  get("pdf-prev").disabled = page === 0;
  get("pdf-next").disabled = page === reportPages.length - 1;
}
get("pdf-prev").addEventListener("click", () => showPage(page - 1));
get("pdf-next").addEventListener("click", () => showPage(page + 1));
showPage(0);

const tabs = [get("pdf-tab"), get("video-tab")];
const video = get("motion");
function showMedia(index, focus) {
  tabs.forEach((tab, i) => {
    tab.setAttribute("aria-selected", String(i === index));
    tab.tabIndex = i === index ? 0 : -1;
    get(tab.getAttribute("aria-controls")).hidden = i !== index;
  });
  if (index === 0) video.pause();
  if (focus) tabs[index].focus();
}
tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => showMedia(index, false));
  tab.addEventListener("keydown", (event) => {
    if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      showMedia(event.key === "Home" ? 0 : event.key === "End" ? 1 : 1 - index, true);
    }
  });
});
