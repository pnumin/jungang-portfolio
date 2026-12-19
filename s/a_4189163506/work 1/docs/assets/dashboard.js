"use strict";

const numbers = new Intl.NumberFormat("ko-KR", {
  minimumFractionDigits: 1, maximumFractionDigits: 1,
});
const counts = new Intl.NumberFormat("ko-KR");
const rates = new Intl.NumberFormat("ko-KR", {
  style: "percent", signDisplay: "exceptZero",
  minimumFractionDigits: 2, maximumFractionDigits: 2,
});
const shares = new Intl.NumberFormat("ko-KR", {
  style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1,
});

const fields = ["인문사회", "자연과학", "예체능", "공학", "의학"];
const types = ["대학교", "교육대학", "사이버대학(대학)", "방송통신대학", "산업대학", "각종학교(대학)", "기술대학"];
const directionLabels = [
  { key: "up", label: "상승" },
  { key: "flat", label: "동결" },
  { key: "down", label: "하락" },
];

const byId = id => document.getElementById(id);
const money = won => numbers.format(won / 10000);
const average = values => values.reduce((sum, value) => sum + value, 0) / values.length;
const yearChange = row => row.old === null ? null : (row.current - row.old) / row.old;

function element(tag, text, classes = "") {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (classes) node.className = classes;
  return node;
}

function renderBars(container, entries) {
  if (!entries.length) {
    container.replaceChildren(element("p", "비교할 수 있는 등록금 자료가 없습니다.", "empty-copy"));
    return;
  }
  const max = Math.max(...entries.map(entry => entry.value));
  const lines = entries.map(({ label, value, previous }) => {
    const row = element("div", undefined, "bar-entry");
    const track = element("div", undefined, "bar-track");
    track.setAttribute("aria-hidden", "true");
    const fill = element("span", undefined, previous ? "bar-fill previous" : "bar-fill");
    fill.style.width = `${(value / max) * 100}%`;
    track.append(fill);
    row.append(element("span", label), track, element("strong", money(value)));
    return row;
  });
  container.replaceChildren(...lines);
}

function renderDistribution(container, distribution, total) {
  const bar = element("div", undefined, "stacked-bar");
  bar.setAttribute("aria-hidden", "true");
  const legend = element("dl", undefined, "distribution-legend");
  for (const { key, label } of directionLabels) {
    const n = distribution[key];
    if (n > 0) {
      const segment = element("span", undefined, key);
      segment.style.flexGrow = String(n);
      bar.append(segment);
    }
    const group = element("div");
    const term = element("dt");
    term.append(element("i", undefined, `legend-dot ${key}`), label);
    const detail = element("dd", `${counts.format(n)}곳`);
    detail.append(element("span", shares.format(total ? n / total : 0)));
    group.append(term, detail);
    legend.append(group);
  }
  container.replaceChildren(bar, legend);
}

function renderRanking(rows) {
  const sort = byId("ranking-sort").value;
  const rateSort = sort === "rise" || sort === "fall";
  let ordered = [...rows];
  if (rateSort) {
    ordered = ordered.filter(row => row.old !== null
      && (sort === "rise" ? yearChange(row) > 0 : yearChange(row) < 0));
    ordered.sort((a, b) => sort === "rise" ? yearChange(b) - yearChange(a) : yearChange(a) - yearChange(b));
  } else {
    ordered.sort((a, b) => sort === "fee-low" ? a.current - b.current : b.current - a.current);
  }

  const ranked = ordered.slice(0, 5);
  byId("ranking-note").textContent = rateSort
    ? `두 해 공통 학교·캠퍼스의 전년 대비 변동률 · ${ranked.length}곳 표시 · 금액 단위 만 원`
    : `2026년 등록금 기준 · ${ranked.length}곳 표시 · 금액 단위 만 원`;
  const body = byId("ranking-rows");
  if (!ranked.length) {
    const row = element("tr");
    const cell = element("td", sort === "fall" ? "등록금이 하락한 학교·캠퍼스가 없습니다." : "표시할 학교·캠퍼스가 없습니다.", "empty");
    cell.colSpan = 6;
    row.append(cell);
    body.replaceChildren(row);
    return;
  }
  body.replaceChildren(...ranked.map((row, index) => {
    const tr = element("tr");
    const rate = yearChange(row);
    const values = [
      String(index + 1).padStart(2, "0"), row.name, row.ownership,
      row.old === null ? "—" : money(row.old), money(row.current),
      rate === null ? "—" : rates.format(rate),
    ];
    values.forEach((value, i) => tr.append(element("td", value, i === 5 && rate > 0 ? "accent" : "")));
    return tr;
  }));
}

function render() {
  const kind = document.querySelector('input[name="ownership"]:checked').value;
  const matching = window.tuitionRows.filter(row => kind === "all" || row.ownership === kind);
  const paired = matching.filter(row => row.old !== null);
  const total = paired.length;
  const summary = `두 해 공통 비교 ${counts.format(total)}곳 · 2026년 분석 대상 ${counts.format(matching.length)}곳`;
  byId("sample-description").textContent = summary;
  byId("filter-status").textContent = `${kind === "all" ? "전체" : kind} 필터 적용. ${summary}.`;

  const distribution = { up: 0, flat: 0, down: 0 };
  for (const row of paired) {
    const direction = Math.sign(row.current - row.old);
    distribution[direction > 0 ? "up" : direction < 0 ? "down" : "flat"]++;
  }
  const current = average(paired.map(row => row.current));
  const previous = average(paired.map(row => row.old));
  const delta = current - previous;
  byId("metric-current").textContent = total ? money(current) : "—";
  byId("metric-previous").textContent = total ? `2025년 ${money(previous)}만 원` : "2025년 비교 자료 없음";
  byId("metric-rate").textContent = total ? rates.format(delta / previous) : "—";
  byId("metric-change").textContent = total ? `전년 대비 ${delta < 0 ? "−" : delta > 0 ? "+" : ""}${money(Math.abs(delta))}만 원` : "증감액 산출 불가";
  byId("metric-increase").textContent = counts.format(distribution.up);
  byId("metric-share").textContent = total ? `공통 비교 ${counts.format(total)}곳 중 ${shares.format(distribution.up / total)}` : "공통 비교 대상 없음";
  renderBars(byId("year-chart"), total ? [
    { label: "2025년", value: previous, previous: true },
    { label: "2026년", value: current },
  ] : []);
  renderDistribution(byId("distribution-chart"), distribution, total);

  const fieldEntries = fields.flatMap((label, index) => {
    const eligible = paired.filter(row => row.fields[index][0] > 0 && row.fields[index][1] > 0);
    return eligible.length ? [{ label, value: average(eligible.map(row => row.fields[index][1])) }] : [];
  });
  renderBars(byId("field-chart"), fieldEntries);
  const typeEntries = types.flatMap(label => {
    const eligible = paired.filter(row => row.type === label);
    return eligible.length ? [{ label, value: average(eligible.map(row => row.current)) }] : [];
  });
  renderBars(byId("type-chart"), typeEntries);
  return matching;
}

let visibleRows = render();
renderRanking(visibleRows);
for (const control of document.querySelectorAll('input[name="ownership"]')) {
  control.addEventListener("change", () => {
    visibleRows = render();
    renderRanking(visibleRows);
  });
}
byId("ranking-sort").addEventListener("change", () => renderRanking(visibleRows));
