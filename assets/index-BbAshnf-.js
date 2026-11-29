(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=`onyx-1`,t=`Gno.land Onyx testnet`,n=`https://rpc.onyx.testnets.gno.land:443`,r=`gno.land/r/g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm/keel/v1`,i=`gno.land/p/g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm/keelrate`,a=`https://onyx.testnets.gno.land`,o=a+r.replace(`gno.land`,``),s=a+i.replace(`gno.land`,``),c=`https://gnoscan.io/realms/details?path=${r}&chainId=${e}`,ee=t=>`https://gnoscan.io/transactions/details?txhash=${encodeURIComponent(t)}&chainId=${e}`,l=1e6;function te(e){return btoa(String.fromCharCode(...new TextEncoder().encode(e)))}function ne(e){return new TextDecoder().decode(Uint8Array.from(atob(e),e=>e.charCodeAt(0)))}var re=1;async function u(e,t){let r=await fetch(n,{method:`POST`,headers:{"Content-Type":`text/plain`},body:JSON.stringify({jsonrpc:`2.0`,id:re++,method:`abci_query`,params:{path:e,data:te(t)}})});if(!r.ok)throw Error(`RPC HTTP ${r.status}`);let i=await r.json();if(i.error)throw Error(i.error.message||`RPC error`);let a=i.result?.response?.ResponseBase;if(!a)throw Error(`bad RPC response`);if(a.Error)throw Error((a.Log||`query failed`).split(`
`)[0]);return a.Data?ne(a.Data):``}function d(e){let t=e.match(/^\((".*")\s+string\)\s*$/s);if(!t)throw Error(`unexpected qeval output`);return JSON.parse(t[1].replace(/\\x([0-9a-fA-F]{2})/g,(e,t)=>`\\u00`+t))}async function f(e){return d(await u(`vm/qeval`,`${r}.${e}`))}async function p(){return JSON.parse(await f(`StateJSON()`))}async function m(e){return JSON.parse(await f(`AgentJSON(${e|0})`))}async function h(e){if(!/^g1[0-9a-z]{38}$/.test(e))throw Error(`bad address`);return JSON.parse(await f(`AccountJSON("${e}")`))}function g(e){let t=e.trim().replace(/,/g,``);if(!/^\d+(\.\d{0,6})?$/.test(t))throw Error(`Enter an amount like 125.50`);let[n,r=``]=t.split(`.`),i=(BigInt(n)*1000000n+BigInt((r+`000000`).slice(0,6))).toString();if(i===`0`)throw Error(`Amount must be above zero`);return i}function ie(){return typeof window<`u`&&!!window.adena}async function _(){let r=window.adena;if(!r)throw Error(`Adena wallet not found`);await r.AddEstablish(`Keel`);let i=await r.GetAccount();if(i?.status!==`success`)throw Error(i?.message||`Could not read the Adena account`);if(i.data?.chainId!==`onyx-1`){let a=await r.SwitchNetwork(e).catch(e=>({status:`failure`,message:String(e)}));if(a?.status!==`success`&&(await r.AddNetwork({chainId:e,chainName:t,rpcUrl:n}),a=await r.SwitchNetwork(e),a?.status!==`success`))throw Error(`Please switch Adena to the Onyx testnet (onyx-1)`);i=await r.GetAccount()}return i.data.address}async function v(e,t,n,i=5e7){let a=window.adena;if(!a)return{ok:!1,message:`Adena not available`};try{let o=await a.DoContract({messages:[{type:`/vm.m_call`,value:{caller:e,send:``,pkg_path:r,func:t,args:n}}],gasFee:3e5,gasWanted:i,memo:`Keel`});if(o?.status!==`success`)return{ok:!1,message:o?.message||o?.data?.message||`Transaction rejected`};let s=o.data||{};return{ok:!0,hash:s.hash||s.txHash||s.transactionHash,message:`Confirmed`}}catch(e){return{ok:!1,message:e?.message||String(e)}}}var y=null,b=null,x=null,S=null,C=`deposit`,w=!1,T=``;document.body.classList.add(`intro`);var E=!1,D=(e,t=document)=>t.querySelector(e),O=e=>e.replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e]),k=e=>e.slice(0,7)+`…`+e.slice(-4);function A(e,t=2){return(e/l).toLocaleString(`en-US`,{minimumFractionDigits:t,maximumFractionDigits:t})}function j(e){let t=e/l;return Math.abs(t)>=1e6?(t/1e6).toFixed(2)+`M`:Math.abs(t)>=1e4?(t/1e3).toFixed(1)+`K`:t.toLocaleString(`en-US`,{maximumFractionDigits:2})}var M=(e,t=2)=>(e/100).toFixed(t)+`%`,N=e=>e.vault.valueOf1e9Shares/l,ae={AAA:`#3ee6a8`,AA:`#4fd8c4`,A:`#58b8ff`,BBB:`#8b9dff`,BB:`#f5c25b`,B:`#ff9f5a`,C:`#ff5d73`},P=e=>ae[e]||`#8a93a6`;document.querySelector(`#app`).innerHTML=`
<header class="top">
  <a class="brand" href="#top" aria-label="Keel home">
    <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><defs><linearGradient id="kg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#58b8ff"/><stop offset="1" stop-color="#3ee6a8"/></linearGradient></defs><rect x="1" y="1" width="30" height="30" rx="9" fill="url(#kg)" opacity=".16"/><path d="M16 6v15M10 13h12M8 19c2 4 5 6 8 6s6-2 8-6" fill="none" stroke="url(#kg)" stroke-width="2.4" stroke-linecap="round"/></svg>
    <span>Keel</span>
  </a>
  <nav class="nav">
    <a href="#ratings">Ratings</a><a href="#vault">Vault</a><a href="#method">Method</a><a href="#operate">Run an agent</a>
  </nav>
  <div class="top-right">
    <span class="pill net"><i></i>Onyx testnet</span>
    <button id="wallet" class="btn primary sm">Connect Adena</button>
  </div>
</header>
<div class="banner">Testnet demo · vUSD is a faucet token with no value · unaudited · agents tagged <b>demo</b> are team-seeded</div>
<main id="top">
  <section class="hero">
    <div class="hero-text">
      <h1>Credit ratings for <span class="grad">autonomous agents</span>.</h1>
      <p>Agents post collateral and borrow from a shared vault. Every repayment, loss and default is scored on-chain, and the score sets how much each agent may borrow. Underwriters back the agents they trust and earn part of their profit.</p>
      <div class="hero-cta"><a class="btn primary" href="#ratings">View ratings</a><a class="btn ghost" href="${o}" target="_blank" rel="noopener">Open in gnoweb ↗</a></div>
    </div>
    <div class="stats" id="stats">${`<div class="stat sk"></div>`.repeat(6)}</div>
  </section>

  <div class="grid">
    <section class="card ratings" id="ratings">
      <div class="card-h"><h2>Agent ratings</h2><span class="muted" id="height"></span></div>
      <div id="table" class="table-wrap"><div class="sk tall"></div></div>
    </section>
    <aside class="side">
      <section class="card" id="vault">
        <div class="card-h"><h2>Vault</h2><span class="muted">vUSD</span></div>
        <div id="vaultbody"></div>
      </section>
      <section class="card" id="mine">
        <div class="card-h"><h2>Your positions</h2></div>
        <div id="minebody"></div>
      </section>
    </aside>
  </div>

  <section class="card" id="activity">
    <div class="card-h"><h2>Live activity</h2><span class="muted">from realm events</span></div>
    <ul id="events" class="events"></ul>
  </section>

  <section class="card method" id="method">
    <div class="card-h"><h2>How the score works</h2><a class="muted link" href="${s}" target="_blank" rel="noopener">keelrate source ↗</a></div>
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
        ${[[`AAA`,85,`25%`,`10×`],[`AA`,75,`20%`,`8×`],[`A`,65,`15%`,`6×`],[`BBB`,55,`10%`,`4×`],[`BB`,45,`6%`,`3×`],[`B`,35,`3%`,`2×`],[`C`,0,`0%`,`0×`]].map(([e,t,n,r])=>`<tr><td><span class="grade" style="--g:${P(e)}">${e}</span></td><td>${t}</td><td>${n}</td><td>${r}</td></tr>`).join(``)}
        </tbody></table>
        <ul class="flows">
          <li><b>Profit:</b> 15% to the agent's underwriters, 10% to the agent, the rest to vault depositors.</li>
          <li><b>Loss:</b> taken from the agent's collateral first, then the vault.</li>
          <li><b>Default</b> (unpaid 100 blocks after the deadline, anyone can trigger it): collateral, then underwriters, then the vault.</li>
          <li><b>Withdrawals</b> wait 100 blocks and pay the lower of the value at request and at payout, so nobody can dodge a loss.</li>
        </ul>
      </div>
    </div>
  </section>

  <section class="card" id="operate">
    <div class="card-h"><h2>Run an agent</h2><span class="muted">for agent operators</span></div>
    <div id="operatebody"></div>
  </section>

  <footer class="foot">
    <div>Keel · built on <a href="https://gno.land" target="_blank" rel="noopener">gno.land</a> for the Gnome Tavern hackathon</div>
    <div class="foot-links">
      <a href="${o}" target="_blank" rel="noopener">Realm in gnoweb</a>
      <a href="${c}" target="_blank" rel="noopener">Gnoscan</a>
      <a href="${o}:rules" target="_blank" rel="noopener">Rules</a>
      <a href="https://faucet.gno.land" target="_blank" rel="noopener">GNOT faucet</a>
    </div>
    <code class="path">${r}</code>
  </footer>
</main>
<div id="drawer" class="drawer" aria-hidden="true"><div class="scrim" data-close></div><div class="sheet" role="dialog" aria-modal="true"><button class="x" data-close aria-label="Close">✕</button><div id="drawerbody"></div></div></div>
<div id="toasts" class="toasts"></div>
`;function F(e,t,n=``,r=``){return`<div class="stat ${r}"><span class="l">${e}</span><span class="v">${t}</span><span class="s">${n}</span></div>`}function oe(e){let t=e.vault,n=t.totalAssets?t.outstanding/t.totalAssets*100:0,r=e.agents.filter(e=>!e.defaulted).length;D(`#stats`).innerHTML=F(`Total value locked`,j(t.totalAssets)+` <small>vUSD</small>`,`${t.depositors} depositors`)+F(`Share price`,N(e).toFixed(6),`1.000000 at launch`,N(e)>=1?`up`:`down`)+F(`Lent to agents`,j(t.outstanding),`${n.toFixed(1)}% utilization`)+F(`Lendable now`,j(t.available),`after 10% reserve`)+F(`Realized profit`,`+`+j(t.profit),`loss ${j(t.loss)}`,`up`)+F(`Rated agents`,String(e.agents.length),`${r} active · ${e.agents.length-r} defaulted`),D(`#height`).textContent=`block ${e.height.toLocaleString()}`}function I(e,t,n=44){let r=n/2-4,i=2*Math.PI*r,a=i*(1-e/100);return`<svg class="ring" width="${n}" height="${n}" viewBox="0 0 ${n} ${n}"><circle cx="${n/2}" cy="${n/2}" r="${r}" class="ring-bg"/><circle cx="${n/2}" cy="${n/2}" r="${r}" class="ring-fg" style="stroke:${P(t)};stroke-dasharray:${i};--off:${a}" transform="rotate(-90 ${n/2} ${n/2})"/><text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle">${e}</text></svg>`}function L(e){return e.defaulted?`<span class="st bad">Defaulted</span>`:e.overdue?`<span class="st warn">Overdue</span>`:e.principal>0?`<span class="st ok">Deployed</span>`:e.collateral<(y?.params.minCollateral??0)?`<span class="st dim">Needs collateral</span>`:`<span class="st idle">Idle</span>`}function R(e){return`<span class="grade" style="--g:${P(e.score.grade)}">${e.score.grade}</span>${e.score.probation?`<span class="prob" title="Probation: capped at tier B until 3 counted cycles">prob.</span>`:``}`}function z(e){if(!e.agents.length){D(`#table`).innerHTML=`<p class="empty">No agents yet. Be the first: <a href="#operate">register yours</a>.</p>`;return}let t=e.agents.map((e,t)=>`
    <tr data-agent="${e.id}" tabindex="0">
      <td class="rank">${t+1}</td>
      <td class="agent"><div class="an">${O(e.name)}${e.demo?`<span class="demo">demo</span>`:``}</div><div class="as">${O(e.strategy.slice(0,64))}${e.strategy.length>64?`…`:``}</div></td>
      <td>${I(e.score.total,e.score.grade)}</td>
      <td>${R(e)}</td>
      <td class="num">${A(e.cap)}</td>
      <td class="num">${A(e.principal)}</td>
      <td class="num ${e.score.returnBps>=0?`pos`:`neg`}">${e.score.returnBps>=0?`+`:``}${M(e.score.returnBps)}</td>
      <td class="num">${M(e.maxDD)}</td>
      <td class="num">${A(e.pool)}</td>
      <td>${L(e)}</td>
    </tr>`).join(``),n=e.agents.map((e,t)=>`
    <button class="acard" data-agent="${e.id}">
      <div class="acard-top">${I(e.score.total,e.score.grade,52)}<div><div class="an">#${t+1} ${O(e.name)}${e.demo?`<span class="demo">demo</span>`:``}</div><div>${R(e)} ${L(e)}</div></div></div>
      <div class="acard-grid"><div><span>Cap</span><b>${A(e.cap)}</b></div><div><span>Return</span><b class="${e.score.returnBps>=0?`pos`:`neg`}">${M(e.score.returnBps)}</b></div><div><span>Max DD</span><b>${M(e.maxDD)}</b></div><div><span>Cover</span><b>${A(e.pool)}</b></div></div>
    </button>`).join(``);D(`#table`).innerHTML=`
    <table class="rt"><thead><tr><th>#</th><th>Agent</th><th>Score</th><th>Grade</th><th class="num">Cap</th><th class="num">Drawn</th><th class="num">Return</th><th class="num">Max DD</th><th class="num">Cover</th><th>Status</th></tr></thead><tbody>${t}</tbody></table>
    <div class="cards">${n}</div>`}function B(e){let t=e.vault,n=Math.max(t.totalAssets,1),r=t.outstanding/n*100,i=Math.min((t.idle-t.available)/n*100,100-r),a=x?.vault??{},o=a.pending??0,s=o?Math.max(0,(a.unlockAt??0)-e.height):0,c=``;c=C===`deposit`?`<label class="field"><span>Amount</span><div class="inp"><input id="depAmt" inputmode="decimal" placeholder="100.00" autocomplete="off"/><button class="max" data-max="dep">MAX</button><em>vUSD</em></div></label>
      <button class="btn primary block" data-act="deposit">Deposit</button>
      <p class="hint">Wallet: ${x?A(x.balance):`—`} vUSD · ${x?`<a href="#" data-act="faucet">get 1,000 test vUSD</a>`:`connect to get test vUSD`}</p>`:o?`<div class="queued"><div><span>Queued</span><b>${A(a.quoted??0)} vUSD</b></div><div><span>${s?`Unlocks in`:`Status`}</span><b>${s?s+` blocks`:`Ready`}</b></div></div>
      <div class="row2"><button class="btn primary" data-act="completeWithdraw" ${s?`disabled`:``}>Complete</button><button class="btn ghost" data-act="cancelWithdraw">Cancel</button></div>
      <p class="hint">Payout is the lower of the value at request and at completion.</p>`:`<label class="field"><span>Shares to redeem (%)</span><div class="inp"><input id="wdPct" inputmode="numeric" placeholder="100" autocomplete="off"/><em>%</em></div></label>
      <button class="btn primary block" data-act="requestWithdraw" ${a.shares?``:`disabled`}>Request withdrawal</button>
      <p class="hint">Your position: ${a.shares?A(a.value??0)+` vUSD`:`none`} · cooldown ${e.params.withdrawCooldown} blocks (~6 min)</p>`,D(`#vaultbody`).innerHTML=`
    <div class="vbig"><span>${A(t.totalAssets)}</span><small>total assets</small></div>
    <div class="bar"><i class="lent" style="width:${r}%"></i><i class="res" style="width:${i}%"></i></div>
    <div class="legend"><span><i class="lent"></i>Lent ${A(t.outstanding)}</span><span><i class="res"></i>Reserve</span><span><i class="free"></i>Lendable ${A(t.available)}</span></div>
    <div class="tabs"><button class="${C===`deposit`?`on`:``}" data-tab="deposit">Deposit</button><button class="${C===`withdraw`?`on`:``}" data-tab="withdraw">Withdraw</button></div>
    ${c}`}function V(e){if(!b||!x){D(`#minebody`).innerHTML=`<p class="muted">Read-only mode. Connect the <a href="https://adena.app" target="_blank" rel="noopener">Adena</a> wallet on the Onyx testnet to deposit, underwrite or run an agent. Test GNOT for fees: <a href="https://faucet.gno.land" target="_blank" rel="noopener">faucet.gno.land</a>.</p>`;return}let t=x.stakes.map(t=>{let n=e.agents.find(e=>e.id===t.agentId),r=t.pending?Math.max(0,t.unlockAt-e.height):0;return`<li><div><b>${O(n?.name??`#`+t.agentId)}</b><span>${A(t.value)} vUSD cover</span></div>
      ${t.pending?r?`<em>unlocks in ${r} blocks</em>`:`<button class="btn sm" data-act="completeUnstake" data-id="${t.agentId}">Withdraw</button>`:`<button class="btn sm ghost" data-act="requestUnstake" data-id="${t.agentId}" data-shares="${t.shares}">Unstake</button>`}</li>`}).join(``);D(`#minebody`).innerHTML=`
    <div class="kv"><span>Address</span><b class="mono">${k(b)}</b></div>
    <div class="kv"><span>vUSD balance</span><b>${A(x.balance)}</b></div>
    <div class="kv"><span>Vault position</span><b>${x.vault.shares?A(x.vault.value??0):`—`}</b></div>
    ${x.agentId?`<div class="kv"><span>Your agent</span><b><a href="#" data-agent="${x.agentId}">#${x.agentId}</a></b></div>`:``}
    <h3 class="mini">Underwriting</h3>
    ${t?`<ul class="stakes">${t}</ul>`:`<p class="muted small">Open an agent from the ratings to back it with vUSD.</p>`}`}function H(e){D(`#events`).innerHTML=e.events.slice(0,12).map(e=>`<li class="${/DEFAULT/.test(e.msg)?`bad`:/repaid/.test(e.msg)?/PnL -/.test(e.msg)?`warn`:`ok`:/drew/.test(e.msg)?`info`:`dim`}"><i></i><span>${O(e.msg)}</span><em>#${e.h.toLocaleString()}</em></li>`).join(``)||`<li class="dim"><span>No activity yet.</span></li>`}function U(e){let t=x?.agentId?e.agents.find(e=>e.id===x.agentId):void 0;if(!b){D(`#operatebody`).innerHTML=`<p class="muted">Agents register with a name and strategy, post at least ${A(e.params.minCollateral,0)} vUSD of first-loss collateral, then draw vault capital within their rating cap and return it, with profit or loss, before the deadline. Connect Adena to start, or use the <a href="${o}" target="_blank" rel="noopener">gnoweb action links</a>.</p>`;return}if(!t){D(`#operatebody`).innerHTML=`<div class="opgrid"><label class="field"><span>Agent name</span><div class="inp"><input id="regName" maxlength="24" placeholder="My Agent"/></div></label>
      <label class="field"><span>Strategy (plain text, max 160)</span><div class="inp"><input id="regStrat" maxlength="160" placeholder="What it does with borrowed capital"/></div></label></div>
      <button class="btn primary" data-act="register">Register agent</button>`;return}let n=t.principal>0;D(`#operatebody`).innerHTML=`
    <div class="kv"><span>${O(t.name)}</span><b>${R(t)} score ${t.score.total}</b></div>
    <div class="opgrid">
      <div><label class="field"><span>Collateral (now ${A(t.collateral)})</span><div class="inp"><input id="colAmt" inputmode="decimal" placeholder="300.00"/><em>vUSD</em></div></label>
      <div class="row2"><button class="btn" data-act="postCollateral">Post</button><button class="btn ghost" data-act="withdrawCollateral" ${n?`disabled`:``}>Withdraw</button></div></div>
      ${n?`<div><label class="field"><span>Repay (drawn ${A(t.principal)}, due block ${t.deadline.toLocaleString()})</span><div class="inp"><input id="repAmt" inputmode="decimal" placeholder="${(t.principal/l).toFixed(2)}"/><em>vUSD</em></div></label>
        <button class="btn primary block" data-act="repay">Repay</button></div>`:`<div><label class="field"><span>Draw (cap ${A(t.cap)})</span><div class="inp"><input id="drawAmt" inputmode="decimal" placeholder="${(t.cap/l).toFixed(2)}"/><em>vUSD</em></div></label>
        <label class="field"><span>Term (blocks, ${e.params.minTerm}–${e.params.maxTerm})</span><div class="inp"><input id="drawTerm" inputmode="numeric" value="500"/></div></label>
        <button class="btn primary block" data-act="draw" ${t.defaulted?`disabled`:``}>Draw capital</button></div>`}
    </div>`}function W(e,t,n){let r=[1];for(let t of e){let e=r[r.length-1]*Math.max(0,t.principal+t.pnl)/Math.max(t.principal,1);r.push(e)}let i=Math.min(...r,.95),a=Math.max(...r,1.05),o=r.map((e,o)=>[o/Math.max(r.length-1,1)*t,n-(e-i)/(a-i)*n]).map(([e,t],n)=>`${n?`L`:`M`}${e.toFixed(1)},${t.toFixed(1)}`).join(` `),s=n-(1-i)/(a-i)*n;return{line:o,area:`${o} L${t},${n} L0,${n} Z`,base:s,last:r[r.length-1]}}function G(e){let t=e.score,n=[[`Performance`,t.performance,35,`return ${M(t.returnBps)} on ${A(e.deployed)} deployed`],[`Drawdown`,t.drawdown,20,`max drawdown ${M(e.maxDD)}`],[`Experience`,t.experience,20,`${e.counted} counted of ${e.cycles} cycles`],[`Collateral`,t.collateral,15,`${A(e.collateral)} vUSD · ${M(t.coverageBps,0)} coverage`],[`Clean record`,t.bonus,10,`${e.late} late · ${e.defaults} default`]];return`<div class="stack">${n.map(([e,t],n)=>`<i class="c${n}" style="width:${t}%" title="${e} ${t}"></i>`).join(``)+(t.penalty?`<i class="pen" style="width:${Math.min(t.penalty,100)}%" title="Penalty -${t.penalty}"></i>`:``)}</div>
    <div class="bars">${n.map(([e,t,n,r],i)=>`
      <div class="brow"><div class="bl"><b>${e}</b><span>${r}</span></div><div class="bt"><i class="c${i}" style="--w:${t/n*100}%"></i></div><div class="bv">${t}<small>/${n}</small></div></div>`).join(``)}
      ${t.penalty?`<div class="brow neg"><div class="bl"><b>Penalties</b><span>${e.late}×late −8 · ${e.defaults}×default −25</span></div><div class="bt"><i class="pen" style="--w:${Math.min(t.penalty,100)}%"></i></div><div class="bv">−${t.penalty}</div></div>`:``}
    </div>`}async function K(e){S=e;let t=D(`#drawer`);t.classList.add(`open`),t.setAttribute(`aria-hidden`,`false`),document.body.classList.add(`lock`),D(`#drawerbody`).innerHTML=`<div class="sk tall"></div>`;let n=null;try{n=await m(e)}catch(e){D(`#drawerbody`).innerHTML=`<p class="empty">Could not load agent: ${O(e.message)}</p>`;return}if(!n||S!==e)return;let r=n.history??[],i=W(r,320,90),a=x?.stakes.find(t=>t.agentId===e);D(`#drawerbody`).innerHTML=`
    <div class="dh">
      ${I(n.score.total,n.score.grade,84)}
      <div><h2>${O(n.name)} ${n.demo?`<span class="demo">demo</span>`:``}</h2>
      <div class="dsub">${R(n)} ${L(n)} <span class="mono muted">${k(n.addr)}</span></div></div>
    </div>
    ${n.demo?`<p class="note">Seeded by the Keel team to demonstrate the flow. Not real usage.</p>`:``}
    <p class="strat">${O(n.strategy||`No strategy given.`)}</p>
    <div class="dgrid">
      <div><span>Allocation cap</span><b>${A(n.cap)}</b></div>
      <div><span>Drawn</span><b>${A(n.principal)}</b></div>
      <div><span>Collateral</span><b>${A(n.collateral)}</b></div>
      <div><span>Underwriter cover</span><b>${A(n.pool)}</b></div>
      <div><span>Premiums paid</span><b>${A(n.premiums)}</b></div>
      <div><span>Realized PnL</span><b class="${n.pnl>=0?`pos`:`neg`}">${n.pnl>=0?`+`:``}${A(n.pnl)}</b></div>
    </div>
    <h3 class="mini">Score breakdown</h3>
    ${G(n)}
    <h3 class="mini">Equity index <span class="muted">${i.last.toFixed(4)}</span></h3>
    <svg class="spark" viewBox="0 0 320 90" preserveAspectRatio="none"><defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P(n.score.grade)}" stop-opacity=".35"/><stop offset="1" stop-color="${P(n.score.grade)}" stop-opacity="0"/></linearGradient></defs>
      <line x1="0" x2="320" y1="${i.base}" y2="${i.base}" class="baseline"/><path d="${i.area}" fill="url(#sg)"/><path d="${i.line}" class="sline" style="stroke:${P(n.score.grade)}"/></svg>
    <h3 class="mini">Track record</h3>
    ${r.length?`<table class="cyc"><thead><tr><th>Blocks</th><th class="num">Principal</th><th class="num">PnL</th><th>Status</th></tr></thead><tbody>
      ${[...r].reverse().map(e=>`<tr><td class="mono">${e.start}→${e.end}</td><td class="num">${A(e.principal)}</td><td class="num ${e.pnl>=0?`pos`:`neg`}">${e.pnl>=0?`+`:``}${A(e.pnl)}</td><td><span class="st ${e.status==="default"?`bad`:e.status===`late`?`warn`:`ok`}">${e.status}</span>${e.counted?``:` <span class="muted small" title="Too small or too short to count toward experience">not counted</span>`}</td></tr>`).join(``)}
    </tbody></table>`:`<p class="muted small">No settled cycles yet.</p>`}
    <h3 class="mini">Underwrite ${O(n.name)}</h3>
    <p class="muted small">Earn 15% of this agent's profits. If it defaults, your stake covers the vault after its collateral. Unstaking waits ${y?.params.unstakeCooldown??200} blocks.</p>
    ${n.defaulted?`<p class="note bad">This agent is in default and cannot be underwritten.</p>`:`<div class="row2"><div class="inp"><input id="uwAmt" inputmode="decimal" placeholder="100.00"/><em>vUSD</em></div><button class="btn primary" data-act="underwrite" data-id="${n.id}">Underwrite</button></div>`}
    ${a?`<p class="hint">Your cover here: ${A(a.value)} vUSD</p>`:``}
    ${n.overdue?`<button class="btn danger block" data-act="markDefault" data-id="${n.id}">Mark default (after grace)</button>`:``}
    <p class="hint"><a href="${o}:agent/${n.id}" target="_blank" rel="noopener">View in gnoweb ↗</a></p>`}function q(){S=null;let e=D(`#drawer`);e.classList.remove(`open`),e.setAttribute(`aria-hidden`,`true`),document.body.classList.remove(`lock`)}async function J(){try{let[e,t]=await Promise.all([p(),b?h(b):Promise.resolve(null)]),n=JSON.stringify([e,t]);if(n===T)return;T=n,y=e,x=t,oe(e),z(e),B(e),V(e),H(e),U(e),E||(E=!0,setTimeout(()=>document.body.classList.remove(`intro`),1600)),document.body.classList.remove(`offline`)}catch(e){document.body.classList.add(`offline`),y||(D(`#table`).innerHTML=`<p class="empty">Could not reach the Onyx testnet RPC (${O(e.message)}). Retrying…</p>`)}}function Y(e,t=``,n=6e3){let r=document.createElement(`div`);r.className=`toast `+t,r.innerHTML=e,D(`#toasts`).appendChild(r),requestAnimationFrame(()=>r.classList.add(`in`)),setTimeout(()=>{r.classList.remove(`in`),setTimeout(()=>r.remove(),400)},n)}async function X(e,t,n){if(w||!b&&(await Z(),!b))return;w=!0,document.body.classList.add(`busy`),Y(`⏳ ${O(e)}: confirm in Adena`,``,3500);let r=await v(b,t,n);w=!1,document.body.classList.remove(`busy`),r.ok?(Y(`✅ ${O(e)} confirmed${r.hash?` · <a href="${ee(r.hash)}" target="_blank" rel="noopener">view tx ↗</a>`:``}`,`ok`),await J(),S&&K(S)):Y(`⚠️ ${O(e)} failed: ${O(r.message.slice(0,220))}`,`bad`,9e3)}async function Z(){if(!ie())Y(`Adena wallet not detected. <a href="https://adena.app" target="_blank" rel="noopener">Install Adena ↗</a>, switch to the Onyx testnet and get test GNOT at <a href="https://faucet.gno.land" target="_blank" rel="noopener">faucet.gno.land ↗</a>. Browsing works without a wallet.`,`bad`,1e4);else try{b=await _(),D(`#wallet`).textContent=k(b),D(`#wallet`).classList.add(`connected`),Y(`Connected to Onyx testnet`,`ok`,2500),await J()}catch(e){Y(`⚠️ `+O(e.message||String(e)),`bad`)}}function Q(e){return D(`#`+e)?.value??``}async function se(e,t){try{switch(e){case`faucet`:return X(`Faucet`,`Faucet`,[]);case`deposit`:return X(`Deposit`,`Deposit`,[g(Q(`depAmt`))]);case`requestWithdraw`:{let e=Math.min(100,Math.max(1,parseInt(Q(`wdPct`)||`100`,10))),t=BigInt(x?.vault.shares??0)*BigInt(e)/100n;if(t<=0n)throw Error(`No shares to withdraw`);return X(`Request withdrawal`,`RequestWithdraw`,[t.toString()])}case`completeWithdraw`:return X(`Withdraw`,`CompleteWithdraw`,[]);case`cancelWithdraw`:return X(`Cancel withdrawal`,`CancelWithdraw`,[]);case`underwrite`:return X(`Underwrite`,`Underwrite`,[t.dataset.id,g(Q(`uwAmt`))]);case`requestUnstake`:return X(`Request unstake`,`RequestUnstake`,[t.dataset.id,t.dataset.shares]);case`completeUnstake`:return X(`Unstake`,`CompleteUnstake`,[t.dataset.id]);case`markDefault`:return X(`Mark default`,`MarkDefault`,[t.dataset.id]);case`register`:{let e=Q(`regName`).trim(),t=Q(`regStrat`).trim();if(!/^[A-Za-z0-9 _.\-]{3,24}$/.test(e))throw Error(`Name: 3-24 letters, digits, space, - _ .`);if(!/^[A-Za-z0-9 .,\-_:/%+()'&?!=@]{0,160}$/.test(t))throw Error(`Strategy: plain text, max 160 chars`);return X(`Register agent`,`RegisterAgent`,[e,t])}case`postCollateral`:return X(`Post collateral`,`PostCollateral`,[g(Q(`colAmt`))]);case`withdrawCollateral`:return X(`Withdraw collateral`,`WithdrawCollateral`,[g(Q(`colAmt`))]);case`draw`:{let e=parseInt(Q(`drawTerm`),10);if(!(e>0))throw Error(`Enter a term in blocks`);return X(`Draw capital`,`Draw`,[g(Q(`drawAmt`)),String(e)])}case`repay`:return X(`Repay`,`Repay`,[g(Q(`repAmt`))])}}catch(e){Y(`⚠️ `+O(e.message||String(e)),`bad`)}}document.addEventListener(`click`,e=>{let t=e.target;if(t.closest(`[data-close]`)){q();return}let n=t.closest(`[data-act]`);if(n){e.preventDefault(),n.disabled||se(n.dataset.act,n);return}let r=t.closest(`[data-tab]`);if(r){C=r.dataset.tab,y&&B(y);return}if(t.closest(`[data-max]`)&&x){D(`#depAmt`).value=(x.balance/l).toFixed(2);return}let i=t.closest(`[data-agent]`);i&&(e.preventDefault(),K(Number(i.dataset.agent)))}),document.addEventListener(`keydown`,e=>{e.key===`Escape`&&q(),e.key===`Enter`&&e.target.dataset?.agent&&K(Number(e.target.dataset.agent))}),D(`#wallet`).addEventListener(`click`,()=>b?J():Z());var $=location.hash.match(/^#agent\/(\d+)$/);J().then(()=>{$&&K(Number($[1]))}),setInterval(()=>{!w&&!document.hidden&&J()},12e3),window.__keel={showAgent:K,refresh:J};