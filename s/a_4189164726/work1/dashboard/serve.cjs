// Start a loopback-only server: node dashboard/serve.cjs [port]
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const PDF = "2025-2026 대학 등록금 시각화 보고서.pdf";
const VIDEO = "2025-2026 대학 등록금 모션그래픽.mp4";
const workspace = path.dirname(__dirname);
const routes = new Map([
  ["/", ["dashboard/index.html", "text/html; charset=utf-8"]],
  ["/index.html", ["dashboard/index.html", "text/html; charset=utf-8"]],
  ["/styles.css", ["dashboard/styles.css", "text/css; charset=utf-8"]],
  ["/app.js", ["dashboard/app.js", "text/javascript; charset=utf-8"]],
  ["/tuition-data.js", ["dashboard/tuition-data.js", "text/javascript; charset=utf-8"]],
  ["/video-poster.webp", ["dashboard/video-poster.webp", "image/webp"]],
  [`/output/pdf/${PDF}`, [`output/pdf/${PDF}`, "application/pdf"]],
  [`/output/video/${VIDEO}`, [`output/video/${VIDEO}`, "video/mp4"]],
]);
for (let page = 1; page <= 5; page++) {
  const preview = `pdf-pages/page-${page}.webp`;
  routes.set(`/${preview}`, [`dashboard/${preview}`, "image/webp"]);
}

function byteRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || end >= size) return null;
  return { start, end };
}

const server = http.createServer(async (req, res) => {
  if (!["GET", "HEAD"].includes(req.method)) {
    res.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  let route;
  try {
    route = routes.get(decodeURIComponent(new URL(req.url, "http://127.0.0.1").pathname));
  } catch {
    res.writeHead(400).end();
    return;
  }
  if (!route) {
    res.writeHead(404).end();
    return;
  }
  const file = path.join(workspace, route[0]);
  let size;
  try {
    ({ size } = await fs.promises.stat(file));
  } catch {
    res.writeHead(404).end();
    return;
  }
  const headers = { "Content-Type": route[1], "Accept-Ranges": "bytes", "X-Content-Type-Options": "nosniff" };
  const range = req.headers.range && byteRange(req.headers.range, size);
  if (req.headers.range && !range) {
    res.writeHead(416, { ...headers, "Content-Range": `bytes */${size}` }).end();
    return;
  }
  if (range) {
    headers["Content-Range"] = `bytes ${range.start}-${range.end}/${size}`;
    headers["Content-Length"] = range.end - range.start + 1;
  } else {
    headers["Content-Length"] = size;
  }
  res.writeHead(range ? 206 : 200, headers);
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  const stream = fs.createReadStream(file, range || undefined);
  stream.on("error", () => res.destroy());
  res.on("close", () => stream.destroy());
  stream.pipe(res);
});

server.listen(Number(process.argv[2] || 8766), "127.0.0.1", () =>
  console.log(`Dashboard: http://127.0.0.1:${server.address().port}/`));
