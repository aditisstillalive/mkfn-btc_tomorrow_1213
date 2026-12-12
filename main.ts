// BTC Tomorrow, the sharpest one-line call: entry program.
// Builds one dated BTC/USD close call from a market snapshot taken when the entry was written
// (spot and the scheduled catalyst), checks the sentence carries a date, a lower/higher direction
// against spot, one exact dollar level and a catalyst with its mechanism, and fits the gate
// (1-160 chars), then writes it to /output/entry.txt. No network at run time.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LIMIT = 160;

// Market snapshot, CoinGecko BTC/USD, refreshed 2026-12-12 18:24 UTC (UTC daily closes Dec 10
// $46,900, Dec 11 $46,947; Dec 12 hourly high $48,090). 24 h volume $19.33bn at the snapshot vs
// Dec 11's full-day $27.98bn (window ending 12-12 00:00 UTC): 31% less.
const SNAPSHOT = {
  takenAt: "2026-12-12T18:24Z",
  spot: 47_723,
  volume24hBn: 19.33,
  dec11VolumeBn: 27.98,
};
const volDrop = Math.round((1 - SNAPSHOT.volume24hBn / SNAPSHOT.dec11VolumeBn) * 100);

// Revision 2 (review): the rules name no settlement day, so "tomorrow" is the day after submission
// (submitted Dec 10 -> the Dec 11 close). One exact close only, and a forward catalyst: November
// CPI, Dec 10 08:30 ET (13:30 UTC), consensus 3.7% y/y headline. Mechanism: after the Dec 9 hike to
// 4.00-4.25% with more pencilled in for 2027, a hot print adds hike odds, lifts real yields and
// squeezes leveraged longs. The direction is computed from spot, not a second price level.
// Revision 3 (review): "lower"/"higher" before the level instead of a bare % move; the catalyst
// names its own date so the line reads the same on the day it is judged.
// Refresh 2026-12-12 (house bot: name the UTC daily close in the line): submitted Dec 12, so the
// call is the Dec 13 UTC close. Dec 10's CPI printed in line at 3.7% (core 2.9% vs 2.8%), so the
// earlier "tops consensus" no longer holds. Dec 13 is a Sunday: no data print, and CME crypto has
// traded 24/7 since May 29, 2026 (no reopen gap). The dated event inside the day is the weekly
// candle close, which the Dec 13 daily close is.
// Revision (re-read brief, criteria 2 and 5): "thin-liquidity bounce" read as mood, so the line now
// carries a flows figure: CoinGecko 24 h volume fell from $32.2bn (Dec 11 00:00 UTC) to $20.2bn at
// the snapshot, 37% less, while price rose. The Fed clause names Dec 9's hike to 4.00-4.25%.
// Revision 4 (review, 18:24Z): the line says "UTC"; the weekly close is no longer its own cause;
// the volume figure is recomputed and anchored to Dec 11; the channel is weekly-close selling. The
// level: a bounce on thin volume that stalls under $48,090 gives all of it back, so the close lands
// just under the Dec 11 close ($46,947) it started from: $46,850, 1.8% under spot.
const CALL = {
  date: "Dec 13, 2026 UTC",
  close: 46_850,
  catalyst: `Dec 12's bounce on ${volDrop}% less volume than Dec 11 stalls, spurring weekly-close selling after Dec 9's Fed hike`,
};

const usd = (n: number) => "$" + n.toLocaleString("en-US");
const direction = CALL.close < SNAPSHOT.spot ? "lower" : "higher";

function build(): string {
  return `BTC/USD closes ${CALL.date} ${direction} at ${usd(CALL.close)} as ${CALL.catalyst}.`;
}

function check(line: string): string {
  const t = line.trim();
  const n = [...t].length;
  if (n < 1 || n > LIMIT) throw new Error(`call is ${n} chars; the gate allows 1-${LIMIT}`);
  if (!/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2}, 20\d\d UTC /.test(t)) throw new Error("no dated UTC close");
  if (!/closes .* (lower|higher) at \$\d{1,3}(,\d{3})+ as /.test(t)) throw new Error("no direction + exact close level");
  if (!t.includes(` ${direction} at `)) throw new Error("direction disagrees with spot");
  if ((t.match(/\$\d/g) ?? []).length !== 1) throw new Error("exactly one price level");
  if (/\b(down|up) \d+(\.\d+)?%/.test(t)) throw new Error("bare % move; use lower/higher");
  // Catalyst: any named event after " as ", then a mechanism clause (", <verb>ing ...").
  if (!/ as \S.*, \w+ing \S.*\.$/.test(t)) throw new Error("no catalyst with mechanism");
  return t;
}

const text = check(build());
const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), text, "utf8");
console.log(`spot ${usd(SNAPSHOT.spot)} at ${SNAPSHOT.takenAt}; call ${direction}`);
console.log(`wrote ${[...text].length} chars: ${text}`);
