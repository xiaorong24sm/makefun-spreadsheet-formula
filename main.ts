// One Spreadsheet Formula That Saves an Hour.
//
// The hour nobody bills for is the Monday ledger scan: eyes down a
// thousand rows, hunting who is overdue, copying names into a chase
// list that is stale before lunch. One spill formula does the scan.
// FILTER keeps only rows that are unpaid and past due, SORT puts the
// oldest debt first, and the list rebuilds itself as payments land.
//
// What earlier formula fields taught, applied here: name the tool in
// the title, lock every column letter and range, mirror the formula
// with a worked example whose rows each prove one rule, and spend
// the remaining characters on the errors a real user will hit.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The deliverable, assembled from named parts so each part can be
// audited on its own before the whole entry is measured.
const formulaLine =
  'FORMULA (Excel 365): =SORT(FILTER(A2:D1000,' +
  '(D2:D1000<TODAY())*(C2:C1000>0)*(A2:A1000<>""),' +
  '"All clear - nobody owes you"),4,1)';

const tableLines: string[] = [
  "TABLE (Client | Invoice | Amount | Due):",
  "Acme Ltd | INV-104 | 1250 | 2026-12-01",
  "Beta Co | INV-105 | 0 | 2026-11-20",
  "Coral Shop | INV-106 | 480 | 2026-12-10",
  "Delta Gym | INV-107 | 300 | 2027-01-05",
];

const resultLine =
  "Paste it in F2: it spills only unpaid, overdue rows, oldest due " +
  "first - Acme, then Coral. Beta (paid, 0) and Delta (not due yet) " +
  "vanish on their own, and the list rebuilds as payments land.";

const useLine =
  "USE IT: every Monday instead of scanning the ledger by eye. " +
  "Set 1000 to your last row + 500 so new invoices are caught " +
  "before you remember to extend the range.";

const errorLine =
  "ERRORS: #SPILL! means clear the cells below and right of F2. " +
  "Due dates stored as text never match: retype one real date, " +
  "fill down. Amount typed with a currency symbol counts as text " +
  "and drops out: keep Amount a plain number. #CALC! means a " +
  "column moved: Amount stays in C, Due stays in D.";

const entry: string = [
  formulaLine,
  ...tableLines,
  resultLine,
  useLine,
  errorLine,
].join("\n");

// Draft angles weighed before settling. A formula entry wins when a
// stranger can paste it, see it work on the example, and survive
// the first error without searching anything.
const angles: string[] = [
  "flag duplicates with COUNTIFS: useful, but the payoff is a column of warnings, not a finished list",
  "running balance with SCAN: elegant, yet nobody loses an hour to it every week",
  "overdue chase list with FILTER and SORT: replaces a weekly manual scan and proves itself on four rows",
  "fuzzy lookup with XLOOKUP: saves minutes at lookup time, not an hour of scanning",
];

const weights = {
  replacesWeeklyChore: 5,
  provesItselfOnExample: 4,
  survivesFirstError: 4,
  oneCellOnly: 3,
  needsHelperColumns: -4,
} as const;

function scoreAngle(text: string): number {
  let score = 0;
  if (text.includes("weekly")) score += weights.replacesWeeklyChore;
  if (text.includes("four rows")) score += weights.provesItselfOnExample;
  if (text.includes("FILTER")) score += weights.oneCellOnly;
  if (text.includes("column of warnings")) {
    score += weights.needsHelperColumns;
  }
  if (text.includes("minutes")) score -= 2;
  return score;
}

function pickAngle(): string {
  let best = angles[0];
  for (const angle of angles) {
    if (scoreAngle(angle) > scoreAngle(best)) best = angle;
  }
  return best;
}

// Simulate the spreadsheet logic in plain code. Each example row
// exists to prove one clause of the formula: Acme is overdue and
// unpaid, Beta is overdue but paid down to zero, Coral is overdue
// by less so it sorts second, Delta is unpaid but not yet due.
interface LedgerRow {
  client: string;
  invoice: string;
  amount: number;
  due: string;
}

const ledger: LedgerRow[] = [
  { client: "Acme Ltd", invoice: "INV-104", amount: 1250, due: "2026-12-01" },
  { client: "Beta Co", invoice: "INV-105", amount: 0, due: "2026-11-20" },
  { client: "Coral Shop", invoice: "INV-106", amount: 480, due: "2026-12-10" },
  { client: "Delta Gym", invoice: "INV-107", amount: 300, due: "2027-01-05" },
];

function chaseList(rows: LedgerRow[], today: string): LedgerRow[] {
  return rows
    .filter((row) => row.client !== "")
    .filter((row) => row.amount > 0)
    .filter((row) => row.due < today)
    .sort((a, b) => (a.due < b.due ? -1 : a.due > b.due ? 1 : 0));
}

function auditSimulation(): string[] {
  const notes: string[] = [];
  const list = chaseList(ledger, "2026-12-16");
  const names = list.map((row) => row.client).join(", ");
  if (names !== "Acme Ltd, Coral Shop") {
    notes.push(`simulation gave ${names}, entry promises Acme then Coral`);
  }
  const empty = chaseList([], "2026-12-16");
  if (empty.length !== 0) notes.push("empty ledger must spill nothing");
  const paid = chaseList(
    [{ client: "Beta Co", invoice: "INV-105", amount: 0, due: "2026-11-20" }],
    "2026-12-16",
  );
  if (paid.length !== 0) notes.push("zero amount must drop out");
  return notes;
}

// Audit the entry text itself: every locked part the reader needs
// must be present, and nothing may rely on a second formula.
function auditEntry(text: string): string[] {
  const notes: string[] = [];
  const required: string[] = [
    "=SORT(FILTER(",
    "A2:D1000",
    "D2:D1000<TODAY()",
    "C2:C1000>0",
    "All clear",
    "Excel 365",
    "INV-104",
    "INV-107",
    "F2",
    "#SPILL!",
    "#CALC!",
    "USE IT:",
    "ERRORS:",
  ];
  for (const part of required) {
    if (!text.includes(part)) notes.push(`missing locked part: ${part}`);
  }
  const equals = text.split("=").length - 1;
  if (equals < 1) notes.push("no formula present");
  if (!text.includes("oldest due")) notes.push("sort order not stated");
  if (!text.includes("+ 500")) notes.push("range headroom not stated");
  return notes;
}

function lengthCheck(text: string): string[] {
  const notes: string[] = [];
  const chars = [...text].length;
  if (chars > 1000) notes.push(`over gate: ${chars} characters`);
  if (chars < 700) notes.push(`underfilled: ${chars} characters`);
  const lines = text.split("\n").length;
  if (lines !== 9) notes.push(`expected 9 lines, got ${lines}`);
  return notes;
}

function tableCheck(): string[] {
  const notes: string[] = [];
  for (const row of ledger) {
    const line = tableLines.find((item) => item.includes(row.invoice));
    if (!line) {
      notes.push(`table missing ${row.invoice}`);
      continue;
    }
    if (!line.includes(String(row.amount))) {
      notes.push(`table amount drifted for ${row.invoice}`);
    }
    if (!line.includes(row.due)) {
      notes.push(`table due date drifted for ${row.invoice}`);
    }
  }
  return notes;
}

const audit: string[] = [
  ...auditSimulation(),
  ...auditEntry(entry),
  ...lengthCheck(entry),
  ...tableCheck(),
];
if (!pickAngle().includes("FILTER")) {
  audit.push("chosen angle drifted from the shipped formula");
}
if (audit.length > 0) {
  throw new Error(`entry failed audit: ${audit.join("; ")}`);
}

function checkGate(text: string): void {
  const count = [...text].length;
  if (count < 1 || count > 1000) {
    throw new Error(`entry.txt must hold 1 to 1000 characters, got ${count}`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry.txt must not be only white space");
  }
}

function main(): void {
  checkGate(entry);
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, "entry.txt"), entry, "utf8");
}

main();
