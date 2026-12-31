---
applyTo: "src/lib/import/**,src/lib/portfolio/**,data/**,scripts/**"
---

# Data import & validation

- Files in `data/` are **read-only inputs** with intentional problems. Fix problems in the importer, never in the files. Regenerate them only with `npm run data:generate`.
- Detect the header row (first row in the first 10 with ≥ 3 known headers) and map column aliases from `docs/plan.md` §3.3 — column names differ between versions.
- Normalise values exactly as in `docs/plan.md` §3.4: Polish decimals (`1 250,50`, `12.000,00`), Excel date cells, Excel serial dates, `DD.MM.YYYY`, US `MM/DD/YYYY`, currency aliases (`EURO`, `ZŁ`), trimming/upper-casing.
- Never throw on a bad row: record an `Issue` (`severity`, `code`, `row`, `field`, `rawValue`, Polish `message`) and continue. Rows with errors are excluded from positions; warnings keep the row.
- Report 1-based row numbers as seen in Excel, so users can find the cell.
- Dates are ISO `YYYY-MM-DD` computed in **UTC** (no time-zone drift).
- Read `.xlsx` with `exceljs` (server-only). Parse the `;` CSV yourself (quotes, BOM, CRLF) — no extra CSV dependency.
- Every rule needs a unit test; the expected findings per file are in `docs/plan.md` §3.5.
