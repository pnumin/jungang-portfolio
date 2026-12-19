(() => {
  "use strict";

  const byId = (id) => document.getElementById(id);
  const owner = byId("owner");
  const region = byId("region");
  const number = new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 1 });
  const money = new Intl.NumberFormat("ko-KR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const rows = window.tuitionData.map((row) => {
    const change = row.fee2026 - row.fee2025;
    return { ...row, change, rate: 100 * change / row.fee2025 };
  });
  // A fixed scale across all selections lets readers compare cohorts.
  const step = 3_000_000;
  const scale = Math.ceil(Math.max(...rows.map((row) => Math.max(row.fee2025, row.fee2026))) / step) * step;
  const ownerOrder = ["사립", "공립", "국립", "국립대법인", "특별법국립", "특별법법인"];
  const regionOrder = [...new Set(rows.map((row) => row.region))].sort((a, b) => a.localeCompare(b, "ko"));
  const formats = {
    rate: (value) => signed(value, "%"),
    change: (value) => signed(value / 10_000, "만 원"),
  };
  let active = rows;

  function element(tag, label, className) {
    const node = document.createElement(tag);
    if (label !== undefined) node.textContent = label;
    if (className) node.className = className;
    return node;
  }

  function signed(value, suffix) {
    const rounded = Math.round(Math.abs(value) * 100) / 100;
    const sign = rounded === 0 ? "" : value < 0 ? "−" : "+";
    return sign + money.format(rounded) + suffix;
  }

  function measured(id, value, unit) {
    byId(id).replaceChildren(document.createTextNode(value), element("span", unit, "unit"));
  }

  function addOptions(select, options) {
    for (const option of options) select.add(new Option(option, option));
  }

  function yearBar(year, average, latest) {
    const group = element("div");
    const label = element("div", undefined, "chart-label");
    label.append(element("span", year), element("strong", money.format(average / 10_000) + "만 원"));
    const track = element("div", undefined, "track");
    track.setAttribute("aria-hidden", "true");
    const bar = element("b", undefined, latest ? "latest" : "");
    bar.style.width = 100 * average / scale + "%";
    track.append(bar);
    group.append(label, track);
    return group;
  }

  function renderMovement() {
    const rising = active.filter((row) => row.change > 0).length;
    const falling = active.filter((row) => row.change < 0).length;
    const groups = [
      ["상승", rising, "up"],
      ["동일", active.length - rising - falling, "flat"],
      ["하락", falling, "down"],
    ];
    const bars = [];
    const labels = [];
    for (const [name, count, className] of groups) {
      const share = 100 * count / active.length;
      const bar = element("span", undefined, className);
      bar.style.width = share + "%";
      bars.push(bar);
      const label = element("li");
      const key = element("i", undefined, className);
      key.setAttribute("aria-hidden", "true");
      label.append(key, document.createTextNode(name), element("b", number.format(count) + "곳 (" + number.format(share) + "%)"));
      labels.push(label);
    }
    byId("distribution").replaceChildren(...bars);
    byId("movement-key").replaceChildren(...labels);
  }

  function renderRanking() {
    const metric = document.querySelector('input[name="ranking"]:checked').value;
    const label = metric === "rate" ? "증감률" : "증감액";
    byId("rank-heading").textContent = "등록금 " + label + " 순위";
    byId("rank-metric").textContent = label;
    const ranking = [...active].sort((a, b) => b[metric] - a[metric] || a.name.localeCompare(b.name, "ko"));
    const display = ranking.slice(0, 10);
    const result = display.map((row, index) => {
      const tr = element("tr");
      const rowName = element("th", row.name);
      rowName.scope = "row";
      tr.append(
        element("td", String(index + 1)),
        rowName,
        element("td", row.region),
        element("td", money.format(row.fee2025 / 10_000) + "만 원"),
        element("td", money.format(row.fee2026 / 10_000) + "만 원"),
        element("td", formats[metric](row[metric]))
      );
      return tr;
    });
    byId("ranking-rows").replaceChildren(...result);
    byId("ranking-note").textContent = "선택한 " + number.format(active.length) + "곳 중 상위 "
      + display.length + "곳을 표시합니다. 순위는 반올림 전 값으로 정했습니다.";
  }

  function render() {
    active = rows.filter((row) =>
      (!owner.value || row.owner === owner.value) && (!region.value || row.region === region.value)
    );
    byId("scope").textContent = [owner.value || "설립구분 전체", region.value || "지역 전체", number.format(active.length) + "곳"].join(" · ");
    byId("empty").hidden = active.length !== 0;
    byId("results").hidden = active.length === 0;
    if (!active.length) return;

    const totals = active.reduce(([first, second], row) => [first + row.fee2025, second + row.fee2026], [0, 0]);
    const [first, second] = totals.map((total) => total / active.length);
    measured("count", number.format(active.length), "곳");
    measured("current", money.format(second / 10_000), "만 원");
    byId("baseline").textContent = "2025년 " + money.format(first / 10_000) + "만 원";
    byId("rate").textContent = formats.rate(100 * (second - first) / first);
    byId("difference").textContent = "평균 증감액 " + formats.change(second - first);
    byId("averages").replaceChildren(yearBar("2025년", first, false), yearBar("2026년", second, true));
    byId("average-scale").textContent = number.format(scale / 10_000) + "만 원";
    renderMovement();
    renderRanking();
  }

  addOptions(owner, ownerOrder.filter((value) => rows.some((row) => row.owner === value)));
  addOptions(region, regionOrder);
  byId("filters").addEventListener("change", render);
  byId("filters").addEventListener("reset", () => {
    requestAnimationFrame(render);
  });
  for (const input of document.querySelectorAll('input[name="ranking"]')) {
    input.addEventListener("change", renderRanking);
  }
  render();
})();

