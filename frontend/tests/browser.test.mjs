import assert from "node:assert/strict";
import { once } from "node:events";
import { spawn } from "node:child_process";
import { before, after, test } from "node:test";
import { chromium } from "playwright";
import { createRequire } from "node:module";

const BASE = "http://127.0.0.1:4191/keel/";
const ADDRESS = "g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm";
const emptyVault = { totalAssets: 0, idle: 0, outstanding: 0, available: 0, profit: 0, loss: 0, depositors: 0, valueOf1e9Shares: 1000000 };
const params = { reserveBps: 1000, minCollateral: 100000000, withdrawCooldown: 100, unstakeCooldown: 200, minTerm: 20, maxTerm: 20000 };
const score = { total: 52, grade: "BB", tierGrade: "B", probation: true, performance: 24, drawdown: 20, experience: 1, collateral: 6, bonus: 1, penalty: 0, returnBps: 400, coverageBps: 2000 };
const agent = { id: 1, addr: ADDRESS, name: "Fixture Agent", strategy: "Test fixture", demo: true, defaulted: false, overdue: false, score,
  cap: 18000000, collateral: 200000000, principal: 0, maxDD: 0, pool: 0, premiums: 0, counted: 1, cycles: 1, deployed: 18000000, pnl: 720000, late: 0, defaults: 0, history: [] };
const account = { addr: ADDRESS, balance: 1000000000, faucetNext: 0, agentId: 0, height: 1000, vault: {}, stakes: [] };
let browser, server;
const require = createRequire(import.meta.url);
before(async () => {
  server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "preview", "--host", "127.0.0.1", "--port", "4191", "--strictPort"], { stdio: ["ignore", "pipe", "inherit"] });
  const ready = AbortSignal.timeout(10000);
  for (;;) {
    if (ready.aborted || server.exitCode !== null) throw new Error("Preview server failed");
    if ((await fetch(BASE).catch(() => null))?.ok) break;
    await new Promise(r => setTimeout(r, 100));
  }
  browser = await chromium.launch({ executablePath: process.env.KEEL_CHROMIUM || undefined, args: ["--no-sandbox"] });
});

after(async () => {
  try { await browser?.close(); }
  finally { if (server?.exitCode === null) { const done = once(server, "exit"); server.kill(); await done; } }
});

async function fixture(page, options = {}) {
  const state = { height: 1000, realm: ADDRESS, vault: emptyVault, paused: false, params, agents: [], events: [] };
  const running = { fail: false, accountError: false, wrongChain: false, stateCalls: 0, onyx: { ...state, agents: [agent] }, mainnet: {...state,height:2000}, ...options };
  await page.route(/https:\/\/rpc\.(?:onyx\.testnets\.)?gno\.land/, async route => {
    if (running.fail) return route.abort();
    const url = new URL(route.request().url());
    const onyx = url.hostname.startsWith("rpc.onyx.");
    if (url.pathname === "/status") return route.fulfill({ json: {result:{node_info:{network:running.wrongChain ? "other-1" : onyx ? "onyx-1" : "gnoland-1"},sync_info:{catching_up:false,latest_block_time:new Date().toISOString()}}}});
    const data = JSON.parse(route.request().postData()).params.data;
    const expr = Buffer.from(data,"base64").toString();
    if (expr.includes("StateJSON")) running.stateCalls++;
    if (expr.includes("AccountJSON") && running.accountError) return route.abort();
    const answer = expr.includes("StateJSON") ? (onyx ? running.onyx : running.mainnet) : expr.includes("AccountJSON") ? account : (onyx || running.mainnet.agents.length ? agent : null);
    const Data = Buffer.from("(" + JSON.stringify(JSON.stringify(answer)) + " string)").toString("base64");
    await route.fulfill({json:{result:{response:{ResponseBase:{Data}}}}});
  });
  return running;
}

async function open(page, suffix = "") { await page.goto(BASE + suffix); }
async function until(page, status) { await page.locator(`#rpc-status[data-status="${status}"]`).waitFor(); }

test("both production entry points switch network; mainnet is read-only even with an injected wallet", async () => {
  const page = await browser.newPage({ viewport:{width:1280,height:820} });
  try {
    const f = await fixture(page);
    await page.addInitScript(() => { window.adena = new Proxy({}, { get(){ throw Error("Mainnet must never touch the wallet"); } }); });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await open(page,"mainnet/");
    await until(page,"live");
    assert.match(await page.locator("#rpc-status").textContent(), /block 2,000/);
    assert.match(await page.locator("#table").innerText(), /No agents are registered/);
    assert.equal(await page.locator("#wallet,[data-act]").count(),0);
    f.mainnet.agents = [agent];
    await page.getByRole("button",{name:"Refresh data"}).click();
    await page.getByRole("button",{name:"Fixture Agent",exact:true}).click();
    await page.getByRole("dialog").getByRole("heading",{name:/^Fixture Agent/,level:2}).waitFor();
    assert.equal(await page.getByRole("dialog").locator("[data-act]").count(),0);
    await page.keyboard.press("Escape");
    await page.getByRole("navigation",{name:"Network"}).getByRole("link",{name:"Onyx testnet"}).click();
    await until(page,"live");
    assert.match(await page.locator("#rpc-status").textContent(), /block 1,000/);
    assert.equal(await page.getByRole("button",{name:"Connect Adena"}).isVisible(),true);
    assert.deepEqual(errors,[]);
  } finally { await page.close(); }
});

test("snapshot is chain-scoped, survives reload and automatically reconnects", async () => {
  const page = await browser.newPage();
  try {
    const f = await fixture(page);
    await open(page);
    await until(page,"live");
    f.fail = true;
    await page.reload();
    await page.getByText(/RPC unavailable or behind.*Cached block 1,000/).waitFor();
    assert.equal(await page.getByRole("button",{name:"Deposit",exact:true}).last().isDisabled(),true);
    f.fail = false;
    f.onyx.height++;
    await until(page,"live");
    assert.match(await page.locator("#rpc-status").textContent(),/1,001/);
    f.wrongChain = true;
    await open(page,"mainnet/");
    await until(page,"offline");
    assert.match(await page.locator("#stats").innerText(),/No verified snapshot/);
  } finally { await page.close(); }
});

test("phone layout, disclosure route and responsive calculator", async () => {
  const page = await browser.newPage({ viewport:{width:360,height:800}, isMobile:true, hasTouch:true });
  try {
    await fixture(page);
    await open(page,"mainnet/#transparency");
    await until(page,"live");
    assert.equal(await page.getByRole("heading",{name:"Protocol transparency"}).isVisible(),true);
    assert.equal(await page.getByRole("link",{name:"Gnoweb realm"}).getAttribute("href"),`https://gno.land/r/${ADDRESS}/keel/v1`);
    await page.getByRole("link",{name:"Back to dashboard"}).click();
    await page.getByRole("link",{name:"Try the simulator",exact:true}).click();
    assert.match(await page.locator("#sim-output").innerText(),/18 vUSD/);
    await page.getByLabel("Counted cycles").fill("3");
    assert.match(await page.locator("#sim-output").innerText(),/60 vUSD/);
    await page.getByLabel("Defaults",{exact:true}).fill("1");
    assert.match(await page.locator("#sim-output").innerText(),/0 vUSD/);
    await page.getByLabel("Vault assets (vUSD)").fill("-1");
    assert.match(await page.locator("#sim-output").innerText(),/allowed range/);
    await page.getByRole("button",{name:"Reset example"}).click();
    await page.getByText("18 vUSD",{exact:true}).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),true);
  } finally { await page.close(); }
});

test("Onyx wallet flow, draft preservation and wrong-chain guard (wallet stub; no broadcast)", async () => {
  const page = await browser.newPage();
  try {
    const f = await fixture(page);
    await page.addInitScript(address => {
      window.keelTest = { chain: "onyx-1", calls: [] };
      window.adena = {
        AddEstablish: async () => ({status:"success"}),
        GetAccount: async () => ({status:"success",data:{chainId:window.keelTest.chain,address}}),
        DoContract: async request => { window.keelTest.calls.push(request); return {status:"success",data:{hash:"fixture"}}; },
      };
    }, ADDRESS);
    await open(page);
    await until(page,"live");
    await page.getByRole("button",{name:"Connect Adena"}).click();
    await page.getByText("1,000.00", { exact: true }).waitFor();
    await page.locator("#depAmt").fill("42.5");
    f.onyx.vault = {...emptyVault,totalAssets:200000000};
    await page.getByRole("button",{name:"Refresh data"}).click();
    await page.getByText("200.00",{exact:true}).waitFor();
    assert.equal(await page.locator("#depAmt").inputValue(),"42.5");
    await page.evaluate(() => { window.keelTest.chain = "gnoland-1"; });
    await page.locator('button[data-act="deposit"]').click();
    await page.getByText(/wallet network or account changed/i).waitFor();
    assert.equal(await page.evaluate(() => window.keelTest.calls.length),0);
    await page.evaluate(() => { window.keelTest.chain = "onyx-1"; });
    await page.locator('button[data-act="deposit"]').click();
    await page.getByText(/deposit submitted to Adena/i).waitFor();
    assert.deepEqual(await page.evaluate(() => window.keelTest.calls[0].messages[0].value.args),["42500000"]);
    f.accountError = true;
    await page.locator("#retry").click();
    await page.getByText(/Wallet positions are temporarily unavailable/).waitFor();
    assert.match(await page.locator("#rpc-status").textContent(), /RPC online/);
    assert.equal(await page.locator('button[data-act="deposit"]').isDisabled(),true);
  } finally { await page.close(); }
});

test("keyboard drawer traps focus, restores trigger, and public views pass axe WCAG AA rules", async () => {
  const page = await browser.newPage({ viewport:{width:1280,height:850}, reducedMotion:"reduce" });
  try {
    await fixture(page);
    await open(page);
    await until(page,"live");
    const trigger = page.locator(".rt .text-button");
    await trigger.focus();
    await page.keyboard.press("Enter");
    await page.getByRole("dialog").getByRole("heading",{name:/^Fixture Agent/,level:2}).waitFor();
    assert.equal(await page.evaluate(() => document.activeElement.className), "x");
    await page.keyboard.press("Shift+Tab");
    assert.match(await page.evaluate(() => document.activeElement.textContent), /View in gnoweb/);
    await page.keyboard.press("Escape");
    assert.equal(await trigger.evaluate(el => el === document.activeElement),true);
    await page.addScriptTag({path: require.resolve("axe-core/axe.min.js")});
    async function audit() {
      const report = await page.evaluate(() => window.axe.run({runOnly:["wcag2a","wcag2aa","wcag21a","wcag21aa"]}));
      assert.deepEqual(report.violations.map(v => [v.id,v.nodes.map(n=>n.target)]),[]);
    }
    await audit();
    await page.getByRole("link",{name:"Transparency",exact:true}).click();
    await audit();
  } finally { await page.close(); }
});
