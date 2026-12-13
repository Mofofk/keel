import test from "node:test";
import assert from "node:assert/strict";
import { simulate } from "../src/rating.ts";

const u = x => BigInt(x) * 1_000_000n;
const seed = { returnBps: 400, drawdownBps: 0, cycles: 1, age: 20, late: 0, defaults: 0, collateral: u(200), vault: u(600), outstanding: 0n };

test("v1 score uses integer components; probation limits the 600 vUSD example to 18", () => {
  const r = simulate(seed);
  assert.deepEqual([r.score,r.grade,r.tier,r.cap,r.performance,r.drawdown,r.experience,r.collateral,r.bonus], [52,"BB","B",u(18),24,20,1,6,1]);
});
test("counted cycles lift probation only at the third cycle", () => {
  assert.equal(simulate({...seed,cycles:2}).tier, "B");
  assert.equal(simulate({...seed,cycles:3}).tier, "BBB");
});
test("late penalty removes the bonus; a prior default caps score at 20 and prevents allocation", () => {
  const high = {...seed,returnBps:1000,cycles:10,collateral:u(500),age:25_000};
  assert.equal(simulate(high).score,100);
  const late = simulate({...high,late:1});
  assert.deepEqual([late.score,late.bonus,late.penalty],[82,0,8]);
  const d = simulate({...high,defaults:1});
  assert.deepEqual([d.score,d.tier,d.cap],[20,"C",0n]);
});
test("allocation is bounded by collateral and floors to micro-units", () => {
  const r = simulate({...seed,collateral:u(100),vault:u(1_000_000)});
  assert.equal(r.cap,u(200));
  assert.equal(simulate({...seed,vault:u(600)+34n}).cap,u(18)+1n);
  assert.equal(simulate({...seed,vault:0n}).cap,0n);
});
test("return, drawdown, age and collateral use contract clamps and truncation", () => {
  const r = simulate({...seed,returnBps:-1020,drawdownBps:299,age:4999,outstanding:u(2000)});
  assert.deepEqual([r.performance,r.drawdown,r.experience,r.collateral],[0,19,1,3]);
  assert.equal(simulate({...seed,drawdownBps:3000}).drawdown,0);
});
