"""Refresh the offline dashboard snapshot from the original Excel files."""
import json
from pathlib import Path

from openpyxl import load_workbook


ROOT = Path(__file__).resolve().parent
YEARS = (2025, 2026)


def read_year(year):
    book = load_workbook(ROOT / f"{year}.xlsx", read_only=True, data_only=True)
    try:
        sheet = book["Sheet1"]
        sheet.reset_dimensions()
        records = []
        names = set()
        for source in sheet.iter_rows(min_row=6, max_col=13, values_only=True):
            if str(source[0]) != str(year):
                if any(value is not None for value in source):
                    raise ValueError(f"{year}: unexpected source row {source}")
                continue
            _, _, ownership, region, _, school, tuition, fee, *fields = source
            key = " ".join(school.split())
            if key in names or fee != tuition or any(
                not isinstance(value, (int, float)) or value < 0 for value in [fee, *fields]
            ):
                raise ValueError(f"{year}: unexpected record for {key}")
            names.add(key)
            if region in {"전남", "광주"}:
                region = "전남광주"
            records.append([key, ownership, region, fee, *fields])
        return records
    finally:
        book.close()


if __name__ == "__main__":
    data = {year: read_year(year) for year in YEARS}
    if any(not data[year] for year in YEARS):
        raise ValueError("Both years must have records")
    destination = ROOT / "dashboard" / "tuition-data.js"
    destination.parent.mkdir(exist_ok=True)
    destination.write_text(
        "// Generated from 2025.xlsx and 2026.xlsx by build_dashboard_data.py.\n"
        f"window.tuitionSource = {json.dumps(data, ensure_ascii=False, separators=(',', ':'))};\n",
        encoding="utf-8",
    )
    print(", ".join(f"{year}: {len(data[year])} records" for year in YEARS))
