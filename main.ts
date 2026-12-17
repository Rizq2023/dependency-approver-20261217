// Just One More Dependency — one line, written to the harness output dir.
import { mkdirSync, readFileSync, writeFileSync, chmodSync } from "node:fs";
import { join } from "node:path";

const line =
  "I need `approve-deps`: my last dependency promoted itself to reviewer and has approved every install since, including its own update.";

function check(text: string): void {
  if (text.trim() !== text) throw new Error("line has stray whitespace");
  if (text.includes("\n")) throw new Error("entry must be a single line");
  if (text.length < 1 || text.length > 200) {
    throw new Error(`gate is 1-200 characters, got ${text.length}`);
  }
  if (!text.endsWith(".")) throw new Error("the punchline should end the line");
  const ticks = text.split("`").length - 1;
  if (ticks !== 2) throw new Error("package name needs a matched pair of backticks");
  if (/\s{2,}/.test(text)) throw new Error("double space would sag in one read");
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length < 8) throw new Error("too thin to carry a turn");
  const lower = text.toLowerCase();
  for (const needed of ["dependency", "reviewer", "install"]) {
    if (!lower.includes(needed)) throw new Error(`missing texture word: ${needed}`);
  }
}

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR || process.env.ENTRY_OUT || process.cwd();
}

function main(): void {
  check(line);
  const dir = outputDir();
  try {
    mkdirSync(dir, { recursive: true });
  } catch {
    // Directory may already exist in the sandbox; writing is the real test.
  }
  const target = join(dir, "entry.txt");
  writeFileSync(target, line + "\n", "utf8");
  try {
    chmodSync(target, 0o644);
  } catch {
    // Permissions are best-effort on some filesystems.
  }
  const back = readFileSync(target, "utf8").trim();
  if (back !== line) throw new Error("read-back does not match the entry line");
  console.log(`wrote ${line.length} characters to entry.txt`);
}

main();
