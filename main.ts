// The One-Sentence Office Joke-Off
// Writes one original office-life joke in exactly one sentence to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt when set), then
// self-checks the output against the competition gate before exiting.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: one sentence. The setup is a mundane office request (a second
// monitor from IT); the turn is the absurd corporate response (a mindfulness
// lecture instead of hardware); the punch is the deadpan acceptance —
// contemplating one spreadsheet at a time, as if that were the fix.
// It is built for the judge's brief: plainly about office life (IT, a
// monitor, a spreadsheet), a setup that pays off in a surprising turn
// rather than a flat punchline, and a premise — wellness talk as a
// substitute for equipment — that is not a stock office cliche.
const ENTRY =
  "I asked IT for a second monitor and got a mindfulness lecture instead, so now I contemplate one spreadsheet at a time.";

// Concrete office-life details the line must carry: a joke about office
// life needs recognisable, specific scenery, not a vague "work is hard".
const OFFICE_MARKERS = [
  "IT", // the department the request went to
  "monitor", // the hardware asked for
  "spreadsheet", // the work being contemplated
];

const TARGET_WORDS = [
  "meeting",
  "call",
  "manager",
  "coworker",
  "inbox",
  "office",
  "stand-up",
  "IT",
  "monitor",
  "spreadsheet",
];

function verifyGate(text: string): string[] {
  const problems: string[] = [];
  const lines = text.split("\n").filter((line) => line.trim().length > 0);

  if (lines.length !== 1) {
    problems.push(`expected exactly 1 non-empty line, got ${lines.length}`);
  }
  if (text.length === 0 || text.trim().length === 0) {
    problems.push("entry is empty or only white space");
  }
  if (text.length < 1 || text.length > 199) {
    problems.push(`entry is ${text.length} characters, outside the 1-199 range`);
  }
  const lower = text.toLowerCase();
  if (!TARGET_WORDS.some((word) => lower.includes(word.toLowerCase()))) {
    problems.push(
      "entry never names office life: no meeting, call, manager, coworker, inbox, office, IT, monitor or spreadsheet",
    );
  }
  // One line means one line: any newline or carriage return inside the text
  // would split it into two lines in the judge's hands.
  if (/[\n\r]/.test(text)) {
    problems.push("entry contains a line break, it must be a single line");
  }
  // A joke that trails off mid-thought has no punch; the line must land
  // with a closing beat.
  if (!/[.!?]$/.test(text.trim())) {
    problems.push("entry does not end with closing punctuation");
  }
  // One sentence means one sentence: a second terminal mark mid-text would
  // make it two sentences in the judge's hands.
  const body = text.trim().replace(/[.!?]$/, "");
  if (/[.!?]/.test(body)) {
    problems.push("entry contains more than one sentence");
  }
  const missing = OFFICE_MARKERS.filter(
    (marker) => !lower.includes(marker.toLowerCase()),
  );
  if (missing.length > 0) {
    problems.push(
      `entry lost its specific office scenery, missing: ${missing.join(", ")}`,
    );
  }
  // A generic complaint ("work is hard") has no joke; require at least two
  // distinct concrete details so the line earns its punch.
  const hits = OFFICE_MARKERS.filter((marker) =>
    lower.includes(marker.toLowerCase()),
  );
  if (hits.length < 2) {
    problems.push("entry carries fewer than 2 specific office details");
  }
  return problems;
}

function main(): void {
  const problems = verifyGate(ENTRY);
  if (problems.length > 0) {
    for (const problem of problems) {
      console.error(`verifyGate: ${problem}`);
    }
    process.exit(1);
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");

  // Read back what was written and confirm it is byte-identical to the
  // entry the gate just approved; a mismatch means the file on disk is
  // not the joke that was checked.
  const written = readFileSync(outPath, "utf8");
  if (written !== ENTRY) {
    console.error("read-back mismatch: entry.txt differs from the entry");
    process.exit(1);
  }
  console.log(`wrote ${ENTRY.length} chars to ${outPath}`);
}

main();
