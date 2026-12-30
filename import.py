"""Rebuild the offline directory from a supplied companies CSV."""
import csv
from datetime import date
import json
from pathlib import Path
import sys

fields = ("company_number", "name", "old_name", "state", "incorporated",
          "status", "paid_up_capital_inr")
with open(sys.argv[1], encoding="utf-8-sig", newline="") as source:
    records = [{key: row[key].strip() for key in fields}
               for row in csv.DictReader(source)]
seen = set()
for record in records:
    cin = record["company_number"]
    if cin in seen or not cin or not record["name"]:
        raise ValueError(f"Duplicate or missing identifier or name near {cin}")
    seen.add(cin)
    date.fromisoformat(record["incorporated"])
    record["paid_up_capital_inr"] = int(record["paid_up_capital_inr"])
output = Path(__file__).resolve().parents[1] / "dist" / "companies.js"
lines = (json.dumps(record, ensure_ascii=False, separators=(',', ':')) for record in records)
output.write_text("const companies = [\n" + ",\n".join(lines) + "\n];\n", encoding="utf-8")
print(f"Imported {len(seen)} unique records. {sum(bool(r['old_name']) for r in records)} former names.")
