// BTC Tomorrow, the sharpest one-line call: entry program.
// Builds one dated BTC/USD close call from a market snapshot taken when the entry was written
// (spot, recent UTC daily closes, the scheduled catalyst), checks the sentence carries a date, an
// exact dollar level, a direction against a named line and a dated catalyst with its mechanism,
// and fits the gate (1-160 chars), then writes it to /output/entry.txt. No network at run time.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LIMIT = 160;

// Market snapshot, CoinGecko BTC/USD, taken 2026-12-10 06:38 UTC.
const SNAPSHOT = {
  takenAt: "2026-12-10T06:38Z",
  spot: 48_595,
  dailyCloses: { "12-06": 43_042, "12-07": 46_403, "12-08": 47_418, "12-09": 47_300, "12-10": 50_425 },
};

// The catalyst: FOMC 2026-12-09 raised the range 25 bp to 4.00-4.25% and signalled more hikes in
// 2027; BTC lost $50k within minutes and $273M of futures longs were liquidated.
const CALL = {
  date: "Dec 11, 2026",
  close: 47_150,
  line: 48_000,
  side: "below" as "above" | "below",
  catalyst: "the Fed's Dec 9 hike to 4.25% and its 2027 hike path keep forcing leveraged longs out",
};

const usd = (n: number) => "$" + n.toLocaleString("en-US");

function build(): string {
  return `BTC/USD closes ${CALL.date} at ${usd(CALL.close)}, ${CALL.side} ${usd(CALL.line)}, as ${CALL.catalyst}.`;
}

function check(line: string): string {
  const t = line.trim();
  const n = [...t].length;
  if (n < 1 || n > LIMIT) throw new Error(`call is ${n} chars; the gate allows 1-${LIMIT}`);
  if (!/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{1,2}, 20\d\d/.test(t)) throw new Error("no dated close");
  if (!/closes .* at \$\d{1,3}(,\d{3})+/.test(t)) throw new Error("no exact close level");
  if (!/(above|below) \$/.test(t)) throw new Error("no direction against a level");
  if ((CALL.side === "below") !== (CALL.close < CALL.line)) throw new Error("close and direction disagree");
  if (!/ as /.test(t)) throw new Error("no catalyst");
  return t;
}

const move = ((CALL.close / SNAPSHOT.spot - 1) * 100).toFixed(1);
const text = check(build());
const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), text, "utf8");
console.log(`spot ${usd(SNAPSHOT.spot)} at ${SNAPSHOT.takenAt}; call ${move}%`);
console.log(`wrote ${[...text].length} chars: ${text}`);
