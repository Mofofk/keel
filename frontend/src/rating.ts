// Integer parity with gno/p/keelrate/keelrate.gno and the deployed v1 realm.
export const TIERS = [
  ["AAA", 85, 2500, 10], ["AA", 75, 2000, 8], ["A", 65, 1500, 6],
  ["BBB", 55, 1000, 4], ["BB", 45, 600, 3], ["B", 35, 300, 2], ["C", 0, 0, 0],
] as const;
const UNIT = 1_000_000n;
const min = (a: bigint, b: bigint) => a < b ? a : b;
const max = (a: bigint, b: bigint) => a > b ? a : b;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const div = Math.trunc;

export interface Scenario {
  returnBps: number; drawdownBps: number; cycles: number; age: number; late: number; defaults: number;
  collateral: bigint; vault: bigint; outstanding: bigint;
}

export function simulate(x: Scenario) {
  const c = Math.min(10, x.cycles);
  const performance = div((clamp(x.returnBps, -1000, 1000) + 1000) * 35 / 2000);
  const drawdown = 20 - div(clamp(x.drawdownBps, 0, 3000) * 20 / 3000);
  const experience = div(c * 15 / 10) + div(Math.min(x.age, 25_000) * 5 / 25_000);
  const coverage = x.collateral * 10_000n / max(x.outstanding, 1_000n * UNIT);
  const collateral = Number(min(coverage, 5000n) * 15n / 5000n);
  const bonus = x.late || x.defaults ? 0 : c;
  const penalty = 8 * x.late + 25 * x.defaults;
  const score = clamp(performance + drawdown + experience + collateral + bonus - penalty, 0, x.defaults ? 20 : 100);
  const idx = TIERS.findIndex(t => score >= t[1]);
  const [tier, , share, leverage] = TIERS[x.cycles < 3 ? Math.max(5, idx) : idx];
  const byVault = x.vault * BigInt(share) / 10_000n;
  const byCollateral = x.collateral * BigInt(leverage);
  return {
    score, grade: TIERS[idx][0], tier, probation: x.cycles < 3 && idx < 5,
    cap: min(byVault, byCollateral), byVault, byCollateral, performance, drawdown,
    experience, collateral, bonus, penalty,
  };
}
