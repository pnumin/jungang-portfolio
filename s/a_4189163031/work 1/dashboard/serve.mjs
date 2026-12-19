import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";

const host = "127.0.0.1";
const port = Number(process.argv[2] ?? 8765);
const knownFiles = [
  ["/dashboard/", "./index.html", "text/html; charset=utf-8"],
  ["/dashboard/index.html", "./index.html", "text/html; charset=utf-8"],
  ["/dashboard/styles.css", "./styles.css", "text/css; charset=utf-8"],
  ["/dashboard/dashboard.js", "./dashboard.js", "text/javascript; charset=utf-8"],
  ["/dashboard/tuition-data.js", "./tuition-data.js", "text/javascript; charset=utf-8"],
  ["/dashboard/video-poster.jpg", "./video-poster.jpg", "image/jpeg"],
  ...Array.from({ length: 5 }, (_, index) => {
    const page = `report-pages/page-${index + 1}.webp`;
    return [`/dashboard/${page}`, `./${page}`, "image/webp"];
  }),
  ["/output/pdf/2025-2026년 대학등록금 시각화 보고서.pdf",
    "../output/pdf/2025-2026년 대학등록금 시각화 보고서.pdf", "application/pdf"],
  ["/output/video/2025-2026년 대학등록금 모션그래픽.mp4",
    "../output/video/2025-2026년 대학등록금 모션그래픽.mp4", "video/mp4"],
];

const routes = new Map(knownFiles.map(([pathname, file, type]) => [
  pathname, { file: new URL(file, import.meta.url), type },
]));

function byteRange(value, size) {
  if (!value) return { start: 0, end: size - 1, partial: false };
  const match = /^bytes=(\d*)-(\d*)$/.exec(value.trim());
  if (!match || (!match[1] && !match[2])) return null;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end) return null;
  return { start, end, partial: true };
}

createServer(async (req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, `http://${host}`).pathname);
  } catch {
    res.writeHead(400).end();
    return;
  }
  if (pathname === "/") {
    res.writeHead(302, { Location: "/dashboard/" }).end();
    return;
  }
  const asset = routes.get(pathname);
  if (!asset) {
    res.writeHead(404).end();
    return;
  }
  try {
    const { size } = await stat(asset.file);
    const part = byteRange(req.headers.range, size);
    if (!part) {
      res.writeHead(416, { "Content-Range": `bytes */${size}` }).end();
      return;
    }
    const { start, end, partial } = part;
    const headers = {
      "Content-Type": asset.type,
      "Content-Length": end - start + 1,
      "Accept-Ranges": "bytes",
    };
    if (partial) headers["Content-Range"] = `bytes ${start}-${end}/${size}`;
    res.writeHead(partial ? 206 : 200, headers);
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    const stream = createReadStream(asset.file, { start, end });
    stream.on("error", () => res.destroy());
    res.on("close", () => stream.destroy());
    stream.pipe(res);
  } catch {
    res.writeHead(404).end();
  }
}).listen(port, host, () => console.log(`http://${host}:${port}/dashboard/`));

