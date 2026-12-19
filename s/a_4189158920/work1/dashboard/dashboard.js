"use strict";

const $ = (id) => document.getElementById(id);
// Store amounts as whole tenths so ties and zero changes stay exact.
const rows = window.tuitionRows.map(([name, owner, region, before, after]) => {
  const oldFee = Math.round(before * 10);
  const newFee = Math.round(after * 10);
  const delta = newFee - oldFee;
  return {name, owner, region, oldFee, newFee, delta, rate: delta / oldFee * 100};
});
const owner = $("owner");
const region = $("region");
const owners = ["사립", "공립", "국립", "국립대법인", "특별법국립", "특별법법인"];
const regions = ["서울", "경기", "인천", "강원", "대전", "세종", "충북", "충남", "대구", "경북",
  "부산", "울산", "경남", "전북", "전남광주", "제주"];
const directions = [
  {key: "increase", label: "인상", sign: 1},
  {key: "unchanged", label: "동결", sign: 0},
  {key: "decrease", label: "인하", sign: -1},
];
const money = new Intl.NumberFormat("ko-KR", {maximumFractionDigits: 0});
const price = (tenths) => money.format(tenths / 10) + "원";
const percentage = (number, digits = 2) => number.toFixed(digits) + "%";
const signed = (number, format) => (number > 0 ? "+" : "") + format(number);
const nameOrder = new Intl.Collator("ko-KR");

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function setOptions(select, defaultText, values, field) {
  const present = new Set(rows.map((row) => row[field]));
  select.add(new Option(defaultText, ""));
  for (const value of values.filter((value) => present.has(value))) select.add(new Option(value, value));
}

function drawDirection(total, counts) {
  const bar = $("direction-bar");
  const legend = $("direction-legend");
  const bars = [];
  const labels = [];
  for (const direction of directions) {
    const count = counts[direction.sign];
    const share = total ? count / total * 100 : 0;
    const segment = element("span", direction.key);
    segment.style.width = share + "%";
    bars.push(segment);
    const li = element("li", direction.key);
    li.append(element("span", "swatch"), element("span", "", direction.label),
      element("strong", "", total ? count + "개 · " + percentage(share, 1) : "—"));
    li.firstChild.setAttribute("aria-hidden", "true");
    labels.push(li);
  }
  bar.replaceChildren(...bars);
  legend.replaceChildren(...labels);
}

function drawHistogram(filtered) {
  const first = -1.5;
  const step = .5;
  const bins = Array.from({length: 12}, (_, index) => ({
    start: first + index * step,
    end: first + (index + 1) * step,
    count: 0,
  }));
  for (const row of filtered) {
    const bin = Math.max(0, Math.min(bins.length - 1, Math.floor((row.rate - first) / step)));
    bins[bin].count++;
  }
  const peak = Math.max(...bins.map((bin) => bin.count), 1);
  $("histogram").replaceChildren(...bins.map(({start, end, count}, index) => {
    const li = element("li", end <= 0 ? "decrease" : "increase");
    const label = start + "% 이상 " + end + "% 미만, " + count + "개";
    li.title = label;
    li.setAttribute("aria-label", label);
    const slot = element("div", "hist-slot");
    const bar = element("span", "hist-bar");
    bar.style.setProperty("--height", count / peak * 78 + "px");
    slot.append(element("span", "hist-count", count || ""), bar);
    li.append(slot, element("span", "hist-tick", index % 2 === 0 ? start + "%" : ""));
    return li;
  }));
}

function drawRanking(id, filtered, key, format) {
  const list = filtered
    .filter((row) => row.delta > 0)
    .sort((a, b) => b[key] - a[key] || nameOrder.compare(a.name, b.name))
    .slice(0, 10);
  const parent = $(id);
  if (list.length === 0) {
    const message = filtered.length ? "선택 조건에서 등록금이 오른 곳이 없습니다." : "비교 가능한 학교·캠퍼스가 없습니다.";
    const li = element("li", "muted-message", message);
    li.style.listStyle = "none";
    parent.replaceChildren(li);
    return;
  }
  parent.replaceChildren(...list.map((row) => {
    const li = element("li");
    const content = element("div", "rank-row");
    const bar = element("span", "rank-track");
    bar.setAttribute("aria-hidden", "true");
    const fill = element("span");
    fill.style.setProperty("--width", row[key] / list[0][key] * 100 + "%");
    bar.append(fill);
    content.append(element("span", "rank-name", row.name), element("span", "rank-value", format(row[key])),
      element("span", "rank-detail", price(row.oldFee) + " → " + price(row.newFee) + " · " + row.region), bar);
    li.append(content);
    return li;
  }));
}

function update() {
  const filtered = rows.filter((row) => (!owner.value || row.owner === owner.value) &&
    (!region.value || row.region === region.value));
  const total = filtered.length;
  const counts = {"1": 0, "0": 0, "-1": 0};
  let sumBefore = 0;
  let sumAfter = 0;
  for (const row of filtered) {
    sumBefore += row.oldFee;
    sumAfter += row.newFee;
    counts[Math.sign(row.delta)]++;
  }
  const delta = sumAfter - sumBefore;
  $("filter-summary").textContent = [owner.value || "전체 설립구분", region.value || "전체 지역", total + "개"].join(" · ");
  $("empty").hidden = total > 0;
  $("overall-rate").textContent = total ? signed(delta / sumBefore * 100, percentage) : "—";
  $("mean-2025").textContent = total ? price(sumBefore / total) : "—";
  $("mean-2026").textContent = total ? price(sumAfter / total) : "—";
  $("school-count").textContent = total + "개";
  $("mean-delta").textContent = total ? signed(delta / total, price) : "—";
  $("rise-share").textContent = total ? percentage(counts[1] / total * 100, 1) : "—";
  $("rise-detail").textContent = total ? total + "개 중 " + counts[1] + "개 인상" : "비교 대상 0개";
  drawDirection(total, counts);
  drawHistogram(filtered);
  drawRanking("rate-ranking", filtered, "rate", percentage);
  drawRanking("amount-ranking", filtered, "delta", (delta) => signed(delta, price));
}

setOptions(owner, "전체 설립구분", owners, "owner");
setOptions(region, "전체 지역", regions, "region");
$("filters").addEventListener("change", update);
$("filters").addEventListener("submit", (event) => event.preventDefault());
$("filters").addEventListener("reset", () => requestAnimationFrame(update));
update();

const media = {
  "tab-report": {
    file: "output/pdf/2025-2026 일반 대학교 등록금 시각화 보고서.pdf",
    title: "2025–2026 일반 대학교 등록금 시각화 보고서",
    format: "pdf",
  },
  "tab-video": {
    file: "output/video/2025-2026 대학 등록금 모션그래픽.mp4",
    title: "2025–2026 대학 등록금 모션그래픽",
    format: "video",
  },
  "tab-quiz": {
    file: "output/video/2025-2026 대학 등록금 모션그래픽 교육용 오답 퀴즈.mp4",
    title: "2025–2026 대학 등록금 모션그래픽 교육용 오답 퀴즈",
    format: "video",
    note: "영상 끝에 한국어 욕설 한 번과 오답·정답 비교 장면이 포함되어 있습니다.",
  },
};

const tabs = [...document.querySelectorAll("[role='tab']")];
const mediaPanel = $("media-panel");
function selectMedia(button) {
  const item = media[button.id];
  if (mediaPanel.getAttribute("aria-labelledby") === button.id && mediaPanel.childElementCount) return;
  mediaPanel.querySelector("video")?.pause();
  mediaPanel.replaceChildren();
  for (const tab of tabs) {
    tab.setAttribute("aria-selected", String(tab === button));
    tab.tabIndex = tab === button ? 0 : -1;
  }
  const url = encodeURI(item.file);
  $("media-link").href = url;
  $("media-link").setAttribute("aria-label", item.title + " 새 탭에서 열기");
  mediaPanel.setAttribute("aria-labelledby", button.id);
  if (item.note) mediaPanel.append(element("p", "media-note", item.note));
  if (item.format === "pdf") {
    const frame = element("iframe");
    frame.title = item.title;
    frame.src = url + "#view=FitH";
    mediaPanel.append(frame);
  } else {
    const player = element("video");
    player.controls = true;
    player.playsInline = true;
    player.preload = "metadata";
    player.setAttribute("aria-label", item.title);
    player.src = url;
    mediaPanel.append(player);
  }
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectMedia(tab));
  tab.addEventListener("keydown", (event) => {
    const last = tabs.length - 1;
    const positions = {ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index + last) % tabs.length, Home: 0, End: last};
    if (!(event.key in positions)) return;
    event.preventDefault();
    const next = tabs[positions[event.key]];
    selectMedia(next);
    next.focus();
  });
});
selectMedia(tabs[0]);
