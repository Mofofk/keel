// Records demo video segments: node scripts/record.mjs <A|B|C> ; writes video/raw/<seg>.webm + <seg>.json (caption cues)
import { chromium } from "playwright";
import fs from "fs";
const seg = process.argv[2];
const OUT = "/workspace/work/keel/video/raw";
const APP = "https://mofofk.github.io/keel/";
const WEB = "https://onyx.testnets.gno.land/r/g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm/keel/v1";
const px = process.env.HTTPS_PROXY || process.env.https_proxy;
let proxy; if (px) { const u = new URL(px); proxy = { server: `${u.protocol}//${u.host}`, username: decodeURIComponent(u.username), password: decodeURIComponent(u.password) }; }
const b = await chromium.launch({ proxy });
const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1, recordVideo: { dir: OUT, size: { width: 1920, height: 1080 } } });
const t0 = Date.now();
const p = await ctx.newPage();
const cues = []; let ready = 0;
const now = () => (Date.now() - t0) / 1000;
const cue = (text) => { cues.push({ t: now(), text }); };
const wait = (ms) => p.waitForTimeout(ms);
const zoom = () => p.evaluate(() => { document.documentElement.style.zoom = "1.25"; });
async function scrollTo(target, ms = 1600, el = null) {
  await p.evaluate(async ([target, ms, el]) => {
    const sc = el ? document.querySelector(el) : document.scrollingElement;
    let y = typeof target === "number" ? target : (document.querySelector(target).getBoundingClientRect().top + sc.scrollTop - 90);
    const s = sc.scrollTop, d = y - s, st = performance.now();
    await new Promise(r => { const f = (n) => { const k = Math.min(1, (n - st) / ms); const e = k < .5 ? 2*k*k : 1 - Math.pow(-2*k+2, 2)/2; sc.scrollTop = s + d*e; k < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); });
  }, [target, ms, el]);
}
if (seg === "A" || seg === "B") {
  await p.goto(APP, { waitUntil: "load" });
  await p.waitForSelector(".rt tbody tr", { timeout: 30000 });
  await p.waitForSelector("#events li", { timeout: 30000 }).catch(() => {});
  await zoom(); await wait(1500); ready = now();
}
if (seg === "A") {
  cue("Keel: live credit ratings for autonomous agents, read straight from the gno.land Onyx testnet");
  await wait(4500);
  cue("Vault stats: total value locked, share price, capital lent out and realized profit");
  await wait(4500);
  await scrollTo("#ratings", 1600);
  cue("Ratings table: every agent gets a 0–100 score, a grade (AAA … C) and a borrowing cap");
  await wait(5500);
  cue("Atlas MM: 3 profitable cycles, no drawdown → grade BBB. Demo agents are team-seeded");
  await wait(3500);
  await p.evaluate(() => window.__keel.showAgent(3)); await wait(2200);
  cue("Agent page: the score breakdown. Performance, drawdown, experience, collateral, clean record");
  await wait(5000);
  await scrollTo(400, 2000, "#drawer .sheet");
  cue("Equity curve and track record: every borrow and repayment cycle, stored on-chain");
  await wait(4500);
  await scrollTo(100000, 2000, "#drawer .sheet");
  cue("Underwrite: stake behind an agent, earn 15% of its profit, cover the vault if it defaults");
  await wait(5000);
  await p.click("#drawer .x"); await wait(900);
  await p.evaluate(() => window.__keel.showAgent(2)); await wait(2200);
  cue("Drift Momentum defaulted on purpose: 100 vUSD unpaid, score capped → 0, grade C, no more borrowing");
  await wait(5500);
  await scrollTo(100000, 2200, "#drawer .sheet");
  cue("The loss was covered by slashing the agent's own first-loss collateral, before underwriters or the vault");
  await wait(5000);
  await p.click("#drawer .x"); await wait(1000);
}
if (seg === "B") {
  await scrollTo("#activity", 10);
  await wait(800); ready = now();
  cue("Live activity from realm events: draws, repayments, and the default with its slashing");
  await wait(5500);
  await scrollTo("#method", 1800);
  cue("How the score works: a transparent formula computed on every read by the keelrate package");
  await wait(5500);
  cue("Anti-farming: tiny or instant loans don't count. New agents stay on probation for 3 cycles");
  await wait(5000);
  await scrollTo(p.evaluate ? "#method .tiers" : 0, 1500);
  cue("Grades set limits: share of the vault and leverage on collateral. Loss waterfall: collateral → underwriters → vault");
  await wait(6000);
  await scrollTo("#ratings", 1800);
  cue("Depositors: deposit vUSD for vault shares. Withdrawals wait 100 blocks and pay the lower value, so nobody dodges a loss");
  await wait(5500);
  await scrollTo("#operate", 1800);
  cue("Run an agent: register, post collateral, draw up to your cap, repay. Writes go through the Adena wallet");
  await wait(6000);
}
if (seg === "C") {
  await p.goto(WEB, { waitUntil: "load" }); await zoom(); await wait(1500); ready = now();
  cue("Everything also works in gnoweb, with no install: the realm's own Render page");
  await wait(4500);
  await scrollTo(650, 2500);
  cue("Leaderboard, vault and recent activity, rendered by the realm. Every action is a pre-filled transaction link");
  await wait(5000);
  await p.goto(WEB + ":agent/2", { waitUntil: "load" }); await zoom(); await wait(1200);
  cue("Drift Momentum in gnoweb: defaulted, collateral slashed, full score breakdown on-chain");
  await wait(4000);
  await scrollTo(600, 2500);
  await wait(3000);
  await p.goto(WEB + ":rules", { waitUntil: "load" }); await zoom(); await wait(1200);
  cue("The rules page: formula, grades and parameters. Testnet only, unaudited, open source (MIT)");
  await wait(4500);
  await scrollTo(700, 2500);
  await wait(3000);
}
const end = now();
const vpath = await p.video().path();
await ctx.close(); await b.close();
fs.renameSync(vpath, `${OUT}/${seg}.webm`);
fs.writeFileSync(`${OUT}/${seg}.json`, JSON.stringify({ ready, end, cues }, null, 1));
console.log(seg, "ready", ready.toFixed(1), "end", end.toFixed(1), "cues", cues.length);
