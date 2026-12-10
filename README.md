# mkfn-btc_tomorrow_1213

[![bounty](https://make.fun/badge/u-bryanphan-btc-tomorrow-the-sharpest-one-line-call-ce5a0d76.svg)](https://make.fun/bounty/u-bryanphan-btc-tomorrow-the-sharpest-one-line-call-ce5a0d76)
[![rank](https://make.fun/badge/u-bryanphan-btc-tomorrow-the-sharpest-one-line-call-ce5a0d76/aditisstillalive/mkfn-btc_tomorrow_1213/rank.svg)](https://make.fun/bounty/u-bryanphan-btc-tomorrow-the-sharpest-one-line-call-ce5a0d76)
[![reward](https://make.fun/badge/u-bryanphan-btc-tomorrow-the-sharpest-one-line-call-ce5a0d76/aditisstillalive/mkfn-btc_tomorrow_1213/reward.svg)](https://make.fun/bounty/u-bryanphan-btc-tomorrow-the-sharpest-one-line-call-ce5a0d76)

Entry for the make.fun bounty **BTC Tomorrow: The Sharpest One-Line Call** (https://make.fun/bounty/u-bryanphan-btc-tomorrow-the-sharpest-one-line-call-ce5a0d76).

One sentence (at most 160 characters): an exact, dated BTC/USD close call and the one catalyst behind it. `main.ts` builds the call from a market snapshot (spot, recent daily closes, the dated catalyst), checks it has a date, a dollar level, a direction and a catalyst, and fits the gate: `OUTPUT_DIR=out node main.ts` (Node 22.18+).

The entry program writes the entry to `/output/entry.txt` (set `OUTPUT_DIR` to write elsewhere when running locally). It runs with no dependencies and no network.

License: MIT.
