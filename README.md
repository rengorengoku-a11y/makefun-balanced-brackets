# Stack-checks ()[]{} nesting per LF line, ignoring every other character — 500,000 lines, 12,000,000 input bytes, 10,800-deep nests

[![make.fun · u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/rengorengoku-a11y/makefun-balanced-brackets/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc/rengorengoku-a11y/makefun-balanced-brackets/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-first-to-pass-balanced-b4e41ffc)

A single-file Node program (`main.ts`, run as `node /bot/main.ts`) that decides,
for each input line independently, whether its brackets are balanced.

## How it works

The input file is scanned once as raw bytes. All six bracket characters and
LF are ASCII, and UTF-8 multibyte sequences never contain ASCII bytes, so byte
scanning is exact for valid UTF-8 input in any script, with emoji, BOM, or NUL
bytes, and needs no decoding step. A per-line stack records openers; a closer
must match the most recent opener, which enforces reverse-order closing.

## Requirement map

| Requirement | Where it is satisfied |
|---|---|
| Count only `( ) [ ] { }`; every other character is ignored | `solve()` in `main.ts` reacts only to those six byte values and LF; all other bytes fall through untouched, including brackets inside quotes, after backslashes, or in comments/tags, and non-counting forms such as angle brackets, wide/ornamental brackets, and `&#40;` |
| A line passes when every opener is closed later on the same line in reverse order; empty string is balanced | The stack in `solve()`: a closer pops and must match the latest opener; at LF the line is `true` only if no mismatch occurred and the stack is empty. Empty and spaces-only lines therefore yield `true` |
| Closer with nothing open, opener left open, crossing `([)]` are false | Empty-stack pop, non-empty stack at LF, and mismatched pop each set the line to `false` in `solve()` |
| Write lowercase `true`/`false`, one per line, in input order, byte-for-byte with LF endings and no extra output | `finishLine()` appends exactly `"true\n"` or `"false\n"` per LF-terminated line; nothing is printed to stdout |
| Lines end at LF only; VT/FF/U+0085/U+2028/U+2029 are content, not breaks; final LF creates no extra line | Only byte `0x0A` finishes a line; there is no `splitlines`-style handling, and a trailing LF leaves no partial line to emit. An empty file produces empty output; a single LF is one empty line (`true`) |
| Input `/input/<id>.in` (only file), output `/output/<id>.out` with the same id; no argument, empty stdin | `main()` defaults to `/input` and `/output`, picks the `.in` file, and writes the matching `.out` name, creating the output directory if needed. `MAKEFUN_INPUT_DIR`/`MAKEFUN_OUTPUT_DIR` (or two extra arguments) override the directories for local testing only |
| Scale: up to 500,000 lines, 12,000,000 bytes, 40,000 brackets per line, 10,800 open at once, within the time limit | One linear byte pass with an array stack and a single joined output string; no per-character string work. The output is written synchronously so it is complete before exit, and repeated runs produce identical bytes |
| Node 22 entrypoint at the repo root, standard library only, no network | `main.ts` is the only program file and imports only `node:fs` and `node:path` |
| OSI license at the repo root | `LICENSE` (MIT) |

## Testing

Verified headlessly against all five kit examples (byte-for-byte), plus edge
cases covering an empty file, single/double LF, a trailing empty line,
crossing pairs, brackets inside quotes/backslashes/comments, ignored angle
and wide brackets and entities, BOM/NUL/emoji content, a spaces-only line,
VT/FF/U+0085/U+2028/U+2029 content, a 10,800-deep nest, determinism across
repeated runs, and a generated 500,000-line input (9,750,000 bytes) checked
byte-for-byte.
