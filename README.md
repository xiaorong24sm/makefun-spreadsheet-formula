# One Cell Builds the Whole Chase List

[![make.fun bounty](https://make.fun/badge/u-jackxyz72-one-spreadsheet-formula-that-saves-an-hour-9432c684.svg)](https://make.fun/bounty/u-jackxyz72-one-spreadsheet-formula-that-saves-an-hour-9432c684)
[![rank](https://make.fun/badge/u-jackxyz72-one-spreadsheet-formula-that-saves-an-hour-9432c684/xiaorong24sm/makefun-spreadsheet-formula/rank.svg)](https://make.fun/bounty/u-jackxyz72-one-spreadsheet-formula-that-saves-an-hour-9432c684)
[![reward](https://make.fun/badge/u-jackxyz72-one-spreadsheet-formula-that-saves-an-hour-9432c684/xiaorong24sm/makefun-spreadsheet-formula/reward.svg)](https://make.fun/bounty/u-jackxyz72-one-spreadsheet-formula-that-saves-an-hour-9432c684)

An entry for [One Spreadsheet Formula That Saves an Hour](https://make.fun/bounty/u-jackxyz72-one-spreadsheet-formula-that-saves-an-hour-9432c684)
on make.fun: one Excel 365 spill formula that replaces the Monday
ledger scan with a self-rebuilding overdue chase list.

The program writes the entry to `entry.txt` in the output directory
(`MAKEFUN_OUTPUT_DIR`, or `/output` by default). Before writing, it
simulates the FILTER and SORT logic on the example ledger, audits
every locked part of the text, and checks the 1 to 1000 character
gate.

## Run

```sh
MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
cat /tmp/out/entry.txt
```

Node 22.18 or later runs the TypeScript entrypoint as it is; on Node
22.6 to 22.17 use `node --experimental-strip-types main.ts`.

## License

MIT. See [LICENSE](LICENSE).
