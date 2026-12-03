// Fastest Top-10 Most Frequent Lines — Node.js 22, single file, stdlib only.
//
// Strategy: read the whole input as a Buffer, scan for LF bytes in one pass,
// count each distinct line (as a latin1 string, so one char == one byte and
// plain `<` compares bytes) in a Map, keep only the best 10 with a tiny
// insertion list, then write the answer as a single latin1 Buffer.
// Empty lines (zero bytes) are not lines and are skipped.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";

const inputDir = "/input";
const outputDir = "/output";

const name: string = readdirSync(inputDir)[0];
const buf: Buffer = readFileSync(inputDir + "/" + name);

const counts = new Map<string, number>();
const LF = 10;
let start = 0;
let idx: number;
while ((idx = buf.indexOf(LF, start)) !== -1) {
  if (idx > start) {
    const line: string = buf.subarray(start, idx).toString("latin1");
    counts.set(line, (counts.get(line) ?? 0) + 1);
  }
  start = idx + 1;
}
if (start < buf.length) {
  const line: string = buf.subarray(start).toString("latin1");
  counts.set(line, (counts.get(line) ?? 0) + 1);
}

// Keep the best 10, sorted best-first. "Better" = higher count, then the
// line that is smaller in byte order (latin1 `<` is byte order).
type Entry = [string, number];
const top: Entry[] = [];
const better = (a: Entry, b: Entry): boolean =>
  a[1] > b[1] || (a[1] === b[1] && a[0] < b[0]);

for (const e of counts) {
  if (top.length < 10) {
    let i = top.length;
    while (i > 0 && better(e, top[i - 1])) i--;
    top.splice(i, 0, e);
  } else if (better(e, top[9])) {
    let i = 9;
    while (i > 0 && better(e, top[i - 1])) i--;
    top.splice(i, 0, e);
    top.pop();
  }
}

let out = "";
for (let i = 0; i < top.length; i++) {
  out += top[i][1] + " " + top[i][0] + "\n";
}

const outName: string = name.endsWith(".in") ? name.slice(0, -3) + ".out" : name + ".out";
mkdirSync(outputDir, { recursive: true });
writeFileSync(outputDir + "/" + outName, Buffer.from(out, "latin1"));
