"use strict";

const byId = (id) => document.getElementById(id);
const foundation = byId("foundation");
const region = byId("region");
const wonFormat = new Intl.NumberFormat("ko-KR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const krOrder = new Intl.Collator("ko-KR");
const publicFoundations = new Set(["국립", "공립", "국립대법인", "특별법국립"]);
const fields = ["인문사회", "자연과학", "예체능", "공학", "의학"];
const regionName = (name) => ["광주", "전남"].includes(name) ? "전남광주" : name;

const eligible = window.tuitionRows.map((row) => {
  const [year, name, key, , owner, area, status, tuition, ...fieldAmounts] = row;
  return { year, name, key, owner, area: regionName(area), status, tuition, fieldAmounts };
}).filter((row) => row.tuition > 0 && row.status !== "폐교" && !row.name.includes("(폐교)"));

function node(tag, text, cssClass) {
  const result = document.createElement(tag);
  if (text !== undefined) result.textContent = text;
  if (cssClass) result.className = cssClass;
  return result;
}

for (const area of [...new Set(eligible.map((row) => row.area))].sort(krOrder.compare)) {
  const option = node("option", area);
  option.value = area;
  region.append(option);
}

const ownership = {
  all: () => true,
  private: (owner) => owner === "사립",
  public: (owner) => publicFoundations.has(owner),
  municipal: (owner) => owner === "공립",
  special: (owner) => owner === "특별법법인",
};

function average(values) {
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function money(value) {
  return value === null ? "—" : wonFormat.format(value / 10000);
}

function percentage(value, sign = false) {
  if (value === null) return "—";
  if (!sign) return value.toFixed(1) + "%";
  return (value > 0 ? "+" : "") + value.toFixed(2) + "%";
}

function setText(id, text) {
  byId(id).textContent = text;
}

function bar(value, limit, previous = false) {
  const track = node("span", undefined, "track");
  const fill = node("span", undefined, previous ? "bar previous" : "bar");
  track.setAttribute("aria-hidden", "true");
  fill.style.setProperty("--bar", (value === null ? 0 : 100 * value / limit) + "%");
  track.append(fill);
  return track;
}

function comparisonCard(whole, matched) {
  const pairs = [["연도별 전체", whole], ["동일 학교·캠퍼스", matched]];
  const limit = Math.max(1, ...whole, ...matched);
  const groups = pairs.map(([name, values]) => {
    const group = node("div", undefined, "comparison-group");
    group.append(node("div", name, "comparison-caption"));
    values.forEach((value, index) => {
      const row = node("div", undefined, "compare-line");
      row.append(node("span", (2025 + index) + "년"), bar(value, limit, index === 0), node("span", money(value), "value"));
      group.append(row);
    });
    return group;
  });
  byId("comparison-chart").replaceChildren(...groups);
}

function movementCard(counts, paired) {
  const target = byId("movement-chart");
  if (paired === 0) {
    target.replaceChildren(node("p", "선택 조건에서 두 해를 비교할 수 있는 학교·캠퍼스가 없습니다.", "empty"));
    return;
  }
  const strip = node("div", undefined, "movement-strip");
  strip.setAttribute("aria-hidden", "true");
  const legend = node("div", undefined, "movement-list");
  for (const [name, style] of [["상승", "up"], ["동일", "flat"], ["하락", "down"]]) {
    const pct = 100 * counts[style] / paired;
    const segment = node("span", undefined, style);
    segment.style.setProperty("--width", pct + "%");
    strip.append(segment);
    const line = node("div", undefined, "movement-line");
    const marker = node("span", undefined, "legend-marker " + style);
    marker.setAttribute("aria-hidden", "true");
    line.append(marker, node("span", name), node("strong", counts[style] + "곳"), node("small", percentage(pct)));
    legend.append(line);
  }
  target.replaceChildren(strip, legend);
}

function barList(target, items, scroll = false) {
  if (items.length === 0) {
    target.replaceChildren(node("p", "선택 조건에 해당하는 유효 등록금 자료가 없습니다.", "empty"));
    return;
  }
  const list = node("div", undefined, scroll ? "bars region-bars" : "bars");
  if (scroll && items.length > 12) {
    list.tabIndex = 0;
    list.setAttribute("aria-label", "지역별 평균. 스크롤하여 더 많은 지역을 확인할 수 있습니다.");
  }
  const limit = Math.max(...items.map((item) => item.mean));
  for (const { label, mean, count } of items) {
    const line = node("div", undefined, "rank-bar");
    line.append(node("span", label), bar(mean, limit), node("span", money(mean), "value"), node("small", count + "곳"));
    list.append(line);
  }
  target.replaceChildren(list);
}

function regionalStats(latest) {
  const grouped = new Map();
  for (const row of latest) {
    if (!grouped.has(row.area)) grouped.set(row.area, []);
    grouped.get(row.area).push(row.tuition);
  }
  return [...grouped.entries()].map(([label, values]) => ({ label, mean: average(values), count: values.length }))
    .sort((a, b) => b.mean - a.mean);
}

function fieldStats(latest) {
  return fields.map((label, index) => {
    const values = latest.map((row) => row.fieldAmounts[index]).filter((value) => value > 0);
    return { label, mean: average(values), count: values.length };
  }).filter((item) => item.count > 0).sort((a, b) => b.mean - a.mean);
}

function rankingCard(latest) {
  const target = byId("ranking");
  if (latest.length === 0) {
    target.replaceChildren(node("p", "선택 조건에 해당하는 학교·캠퍼스가 없습니다.", "empty"));
    return;
  }
  const wrapper = node("div", undefined, "table-wrap");
  const table = node("table");
  const header = table.createTHead().insertRow();
  for (const label of ["순위", "학교·캠퍼스", "지역", "설립", "만 원"]) {
    const cell = node("th", label);
    cell.scope = "col";
    header.append(cell);
  }
  const body = table.createTBody();
  const top = latest.slice().sort((a, b) => b.tuition - a.tuition || krOrder.compare(a.name, b.name)).slice(0, 10);
  top.forEach((row, index) => {
    const tr = body.insertRow();
    [index + 1, row.name, row.area, row.owner, money(row.tuition)].forEach((label) => tr.append(node("td", label)));
  });
  wrapper.append(table);
  target.replaceChildren(wrapper);
}

function render() {
  const selected = eligible.filter((row) =>
    ownership[foundation.value](row.owner) && (region.value === "all" || row.area === region.value));
  const earlier = selected.filter((row) => row.year === 2025);
  const latest = selected.filter((row) => row.year === 2026);
  const whole = [earlier, latest].map((group) => average(group.map((row) => row.tuition)));

  const earlyByKey = new Map(earlier.map((row) => [row.key, row.tuition]));
  const paired = latest.filter((row) => earlyByKey.has(row.key));
  const matched = [average(paired.map((row) => earlyByKey.get(row.key))), average(paired.map((row) => row.tuition))];
  const counts = { up: 0, flat: 0, down: 0 };
  for (const row of paired) {
    const delta = row.tuition - earlyByKey.get(row.key);
    counts[delta > 0 ? "up" : delta < 0 ? "down" : "flat"]++;
  }

  const rate = paired.length ? 100 * (matched[1] / matched[0] - 1) : null;
  const share = paired.length ? 100 * counts.up / paired.length : null;
  setText("filter-status", `2025년 ${earlier.length}곳 · 2026년 ${latest.length}곳 · 동일 표본 ${paired.length}곳`);
  setText("latest-mean", whole[1] === null ? "—" : money(whole[1]) + "만 원");
  setText("latest-count", latest.length ? `학교·캠퍼스 ${latest.length}곳` : "2026년 유효 자료 없음");
  setText("matched-rate", percentage(rate, true));
  setText("matched-detail", paired.length ? `${money(matched[0])} → ${money(matched[1])}만 원` : "동일 표본 없음");
  setText("rising-share", percentage(share));
  setText("rising-count", paired.length ? `동일 표본 ${paired.length}곳 중 ${counts.up}곳` : "동일 표본 없음");
  comparisonCard(whole, matched);
  movementCard(counts, paired.length);
  barList(byId("region-chart"), regionalStats(latest), true);
  barList(byId("field-chart"), fieldStats(latest));
  rankingCard(latest);
}

foundation.addEventListener("change", render);
region.addEventListener("change", render);
document.querySelector(".filters").addEventListener("submit", (event) => event.preventDefault());
byId("reset-filters").addEventListener("click", () => {
  foundation.value = "all";
  region.value = "all";
  render();
});
render();
