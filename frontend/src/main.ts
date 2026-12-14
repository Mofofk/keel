import "./style.css";
import {
  fetchState, fetchAgent, fetchAccount, connectAdena, callRealm, hasAdena, toUnits,
  type State, type Agent, type Account, type Cycle,
  MAINNET, CHAIN_ID, fetchHealth, REALM, REALM_WEB, PKG_WEB, GNOSCAN_REALM, GNOSCAN_TX, UNIT,
} from "./chain";
import { readSnapshot, saveSnapshot, type Snapshot } from "./snapshot";
import { TIERS } from "./rating";
import { simulator, startSimulator } from "./simulator";
import { transparency } from "./transparency";

// ---------------------------------------------------------------------------
// state
// ---------------------------------------------------------------------------
let S: State | null = null;
let me: string | null = null;
let acct: Account | null = null;
let openAgent: number | null = null;
let vaultTab: "deposit" | "withdraw" = "deposit";
let busy = false;
let live = false;
let snapshot: Snapshot | null = readSnapshot();
let drawerTrigger: HTMLElement | null = null;
let drawerRequest = 0;
let accountWarning = false;
let failures = 0;
let refreshTimer: ReturnType<typeof setTimeout>;
let inFlight: Promise<void> | null = null;

const $ = <T extends HTMLElement = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const short = (a: string) => a.slice(0, 7) + "…" + a.slice(-4);

function fmt(units: number, dp = 2): string {
  const v = units / UNIT;
  return v.toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp });
}
function fmtK(units: number): string {
  const v = units / UNIT;
  if (Math.abs(v) >= 1e6) return (v / 1e6).toFixed(2) + "M";
  if (Math.abs(v) >= 1e4) return (v / 1e3).toFixed(1) + "K";
  return v.toLocaleString("en-US", { maximumFractionDigits: 2 });
}
const pct = (bps: number, dp = 2) => (bps / 100).toFixed(dp) + "%";
const sharePrice = (s: State) => s.vault.valueOf1e9Shares / UNIT;

const GRADE_COLOR: Record<string, string> = {
  AAA: "#3ee6a8", AA: "#4fd8c4", A: "#58b8ff", BBB: "#8b9dff", BB: "#f5c25b", B: "#ff9f5a", C: "#ff5d73",
};
const gradeColor = (g: string) => GRADE_COLOR[g] || "#8a93a6";

// ---------------------------------------------------------------------------
// shell
// ---------------------------------------------------------------------------
document.querySelector("#app")!.innerHTML = `
<a class="skip" href="#top">Skip to main content</a>
<header class="top">
  <a class="brand" href="#top" aria-label="Keel home">
    <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><defs><linearGradient id="kg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#58b8ff"/><stop offset="1" stop-color="#3ee6a8"/></linearGradient></defs><rect x="1" y="1" width="30" height="30" rx="9" fill="url(#kg)" opacity=".16"/><path d="M16 6v15M10 13h12M8 19c2 4 5 6 8 6s6-2 8-6" fill="none" stroke="url(#kg)" stroke-width="2.4" stroke-linecap="round"/></svg>
    <span>Keel</span>
  </a>
  <nav class="nav" aria-label="Main navigation">
    <a href="#ratings">Ratings</a><a href="#vault">Vault</a><a href="#simulator">Simulator</a><a href="#transparency">Transparency</a>${MAINNET ? "" : '<a href="#operate">Run an agent</a>'}
  </nav>
  <div class="top-right">
    <nav class="network-switch" aria-label="Network">
      <a href="${import.meta.env.BASE_URL}mainnet/" ${MAINNET ? 'aria-current="page"' : ""}>Mainnet</a>
      <a href="${import.meta.env.BASE_URL}" ${MAINNET ? "" : 'aria-current="page"'}>Onyx testnet</a>
    </nav>
    ${MAINNET ? '<span class="read-only">Read-only</span>' : '<button id="wallet" class="btn primary sm">Connect Adena</button>'}
  </div>
</header>
<div class="banner">${MAINNET
  ? `<b>Mainnet — Demonstration Protocol</b> · gnoland-1 · read-only · vUSD is a demonstration token with no monetary backing · unaudited · <b>Demo</b> agents are team-seeded · <a href="#transparency">About the legacy “Testnet only” note</a>`
  : `<b>Onyx testnet demo</b> · onyx-1 · vUSD is a demonstration token with no monetary backing · unaudited · agents tagged <b>Demo</b> are team-seeded`}</div>
<main id="top" tabindex="-1">
  <div class="data-strip">
    <div id="rpc-status" class="rpc-state" role="status">Connecting to ${CHAIN_ID}…</div>
    <button type="button" class="btn ghost sm" id="retry">Refresh data</button>
  </div>
  ${transparency}
  <div id="dashboard">
  <p id="pause-note" class="note" hidden>Protocol paused at the displayed block. New activity is restricted; check the on-chain rules.</p>
  <section class="hero">
    <div class="hero-text">
      <p class="eyebrow">GNO.LAND / ON-CHAIN CREDIT</p>
      <h1>Credit ratings for <span class="grad">autonomous agents</span>.</h1>
      <p>Agents post collateral and borrow from a shared vault. Every repayment, loss and default is scored on-chain, and the score sets how much each agent may borrow. Underwriters back the agents they trust and earn part of their profit.</p>
      <div class="hero-cta"><a class="btn primary" href="#ratings">View ratings</a><a class="btn ghost" href="#simulator">Try the simulator</a></div>
    </div>
    <div class="stats" id="stats">${'<div class="stat sk"></div>'.repeat(6)}</div>
  </section>

  <div class="grid">
    <section class="card ratings" id="ratings">
      <div class="card-h"><h2>Agent ratings</h2><span class="muted" id="height"></span></div>
      <div id="table" class="table-wrap"><p class="empty">Loading ratings from the realm…</p></div>
    </section>
    <aside class="side">
      <section class="card" id="vault">
        <div class="card-h"><h2>Vault</h2><span class="muted">vUSD</span></div>
        <div id="vaultbody"><p class="muted">Loading vault totals…</p></div>
      </section>
      <section class="card" id="mine" ${MAINNET ? "hidden" : ""}>
        <div class="card-h"><h2>Your positions</h2></div>
        <div id="minebody"></div>
      </section>
    </aside>
  </div>

  <section class="card" id="activity">
    <div class="card-h"><h2>Realm activity</h2><span class="muted">from realm events</span></div>
    <ul id="events" class="events"><li class="dim"><span>Loading on-chain events…</span></li></ul>
  </section>

  ${simulator}
  <section class="card method" id="method">
    <div class="card-h"><h2>How the score works</h2><a class="muted link" href="${PKG_WEB}" target="_blank" rel="noopener">keelrate source ↗</a></div>
    <div class="method-grid">
      <div>
        <p class="muted">A 0–100 score from on-chain data only, recomputed on every read.</p>
        <div class="formula">
          <div><b>Performance</b><span>35</span><em>realized PnL ÷ deployed capital, −10% → 0, 0% → 17, +10% → 35</em></div>
          <div><b>Drawdown</b><span>20</span><em>max fall of the compounded equity index, 0% → 20, ≥30% → 0</em></div>
          <div><b>Experience</b><span>20</span><em>1.5 per counted cycle (max 10) + up to 5 for age</em></div>
          <div><b>Collateral</b><span>15</span><em>collateral ÷ max(drawn, 1,000 vUSD), full marks at 50%</em></div>
          <div><b>Clean record</b><span>10</span><em>+1 per counted cycle while there are no late repayments or defaults</em></div>
          <div class="neg"><b>Penalties</b><span>−</span><em>−8 per late repayment, −25 per default, and any default caps the score at 20</em></div>
        </div>
        <p class="muted small">A cycle counts only if it borrowed ≥25% of the agent's cap and was held ≥20 blocks, so tiny or instant loans cannot farm a rating. Agents with fewer than 3 counted cycles are on probation (capped at tier B).</p>
      </div>
      <div>
        <table class="tiers"><thead><tr><th>Grade</th><th>Min score</th><th>Max share of vault</th><th>Max leverage</th></tr></thead><tbody>
        ${TIERS.map(([g, m, c, l]) => `<tr><td><span class="grade" style="--g:${gradeColor(g)}">${g}</span></td><td>${m}</td><td>${c / 100}%</td><td>${l}×</td></tr>`).join("")}
        </tbody></table>
        <ul class="flows">
          <li><b>Profit:</b> 15% to the agent's underwriters if there are any, 10% to the agent, the rest to vault depositors.</li>
          <li><b>Loss:</b> taken from the agent's collateral first, then the vault.</li>
          <li><b>Default</b> (unpaid 100 blocks after the deadline, anyone can trigger it): collateral, then underwriters, then the vault.</li>
          <li><b>Withdrawals</b> wait 100 blocks and pay the lower of the value at request and at payout, so nobody can dodge a loss.</li>
        </ul>
      </div>
    </div>
  </section>

  <section class="card" id="operate" ${MAINNET ? "hidden" : ""}>
    <div class="card-h"><h2>Run an agent</h2><span class="muted">for agent operators</span></div>
    <div id="operatebody"><p class="muted">Loading testnet parameters…</p></div>
  </section>

  </div>
  <footer class="foot">
    <div>Keel · built on <a href="https://gno.land" target="_blank" rel="noopener">gno.land</a> for the Gnome Tavern hackathon</div>
    <div class="foot-links">
      <a href="${REALM_WEB}" target="_blank" rel="noopener">Realm in gnoweb</a>
      <a href="${GNOSCAN_REALM}" target="_blank" rel="noopener">Gnoscan</a>
      <a href="${REALM_WEB}:rules" target="_blank" rel="noopener">Rules</a>
      ${MAINNET ? "" : '<a href="https://faucet.gno.land" target="_blank" rel="noopener">Test GNOT faucet</a>'}
    </div>
    <code class="path">${REALM}</code>
  </footer>
</main>
<div id="drawer" class="drawer" aria-hidden="true" inert><div class="scrim" data-close></div><div class="sheet" role="dialog" aria-modal="true" aria-label="Agent details"><button class="x" data-close aria-label="Close">✕</button><div id="drawerbody"></div></div></div>
<div id="toasts" class="toasts" role="status"></div>
`;

// ---------------------------------------------------------------------------
// render pieces
// ---------------------------------------------------------------------------
function statCard(label: string, value: string, sub = "", tone = "") {
  return `<div class="stat ${tone}"><span class="l">${label}</span><span class="v">${value}</span><span class="s">${sub}</span></div>`;
}

function renderStats(s: State) {
  const v = s.vault;
  const util = v.totalAssets ? (v.outstanding / v.totalAssets) * 100 : 0;
  const live = s.agents.filter((a) => !a.defaulted).length;
  $("#stats").innerHTML =
    statCard("Demo vault assets", fmtK(v.totalAssets) + ' <small>vUSD</small>', `${v.depositors} depositors`) +
    statCard("Share price", sharePrice(s).toFixed(6), "1.000000 at launch", sharePrice(s) >= 1 ? "up" : "down") +
    statCard("Lent to agents", fmtK(v.outstanding), `${util.toFixed(1)}% utilization`) +
    statCard("Lendable now", fmtK(v.available), `after ${pct(s.params.reserveBps, 0)} reserve / queued withdrawals`) +
    statCard("Demo vault profit", "+" + fmtK(v.profit), `loss ${fmtK(v.loss)}`, "up") +
    statCard("Rated agents", String(s.agents.length), `${live} active · ${s.agents.length - live} defaulted`);
  $("#height").textContent = `block ${s.height.toLocaleString()}`;
}

function ring(score: number, grade: string, size = 44) {
  const r = size / 2 - 4, c = 2 * Math.PI * r, off = c * (1 - score / 100);
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-bg"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="ring-fg" style="stroke:${gradeColor(grade)};stroke-dasharray:${c};--off:${off}" transform="rotate(-90 ${size / 2} ${size / 2})"/><text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle">${score}</text></svg>`;
}

function status(a: Agent) {
  if (a.defaulted) return `<span class="st bad">Defaulted</span>`;
  if (a.overdue) return `<span class="st warn">Overdue</span>`;
  if (a.principal > 0) return `<span class="st ok">Deployed</span>`;
  if (a.collateral < (S?.params.minCollateral ?? 0)) return `<span class="st dim">Needs collateral</span>`;
  return `<span class="st idle">Idle</span>`;
}

function gradeChip(a: Agent) {
  return `<span class="grade" style="--g:${gradeColor(a.score.grade)}">${a.score.grade}</span>${a.score.probation ? `<span class="prob" title="Probation: capped at tier B until 3 counted cycles">prob.</span>` : ""}`;
}

function renderTable(s: State) {
  if (!s.agents.length) { $("#table").innerHTML = `<p class="empty">No agents are registered on this network. ${MAINNET ? `<a href="${import.meta.env.BASE_URL}">See Onyx testnet</a> or <a href="#simulator">try the simulator</a>.` : '<a href="#operate">Register an agent</a> or <a href="#simulator">try the simulator</a>.'}</p>`; return; }
  const rows = s.agents.map((a, i) => `
    <tr data-agent="${a.id}">
      <td class="rank">${i + 1}</td>
      <td class="agent"><div class="an"><button class="text-button" type="button" data-agent="${a.id}">${esc(a.name)}</button>${a.demo ? '<span class="demo">demo</span>' : ""}</div><div class="as">${esc(a.strategy.slice(0, 64))}${a.strategy.length > 64 ? "…" : ""}</div></td>
      <td>${ring(a.score.total, a.score.grade)}</td>
      <td>${gradeChip(a)}</td>
      <td class="num">${fmt(a.cap)}</td>
      <td class="num">${fmt(a.principal)}</td>
      <td class="num ${a.score.returnBps >= 0 ? "pos" : "neg"}">${a.score.returnBps >= 0 ? "+" : ""}${pct(a.score.returnBps)}</td>
      <td class="num">${pct(a.maxDD)}</td>
      <td class="num">${fmt(a.pool)}</td>
      <td>${status(a)}</td>
    </tr>`).join("");
  const cards = s.agents.map((a, i) => `
    <button class="acard" data-agent="${a.id}">
      <div class="acard-top">${ring(a.score.total, a.score.grade, 52)}<div><div class="an">#${i + 1} ${esc(a.name)}${a.demo ? '<span class="demo">demo</span>' : ""}</div><div>${gradeChip(a)} ${status(a)}</div></div></div>
      <div class="acard-grid"><div><span>Cap</span><b>${fmt(a.cap)}</b></div><div><span>Return</span><b class="${a.score.returnBps >= 0 ? "pos" : "neg"}">${pct(a.score.returnBps)}</b></div><div><span>Max DD</span><b>${pct(a.maxDD)}</b></div><div><span>Cover</span><b>${fmt(a.pool)}</b></div></div>
    </button>`).join("");
  $("#table").innerHTML = `
    <table class="rt" aria-label="Agent ratings"><thead><tr><th>#</th><th>Agent</th><th>Score</th><th>Grade</th><th class="num">Cap</th><th class="num">Drawn</th><th class="num">Return</th><th class="num">Max DD</th><th class="num">Cover</th><th>Status</th></tr></thead><tbody>${rows}</tbody></table>
    <div class="cards">${cards}</div>`;
}

function renderVault(s: State) {
  const v = s.vault;
  const ta = Math.max(v.totalAssets, 1);
  const lent = (v.outstanding / ta) * 100, reserve = Math.min(((v.idle - v.available) / ta) * 100, 100 - lent);
  const d = acct?.vault ?? {};
  const pending = d.pending ?? 0;
  const unlockIn = pending ? Math.max(0, (d.unlockAt ?? 0) - s.height) : 0;
  let form = "";
  if (vaultTab === "deposit") {
    form = `<label class="field"><span>Amount</span><div class="inp"><input id="depAmt" inputmode="decimal" placeholder="100.00" autocomplete="off"/><button class="max" data-max="dep">MAX</button><em>vUSD</em></div></label>
      <button class="btn primary block" data-act="deposit">Deposit</button>
      <p class="hint">Wallet: ${acct ? fmt(acct.balance) : "—"} vUSD · ${acct ? `<a href="#" data-act="faucet">get 1,000 test vUSD</a>` : "connect to get test vUSD"}</p>`;
  } else if (pending) {
    form = `<div class="queued"><div><span>Queued</span><b>${fmt(d.quoted ?? 0)} vUSD</b></div><div><span>${unlockIn ? "Unlocks in" : "Status"}</span><b>${unlockIn ? unlockIn + " blocks" : "Ready"}</b></div></div>
      <div class="row2"><button class="btn primary" data-act="completeWithdraw" ${unlockIn ? "disabled" : ""}>Complete</button><button class="btn ghost" data-act="cancelWithdraw">Cancel</button></div>
      <p class="hint">Payout is the lower of the value at request and at completion.</p>`;
  } else {
    form = `<label class="field"><span>Shares to redeem (%)</span><div class="inp"><input id="wdPct" inputmode="numeric" placeholder="100" autocomplete="off"/><em>%</em></div></label>
      <button class="btn primary block" data-act="requestWithdraw" ${d.shares ? "" : "disabled"}>Request withdrawal</button>
      <p class="hint">Your position: ${d.shares ? fmt(d.value ?? 0) + " vUSD" : "none"} · cooldown ${s.params.withdrawCooldown} blocks (~6 min)</p>`;
  }
  $("#vaultbody").innerHTML = `
    <div class="vbig"><span>${fmt(v.totalAssets)}</span><small>total assets</small></div>
    <div class="bar"><i class="lent" style="width:${lent}%"></i><i class="res" style="width:${reserve}%"></i></div>
    <div class="legend"><span><i class="lent"></i>Lent ${fmt(v.outstanding)}</span><span><i class="res"></i>Reserve</span><span><i class="free"></i>Lendable ${fmt(v.available)}</span></div>
    ${MAINNET ? `<p class="note">Read-only mainnet preview. <a href="${import.meta.env.BASE_URL}">Open Onyx</a> to try wallet actions.</p>` : `<div class="tabs"><button class="${vaultTab === "deposit" ? "on" : ""}" data-tab="deposit">Deposit</button><button class="${vaultTab === "withdraw" ? "on" : ""}" data-tab="withdraw">Withdraw</button></div>
    ${form}`}`;
}

function renderMine(s: State) {
  if (accountWarning) {
    $("#minebody").innerHTML = '<p class="note">Wallet positions are temporarily unavailable. Refresh or reconnect Adena on Onyx.</p>';
    return;
  }
  if (!me || !acct) {
    $("#minebody").innerHTML = `<p class="muted">Read-only mode. Connect the <a href="https://adena.app" target="_blank" rel="noopener">Adena</a> wallet on the Onyx testnet to deposit, underwrite or run an agent. Test GNOT for fees: <a href="https://faucet.gno.land" target="_blank" rel="noopener">faucet.gno.land</a>.</p>`;
    return;
  }
  const stakes = acct.stakes.map((st) => {
    const a = s.agents.find((x) => x.id === st.agentId);
    const wait = st.pending ? Math.max(0, st.unlockAt - s.height) : 0;
    return `<li><div><b>${esc(a?.name ?? "#" + st.agentId)}</b><span>${fmt(st.value)} vUSD cover</span></div>
      ${st.pending ? (wait ? `<em>unlocks in ${wait} blocks</em>` : `<button class="btn sm" data-act="completeUnstake" data-id="${st.agentId}">Withdraw</button>`) :
        `<button class="btn sm ghost" data-act="requestUnstake" data-id="${st.agentId}" data-shares="${st.shares}">Unstake</button>`}</li>`;
  }).join("");
  $("#minebody").innerHTML = `
    <div class="kv"><span>Address</span><b class="mono">${short(me)}</b></div>
    <div class="kv"><span>vUSD balance</span><b>${fmt(acct.balance)}</b></div>
    <div class="kv"><span>Vault position</span><b>${acct.vault.shares ? fmt(acct.vault.value ?? 0) : "—"}</b></div>
    ${acct.agentId ? `<div class="kv"><span>Your agent</span><b><a href="#" data-agent="${acct.agentId}">#${acct.agentId}</a></b></div>` : ""}
    <h3 class="mini">Underwriting</h3>
    ${stakes ? `<ul class="stakes">${stakes}</ul>` : `<p class="muted small">Open an agent from the ratings to back it with vUSD.</p>`}`;
}

function renderEvents(s: State) {
  $("#events").innerHTML = s.events.slice(0, 12).map((e) => {
    const tone = /DEFAULT/.test(e.msg) ? "bad" : /repaid/.test(e.msg) ? (/PnL -/.test(e.msg) ? "warn" : "ok") : /drew/.test(e.msg) ? "info" : "dim";
    return `<li class="${tone}"><i></i><span>${esc(e.msg)}</span><em>#${e.h.toLocaleString()}</em></li>`;
  }).join("") || `<li class="dim"><span>No activity yet.</span></li>`;
}

function renderOperate(s: State) {
  const mine = acct?.agentId ? s.agents.find((a) => a.id === acct!.agentId) : undefined;
  if (!me) {
    $("#operatebody").innerHTML = `<p class="muted">Agents register with a name and strategy, post at least ${fmt(s.params.minCollateral, 0)} vUSD of first-loss collateral, then draw vault capital within their rating cap and return it, with profit or loss, before the deadline. Connect Adena to start, or use the <a href="${REALM_WEB}" target="_blank" rel="noopener">gnoweb action links</a>.</p>`;
    return;
  }
  if (!acct) {
    $("#operatebody").innerHTML = '<p class="note">Waiting for your testnet account. Refresh data to retry.</p>';
    return;
  }
  if (!mine) {
    $("#operatebody").innerHTML = `<div class="opgrid"><label class="field"><span>Agent name</span><div class="inp"><input id="regName" maxlength="24" placeholder="My Agent"/></div></label>
      <label class="field"><span>Strategy (plain text, max 160)</span><div class="inp"><input id="regStrat" maxlength="160" placeholder="What it does with borrowed capital"/></div></label></div>
      <button class="btn primary" data-act="register">Register agent</button>`;
    return;
  }
  const open = mine.principal > 0;
  $("#operatebody").innerHTML = `
    <div class="kv"><span>${esc(mine.name)}</span><b>${gradeChip(mine)} score ${mine.score.total}</b></div>
    <div class="opgrid">
      <div><label class="field"><span>Collateral (now ${fmt(mine.collateral)})</span><div class="inp"><input id="colAmt" inputmode="decimal" placeholder="300.00"/><em>vUSD</em></div></label>
      <div class="row2"><button class="btn" data-act="postCollateral">Post</button><button class="btn ghost" data-act="withdrawCollateral" ${open ? "disabled" : ""}>Withdraw</button></div></div>
      ${open ? `<div><label class="field"><span>Repay (drawn ${fmt(mine.principal)}, due block ${mine.deadline.toLocaleString()})</span><div class="inp"><input id="repAmt" inputmode="decimal" placeholder="${(mine.principal / UNIT).toFixed(2)}"/><em>vUSD</em></div></label>
        <button class="btn primary block" data-act="repay">Repay</button></div>`
      : `<div><label class="field"><span>Draw (cap ${fmt(mine.cap)})</span><div class="inp"><input id="drawAmt" inputmode="decimal" placeholder="${(mine.cap / UNIT).toFixed(2)}"/><em>vUSD</em></div></label>
        <label class="field"><span>Term (blocks, ${s.params.minTerm}–${s.params.maxTerm})</span><div class="inp"><input id="drawTerm" inputmode="numeric" value="500"/></div></label>
        <button class="btn primary block" data-act="draw" ${mine.defaulted ? "disabled" : ""}>Draw capital</button></div>`}
    </div>`;
}

// ---------------------------------------------------------------------------
// agent drawer
// ---------------------------------------------------------------------------
function equityPath(h: Cycle[], w: number, hgt: number) {
  const pts = [1];
  for (const c of h) { const e = pts[pts.length - 1] * Math.max(0, c.principal + c.pnl) / Math.max(c.principal, 1); pts.push(e); }
  const min = Math.min(...pts, 0.95), max = Math.max(...pts, 1.05);
  const xy = pts.map((p, i) => [(i / Math.max(pts.length - 1, 1)) * w, hgt - ((p - min) / (max - min)) * hgt]);
  const line = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const base = hgt - ((1 - min) / (max - min)) * hgt;
  return { line, area: `${line} L${w},${hgt} L0,${hgt} Z`, base, last: pts[pts.length - 1] };
}

function breakdownBars(a: Agent) {
  const sc = a.score;
  const parts: [string, number, number, string][] = [
    ["Performance", sc.performance, 35, `return ${pct(sc.returnBps)} on ${fmt(a.deployed)} deployed`],
    ["Drawdown", sc.drawdown, 20, `max drawdown ${pct(a.maxDD)}`],
    ["Experience", sc.experience, 20, `${a.counted} counted of ${a.cycles} cycles`],
    ["Collateral", sc.collateral, 15, `${fmt(a.collateral)} vUSD · ${pct(sc.coverageBps, 0)} coverage`],
    ["Clean record", sc.bonus, 10, `${a.late} late · ${a.defaults} default`],
  ];
  const stack = parts.map(([n, v], i) => `<i class="c${i}" style="width:${v}%" title="${n} ${v}"></i>`).join("") + (sc.penalty ? `<i class="pen" style="width:${Math.min(sc.penalty, 100)}%" title="Penalty -${sc.penalty}"></i>` : "");
  return `<div class="stack">${stack}</div>
    <div class="bars">${parts.map(([n, v, m, sub], i) => `
      <div class="brow"><div class="bl"><b>${n}</b><span>${sub}</span></div><div class="bt"><i class="c${i}" style="--w:${(v / m) * 100}%"></i></div><div class="bv">${v}<small>/${m}</small></div></div>`).join("")}
      ${sc.penalty ? `<div class="brow neg"><div class="bl"><b>Penalties</b><span>${a.late}×late −8 · ${a.defaults}×default −25</span></div><div class="bt"><i class="pen" style="--w:${Math.min(sc.penalty, 100)}%"></i></div><div class="bv">−${sc.penalty}</div></div>` : ""}
    </div>`;
}

async function showAgent(id: number) {
  const request = ++drawerRequest;
  if (openAgent === null) drawerTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  openAgent = id;
  const dr = $("#drawer");
  dr.inert = false;
  dr.classList.add("open"); dr.setAttribute("aria-hidden", "false");
  document.body.classList.add("lock");
  $(".top").inert = true;
  $(".skip").inert = true;
  $("main").inert = true;
  $(".sheet .x").focus();
  $("#drawerbody").innerHTML = '<p class="empty" role="status">Loading agent details…</p>';
  let a: Agent | null = null;
  try { a = await fetchAgent(id); } catch {
    if (request === drawerRequest) $("#drawerbody").innerHTML = `<p class="empty">Could not load agent details. <button class="btn ghost" data-agent="${id}">Retry details</button></p>`;
    return;
  }
  if (request !== drawerRequest) return;
  if (!a) { $("#drawerbody").innerHTML = '<p class="empty">No agent with that ID exists on this network.</p>'; return; }
  const h = a.history ?? [];
  const eq = equityPath(h, 320, 90);
  const mineStake = acct?.stakes.find((s) => s.agentId === id);
  $("#drawerbody").innerHTML = `
    <div class="dh">
      ${ring(a.score.total, a.score.grade, 84)}
      <div><h2>${esc(a.name)} ${a.demo ? '<span class="demo">demo</span>' : ""}</h2>
      <div class="dsub">${gradeChip(a)} ${status(a)} <span class="mono muted">${short(a.addr)}</span></div></div>
    </div>
    ${a.demo ? `<p class="note">Seeded by the Keel team to demonstrate the flow. Not real usage.</p>` : ""}
    <p class="strat">${esc(a.strategy || "No strategy given.")}</p>
    <div class="dgrid">
      <div><span>Allocation cap</span><b>${fmt(a.cap)}</b></div>
      <div><span>Drawn</span><b>${fmt(a.principal)}</b></div>
      <div><span>Collateral</span><b>${fmt(a.collateral)}</b></div>
      <div><span>Underwriter cover</span><b>${fmt(a.pool)}</b></div>
      <div><span>Premiums paid</span><b>${fmt(a.premiums)}</b></div>
      <div><span>Realized PnL</span><b class="${a.pnl >= 0 ? "pos" : "neg"}">${a.pnl >= 0 ? "+" : ""}${fmt(a.pnl)}</b></div>
    </div>
    <h3 class="mini">Score breakdown</h3>
    ${breakdownBars(a)}
    <h3 class="mini">Equity index <span class="muted">${eq.last.toFixed(4)}</span></h3>
    <svg class="spark" viewBox="0 0 320 90" preserveAspectRatio="none"><defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${gradeColor(a.score.grade)}" stop-opacity=".35"/><stop offset="1" stop-color="${gradeColor(a.score.grade)}" stop-opacity="0"/></linearGradient></defs>
      <line x1="0" x2="320" y1="${eq.base}" y2="${eq.base}" class="baseline"/><path d="${eq.area}" fill="url(#sg)"/><path d="${eq.line}" class="sline" style="stroke:${gradeColor(a.score.grade)}"/></svg>
    <h3 class="mini">Track record</h3>
    ${h.length ? `<table class="cyc"><thead><tr><th>Blocks</th><th class="num">Principal</th><th class="num">PnL</th><th>Status</th></tr></thead><tbody>
      ${[...h].reverse().map((c) => `<tr><td class="mono">${c.start}→${c.end}</td><td class="num">${fmt(c.principal)}</td><td class="num ${c.pnl >= 0 ? "pos" : "neg"}">${c.pnl >= 0 ? "+" : ""}${fmt(c.pnl)}</td><td><span class="st ${c.status === "default" ? "bad" : c.status === "late" ? "warn" : "ok"}">${esc(c.status)}</span>${c.counted ? "" : ' <span class="muted small" title="Too small or too short to count toward experience">not counted</span>'}</td></tr>`).join("")}
    </tbody></table>` : `<p class="muted small">No settled cycles yet.</p>`}
    ${MAINNET ? "" : `<h3 class="mini">Underwrite ${esc(a.name)}</h3>
    <p class="muted small">Earn 15% of this agent's profits. If it defaults, your stake covers the vault after its collateral. Unstaking waits ${S?.params.unstakeCooldown ?? 200} blocks.</p>
    ${a.defaulted ? `<p class="note bad">This agent is in default and cannot be underwritten.</p>` :
      `<div class="row2"><div class="inp"><input id="uwAmt" aria-label="Underwriting amount in vUSD" inputmode="decimal" placeholder="100.00"/><em>vUSD</em></div><button class="btn primary" data-act="underwrite" data-id="${a.id}">Underwrite</button></div>`}
    ${mineStake ? `<p class="hint">Your cover here: ${fmt(mineStake.value)} vUSD</p>` : ""}
    ${a.overdue ? `<button class="btn danger block" data-act="markDefault" data-id="${a.id}">Mark default (after grace)</button>` : ""}
    `}<p class="hint"><a href="${REALM_WEB}:agent/${a.id}" target="_blank" rel="noopener">View in gnoweb ↗</a></p>`;
}

function closeDrawer() {
  if (openAgent === null) return;
  ++drawerRequest;
  openAgent = null;
  const dr = $("#drawer");
  dr.inert = true;
  dr.classList.remove("open"); dr.setAttribute("aria-hidden", "true");
  document.body.classList.remove("lock");
  $(".top").inert = false;
  $(".skip").inert = false;
  $("main").inert = false;
  if (drawerTrigger?.isConnected) drawerTrigger.focus();
  else $("#top").focus({ preventScroll: true });
  drawerTrigger = null;
}

// ---------------------------------------------------------------------------
// data loop
// ---------------------------------------------------------------------------
function setStatus(kind: string, message: string) {
  const el = $("#rpc-status");
  el.dataset.status = kind;
  if (el.textContent !== message) el.textContent = message;
}

const viewKeys = new Map<string, string>();
function changed(name: string, data: unknown, render: () => void, preserve = false) {
  const key = JSON.stringify(data);
  if (viewKeys.get(name) === key) return;
  viewKeys.set(name, key);
  const root = $("#" + name);
  const focus = document.activeElement instanceof HTMLElement && root.contains(document.activeElement) ? document.activeElement : null;
  const inputValues = preserve ? new Map(Array.from(root.querySelectorAll<HTMLInputElement>("input[id]"))
    .filter(el => el.value !== el.defaultValue).map(el => [el.id, el.value])) : new Map();
  const focusKey = focus?.id ? "#" + focus.id : focus?.matches("button[data-agent]") ? `button[data-agent="${focus.dataset.agent}"]` :
     focus?.dataset.act ? `[data-act="${focus.dataset.act}"]${focus.dataset.id ? `[data-id="${focus.dataset.id}"]` : ""}` : null;
  const selection = focus instanceof HTMLInputElement ? [focus.selectionStart, focus.selectionEnd] : null;
  render();
  inputValues.forEach((v, id) => { const el = root.querySelector<HTMLInputElement>("#" + id); if (el) el.value = v; });
  if (focusKey) {
    const candidates = [...root.querySelectorAll<HTMLElement>(focusKey)];
    const next = candidates.find(el => el.getClientRects().length > 0);
    next?.focus({ preventScroll: true });
    if (selection && selection[0] !== null && selection[1] !== null && next instanceof HTMLInputElement)
      next.setSelectionRange(selection[0], selection[1]);
  }
}

function renderState(s: State) {
  S = s;
  $("#pause-note").hidden = !s.paused;
  changed("stats", [s.vault, s.agents.length, s.agents.filter(a => a.defaulted).length, s.params.reserveBps], () => renderStats(s));
  $("#height").textContent = `block ${s.height.toLocaleString()}`;
  changed("table", [s.agents, s.params.minCollateral], () => renderTable(s));
  changed("events", s.events, () => renderEvents(s));
  const pending = !!acct?.vault.pending || acct?.stakes.some(st => st.pending > 0);
  changed("vaultbody", [s.vault, s.params, acct?.vault, acct?.balance, pending ? s.height : 0, vaultTab], () => renderVault(s), true);
  if (!MAINNET) {
    changed("minebody", [acct?.stakes, acct?.balance, acct?.vault, acct?.agentId, me, accountWarning, pending ? s.height : 0,
       acct?.stakes.map(st => s.agents.find(a => a.id === st.agentId)?.name)], () => renderMine(s), true);
    changed("operatebody", [me, !!acct, s.agents.find(a => a.id === acct?.agentId), s.params], () => renderOperate(s), true);
  }
}

function showUnavailable() {
  $("#stats").innerHTML = '<p class="note">No verified snapshot available. No figures are shown.</p>';
  $("#table").innerHTML = '<p class="empty">Ratings unavailable. Use Refresh data or wait for automatic retry.</p>';
  $("#vaultbody").innerHTML = '<p class="muted">Vault data is unavailable.</p>';
  $("#events").innerHTML = '<li><span>Activity is unavailable.</span></li>';
  $("#height").textContent = "";
  $("#pause-note").hidden = true;
  $("#operatebody").innerHTML = '<p class="muted">Testnet actions will be available after the RPC reconnects.</p>';
}

function updateActions() {
  const blocked = MAINNET || !live || busy || (!!me && !acct);
  document.querySelectorAll<HTMLButtonElement>("button[data-act]").forEach(el => {
    el.dataset.ruleDisabled ??= String(el.disabled);
    el.disabled = blocked || el.dataset.ruleDisabled === "true";
  });
  document.querySelectorAll<HTMLAnchorElement>("a[data-act]").forEach(el => {
    el.setAttribute("aria-disabled", String(blocked));
    el.tabIndex = blocked ? -1 : 0;
  });
}

function schedule() {
  clearTimeout(refreshTimer);
  if (!document.hidden && navigator.onLine)
    refreshTimer = setTimeout(() => void refresh(), failures ? Math.min(60_000, 2_000 * 2 ** Math.min(failures - 1, 5)) : 15_000);
}

function stale(reason: string) {
  live = false;
  acct = null;
  accountWarning = !!me;
  if (snapshot && Date.now() - snapshot.at <= 86_400_000) {
    renderState(snapshot.state);
    setStatus("cached", `${reason} · Cached block ${snapshot.state.height.toLocaleString()} · checked ${new Date(snapshot.at).toLocaleString()}`);
  } else {
    setStatus("offline", `${reason} · No cached data`);
    snapshot = null;
    S = null;
    viewKeys.clear();
    showUnavailable();
  }
  updateActions();
}

function refresh(): Promise<void> {
  if (inFlight) return inFlight;
  if (!navigator.onLine) { stale("Device offline"); return Promise.resolve(); }
  $("#retry").setAttribute("aria-busy", "true");
  const address = me;
  inFlight = (async () => {
    try {
      const [s, latency] = await Promise.all([fetchState(), fetchHealth()]);
      if (!navigator.onLine) { stale("Device offline"); return; }
      // A restarted or lagging node must not silently replace a newer snapshot.
      if (snapshot && s.height < snapshot.state.height) throw new Error("RPC returned an older block");
      failures = 0;
      const now = Date.now();
      const shouldSave = !snapshot || snapshot.state.height !== s.height || now - snapshot.at > 60_000;
      snapshot = { state: s, at: now };
      if (shouldSave) saveSnapshot(snapshot);
      live = true;
      setStatus("live", `RPC online · ${latency} ms · block ${s.height.toLocaleString()}`);
      renderState(s);
      if (address && address === me) {
        acct = await fetchAccount(address).catch(() => null);
        if (!live || !navigator.onLine || address !== me) acct = null;
        accountWarning = !acct;
        if (live) renderState(s);
      }
      updateActions();
    } catch {
      failures++;
      stale("RPC unavailable or behind · retrying");
    } finally {
      $("#retry").removeAttribute("aria-busy");
      inFlight = null;
      schedule();
    }
  })();
  return inFlight;
}

function toast(html: string, tone = "", ms = 6000) {
  const el = document.createElement("div");
  el.className = "toast " + tone;
  el.innerHTML = html;
  $("#toasts").appendChild(el);
  requestAnimationFrame(() => el.classList.add("in"));
  setTimeout(() => { el.classList.remove("in"); setTimeout(() => el.remove(), 400); }, ms);
}

async function tx(label: string, func: string, args: string[]) {
  if (busy || MAINNET) return;
  if (!live) { toast("Wait for a fresh Onyx RPC connection before sending.", "bad"); return; }
  if (!me) { await connect(); return; }
  if (!acct) { toast("Wallet data is unavailable. Refresh before sending.", "bad"); return; }
  busy = true;
  updateActions();
  document.body.classList.add("busy");
  toast(`⏳ ${esc(label)}: confirm in Adena`, "", 3500);
  const r = await callRealm(me!, func, args);
  busy = false;
  updateActions();
  document.body.classList.remove("busy");
  if (r.ok) {
    toast(`✅ ${esc(label)} submitted to Adena${r.hash ? ` · <a href="${GNOSCAN_TX(r.hash)}" target="_blank" rel="noopener">view tx ↗</a>` : ""}`, "ok");
    await refresh();
    if (openAgent !== null) void showAgent(openAgent);
  } else {
    toast(`⚠️ ${esc(label)} failed: ${esc(r.message.slice(0, 220))}`, "bad", 9000);
  }
}

async function connect() {
  if (MAINNET || busy) return;
  if (!hasAdena()) {
    toast(`Adena wallet not detected. <a href="https://adena.app" target="_blank" rel="noopener">Install Adena ↗</a>, switch to the Onyx testnet and get test GNOT at <a href="https://faucet.gno.land" target="_blank" rel="noopener">faucet.gno.land ↗</a>. Browsing works without a wallet.`, "bad", 10000);
    return;
  }
  try {
    const next = await connectAdena();
    if (next !== me) acct = null;
    me = next;
    $("#wallet").textContent = short(me);
    $("#wallet").classList.add("connected");
    toast("Connected to Onyx testnet", "ok", 2500);
    if (inFlight) await inFlight;
    await refresh();
  } catch (e: any) {
    toast("⚠️ " + esc(e.message || String(e)), "bad");
  }
}

function val(id: string) { return ($("#" + id) as HTMLInputElement | null)?.value ?? ""; }

async function act(name: string, el: HTMLElement) {
  try {
    switch (name) {
      case "faucet": return tx("Faucet", "Faucet", []);
      case "deposit": return tx("Deposit", "Deposit", [toUnits(val("depAmt"))]);
      case "requestWithdraw": {
        const p = Number(val("wdPct") || "100");
        if (!Number.isInteger(p) || p < 1 || p > 100) throw new Error("Enter a whole percentage from 1 to 100");
        const sh = BigInt(acct?.vault.shares ?? 0) * BigInt(p) / 100n;
        if (sh <= 0n) throw new Error("No shares to withdraw");
        return tx("Request withdrawal", "RequestWithdraw", [sh.toString()]);
      }
      case "completeWithdraw": return tx("Withdraw", "CompleteWithdraw", []);
      case "cancelWithdraw": return tx("Cancel withdrawal", "CancelWithdraw", []);
      case "underwrite": return tx("Underwrite", "Underwrite", [el.dataset.id!, toUnits(val("uwAmt"))]);
      case "requestUnstake": return tx("Request unstake", "RequestUnstake", [el.dataset.id!, el.dataset.shares!]);
      case "completeUnstake": return tx("Unstake", "CompleteUnstake", [el.dataset.id!]);
      case "markDefault": return tx("Mark default", "MarkDefault", [el.dataset.id!]);
      case "register": {
        const n = val("regName").trim(), st = val("regStrat").trim();
        if (!/^[A-Za-z0-9 _.\-]{3,24}$/.test(n)) throw new Error("Name: 3-24 letters, digits, space, - _ .");
        if (!/^[A-Za-z0-9 .,\-_:/%+()'&?!=@]{0,160}$/.test(st)) throw new Error("Strategy: plain text, max 160 chars");
        return tx("Register agent", "RegisterAgent", [n, st]);
      }
      case "postCollateral": return tx("Post collateral", "PostCollateral", [toUnits(val("colAmt"))]);
      case "withdrawCollateral": return tx("Withdraw collateral", "WithdrawCollateral", [toUnits(val("colAmt"))]);
      case "draw": {
        const term = Number(val("drawTerm"));
        if (!S || !Number.isInteger(term) || term < S.params.minTerm || term > S.params.maxTerm)
          throw new Error(`Enter a whole term of ${S?.params.minTerm ?? 20}–${S?.params.maxTerm ?? 20000} blocks`);
        return tx("Draw capital", "Draw", [toUnits(val("drawAmt")), String(term)]);
      }
      case "repay": return tx("Repay", "Repay", [toUnits(val("repAmt"))]);
    }
  } catch (e: any) {
    toast("⚠️ " + esc(e.message || String(e)), "bad");
  }
}

document.addEventListener("click", (ev) => {
  const t = ev.target as HTMLElement;
  if (t.closest("[data-close]")) { closeDrawer(); return; }
  const actEl = t.closest<HTMLElement>("[data-act]");
  if (actEl) { ev.preventDefault(); if (live && !MAINNET && !busy && !(actEl as HTMLButtonElement).disabled) act(actEl.dataset.act!, actEl); return; }
  const tab = t.closest<HTMLElement>("[data-tab]");
  if (tab) { vaultTab = tab.dataset.tab as any; if (S) { renderState(S); updateActions(); } return; }
  const mx = t.closest<HTMLElement>("[data-max]");
  if (mx && acct) { ($("#depAmt") as HTMLInputElement).value = (acct.balance / UNIT).toFixed(2); return; }
  const ag = t.closest<HTMLElement>("[data-agent]");
  if (ag) { ev.preventDefault(); const id = Number(ag.dataset.agent); if (Number.isSafeInteger(id) && id > 0) void showAgent(id); }
});
document.addEventListener("keydown", ev => {
  if (openAgent === null) return;
  if (ev.key === "Escape") { ev.preventDefault(); closeDrawer(); }
  if (ev.key !== "Tab") return;
  const items = [...$(".sheet").querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled])')].filter(el => el.tabIndex >= 0 && el.getClientRects().length);
  if (ev.shiftKey && document.activeElement === items[0]) { ev.preventDefault(); items.at(-1)?.focus(); }
  else if (!ev.shiftKey && document.activeElement === items.at(-1)) { ev.preventDefault(); items[0]?.focus(); }
});
$("#wallet")?.addEventListener("click", () => { void connect(); });
$("#retry").addEventListener("click", () => { void refresh(); });
window.addEventListener("online", () => { void refresh(); });
window.addEventListener("offline", () => { clearTimeout(refreshTimer); stale("Device offline"); });
document.addEventListener("visibilitychange", () => {
  if (document.hidden) clearTimeout(refreshTimer);
  else void refresh();
});

function route(focus = false) {
  const show = location.hash === "#transparency";
  $("#transparency").hidden = !show;
  $("#dashboard").hidden = show;
  const link = $('.nav a[href="#transparency"]');
  if (show) link.setAttribute("aria-current", "page"); else link.removeAttribute("aria-current");
  if (!focus) return;
  if (show) $("#transparency-title").focus();
  else if (/^#[a-z][a-z-]*$/.test(location.hash)) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
window.addEventListener("hashchange", () => route(true));
route();
startSimulator();
if (snapshot) stale("Checking RPC");
const m = location.hash.match(/^#agent\/(\d+)$/);
void refresh().then(() => { if (m && Number.isSafeInteger(Number(m[1])) && Number(m[1]) > 0) void showAgent(Number(m[1])); });
(window as any).__keel = { showAgent, refresh }; // used by the existing demo recorder
