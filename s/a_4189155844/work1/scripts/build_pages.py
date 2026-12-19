"""Stage the dashboard and the downloads linked from it for GitHub Pages."""

import argparse
from pathlib import Path
from shutil import copy2


ROOT = Path(__file__).resolve().parents[1]
DASHBOARD = ROOT / "dashboard"
ASSETS = ("styles.css", "app.js", "tuition-data.js", "powder.webp")
DOWNLOADS = (
    Path("data/2025.xlsx"),
    Path("data/2026.xlsx"),
    Path("output/pdf/2025-2026 대학 등록금 시각화 보고서.pdf"),
)


def build(destination: Path) -> None:
    destination.mkdir(parents=True, exist_ok=True)
    for filename in ASSETS:
        copy2(DASHBOARD / filename, destination / filename)

    html = (DASHBOARD / "index.html").read_text(encoding="utf-8")
    for download in DOWNLOADS:
        relative_path = download.as_posix()
        original_link = f'href="../{relative_path}"'
        if original_link not in html:
            raise ValueError(f"Missing dashboard link to {relative_path}")
        html = html.replace(original_link, f'href="{relative_path}"')
        target = destination / download
        target.parent.mkdir(parents=True, exist_ok=True)
        copy2(ROOT / download, target)

    (destination / "index.html").write_text(html, encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path, help="Directory for the static site")
    build(parser.parse_args().destination)
