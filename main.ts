// Cutest Cat Picture Showdown — u-mfnakmal-cutest-cat-picture-showdown-f9f5e429
//
// The entry is one AI-generated picture: a tiny ginger kitten caught
// mid-yawn, wedged snugly into a small cardboard box, in soft warm
// morning light. The picture was generated during the build and ships
// in this repository as cat.png (1024x1024, 440,113 bytes, under the
// 1 MiB gate). This program's only job is to place that picture at
// /output/entry.png, byte-identical, every single run.
//
// The output directory is mounted by the grader, so this program
// creates it if missing and clears only its CONTENTS — it never
// removes the directory itself.

import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const REPO_DIR = dirname(fileURLToPath(import.meta.url));
const SOURCE_IMAGE = join(REPO_DIR, "cat.png");
const OUTPUT_FILE = "entry.png";

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? join(REPO_DIR, "output");
}

function clearContents(dir: string): void {
  for (const entry of readdirSync(dir)) {
    rmSync(join(dir, entry), { recursive: true, force: true });
  }
}

function main(): void {
  const outDir = outputDir();
  mkdirSync(outDir, { recursive: true });
  clearContents(outDir);
  copyFileSync(SOURCE_IMAGE, join(outDir, OUTPUT_FILE));
  console.log(`wrote ${join(outDir, OUTPUT_FILE)}`);
  if (process.argv.includes("--verify")) {
    verify(join(outDir, OUTPUT_FILE));
  }
}

// --verify: read the written file back and check it against the gate —
// a whole PNG, exactly 1024x1024, at most 1,048,576 bytes. Exits 1 on
// any mismatch so a bad output fails loudly instead of silently.
function verify(file: string): void {
  const bytes = readFileSync(file);
  const size = statSync(file).size;
  const isPng =
    bytes.length > 24 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  console.log(`verify: format=${isPng ? "PNG" : "not-PNG"} ${width}x${height} ${size} bytes`);
  if (!isPng || width !== 1024 || height !== 1024 || size > 1048576) {
    console.error("verify: FAILED — output does not meet the gate");
    process.exit(1);
  }
  console.log("verify: OK");
}

main();
