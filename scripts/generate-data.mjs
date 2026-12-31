// Regenerates the deliberately messy, FICTIONAL portfolio files in data/.
// The files are committed; you only need this script if you want to reset them:
//   npm run data:generate
// Every "problem" below is intentional (see "Known data problems" in docs/plan.md).
import ExcelJS from "exceljs";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = (f) => path.join(root, "data", f);
const d = (iso) => new Date(`${iso}T00:00:00Z`);
const FIXED_DATE = d("2026-10-15"); // deterministic workbook metadata

function newWorkbook() {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Dział Inwestycji (fikcyjny)";
  wb.created = FIXED_DATE;
  wb.modified = FIXED_DATE;
  return wb;
}

// ---------------------------------------------------------------------------
// v3 — March 2026. Header in row 1. Mostly clean, a few early problems.
// ---------------------------------------------------------------------------
async function v3() {
  const wb = newWorkbook();
  const ws = wb.addWorksheet("Portfel");
  ws.addRow(["Nr", "Waluta", "Kwota", "Data zakupu", "Kurs zakupu", "Konto", "Uwagi"]);
  const rows = [
    ["P-001", "EUR", 25000, d("2026-01-12"), 4.2711, "Inwestycje-A", ""],
    ["P-002", "USD", 18000, d("2026-01-20"), 3.9874, "Inwestycje-A", ""],
    ["P-003", "CHF", 12000, d("2026-02-03"), 4.4402, "Skarb-B", "zabezpieczenie"],
    ["P-004", "GBP", 8000, d("2026-02-10"), 5.0123, "Skarb-B", ""],
    ["P-005", "JPY", 1500000, d("2026-02-14"), 0.026512, "Inwestycje-A", "pozycja testowa"],
    ["P-006", "EUR", "1 250,50", d("2026-02-20"), "4,2655", "Rezerwa", "wpisane ręcznie"],
    ["P-007", "NOK", 60000, "15.03.2026", 0.3712, "Inwestycje-A", ""],
    ["P-008", "SEK", 45000, d("2026-03-02"), 0.3655, "Rezerwa", ""],
    ["P-008", "SEK", 45000, d("2026-03-02"), 0.3655, "Rezerwa", ""], // exact duplicate
    ["P-009", "CZK", 150000, d("2026-03-05"), 0.1702, "Skarb-B", ""],
    ["P-010", "USD", 5000, d("2026-03-09"), 3.9551, "Rezerwa", ""],
    ["P-011", "HUF", 2500000, d("2026-03-11"), 0.010987, "Inwestycje-A", ""],
    ["P-012", "DKK", 30000, d("2026-03-12"), 0.5711, "Skarb-B", ""],
    ["P-013", "CAD", null, d("2026-03-16"), 2.8456, "Rezerwa", "kwota do uzupełnienia"],
  ];
  rows.forEach((r) => ws.addRow(r));
  ws.getColumn(4).numFmt = "yyyy-mm-dd";
  await wb.xlsx.writeFile(out("portfel_v3.xlsx"));
}

// ---------------------------------------------------------------------------
// v7_FINAL — September 2026. Title row + blank row before the header,
// renamed columns, an extra "Notatki" sheet, many mixed formats.
// ---------------------------------------------------------------------------
async function v7(fileName, variant) {
  const wb = newWorkbook();
  const ws = wb.addWorksheet(variant === "ania" ? "Portfel (2)" : "Portfel");
  ws.addRow([variant === "ania" ? "Portfel walutowy — poprawki Ani, 14.10.2026" : "Portfel walutowy — stan na 30.09.2026"]);
  ws.addRow([]);
  ws.addRow(
    variant === "ania"
      ? ["ID pozycji", "Waluta", "Ilość", "Data transakcji", "Kurs zakupu (PLN)", "Portfel", "Komentarz", "Limit PLN"]
      : ["ID", "Kod waluty", "Ilość", "Data transakcji", "Kurs PLN", "Portfel", "Komentarz", "Limit PLN"],
  );
  let rows = [
    ["P-001", "EUR", 25000, d("2026-01-12"), 4.2711, "Inwestycje-A", "", 150000],
    ["P-002", "usd ", 18000, "2026-01-20", "3,9874", "Inwestycje-A", "", 100000],
    ["P-003", "CHF", 12000, d("2026-02-03"), 4.4402, "Skarb-B", "zabezpieczenie", 60000],
    ["P-004", "GBP", 9500, d("2026-02-10"), 5.0123, "Skarb-B", "dokupione w maju", 60000],
    ["P-005", "JPY", 1500000, 46067, 0.026512, "Inwestycje-A", "data jako liczba", 50000],
    ["P-006", "EURO", "1250,5", "20.02.2026", "4,2655", "Rezerwa", "", 10000],
    ["P-007", "NOK", 60000, "03/15/2026", 0.3712, "Inwestycje-A", "format US", 30000],
    ["P-007", "NOK", 60000, "03/15/2026", 0.3712, "Inwestycje-A", "format US", 30000], // duplicate
    ["P-008", "SEK", 45000, d("2026-03-02"), 0.3655, "Rezerwa", "", 20000],
    ["P-009", "CZK", 150000, d("2026-03-05"), 0.1702, "Skarb-B", "", 30000],
    ["P-010", "USD", 5000, d("2026-03-09"), 3.9551, "Rezerwa", "", null],
    ["P-011", "HUF", 2500000, d("2026-03-11"), 0.010987, "Inwestycje-A", "do sprzedaży", 30000],
    ["P-012", "DKK", 30000, d("2026-03-12"), 0.5711, "Skarb-B", "", 20000],
    ["P-013", "CAD", 7000, d("2026-03-16"), 2.8456, "Rezerwa", "uzupełniona kwota", 25000],
    ["P-014", "XYZ", 10000, d("2026-06-01"), 1.0, "Inwestycje-A", "??? sprawdzić", 15000],
    ["P-015", "AUD", 11000, "2026-06-18", "2,5890", "Inwestycje-A", "", 35000],
    ["P-016", "EUR", 40000, d("2026-07-01"), 4.2504, "Skarb-B", "", 200000],
    ["P-017", "", 3000, d("2026-08-20"), 4.1, "Rezerwa", "brak waluty", null],
    ["P-018", "USD", "12.000,00", "2026-09-05", "3.8612", "Inwestycje-A", "separator tysięcy", 60000],
  ];
  if (variant === "ania") {
    rows = rows
      .filter((r, i) => !(r[0] === "P-011") && !(r[0] === "P-007" && i === 7)) // P-011 sold, duplicate removed
      .map((r) => {
        const c = [...r];
        if (c[0] === "P-003") { c[2] = 15000; c[6] = "zwiększone (Ania)"; }
        if (c[0] === "P-014") { c[1] = "NOK"; c[4] = 0.3801; c[6] = "poprawiona waluta"; }
        if (c[0] === "P-016") { c[4] = "4,2504"; c[7] = 170000; }
        return c;
      });
    rows.push(["P-019", "ZŁ", 50000, "01.10.2026", 1, "Rezerwa", "gotówka w PLN", null]);
    rows.push(["P-020", "CHF", 4000, "2026-10-08", "4,6120", "Skarb-B", "nowa pozycja", 60000]);
    rows.push(["", "GBP", 1000, "2026-10-09", 5.21, "Skarb-B", "brak ID", 60000]);
  }
  rows.forEach((r) => ws.addRow(r));
  ws.getColumn(4).numFmt = "dd.mm.yyyy";
  // P-005: a raw Excel serial typed into a "General" cell (not a formatted date).
  ws.eachRow((row) => {
    if (row.getCell(1).value === "P-005") row.getCell(4).numFmt = "General";
  });

  const notes = wb.addWorksheet("Notatki");
  notes.addRow(["Notatki do arkusza (nie importować)"]);
  notes.addRow(["Kursy zakupu wpisywane ręcznie z potwierdzeń transakcji."]);
  notes.addRow(["Limit PLN = maksymalna dopuszczalna wartość pozycji w PLN."]);
  await wb.xlsx.writeFile(out(fileName));
}

// ---------------------------------------------------------------------------
// CSV export from the (fictional) back-office system, November 2026.
// Semicolon separated, comma decimals, UTF-8 with BOM, CRLF line endings.
// ---------------------------------------------------------------------------
function csv() {
  const header = "id;waluta;kwota;data;kurs_zakupu;portfel;komentarz";
  const rows = [
    "P-001;EUR;25000;2026-01-12;4,2711;Inwestycje-A;",
    "P-002;USD;18000;2026-01-20;3,9874;Inwestycje-A;",
    "P-003;CHF;15000;2026-02-03;4,4402;Skarb-B;",
    "P-004;GBP;9500;2026-02-10;5,0123;Skarb-B;",
    "P-005;JPY;1500000;2026-02-14;0,026512;Inwestycje-A;",
    "P-006;EUR;1250,50;2026-02-20;4,2655;Rezerwa;",
    "P-007;NOK;60000;2026-03-15;0,3712;Inwestycje-A;",
    "P-008;SEK;45000;2026-03-02;0,3655;Rezerwa;",
    "P-009;CZK;150000;2026-03-05;0,1702;Skarb-B;",
    "P-010;USD;5000;2026-03-09;3,9551;Rezerwa;",
    "P-012;DKK;30000;2026-03-12;0,5711;Skarb-B;",
    "P-013;CAD;7000;2026-03-16;2,8456;Rezerwa;",
    "P-014;NOK;10000;2026-06-01;0,3801;Inwestycje-A;",
    "P-015;AUD;11000;2026-06-18;2,5890;Inwestycje-A;",
    "P-016;EUR;40000;2026-07-01;4,2504;Skarb-B;",
    "P-018;USD;12000;2026-09-05;3,8612;Inwestycje-A;",
    "P-019;PLN;50000;2026-10-01;1;Rezerwa;gotówka",
    "P-020;CHF;4000;2026-10-08;4,6120;Skarb-B;",
    "P-021;CHF;-500;2026-11-04;4,7015;Skarb-B;\"częściowa sprzedaż; korekta\"",
    "P-022;;2000;2026-11-05;;Rezerwa;brak waluty i kursu",
    "P-023;usd;3000;05.11.2026;4,1102;Rezerwa;",
  ];
  writeFileSync(out("portfel_export_2026-11.csv"), "\uFEFF" + [header, ...rows].join("\r\n") + "\r\n", "utf8");
}

await v3();
await v7("portfel_v7_FINAL.xlsx", "final");
await v7("portfel_v7_FINAL_poprawki_Ania.xlsx", "ania");
csv();
console.log("Generated fictional data files in data/");
