// Balanced brackets checker.
//
// Contract (from competition.yaml):
//   - Input is the only file /input/<id>.in; output is /output/<id>.out.
//   - Count only the six bracket characters ( ) [ ] { }; every other
//     character is ignored, wherever it appears (quotes, backslashes,
//     comments, tags, angle/wide brackets, entities, BOM, NUL, emoji).
//   - A line passes when every bracket opened on that line is closed
//     later on the same line and brackets close in the reverse order
//     they opened; the empty string is balanced.
//   - Write the lowercase word true or false, one per line, in the
//     input line order, each followed by a single LF byte.
//   - Lines end at LF only; every line ends with LF, including the
//     last, and there is no further line after it. VT/FF/U+0085/
//     U+2028/U+2029 are ordinary content, never line breaks.
//
// Implementation notes:
//   - The input is processed as raw bytes. All six bracket characters
//     and LF are ASCII, and UTF-8 multibyte sequences never contain
//     ASCII bytes, so byte scanning is exact for valid UTF-8 input
//     with any scripts, emoji, BOM, or NUL bytes, and needs no decode.
//   - A per-line stack of openers enforces reverse-order closing.
//     A closer with nothing open, a crossing pair such as ([)], or an
//     opener left open at end of line makes that line false.
//   - The file intentionally uses plain JavaScript syntax (no type
//     annotations), so it runs under Node 22 type stripping exactly
//     as written with nothing to transform.
//   - Local testing may override the directories with the environment
//     variables MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR or two extra
//     arguments; with neither present the grader defaults /input and
//     /output are used unchanged.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LF = 0x0a;
const OPEN_PAREN = 0x28; // (
const CLOSE_PAREN = 0x29; // )
const OPEN_BRACKET = 0x5b; // [
const CLOSE_BRACKET = 0x5d; // ]
const OPEN_BRACE = 0x7b; // {
const CLOSE_BRACE = 0x7d; // }

// The stack stores the closer each opener expects, so a closer only
// has to compare against the top of the stack.
const EXPECTED_CLOSER = new Map([
  [OPEN_PAREN, CLOSE_PAREN],
  [OPEN_BRACKET, CLOSE_BRACKET],
  [OPEN_BRACE, CLOSE_BRACE],
]);

function solve(data) {
  if (data.length === 0) {
    // No bytes means no lines, so the output is empty.
    return "";
  }

  const results = [];
  const stack = [];
  let balanced = true;
  let sawByteOnLine = false;

  const finishLine = () => {
    results.push(balanced && stack.length === 0 ? "true\n" : "false\n");
    stack.length = 0;
    balanced = true;
    sawByteOnLine = false;
  };

  for (let i = 0; i < data.length; i++) {
    const byte = data[i];

    if (byte === LF) {
      finishLine();
      continue;
    }
    sawByteOnLine = true;

    if (byte === OPEN_PAREN || byte === OPEN_BRACKET || byte === OPEN_BRACE) {
      if (balanced) stack.push(EXPECTED_CLOSER.get(byte));
    } else if (
      byte === CLOSE_PAREN ||
      byte === CLOSE_BRACKET ||
      byte === CLOSE_BRACE
    ) {
      if (balanced) {
        if (stack.pop() !== byte) {
          balanced = false;
          stack.length = 0;
        }
      }
    }
    // Every other byte is ignored by definition.
  }

  // The contract guarantees a final LF, which already finished the last
  // line above; only a trailing partial line (defensive case) remains.
  if (sawByteOnLine) {
    finishLine();
  }

  return results.join("");
}

function main() {
  const inputDir =
    process.env.MAKEFUN_INPUT_DIR ?? process.argv[2] ?? "/input";
  const outputDir =
    process.env.MAKEFUN_OUTPUT_DIR ?? process.argv[3] ?? "/output";

  const inputName = readdirSync(inputDir)
    .filter((name) => name.endsWith(".in"))
    .sort()[0];
  if (inputName === undefined) {
    throw new Error(`no .in file found in ${inputDir}`);
  }
  const id = inputName.slice(0, -".in".length);

  const data = readFileSync(join(inputDir, inputName));
  const output = solve(data);

  mkdirSync(outputDir, { recursive: true });
  // Synchronous write: the file is complete before the process exits.
  writeFileSync(join(outputDir, `${id}.out`), output, "utf8");
}

main();
