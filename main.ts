// mkfn-reverse_lines_1230 — entrypoint: main.ts
// Reverses the lines of a text file, every byte of every line kept as it is.
//
// How it is run (per the bounty rules):
//   node /bot/main.ts
// with the case mounted at /input/<id>.in (or $MAKEFUN_INPUT_DIR) and the
// answer written to /output/<id>.out (or $MAKEFUN_OUTPUT_DIR).
// One run per case; the working directory is not the repository.
//
// Lines are split on LF (0x0A) only. CR, a byte-order mark, combining marks
// and any other byte stay inside their line exactly as they were. A final
// empty element left by a trailing newline is not an extra line. Every
// output line ends with LF, even a line whose input had no final newline.
// An empty input file yields an empty output file.

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const INPUT_DIR = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const LF = '\n';

function reverseFile(input: string, output: string): void {
  const bytes = readFileSync(input);
  let result: Buffer;
  if (bytes.length === 0) {
    result = Buffer.alloc(0);
  } else {
    const lines = bytes.toString('utf8').split(LF);
    if (lines[lines.length - 1] === '') lines.pop();
    lines.reverse();
    result = Buffer.from(lines.join(LF) + LF, 'utf8');
  }
  writeFileSync(output, result);
}

try {
  const names = readdirSync(INPUT_DIR);
  for (const name of names) {
    if (!name.endsWith('.in')) continue;
    const id = name.slice(0, -3);
    reverseFile(`${INPUT_DIR}/${name}`, `${OUTPUT_DIR}/${id}.out`);
  }
} catch (err) {
  console.error(`reverse-lines: ${(err as Error).message}`);
  process.exit(1);
}
