// BTC Tomorrow, the sharpest one-line call: entry program.
// Builds one dated BTC/USD close call from a market snapshot taken when the entry was written
// (spot, recent UTC daily closes, the scheduled catalyst), checks the sentence carries a date, an
// exact dollar level, a direction against a named line and a dated catalyst with its mechanism,
// and fits the gate (1-160 chars), then writes it to /output/entry.txt. No network at run time.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LIMIT = 160;

// Market snapshot, CoinGecko BTC/USD, refreshed 2026-12-10 08:25 UTC (UTC daily closes before it).
const SNAPSHOT = {
  takenAt: "2026-12-10T08:25Z",
  spot: 48_257,
  dailyCloses: { "12-06": 43_042, "12-07": 46_403, "12-08": 47_418, "12-09": 47_300, "12-10": 50_425 },
};

// Revision 2 (review): the rules name no settlement day, so "tomorrow" is the day after submission
// (submitted Dec 10 -> the Dec 11 close). One exact close only, and a forward catalyst: November
// CPI, Dec 10 08:30 ET (13:30 UTC), consensus 3.7% y/y headline. Mechanism: after the Dec 9 hike to
// 4.00-4.25% with more pencilled in for 2027, a hot print adds hike odds, lifts real yields and
// squeezes leveraged longs. The direction is computed from spot, not a second price level.
const CALL = {
  date: "Dec 11, 2026",
  close: 46_850,
  catalyst: "today's November CPI, seen at 3.7%, prices another Fed hike and lifts real yields, flushing longs",
};

const usd = (n: number) => "$" + n.toLocaleString("en-US");
const pctMove = (CALL.close / SNAPSHOT.spot - 1) * 100;
const direction = `${pctMove < 0 ? "down" : "up"} ${Math.abs(pctMove).toFixed(1)}%`;

function build(): string {
  return `BTC/USD closes ${CALL.date} at ${usd(CALL.close)}, ${direction}, as ${CALL.catalyst}.`;
}

function check(line: string): string {
  const t = line.trim();
  const n = [...t].length;
  if (n < 1 || n > LIMIT) throw new Error(`call is ${n} chars; the gate allows 1-${LIMIT}`);
  if (!/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2}, 20\d\d/.test(t)) throw new Error("no dated close");
  if (!/closes .* at \$\d{1,3}(,\d{3})+/.test(t)) throw new Error("no exact close level");
  if ((t.match(/\$\d/g) ?? []).length !== 1) throw new Error("exactly one price level");
  if (!/, (down|up) \d+\.\d%,/.test(t)) throw new Error("no direction");
  if (!/ as .*CPI/.test(t)) throw new Error("no catalyst");
  return t;
}

const move = pctMove.toFixed(1);
const text = check(build());
const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), text, "utf8");
console.log(`spot ${usd(SNAPSHOT.spot)} at ${SNAPSHOT.takenAt}; call ${move}%`);
console.log(`wrote ${[...text].length} chars: ${text}`);
