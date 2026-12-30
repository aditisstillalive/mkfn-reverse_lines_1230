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
const NEWLINE = 10; // LF (0x0A): the only byte that ends a line

function reverseFile(input: string, output: string): void {
  const buf = readFileSync(input);
  const len = buf.length;
  // Output size: every line content plus one LF per line. Existing NLs already
  // terminate their lines; only a file that does not end with NL needs one
  // extra LF (for its last line). An empty input yields an empty output.
  const endsWithNL = len > 0 && buf[len - 1] === NEWLINE;
  const out = Buffer.allocUnsafeSlow(len + (endsWithNL ? 0 : 1));
  let wi = 0; // write cursor into `out`
  let end = len; // exclusive end of the not-yet-emitted prefix bytes[0..end)

  while (end > 0) {
    // Content of the last unprocessed line ends just before a trailing NL
    // (that NL is the line's terminator, never content) or at `end`.
    const contentEnd = buf[end - 1] === NEWLINE ? end - 1 : end;
    // Start of the line: byte after the previous NL, or the file start.
    const nl =
      contentEnd === 0 ? -1 : buf.lastIndexOf(NEWLINE, contentEnd - 1);
    const start = nl === -1 ? 0 : nl + 1;

    buf.copy(out, wi, start, contentEnd);
    wi += contentEnd - start;
    out[wi++] = NEWLINE; // every output line ends with LF
    end = nl === -1 ? 0 : nl + 1; // the consumed NL stays out of the next prefix
  }

  writeFileSync(output, out.subarray(0, wi));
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
