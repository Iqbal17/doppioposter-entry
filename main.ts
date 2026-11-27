// Doppio poster entry for make.fun (Node 22, standard library only).
//
// The entry is the X post itself: an agent-made poster about Doppio, posted
// publicly with the sponsor's caption and a play code. This program's only
// job is to hand the post's address to the grader: it copies POST.json from
// the repository root into the output directory, byte for byte, and then
// proves the copy landed intact by reading both files back and comparing
// them. It prints nothing on success and fails loudly on anything else,
// so a broken or placeholder-shaped POST.json never slips through silently.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const source = join(BOT_DIR, 'POST.json');
const target = join(OUTPUT_DIR, 'POST.json');

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

// The file must at least be a JSON object naming a post address; anything
// else is not a hand-in, so stop before writing it anywhere.
let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(source, 'utf8'));
} catch (err) {
  fail(`POST.json in ${BOT_DIR} is not readable JSON: ${(err as Error).message}`);
}
if (
  typeof parsed !== 'object' ||
  parsed === null ||
  typeof (parsed as { url?: unknown }).url !== 'string'
) {
  fail(`POST.json in ${BOT_DIR} must be a JSON object with a string "url" field`);
}

mkdirSync(OUTPUT_DIR, { recursive: true });

try {
  copyFileSync(source, target);
} catch (err) {
  fail(`could not copy POST.json from ${source}: ${(err as Error).message}`);
}

// Read-back check: the grader runs this program twice and the two runs must
// write the same bytes, so confirm this run's copy is byte-identical now.
if (!readFileSync(source).equals(readFileSync(target))) {
  fail(`copied POST.json does not match ${source}`);
}
