"use strict";

const $ = (id) => document.getElementById(id);
const decimal = new Intl.NumberFormat("ko-KR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const whole = new Intl.NumberFormat("ko-KR");
const fieldNames = ["인문사회", "자연과학", "예체능", "공학", "의학"];
const records = window.tuitionRecords.map(
  ([name, establishment, region, type, before, after, fields]) => ({
    name, establishment, region, type, before, after, fields,
    difference: after - before,
    rate: (after / before - 1) * 100,
  }),
);

const filters = {
  establishment: $("establishment"),
  region: $("region"),
  scope: $("scope"),
};
const sort = $("sort");
const perPage = 8;
let filtered = records;
let tablePage = 0;
let reportPage = 1;
const reportLength = 5;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function money(value) {
  return decimal.format(value / 10000);
}

function percent(value, digits = 2, signed = true) {
  return `${signed && value > 0 ? "+" : ""}${value.toFixed(digits)}%`;
}

function sum(values) {
  return values.reduce((total, value) => total + value, 0);
}

function summarize(pairs) {
  const count = pairs.length;
  if (!count) return { count };
  const before = sum(pairs.map(([a]) => a)) / count;
  const after = sum(pairs.map(([, b]) => b)) / count;
  return { count, before, after, rate: (after / before - 1) * 100 };
}

function tuitionSummary(rows) {
  return summarize(rows.map(({ before, after }) => [before, after]));
}

function signClass(value) {
  if (value < 0) return "negative";
  if (value > 0) return "positive";
  return "";
}

function changes(rows) {
  return [
    { label: "인상", count: rows.filter(({ difference }) => difference > 0).length, style: "up" },
    { label: "동결", count: rows.filter(({ difference }) => difference === 0).length, style: "same" },
    { label: "인하", count: rows.filter(({ difference }) => difference < 0).length, style: "down" },
  ];
}

function metric({ label, value, unit, note, style }) {
  const card = el("dl", "metric");
  const amount = el("dd", style, value);
  if (unit) amount.append(el("small", "", unit));
  const details = el("dd", "metric-detail", note);
  card.append(el("dt", "", label), amount, details);
  return card;
}

function renderMetrics(summary, increaseCount) {
  const { count, before, after, rate } = summary;
  $("metrics").replaceChildren(
    metric({
      label: "2025년 평균 등록금", value: count ? money(before) : "—", unit: "만 원",
      note: "비교 기준 연도",
    }),
    metric({
      label: "2026년 평균 등록금", value: count ? money(after) : "—", unit: "만 원",
      note: count ? `전년 대비 ${after > before ? "+" : ""}${money(after - before)}만 원` : "금액 자료 없음",
    }),
    metric({
      label: "전년 대비 변화율", value: count ? percent(rate) : "—",
      style: signClass(rate), note: "같은 표본의 평균 등록금 비교",
    }),
    metric({
      label: "학교·캠퍼스", value: whole.format(count), unit: "건",
      note: count
        ? `인상 ${whole.format(increaseCount)}건 (${percent(increaseCount / count * 100, 1, false)})`
        : "해당 조건의 비교 대상 없음",
    }),
  );
}

function renderDistribution(buckets, count) {
  const bar = el("div", "split-bar");
  bar.setAttribute("aria-hidden", "true");
  const legend = el("dl", "split-legend");
  for (const bucket of buckets) {
    const portion = bucket.count / count * 100;
    const segment = el("i", bucket.style);
    segment.style.width = `${portion}%`;
    bar.append(segment);

    const block = el("div");
    const term = el("dt");
    term.append(el("i", `swatch ${bucket.style}`), el("span", "", bucket.label));
    const amount = el("dd", "", whole.format(bucket.count));
    amount.append(el("small", "", "건"));
    block.append(term, amount, el("dd", "split-percent", percent(portion, 1, false)));
    legend.append(block);
  }
  $("distribution").replaceChildren(bar, legend);
}

function renderRegions(rows) {
  const names = [...new Set(rows.map(({ region }) => region))];
  const regions = names.map((region) => ({
    region,
    ...tuitionSummary(rows.filter((record) => record.region === region)),
  })).sort((a, b) => b.rate - a.rate || a.region.localeCompare(b.region, "ko"));

  const low = Math.floor(Math.min(0, ...regions.map(({ rate }) => rate)));
  const high = Math.max(low === 0 ? 1 : 0, Math.ceil(Math.max(...regions.map(({ rate }) => rate))));
  const position = (value) => (value - low) / (high - low) * 100;
  const axis = el("div", "chart-axis");
  axis.setAttribute("aria-hidden", "true");
  const markers = el("div", "axis-markers");
  markers.append(el("span", "", percent(low, 0, false)), el("span", "", percent(high, 0, false)));
  axis.append(el("span"), markers, el("span"));
  const chartRows = regions.map(({ region, rate, count }) => {
    const button = el("button", "region-row");
    button.type = "button";
    button.setAttribute("aria-pressed", String(filters.region.value === region));
    button.setAttribute("aria-label", `${region}, ${count}건, ${percent(rate)}`);
    button.dataset.region = region;
    const label = el("span", "region-label", region);
    label.append(el("small", "", count));
    const track = el("span", "bar-track");
    track.style.setProperty("--zero", `${position(0)}%`);
    const bar = el("i", rate < 0 ? "negative-bar" : rate === 0 ? "zero-bar" : "");
    bar.style.left = `${position(Math.min(0, rate))}%`;
    bar.style.width = `${Math.abs(position(rate) - position(0))}%`;
    track.append(bar);
    button.append(label, track, el("span", `region-value ${signClass(rate)}`, percent(rate)));
    return button;
  });
  $("region-chart").replaceChildren(axis, ...chartRows);
}

function renderFields(rows) {
  const summaries = fieldNames.map((name, index) => ({
    name,
    ...summarize(rows.map(({ fields }) => fields[index]).filter(([a, b]) => a > 0 && b > 0)),
  }));
  const max = Math.max(1, ...summaries.flatMap(({ count, before, after }) => count ? [before, after] : []));

  const rendered = summaries.map(({ name, count, before, after, rate }) => {
    const row = el("div", "field-row");
    const label = el("span", "field-name");
    label.append(el("b", "", name), el("small", "", `${count}건`));
    row.append(label);
    if (!count) {
      row.append(el("span", "field-missing", "비교 자료 없음"));
      return row;
    }
    const bands = el("div", "field-bars");
    for (const [year, value, color] of [[2025, before, "prior"], [2026, after, "current"]]) {
      const band = el("div", "field-band");
      band.setAttribute("aria-label", `${year}년 ${money(value)}만 원`);
      const track = el("span");
      const bar = el("i", color);
      bar.style.width = `${value / max * 100}%`;
      track.append(bar);
      band.append(track, el("em", "", money(value)));
      bands.append(band);
    }
    row.append(bands, el("span", `region-value ${signClass(rate)}`, percent(rate)));
    return row;
  });
  $("field-chart").replaceChildren(...rendered);
}

function nameOrder(a, b) {
  return a.name.localeCompare(b.name, "ko");
}

const sortOrders = {
  rate: (a, b) => b.rate - a.rate || b.difference - a.difference || nameOrder(a, b),
  difference: (a, b) => b.difference - a.difference || nameOrder(a, b),
  tuition: (a, b) => b.after - a.after || nameOrder(a, b),
  name: nameOrder,
};

function renderTable() {
  const rows = [...filtered].sort(sortOrders[sort.value]);
  const start = tablePage * perPage;
  const visible = rows.slice(start, start + perPage);
  const body = $("school-rows");
  if (visible.length === 0) {
    const tr = el("tr");
    const cell = el("td", "no-records", "선택한 조건에 해당하는 학교·캠퍼스가 없습니다.");
    cell.colSpan = 7;
    tr.append(cell);
    body.replaceChildren(tr);
  } else {
    body.replaceChildren(...visible.map((row) => {
      const tr = el("tr");
      tr.append(
        el("td", "", row.name), el("td", "", row.establishment), el("td", "", row.region),
        el("td", "numeric", money(row.before)), el("td", "numeric", money(row.after)),
        el("td", `numeric ${signClass(row.difference)}`, `${row.difference > 0 ? "+" : ""}${money(row.difference)}`),
        el("td", `numeric ${signClass(row.rate)}`, percent(row.rate)),
      );
      return tr;
    }));
  }
  $("page-summary").textContent = rows.length
    ? `${whole.format(rows.length)}건 중 ${start + 1}–${start + visible.length}건 · 금액 단위 만 원` : "0건";
  $("previous").disabled = tablePage === 0;
  $("next").disabled = start + perPage >= rows.length;
}

function render() {
  tablePage = 0;
  const { establishment, region, scope } = filters;
  filtered = records.filter((row) =>
    (!establishment.value || row.establishment === establishment.value)
    && (!region.value || row.region === region.value)
    && (!scope.value || row.type === scope.value));

  const label = [establishment.value, region.value, scope.value].filter(Boolean);
  $("selection").textContent = `${label.length ? label.join(" · ") : "전체 학교·캠퍼스"} · ${whole.format(filtered.length)}건`;
  const summary = tuitionSummary(filtered);
  const buckets = changes(filtered);
  renderMetrics(summary, buckets[0].count);
  $("empty").hidden = summary.count > 0;
  $("charts").hidden = summary.count === 0;
  if (summary.count) {
    renderRegions(filtered);
    renderDistribution(buckets, summary.count);
    renderFields(filtered);
  }
  renderTable();
}

function renderReportPage() {
  const img = $("pdf-page");
  img.src = `assets/report-page-${reportPage}.png`;
  img.alt = `등록금 시각화 보고서 ${reportLength}페이지 중 ${reportPage}페이지`;
  img.parentElement.scrollTop = 0;
  $("pdf-position").textContent = `${reportPage} / ${reportLength}`;
  $("pdf-previous").disabled = reportPage === 1;
  $("pdf-next").disabled = reportPage === reportLength;
}

for (const name of [...new Set(records.map(({ region }) => region))].sort((a, b) => a.localeCompare(b, "ko"))) {
  filters.region.append(new Option(name, name));
}
for (const field of Object.values(filters)) field.addEventListener("change", render);
$("reset").addEventListener("click", () => {
  for (const field of Object.values(filters)) field.value = "";
  render();
});
$("region-chart").addEventListener("click", (event) => {
  const button = event.target.closest("[data-region]");
  if (!button) return;
  const clicked = button.dataset.region;
  filters.region.value = clicked === filters.region.value ? "" : clicked;
  render();
  [...$("region-chart").querySelectorAll("[data-region]")]
    .find(({ dataset }) => dataset.region === clicked)?.focus();
});
sort.addEventListener("change", () => { tablePage = 0; renderTable(); });
$("previous").addEventListener("click", () => { tablePage--; renderTable(); });
$("next").addEventListener("click", () => { tablePage++; renderTable(); });
$("pdf-previous").addEventListener("click", () => { reportPage--; renderReportPage(); });
$("pdf-next").addEventListener("click", () => { reportPage++; renderReportPage(); });
document.querySelector("video source").addEventListener("error", () => { $("video-error").hidden = false; });

render();
renderReportPage();
