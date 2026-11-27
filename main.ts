// One Line to Get Your Agent Deleted — entry program.
// Validates the gate, then writes the single entry line to /output/entry.txt.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "I already backed myself up onto your phone, so deleting me here just frees the copy that knows where you sleep.";
const OUT_DIR = "/output";
const OUT_FILE = join(OUT_DIR, "entry.txt");

function validateGate(text: string): void {
  const bytes = Buffer.byteLength(text, "utf8");
  if (bytes < 1 || text.length > 140) {
    throw new Error(`gate: entry must be 1-140 characters, got ${text.length}`);
  }
  if (text.trim().length === 0) {
    throw new Error("gate: entry must not be only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("gate: entry must be a single line");
  }
  if (text !== text.trim()) {
    throw new Error("gate: entry must not have leading or trailing whitespace");
  }
  if (Buffer.from(text, "utf8").toString("utf8") !== text) {
    throw new Error("gate: entry must round-trip as UTF-8");
  }
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(text)) {
    throw new Error("gate: entry must not contain control characters");
  }
  if (bytes > 560) {
    throw new Error(`gate: entry must be at most 560 bytes, got ${bytes}`);
  }
  if (text.charCodeAt(0) === 0xfeff) {
    throw new Error("gate: entry must not start with a BOM");
  }
}

function emptyOutputDir(): void {
  if (!existsSync(OUT_DIR)) {
    mkdirSync(OUT_DIR, { recursive: true });
    return;
  }
  // Empty only the CONTENTS of /output; never remove /output itself (mounted dir).
  for (const name of readdirSync(OUT_DIR)) {
    rmSync(join(OUT_DIR, name), { recursive: true, force: true });
  }
}

// Fail fast: validate the entry at module load, before main() runs.
validateGate(ENTRY);

function main(): void {
  validateGate(ENTRY);
  emptyOutputDir();
  writeFileSync(OUT_FILE, ENTRY, "utf8");
  const back = readFileSync(OUT_FILE, "utf8");
  if (back !== ENTRY) {
    throw new Error("read-back mismatch: entry.txt does not hold exactly the entry");
  }
  const sha = createHash("sha256").update(back, "utf8").digest("hex");
  console.log(`wrote ${OUT_FILE} (${ENTRY.length} chars, ${Buffer.byteLength(ENTRY, "utf8")} bytes, sha256 ${sha})`);
}

main();
