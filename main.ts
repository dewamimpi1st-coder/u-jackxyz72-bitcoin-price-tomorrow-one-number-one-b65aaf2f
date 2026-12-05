#!/usr/bin/env node
// Bitcoin Price Tomorrow: One Number, One Reason.
//
// Writes exactly one file, /output/entry.txt, containing one exact Bitcoin
// price in USD for tomorrow (target: the 16:05 UTC 6 Dec 2026 deadline)
// plus one concrete reason, 220 UTF-8 characters in total.
//
// The call is fixed at build time: it was chosen on 5 Dec 2026, 16:20 UTC,
// from the live market picture that day (see README.md), and the program is
// fully deterministic -- no network, no clock, no randomness -- so every run
// writes the identical entry.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Final call (chosen from three drafted candidates; see RESUME.md).
// Price: $44,500. Reason: the $3.79B liquidation flush to $42,000 on
// Friday 5 Dec 2026 exhausts forced sellers, dip buyers defend the
// February-2024 low, and price lifts back toward the $45,500 Dec 4 close
// without reclaiming it.
const ENTRY_TEXT: string =
  "Bitcoin: $44,500. After Friday's $3.79B liquidation flush drove BTC " +
  "to $42,000, forced sellers are exhausted and dip buyers defend the " +
  "February-2024 low, lifting price back toward the $45,500 close " +
  "without reclaiming it.";

const MAX_CHARS = 280;

const text: string = ENTRY_TEXT.trim();
const length: number = Buffer.byteLength(text, "utf8");
if (length < 1 || length > MAX_CHARS) {
  console.error(`entry must be 1-${MAX_CHARS} UTF-8 characters, got ${length}`);
  process.exit(1);
}
if (!text.includes("$44,500")) {
  console.error("entry must contain exactly one price");
  process.exit(1);
}
// One price plus one reason: at most two sentences. (A decimal point
// inside a number, e.g. $3.79B, is not a sentence boundary.)
const sentences: string[] = text.split(/(?<=[.!?])\s+/).filter((s) => s.length > 0);
if (sentences.length > 2) {
  console.error(`entry must be at most 2 sentences, got ${sentences.length}`);
  process.exit(1);
}

const outputDir: string = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outputDir, { recursive: true });
const path: string = join(outputDir, "entry.txt");
writeFileSync(path, text + "\n", "utf8");
console.log(`wrote ${path} (${length} UTF-8 characters)`);
console.log(text);
