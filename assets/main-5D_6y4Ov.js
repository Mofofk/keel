(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=document.documentElement.dataset.network===`mainnet`,t=e?`gnoland-1`:`onyx-1`,n=e?`Gno.land mainnet`:`Gno.land Onyx testnet`,r=e?`https://rpc.gno.land:443`:`https://rpc.onyx.testnets.gno.land:443`,i=`gno.land/r/g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm/keel/v1`,a=`gno.land/p/g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm/keelrate`,o=e?`https://gno.land`:`https://onyx.testnets.gno.land`,s=o+i.replace(`gno.land`,``),c=o+a.replace(`gno.land`,``),l=`https://gnoscan.io/realms/details?path=${i}&chainId=${t}`,u=e=>`https://gnoscan.io/transactions/details?txhash=${encodeURIComponent(e)}&chainId=${t}`,d=1e6;function ee(e){return btoa(String.fromCharCode(...new TextEncoder().encode(e)))}function te(e){return new TextDecoder().decode(Uint8Array.from(atob(e),e=>e.charCodeAt(0)))}var ne=1;async function f(e,t){let n=await fetch(r,{method:`POST`,signal:AbortSignal.timeout(8e3),headers:{"Content-Type":`text/plain`},body:JSON.stringify({jsonrpc:`2.0`,id:ne++,method:`abci_query`,params:{path:e,data:ee(t)}})});if(!n.ok)throw Error(`RPC HTTP ${n.status}`);let i=await n.json();if(i.error)throw Error(i.error.message||`RPC error`);let a=i.result?.response?.ResponseBase;if(!a)throw Error(`bad RPC response`);if(a.Error)throw Error((a.Log||`query failed`).split(`
`)[0]);return a.Data?te(a.Data):``}function re(e){let t=e.match(/^\((".*")\s+string\)\s*$/s);if(!t)throw Error(`unexpected qeval output`);return JSON.parse(t[1].replace(/\\x([0-9a-fA-F]{2})/g,(e,t)=>`\\u00`+t))}async function p(e){return re(await f(`vm/qeval`,`${i}.${e}`))}async function ie(){let e=JSON.parse(await p(`StateJSON()`));if(!ae(e))throw Error(`Unexpected realm data`);return e}function ae(e){return typeof e?.realm==`string`&&/^g1[0-9a-z]{38}$/.test(e.realm)&&Number.isSafeInteger(e.height)&&e.height>0&&typeof e.paused==`boolean`&&[`totalAssets`,`idle`,`outstanding`,`available`,`depositors`,`profit`,`loss`,`valueOf1e9Shares`].every(t=>Number.isFinite(e.vault?.[t]))&&[`reserveBps`,`minCollateral`,`withdrawCooldown`,`unstakeCooldown`,`minTerm`,`maxTerm`].every(t=>Number.isFinite(e.params?.[t]))&&Array.isArray(e.agents)&&e.agents.every(e=>Number.isSafeInteger(e.id)&&typeof e.name==`string`&&typeof e.strategy==`string`&&[`AAA`,`AA`,`A`,`BBB`,`BB`,`B`,`C`].includes(e.score?.grade)&&[`total`,`returnBps`].every(t=>Number.isFinite(e.score[t]))&&[e.cap,e.principal,e.maxDD,e.pool].every(Number.isFinite))&&Array.isArray(e.events)&&e.events.every(e=>typeof e.msg==`string`&&Number.isSafeInteger(e.h))}async function oe(){let e=performance.now(),n=await fetch(r+`/status`,{signal:AbortSignal.timeout(8e3),cache:`no-store`});if(!n.ok)throw Error(`Status request failed`);let{result:i}=await n.json();if(i?.node_info?.network!==t)throw Error(`RPC returned the wrong chain`);if(i.sync_info?.catching_up!==!1)throw Error(`RPC is catching up`);let a=Date.now()-Date.parse(i.sync_info.latest_block_time);if(!Number.isFinite(a)||a>12e4||a<-12e4)throw Error(`Block time is stale or the device clock is off`);return Math.round(performance.now()-e)}async function se(e){return JSON.parse(await p(`AgentJSON(${e})`))}async function ce(e){if(!/^g1[0-9a-z]{38}$/.test(e))throw Error(`bad address`);let t=JSON.parse(await p(`AccountJSON("${e}")`));if(t?.addr!==e||!Number.isFinite(t.balance)||!t.vault||!Array.isArray(t.stakes))throw Error(`Unexpected account response`);return t}function m(e){let t=e.trim().replace(/,/g,``);if(!/^\d+(\.\d{0,6})?$/.test(t))throw Error(`Enter an amount like 125.50`);let[n,r=``]=t.split(`.`),i=(BigInt(n)*1000000n+BigInt((r+`000000`).slice(0,6))).toString();if(i===`0`)throw Error(`Amount must be above zero`);return i}function le(){return typeof window<`u`&&!!window.adena}async function ue(){if(e)throw Error(`Mainnet is read-only`);let i=window.adena;if(!i)throw Error(`Adena wallet not found`);await i.AddEstablish(`Keel`);let a=await i.GetAccount();if(a?.status!==`success`)throw Error(a?.message||`Could not read the Adena account`);if(a.data?.chainId!==t){let e=await i.SwitchNetwork(t).catch(e=>({status:`failure`,message:String(e)}));if(e?.status!==`success`&&(await i.AddNetwork({chainId:t,chainName:n,rpcUrl:r}),e=await i.SwitchNetwork(t),e?.status!==`success`))throw Error(`Please switch Adena to the Onyx testnet (onyx-1)`);a=await i.GetAccount()}if(a?.status!==`success`||a.data?.chainId!==t||!/^g1[0-9a-z]{38}$/.test(a.data?.address))throw Error(`Adena is not connected to the Onyx testnet`);return a.data.address}async function de(n,r,a,o=5e7){if(e)return{ok:!1,message:`Mainnet is read-only`};let s=window.adena;if(!s)return{ok:!1,message:`Adena not available`};try{let e=await s.GetAccount();if(e?.status!==`success`||e.data?.chainId!==t||e.data?.address!==n)return{ok:!1,message:`Wallet network or account changed. Reconnect Adena on Onyx before retrying.`};let c=await s.DoContract({messages:[{type:`/vm.m_call`,value:{caller:n,send:``,pkg_path:i,func:r,args:a}}],gasFee:3e5,gasWanted:o,memo:`Keel`});if(c?.status!==`success`)return{ok:!1,message:c?.message||c?.data?.message||`Transaction rejected`};let l=c.data||{};return{ok:!0,hash:l.hash||l.txHash||l.transactionHash,message:`Submitted by Adena`}}catch(e){return{ok:!1,message:e?.message||String(e)}}}var fe=`keel:snapshot:v1:${t}:${i}`;function pe(){try{let e=JSON.parse(localStorage.getItem(fe)??`null`);if(e&&ae(e.state)&&Number.isSafeInteger(e.at)&&e.at<=Date.now()&&Date.now()-e.at<=864e5)return e}catch{}return null}function me(e){try{localStorage.setItem(fe,JSON.stringify(e))}catch{}}var h=[[`AAA`,85,2500,10],[`AA`,75,2e3,8],[`A`,65,1500,6],[`BBB`,55,1e3,4],[`BB`,45,600,3],[`B`,35,300,2],[`C`,0,0,0]],he=1000000n,ge=(e,t)=>e<t?e:t,_e=(e,t)=>e>t?e:t,g=(e,t,n)=>Math.min(n,Math.max(t,e)),_=Math.trunc;function ve(e){let t=Math.min(10,e.cycles),n=_((g(e.returnBps,-1e3,1e3)+1e3)*35/2e3),r=20-_(g(e.drawdownBps,0,3e3)*20/3e3),i=_(t*15/10)+_(Math.min(e.age,25e3)*5/25e3),a=e.collateral*10000n/_e(e.outstanding,1000n*he),o=Number(ge(a,5000n)*15n/5000n),s=e.late||e.defaults?0:t,c=8*e.late+25*e.defaults,l=g(n+r+i+o+s-c,0,e.defaults?20:100),u=h.findIndex(e=>l>=e[1]),[d,,ee,te]=h[e.cycles<3?Math.max(5,u):u],ne=e.vault*BigInt(ee)/10000n,f=e.collateral*BigInt(te);return{score:l,grade:h[u][0],tier:d,probation:e.cycles<3&&u<5,cap:ge(ne,f),byVault:ne,byCollateral:f,performance:n,drawdown:r,experience:i,collateral:o,bonus:s,penalty:c}}var ye=`
<section class="card" id="simulator" aria-labelledby="sim-heading">
  <div class="card-h"><div><p class="eyebrow">RESEARCH TOOL</p><h2 id="sim-heading">Credit &amp; allocation simulator</h2></div><span class="demo">Hypothetical</span></div>
  <p class="muted">Try the deployed v1 scoring rules without a wallet. These inputs are examples, never live vault data or a borrowing quote.</p>
  <div class="sim-layout">
    <form id="sim-form" class="sim-inputs">
      <label>Realized return (%)<input name="ret" type="number" min="-100" max="1000" step=".01" value="4" required></label>
      <label>Max drawdown (%)<input name="dd" type="number" min="0" max="100" step=".01" value="0" required></label>
      <label>Counted cycles<input name="cycles" type="number" min="0" max="100000" value="1" required></label>
      <label>Age (blocks)<input name="age" type="number" min="0" max="100000000" value="20" required></label>
      <label>Late repayments<input name="late" type="number" min="0" max="100000" value="0" required></label>
      <label>Defaults<input name="defaults" type="number" min="0" max="100000" value="0" required></label>
      <label>Collateral (vUSD)<input name="collateral" type="number" min="0" max="1000000000" step=".000001" value="200" required></label>
      <label>Vault assets (vUSD)<input name="vault" type="number" min="0" max="1000000000" step=".000001" value="600" required></label>
      <label>Outstanding (vUSD)<input name="outstanding" type="number" min="0" max="1000000000" step=".000001" value="0" required></label>
      <button class="btn ghost" type="reset">Reset example</button>
    </form>
    <div class="sim-result"><div id="sim-output" role="status" aria-atomic="true"></div>
    <p class="muted small">The cap is the smaller of the tier’s vault share and its collateral limit. Actual draws also require sufficient free liquidity, no open draw, an eligible term, and an unpaused realm.</p></div>
  </div>
</section>`;function v(e){let t=(e/1000000n).toLocaleString(`en-US`),n=(e%1000000n).toString().padStart(6,`0`).replace(/0+$/,``);return n?t+`.`+n:t}function be(){let e=document.querySelector(`#sim-form`),t=document.querySelector(`#sim-output`);function n(){if(Array.from(e.elements).some(e=>e instanceof HTMLInputElement&&!e.validity.valid)){t.textContent=`Enter a value within the allowed range for every field.`;return}let n=t=>e.elements.namedItem(t),r=e=>n(e).valueAsNumber,i=e=>BigInt(Math.round(r(e)*1e6)),a={returnBps:Math.round(r(`ret`)*100),drawdownBps:Math.round(r(`dd`)*100),cycles:r(`cycles`),age:r(`age`),late:r(`late`),defaults:r(`defaults`),collateral:i(`collateral`),vault:i(`vault`),outstanding:i(`outstanding`)},o=ve(a),s=[a.defaults>0&&`Default history caps the score at 20.`,a.collateral<100000000n&&`A draw requires at least 100 vUSD of collateral.`,a.outstanding>0n&&`An outstanding draw must be repaid first.`,o.cap<10000000n&&`The cap is below the 10 vUSD minimum draw.`].filter(Boolean).join(` `);t.innerHTML=`<p class="eyebrow">SIMULATED RESULT</p>
      <p class="sim-score"><strong>${o.score}</strong><span> / 100 · grade ${o.grade}</span></p>
      <p>Allocation tier <b>${o.tier}</b>${o.probation?` · probation cap applies`:``}</p>
      <p>Allocation cap <b>${v(o.cap)} vUSD</b></p>
      <p class="muted small">Vault ceiling ${v(o.byVault)} vUSD · collateral ceiling ${v(o.byCollateral)} vUSD</p>
      <p class="muted small">Performance ${o.performance}/35 · Drawdown ${o.drawdown}/20 · Experience ${o.experience}/20 · Collateral ${o.collateral}/15 · Clean record ${o.bonus}/10 · Penalty ${o.penalty}</p>
      ${s?`<p class="hint">${s}</p>`:``}`}e.addEventListener(`input`,n),e.addEventListener(`submit`,e=>e.preventDefault()),e.addEventListener(`reset`,()=>setTimeout(n,0)),n()}var xe=`
<section id="transparency" class="transparency" hidden aria-labelledby="transparency-title">
  <header class="transparency-head">
    <p class="eyebrow">PUBLIC RECORD / ${t}</p>
    <h1 id="transparency-title" tabindex="-1">Protocol transparency</h1>
    <p class="muted">Check where every number comes from, what the contracts enforce, and what this demo does not prove.</p>
    <a href="#top">← Back to dashboard</a>
  </header>
  <div class="trans-grid">
    <section class="card"><h2>Deployment &amp; evidence</h2><dl>
      <dt>Network</dt><dd>${n} (${t}) · ${e?`read-only`:`testnet wallet actions`}</dd>
      <dt>Realm path</dt><dd><code>${i}</code></dd>
      <dt>Status</dt><dd>${e?`Mainnet — Demonstration Protocol. The same <code>keel/v1</code> code is deployed on gno.land mainnet (gnoland-1) and on the Onyx testnet (onyx-1); each network has its own separate state.`:`Onyx testnet deployment (onyx-1). A separate copy with its own state runs on gno.land mainnet (gnoland-1).`}</dd>
      ${e?`<dt>Legacy notice</dt><dd>The realm’s own gnoweb page still says “Testnet only”. That line is hardcoded in the deployed <code>render.gno</code>, which was written before the mainnet deploy. Gno realms cannot be edited in place, so the text stays until a future version is deployed. It does not change what runs on mainnet: a demonstration protocol using a no-value token.</dd>`:``}
      <dt>RPC</dt><dd><a href="${r}/status" target="_blank" rel="noopener">${r}</a></dd>
      <dt>Dashboard data</dt><dd>Public realm JSON via <code>vm/qeval</code>. The dashboard shows the block returned by the realm and labels any cached snapshot with its check time.</dd></dl>
      <div class="foot-links"><a href="${s}">Gnoweb realm</a><a href="${l}">Gnoscan</a><a href="${c}">Rating source</a><a href="https://github.com/Mofofk/keel">GitHub</a></div>
    </section>
    <section class="card"><h2>What the contract measures</h2>
      <p>Ratings use realized repayment outcomes, max drawdown, qualifying history and first-loss collateral. Grades can differ from allocation tiers during probation.</p>
      <p>Returned funds are split according to contract rules. A loss first reduces collateral; a marked default can then use underwriter cover before the vault absorbs the remainder.</p>
      <p><a href="#method">See scoring rules and tier limits</a></p>
    </section>
    <section class="card"><h2>What the numbers don’t mean</h2>
      <ul><li>vUSD is a faucet-issued demonstration token with no monetary backing. It is not redeemable for anything, and vault totals and profits are in vUSD, not dollars.</li><li>Team-seeded agents carry a Demo badge. Unbadged entries are not evidence of unique real users.</li><li>On-chain settlement verifies what was recorded, not how an agent traded off-chain. The simulator inputs are hypothetical.</li></ul>
    </section>
    <section class="card"><h2>Risk &amp; control</h2>
      <ul><li>Hackathon prototype, unaudited. Not a production lending service.</li><li>The realm has an administrator with pause and demo-label controls. These are not reviewer controls.</li><li>Mainnet consumes public state and never signs. Use Onyx for the interactive walk-through. GNOT fees on mainnet, unlike demo vUSD, have real cost.</li></ul>
      <a href="${s}:rules">Read the on-chain rules</a>
    </section>
  </div>
</section>`,y=null,b=null,x=null,S=null,C=`deposit`,w=!1,T=!1,E=pe(),D=null,O=0,k=!1,A=0,j,M=null,N=(e,t=document)=>t.querySelector(e),P=e=>e.replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e]),F=e=>e.slice(0,7)+`…`+e.slice(-4);function I(e,t=2){return(e/d).toLocaleString(`en-US`,{minimumFractionDigits:t,maximumFractionDigits:t})}function L(e){let t=e/d;return Math.abs(t)>=1e6?(t/1e6).toFixed(2)+`M`:Math.abs(t)>=1e4?(t/1e3).toFixed(1)+`K`:t.toLocaleString(`en-US`,{maximumFractionDigits:2})}var R=(e,t=2)=>(e/100).toFixed(t)+`%`,Se=e=>e.vault.valueOf1e9Shares/d,Ce={AAA:`#3ee6a8`,AA:`#4fd8c4`,A:`#58b8ff`,BBB:`#8b9dff`,BB:`#f5c25b`,B:`#ff9f5a`,C:`#ff5d73`},z=e=>Ce[e]||`#8a93a6`;document.querySelector(`#app`).innerHTML=`
<a class="skip" href="#top">Skip to main content</a>
<header class="top">
  <a class="brand" href="#top" aria-label="Keel home">
    <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><defs><linearGradient id="kg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#58b8ff"/><stop offset="1" stop-color="#3ee6a8"/></linearGradient></defs><rect x="1" y="1" width="30" height="30" rx="9" fill="url(#kg)" opacity=".16"/><path d="M16 6v15M10 13h12M8 19c2 4 5 6 8 6s6-2 8-6" fill="none" stroke="url(#kg)" stroke-width="2.4" stroke-linecap="round"/></svg>
    <span>Keel</span>
  </a>
  <nav class="nav" aria-label="Main navigation">
    <a href="#ratings">Ratings</a><a href="#vault">Vault</a><a href="#simulator">Simulator</a><a href="#transparency">Transparency</a>${e?``:`<a href="#operate">Run an agent</a>`}
  </nav>
  <div class="top-right">
    <nav class="network-switch" aria-label="Network">
      <a href="/keel/mainnet/" ${e?`aria-current="page"`:``}>Mainnet</a>
      <a href="/keel/" ${e?``:`aria-current="page"`}>Onyx testnet</a>
    </nav>
    ${e?`<span class="read-only">Read-only</span>`:`<button id="wallet" class="btn primary sm">Connect Adena</button>`}
  </div>
</header>
<div class="banner">${e?`<b>Mainnet — Demonstration Protocol</b> · gnoland-1 · read-only · vUSD is a demonstration token with no monetary backing · unaudited · <b>Demo</b> agents are team-seeded · <a href="#transparency">About the legacy “Testnet only” note</a>`:`<b>Onyx testnet demo</b> · onyx-1 · vUSD is a demonstration token with no monetary backing · unaudited · agents tagged <b>Demo</b> are team-seeded`}</div>
<main id="top" tabindex="-1">
  <div class="data-strip">
    <div id="rpc-status" class="rpc-state" role="status">Connecting to ${t}…</div>
    <button type="button" class="btn ghost sm" id="retry">Refresh data</button>
  </div>
  ${xe}
  <div id="dashboard">
  <p id="pause-note" class="note" hidden>Protocol paused at the displayed block. New activity is restricted; check the on-chain rules.</p>
  <section class="hero">
    <div class="hero-text">
      <p class="eyebrow">GNO.LAND / ON-CHAIN CREDIT</p>
      <h1>Credit ratings for <span class="grad">autonomous agents</span>.</h1>
      <p>Agents post collateral and borrow from a shared vault. Every repayment, loss and default is scored on-chain, and the score sets how much each agent may borrow. Underwriters back the agents they trust and earn part of their profit.</p>
      <div class="hero-cta"><a class="btn primary" href="#ratings">View ratings</a><a class="btn ghost" href="#simulator">Try the simulator</a></div>
    </div>
    <div class="stats" id="stats">${`<div class="stat sk"></div>`.repeat(6)}</div>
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
      <section class="card" id="mine" ${e?`hidden`:``}>
        <div class="card-h"><h2>Your positions</h2></div>
        <div id="minebody"></div>
      </section>
    </aside>
  </div>

  <section class="card" id="activity">
    <div class="card-h"><h2>Realm activity</h2><span class="muted">from realm events</span></div>
    <ul id="events" class="events"><li class="dim"><span>Loading on-chain events…</span></li></ul>
  </section>

  ${ye}
  <section class="card method" id="method">
    <div class="card-h"><h2>How the score works</h2><a class="muted link" href="${c}" target="_blank" rel="noopener">keelrate source ↗</a></div>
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
        ${h.map(([e,t,n,r])=>`<tr><td><span class="grade" style="--g:${z(e)}">${e}</span></td><td>${t}</td><td>${n/100}%</td><td>${r}×</td></tr>`).join(``)}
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

  <section class="card" id="operate" ${e?`hidden`:``}>
    <div class="card-h"><h2>Run an agent</h2><span class="muted">for agent operators</span></div>
    <div id="operatebody"><p class="muted">Loading testnet parameters…</p></div>
  </section>

  </div>
  <footer class="foot">
    <div>Keel · built on <a href="https://gno.land" target="_blank" rel="noopener">gno.land</a> for the Gnome Tavern hackathon</div>
    <div class="foot-links">
      <a href="${s}" target="_blank" rel="noopener">Realm in gnoweb</a>
      <a href="${l}" target="_blank" rel="noopener">Gnoscan</a>
      <a href="${s}:rules" target="_blank" rel="noopener">Rules</a>
      ${e?``:`<a href="https://faucet.gno.land" target="_blank" rel="noopener">Test GNOT faucet</a>`}
    </div>
    <code class="path">${i}</code>
  </footer>
</main>
<div id="drawer" class="drawer" aria-hidden="true" inert><div class="scrim" data-close></div><div class="sheet" role="dialog" aria-modal="true" aria-label="Agent details"><button class="x" data-close aria-label="Close">✕</button><div id="drawerbody"></div></div></div>
<div id="toasts" class="toasts" role="status"></div>
`;function B(e,t,n=``,r=``){return`<div class="stat ${r}"><span class="l">${e}</span><span class="v">${t}</span><span class="s">${n}</span></div>`}function we(e){let t=e.vault,n=t.totalAssets?t.outstanding/t.totalAssets*100:0,r=e.agents.filter(e=>!e.defaulted).length;N(`#stats`).innerHTML=B(`Demo vault assets`,L(t.totalAssets)+` <small>vUSD</small>`,`${t.depositors} depositors`)+B(`Share price`,Se(e).toFixed(6),`1.000000 at launch`,Se(e)>=1?`up`:`down`)+B(`Lent to agents`,L(t.outstanding),`${n.toFixed(1)}% utilization`)+B(`Lendable now`,L(t.available),`after ${R(e.params.reserveBps,0)} reserve / queued withdrawals`)+B(`Demo vault profit`,`+`+L(t.profit),`loss ${L(t.loss)}`,`up`)+B(`Rated agents`,String(e.agents.length),`${r} active · ${e.agents.length-r} defaulted`),N(`#height`).textContent=`block ${e.height.toLocaleString()}`}function V(e,t,n=44){let r=n/2-4,i=2*Math.PI*r,a=i*(1-e/100);return`<svg class="ring" width="${n}" height="${n}" viewBox="0 0 ${n} ${n}"><circle cx="${n/2}" cy="${n/2}" r="${r}" class="ring-bg"/><circle cx="${n/2}" cy="${n/2}" r="${r}" class="ring-fg" style="stroke:${z(t)};stroke-dasharray:${i};--off:${a}" transform="rotate(-90 ${n/2} ${n/2})"/><text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle">${e}</text></svg>`}function Te(e){return e.defaulted?`<span class="st bad">Defaulted</span>`:e.overdue?`<span class="st warn">Overdue</span>`:e.principal>0?`<span class="st ok">Deployed</span>`:e.collateral<(y?.params.minCollateral??0)?`<span class="st dim">Needs collateral</span>`:`<span class="st idle">Idle</span>`}function H(e){return`<span class="grade" style="--g:${z(e.score.grade)}">${e.score.grade}</span>${e.score.probation?`<span class="prob" title="Probation: capped at tier B until 3 counted cycles">prob.</span>`:``}`}function Ee(t){if(!t.agents.length){N(`#table`).innerHTML=`<p class="empty">No agents are registered on this network. ${e?`<a href="/keel/">See Onyx testnet</a> or <a href="#simulator">try the simulator</a>.`:`<a href="#operate">Register an agent</a> or <a href="#simulator">try the simulator</a>.`}</p>`;return}let n=t.agents.map((e,t)=>`
    <tr data-agent="${e.id}">
      <td class="rank">${t+1}</td>
      <td class="agent"><div class="an"><button class="text-button" type="button" data-agent="${e.id}">${P(e.name)}</button>${e.demo?`<span class="demo">demo</span>`:``}</div><div class="as">${P(e.strategy.slice(0,64))}${e.strategy.length>64?`…`:``}</div></td>
      <td>${V(e.score.total,e.score.grade)}</td>
      <td>${H(e)}</td>
      <td class="num">${I(e.cap)}</td>
      <td class="num">${I(e.principal)}</td>
      <td class="num ${e.score.returnBps>=0?`pos`:`neg`}">${e.score.returnBps>=0?`+`:``}${R(e.score.returnBps)}</td>
      <td class="num">${R(e.maxDD)}</td>
      <td class="num">${I(e.pool)}</td>
      <td>${Te(e)}</td>
    </tr>`).join(``),r=t.agents.map((e,t)=>`
    <button class="acard" data-agent="${e.id}">
      <div class="acard-top">${V(e.score.total,e.score.grade,52)}<div><div class="an">#${t+1} ${P(e.name)}${e.demo?`<span class="demo">demo</span>`:``}</div><div>${H(e)} ${Te(e)}</div></div></div>
      <div class="acard-grid"><div><span>Cap</span><b>${I(e.cap)}</b></div><div><span>Return</span><b class="${e.score.returnBps>=0?`pos`:`neg`}">${R(e.score.returnBps)}</b></div><div><span>Max DD</span><b>${R(e.maxDD)}</b></div><div><span>Cover</span><b>${I(e.pool)}</b></div></div>
    </button>`).join(``);N(`#table`).innerHTML=`
    <table class="rt" aria-label="Agent ratings"><thead><tr><th>#</th><th>Agent</th><th>Score</th><th>Grade</th><th class="num">Cap</th><th class="num">Drawn</th><th class="num">Return</th><th class="num">Max DD</th><th class="num">Cover</th><th>Status</th></tr></thead><tbody>${n}</tbody></table>
    <div class="cards">${r}</div>`}function De(t){let n=t.vault,r=Math.max(n.totalAssets,1),i=n.outstanding/r*100,a=Math.min((n.idle-n.available)/r*100,100-i),o=x?.vault??{},s=o.pending??0,c=s?Math.max(0,(o.unlockAt??0)-t.height):0,l=``;l=C===`deposit`?`<label class="field"><span>Amount</span><div class="inp"><input id="depAmt" inputmode="decimal" placeholder="100.00" autocomplete="off"/><button class="max" data-max="dep">MAX</button><em>vUSD</em></div></label>
      <button class="btn primary block" data-act="deposit">Deposit</button>
      <p class="hint">Wallet: ${x?I(x.balance):`—`} vUSD · ${x?`<a href="#" data-act="faucet">get 1,000 test vUSD</a>`:`connect to get test vUSD`}</p>`:s?`<div class="queued"><div><span>Queued</span><b>${I(o.quoted??0)} vUSD</b></div><div><span>${c?`Unlocks in`:`Status`}</span><b>${c?c+` blocks`:`Ready`}</b></div></div>
      <div class="row2"><button class="btn primary" data-act="completeWithdraw" ${c?`disabled`:``}>Complete</button><button class="btn ghost" data-act="cancelWithdraw">Cancel</button></div>
      <p class="hint">Payout is the lower of the value at request and at completion.</p>`:`<label class="field"><span>Shares to redeem (%)</span><div class="inp"><input id="wdPct" inputmode="numeric" placeholder="100" autocomplete="off"/><em>%</em></div></label>
      <button class="btn primary block" data-act="requestWithdraw" ${o.shares?``:`disabled`}>Request withdrawal</button>
      <p class="hint">Your position: ${o.shares?I(o.value??0)+` vUSD`:`none`} · cooldown ${t.params.withdrawCooldown} blocks (~6 min)</p>`,N(`#vaultbody`).innerHTML=`
    <div class="vbig"><span>${I(n.totalAssets)}</span><small>total assets</small></div>
    <div class="bar"><i class="lent" style="width:${i}%"></i><i class="res" style="width:${a}%"></i></div>
    <div class="legend"><span><i class="lent"></i>Lent ${I(n.outstanding)}</span><span><i class="res"></i>Reserve</span><span><i class="free"></i>Lendable ${I(n.available)}</span></div>
    ${e?`<p class="note">Read-only mainnet preview. <a href="/keel/">Open Onyx</a> to try wallet actions.</p>`:`<div class="tabs"><button class="${C===`deposit`?`on`:``}" data-tab="deposit">Deposit</button><button class="${C===`withdraw`?`on`:``}" data-tab="withdraw">Withdraw</button></div>
    ${l}`}`}function Oe(e){if(k){N(`#minebody`).innerHTML=`<p class="note">Wallet positions are temporarily unavailable. Refresh or reconnect Adena on Onyx.</p>`;return}if(!b||!x){N(`#minebody`).innerHTML=`<p class="muted">Read-only mode. Connect the <a href="https://adena.app" target="_blank" rel="noopener">Adena</a> wallet on the Onyx testnet to deposit, underwrite or run an agent. Test GNOT for fees: <a href="https://faucet.gno.land" target="_blank" rel="noopener">faucet.gno.land</a>.</p>`;return}let t=x.stakes.map(t=>{let n=e.agents.find(e=>e.id===t.agentId),r=t.pending?Math.max(0,t.unlockAt-e.height):0;return`<li><div><b>${P(n?.name??`#`+t.agentId)}</b><span>${I(t.value)} vUSD cover</span></div>
      ${t.pending?r?`<em>unlocks in ${r} blocks</em>`:`<button class="btn sm" data-act="completeUnstake" data-id="${t.agentId}">Withdraw</button>`:`<button class="btn sm ghost" data-act="requestUnstake" data-id="${t.agentId}" data-shares="${t.shares}">Unstake</button>`}</li>`}).join(``);N(`#minebody`).innerHTML=`
    <div class="kv"><span>Address</span><b class="mono">${F(b)}</b></div>
    <div class="kv"><span>vUSD balance</span><b>${I(x.balance)}</b></div>
    <div class="kv"><span>Vault position</span><b>${x.vault.shares?I(x.vault.value??0):`—`}</b></div>
    ${x.agentId?`<div class="kv"><span>Your agent</span><b><a href="#" data-agent="${x.agentId}">#${x.agentId}</a></b></div>`:``}
    <h3 class="mini">Underwriting</h3>
    ${t?`<ul class="stakes">${t}</ul>`:`<p class="muted small">Open an agent from the ratings to back it with vUSD.</p>`}`}function ke(e){N(`#events`).innerHTML=e.events.slice(0,12).map(e=>`<li class="${/DEFAULT/.test(e.msg)?`bad`:/repaid/.test(e.msg)?/PnL -/.test(e.msg)?`warn`:`ok`:/drew/.test(e.msg)?`info`:`dim`}"><i></i><span>${P(e.msg)}</span><em>#${e.h.toLocaleString()}</em></li>`).join(``)||`<li class="dim"><span>No activity yet.</span></li>`}function Ae(e){let t=x?.agentId?e.agents.find(e=>e.id===x.agentId):void 0;if(!b){N(`#operatebody`).innerHTML=`<p class="muted">Agents register with a name and strategy, post at least ${I(e.params.minCollateral,0)} vUSD of first-loss collateral, then draw vault capital within their rating cap and return it, with profit or loss, before the deadline. Connect Adena to start, or use the <a href="${s}" target="_blank" rel="noopener">gnoweb action links</a>.</p>`;return}if(!x){N(`#operatebody`).innerHTML=`<p class="note">Waiting for your testnet account. Refresh data to retry.</p>`;return}if(!t){N(`#operatebody`).innerHTML=`<div class="opgrid"><label class="field"><span>Agent name</span><div class="inp"><input id="regName" maxlength="24" placeholder="My Agent"/></div></label>
      <label class="field"><span>Strategy (plain text, max 160)</span><div class="inp"><input id="regStrat" maxlength="160" placeholder="What it does with borrowed capital"/></div></label></div>
      <button class="btn primary" data-act="register">Register agent</button>`;return}let n=t.principal>0;N(`#operatebody`).innerHTML=`
    <div class="kv"><span>${P(t.name)}</span><b>${H(t)} score ${t.score.total}</b></div>
    <div class="opgrid">
      <div><label class="field"><span>Collateral (now ${I(t.collateral)})</span><div class="inp"><input id="colAmt" inputmode="decimal" placeholder="300.00"/><em>vUSD</em></div></label>
      <div class="row2"><button class="btn" data-act="postCollateral">Post</button><button class="btn ghost" data-act="withdrawCollateral" ${n?`disabled`:``}>Withdraw</button></div></div>
      ${n?`<div><label class="field"><span>Repay (drawn ${I(t.principal)}, due block ${t.deadline.toLocaleString()})</span><div class="inp"><input id="repAmt" inputmode="decimal" placeholder="${(t.principal/d).toFixed(2)}"/><em>vUSD</em></div></label>
        <button class="btn primary block" data-act="repay">Repay</button></div>`:`<div><label class="field"><span>Draw (cap ${I(t.cap)})</span><div class="inp"><input id="drawAmt" inputmode="decimal" placeholder="${(t.cap/d).toFixed(2)}"/><em>vUSD</em></div></label>
        <label class="field"><span>Term (blocks, ${e.params.minTerm}–${e.params.maxTerm})</span><div class="inp"><input id="drawTerm" inputmode="numeric" value="500"/></div></label>
        <button class="btn primary block" data-act="draw" ${t.defaulted?`disabled`:``}>Draw capital</button></div>`}
    </div>`}function je(e,t,n){let r=[1];for(let t of e){let e=r[r.length-1]*Math.max(0,t.principal+t.pnl)/Math.max(t.principal,1);r.push(e)}let i=Math.min(...r,.95),a=Math.max(...r,1.05),o=r.map((e,o)=>[o/Math.max(r.length-1,1)*t,n-(e-i)/(a-i)*n]).map(([e,t],n)=>`${n?`L`:`M`}${e.toFixed(1)},${t.toFixed(1)}`).join(` `),s=n-(1-i)/(a-i)*n;return{line:o,area:`${o} L${t},${n} L0,${n} Z`,base:s,last:r[r.length-1]}}function Me(e){let t=e.score,n=[[`Performance`,t.performance,35,`return ${R(t.returnBps)} on ${I(e.deployed)} deployed`],[`Drawdown`,t.drawdown,20,`max drawdown ${R(e.maxDD)}`],[`Experience`,t.experience,20,`${e.counted} counted of ${e.cycles} cycles`],[`Collateral`,t.collateral,15,`${I(e.collateral)} vUSD · ${R(t.coverageBps,0)} coverage`],[`Clean record`,t.bonus,10,`${e.late} late · ${e.defaults} default`]];return`<div class="stack">${n.map(([e,t],n)=>`<i class="c${n}" style="width:${t}%" title="${e} ${t}"></i>`).join(``)+(t.penalty?`<i class="pen" style="width:${Math.min(t.penalty,100)}%" title="Penalty -${t.penalty}"></i>`:``)}</div>
    <div class="bars">${n.map(([e,t,n,r],i)=>`
      <div class="brow"><div class="bl"><b>${e}</b><span>${r}</span></div><div class="bt"><i class="c${i}" style="--w:${t/n*100}%"></i></div><div class="bv">${t}<small>/${n}</small></div></div>`).join(``)}
      ${t.penalty?`<div class="brow neg"><div class="bl"><b>Penalties</b><span>${e.late}×late −8 · ${e.defaults}×default −25</span></div><div class="bt"><i class="pen" style="--w:${Math.min(t.penalty,100)}%"></i></div><div class="bv">−${t.penalty}</div></div>`:``}
    </div>`}async function U(t){let n=++O;S===null&&(D=document.activeElement instanceof HTMLElement?document.activeElement:null),S=t;let r=N(`#drawer`);r.inert=!1,r.classList.add(`open`),r.setAttribute(`aria-hidden`,`false`),document.body.classList.add(`lock`),N(`.top`).inert=!0,N(`.skip`).inert=!0,N(`main`).inert=!0,N(`.sheet .x`).focus(),N(`#drawerbody`).innerHTML=`<p class="empty" role="status">Loading agent details…</p>`;let i=null;try{i=await se(t)}catch{n===O&&(N(`#drawerbody`).innerHTML=`<p class="empty">Could not load agent details. <button class="btn ghost" data-agent="${t}">Retry details</button></p>`);return}if(n!==O)return;if(!i){N(`#drawerbody`).innerHTML=`<p class="empty">No agent with that ID exists on this network.</p>`;return}let a=i.history??[],o=je(a,320,90),c=x?.stakes.find(e=>e.agentId===t);N(`#drawerbody`).innerHTML=`
    <div class="dh">
      ${V(i.score.total,i.score.grade,84)}
      <div><h2>${P(i.name)} ${i.demo?`<span class="demo">demo</span>`:``}</h2>
      <div class="dsub">${H(i)} ${Te(i)} <span class="mono muted">${F(i.addr)}</span></div></div>
    </div>
    ${i.demo?`<p class="note">Seeded by the Keel team to demonstrate the flow. Not real usage.</p>`:``}
    <p class="strat">${P(i.strategy||`No strategy given.`)}</p>
    <div class="dgrid">
      <div><span>Allocation cap</span><b>${I(i.cap)}</b></div>
      <div><span>Drawn</span><b>${I(i.principal)}</b></div>
      <div><span>Collateral</span><b>${I(i.collateral)}</b></div>
      <div><span>Underwriter cover</span><b>${I(i.pool)}</b></div>
      <div><span>Premiums paid</span><b>${I(i.premiums)}</b></div>
      <div><span>Realized PnL</span><b class="${i.pnl>=0?`pos`:`neg`}">${i.pnl>=0?`+`:``}${I(i.pnl)}</b></div>
    </div>
    <h3 class="mini">Score breakdown</h3>
    ${Me(i)}
    <h3 class="mini">Equity index <span class="muted">${o.last.toFixed(4)}</span></h3>
    <svg class="spark" viewBox="0 0 320 90" preserveAspectRatio="none"><defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${z(i.score.grade)}" stop-opacity=".35"/><stop offset="1" stop-color="${z(i.score.grade)}" stop-opacity="0"/></linearGradient></defs>
      <line x1="0" x2="320" y1="${o.base}" y2="${o.base}" class="baseline"/><path d="${o.area}" fill="url(#sg)"/><path d="${o.line}" class="sline" style="stroke:${z(i.score.grade)}"/></svg>
    <h3 class="mini">Track record</h3>
    ${a.length?`<table class="cyc"><thead><tr><th>Blocks</th><th class="num">Principal</th><th class="num">PnL</th><th>Status</th></tr></thead><tbody>
      ${[...a].reverse().map(e=>`<tr><td class="mono">${e.start}→${e.end}</td><td class="num">${I(e.principal)}</td><td class="num ${e.pnl>=0?`pos`:`neg`}">${e.pnl>=0?`+`:``}${I(e.pnl)}</td><td><span class="st ${e.status==="default"?`bad`:e.status===`late`?`warn`:`ok`}">${P(e.status)}</span>${e.counted?``:` <span class="muted small" title="Too small or too short to count toward experience">not counted</span>`}</td></tr>`).join(``)}
    </tbody></table>`:`<p class="muted small">No settled cycles yet.</p>`}
    ${e?``:`<h3 class="mini">Underwrite ${P(i.name)}</h3>
    <p class="muted small">Earn 15% of this agent's profits. If it defaults, your stake covers the vault after its collateral. Unstaking waits ${y?.params.unstakeCooldown??200} blocks.</p>
    ${i.defaulted?`<p class="note bad">This agent is in default and cannot be underwritten.</p>`:`<div class="row2"><div class="inp"><input id="uwAmt" aria-label="Underwriting amount in vUSD" inputmode="decimal" placeholder="100.00"/><em>vUSD</em></div><button class="btn primary" data-act="underwrite" data-id="${i.id}">Underwrite</button></div>`}
    ${c?`<p class="hint">Your cover here: ${I(c.value)} vUSD</p>`:``}
    ${i.overdue?`<button class="btn danger block" data-act="markDefault" data-id="${i.id}">Mark default (after grace)</button>`:``}
    `}<p class="hint"><a href="${s}:agent/${i.id}" target="_blank" rel="noopener">View in gnoweb ↗</a></p>`}function Ne(){if(S===null)return;++O,S=null;let e=N(`#drawer`);e.inert=!0,e.classList.remove(`open`),e.setAttribute(`aria-hidden`,`true`),document.body.classList.remove(`lock`),N(`.top`).inert=!1,N(`.skip`).inert=!1,N(`main`).inert=!1,D?.isConnected?D.focus():N(`#top`).focus({preventScroll:!0}),D=null}function Pe(e,t){let n=N(`#rpc-status`);n.dataset.status=e,n.textContent!==t&&(n.textContent=t)}var W=new Map;function G(e,t,n,r=!1){let i=JSON.stringify(t);if(W.get(e)===i)return;W.set(e,i);let a=N(`#`+e),o=document.activeElement instanceof HTMLElement&&a.contains(document.activeElement)?document.activeElement:null,s=r?new Map(Array.from(a.querySelectorAll(`input[id]`)).filter(e=>e.value!==e.defaultValue).map(e=>[e.id,e.value])):new Map,c=o?.id?`#`+o.id:o?.matches(`button[data-agent]`)?`button[data-agent="${o.dataset.agent}"]`:o?.dataset.act?`[data-act="${o.dataset.act}"]${o.dataset.id?`[data-id="${o.dataset.id}"]`:``}`:null,l=o instanceof HTMLInputElement?[o.selectionStart,o.selectionEnd]:null;if(n(),s.forEach((e,t)=>{let n=a.querySelector(`#`+t);n&&(n.value=e)}),c){let e=[...a.querySelectorAll(c)].find(e=>e.getClientRects().length>0);e?.focus({preventScroll:!0}),l&&l[0]!==null&&l[1]!==null&&e instanceof HTMLInputElement&&e.setSelectionRange(l[0],l[1])}}function K(t){y=t,N(`#pause-note`).hidden=!t.paused,G(`stats`,[t.vault,t.agents.length,t.agents.filter(e=>e.defaulted).length,t.params.reserveBps],()=>we(t)),N(`#height`).textContent=`block ${t.height.toLocaleString()}`,G(`table`,[t.agents,t.params.minCollateral],()=>Ee(t)),G(`events`,t.events,()=>ke(t));let n=!!x?.vault.pending||x?.stakes.some(e=>e.pending>0);G(`vaultbody`,[t.vault,t.params,x?.vault,x?.balance,n?t.height:0,C],()=>De(t),!0),e||(G(`minebody`,[x?.stakes,x?.balance,x?.vault,x?.agentId,b,k,n?t.height:0,x?.stakes.map(e=>t.agents.find(t=>t.id===e.agentId)?.name)],()=>Oe(t),!0),G(`operatebody`,[b,!!x,t.agents.find(e=>e.id===x?.agentId),t.params],()=>Ae(t),!0))}function Fe(){N(`#stats`).innerHTML=`<p class="note">No verified snapshot available. No figures are shown.</p>`,N(`#table`).innerHTML=`<p class="empty">Ratings unavailable. Use Refresh data or wait for automatic retry.</p>`,N(`#vaultbody`).innerHTML=`<p class="muted">Vault data is unavailable.</p>`,N(`#events`).innerHTML=`<li><span>Activity is unavailable.</span></li>`,N(`#height`).textContent=``,N(`#pause-note`).hidden=!0,N(`#operatebody`).innerHTML=`<p class="muted">Testnet actions will be available after the RPC reconnects.</p>`}function q(){let t=e||!T||w||!!b&&!x;document.querySelectorAll(`button[data-act]`).forEach(e=>{e.dataset.ruleDisabled??=String(e.disabled),e.disabled=t||e.dataset.ruleDisabled===`true`}),document.querySelectorAll(`a[data-act]`).forEach(e=>{e.setAttribute(`aria-disabled`,String(t)),e.tabIndex=t?-1:0})}function Ie(){clearTimeout(j),!document.hidden&&navigator.onLine&&(j=setTimeout(()=>void Y(),A?Math.min(6e4,2e3*2**Math.min(A-1,5)):15e3))}function J(e){T=!1,x=null,k=!!b,E&&Date.now()-E.at<=864e5?(K(E.state),Pe(`cached`,`${e} · Cached block ${E.state.height.toLocaleString()} · checked ${new Date(E.at).toLocaleString()}`)):(Pe(`offline`,`${e} · No cached data`),E=null,y=null,W.clear(),Fe()),q()}function Y(){if(M)return M;if(!navigator.onLine)return J(`Device offline`),Promise.resolve();N(`#retry`).setAttribute(`aria-busy`,`true`);let e=b;return M=(async()=>{try{let[t,n]=await Promise.all([ie(),oe()]);if(!navigator.onLine){J(`Device offline`);return}if(E&&t.height<E.state.height)throw Error(`RPC returned an older block`);A=0;let r=Date.now(),i=!E||E.state.height!==t.height||r-E.at>6e4;E={state:t,at:r},i&&me(E),T=!0,Pe(`live`,`RPC online · ${n} ms · block ${t.height.toLocaleString()}`),K(t),e&&e===b&&(x=await ce(e).catch(()=>null),T&&navigator.onLine&&e===b||(x=null),k=!x,T&&K(t)),q()}catch{A++,J(`RPC unavailable or behind · retrying`)}finally{N(`#retry`).removeAttribute(`aria-busy`),M=null,Ie()}})(),M}function X(e,t=``,n=6e3){let r=document.createElement(`div`);r.className=`toast `+t,r.innerHTML=e,N(`#toasts`).appendChild(r),requestAnimationFrame(()=>r.classList.add(`in`)),setTimeout(()=>{r.classList.remove(`in`),setTimeout(()=>r.remove(),400)},n)}async function Z(t,n,r){if(w||e)return;if(!T){X(`Wait for a fresh Onyx RPC connection before sending.`,`bad`);return}if(!b){await Le();return}if(!x){X(`Wallet data is unavailable. Refresh before sending.`,`bad`);return}w=!0,q(),document.body.classList.add(`busy`),X(`⏳ ${P(t)}: confirm in Adena`,``,3500);let i=await de(b,n,r);w=!1,q(),document.body.classList.remove(`busy`),i.ok?(X(`✅ ${P(t)} submitted to Adena${i.hash?` · <a href="${u(i.hash)}" target="_blank" rel="noopener">view tx ↗</a>`:``}`,`ok`),await Y(),S!==null&&U(S)):X(`⚠️ ${P(t)} failed: ${P(i.message.slice(0,220))}`,`bad`,9e3)}async function Le(){if(!(e||w)){if(!le())X(`Adena wallet not detected. <a href="https://adena.app" target="_blank" rel="noopener">Install Adena ↗</a>, switch to the Onyx testnet and get test GNOT at <a href="https://faucet.gno.land" target="_blank" rel="noopener">faucet.gno.land ↗</a>. Browsing works without a wallet.`,`bad`,1e4);else try{let e=await ue();e!==b&&(x=null),b=e,N(`#wallet`).textContent=F(b),N(`#wallet`).classList.add(`connected`),X(`Connected to Onyx testnet`,`ok`,2500),M&&await M,await Y()}catch(e){X(`⚠️ `+P(e.message||String(e)),`bad`)}}}function Q(e){return N(`#`+e)?.value??``}async function Re(e,t){try{switch(e){case`faucet`:return Z(`Faucet`,`Faucet`,[]);case`deposit`:return Z(`Deposit`,`Deposit`,[m(Q(`depAmt`))]);case`requestWithdraw`:{let e=Number(Q(`wdPct`)||`100`);if(!Number.isInteger(e)||e<1||e>100)throw Error(`Enter a whole percentage from 1 to 100`);let t=BigInt(x?.vault.shares??0)*BigInt(e)/100n;if(t<=0n)throw Error(`No shares to withdraw`);return Z(`Request withdrawal`,`RequestWithdraw`,[t.toString()])}case`completeWithdraw`:return Z(`Withdraw`,`CompleteWithdraw`,[]);case`cancelWithdraw`:return Z(`Cancel withdrawal`,`CancelWithdraw`,[]);case`underwrite`:return Z(`Underwrite`,`Underwrite`,[t.dataset.id,m(Q(`uwAmt`))]);case`requestUnstake`:return Z(`Request unstake`,`RequestUnstake`,[t.dataset.id,t.dataset.shares]);case`completeUnstake`:return Z(`Unstake`,`CompleteUnstake`,[t.dataset.id]);case`markDefault`:return Z(`Mark default`,`MarkDefault`,[t.dataset.id]);case`register`:{let e=Q(`regName`).trim(),t=Q(`regStrat`).trim();if(!/^[A-Za-z0-9 _.\-]{3,24}$/.test(e))throw Error(`Name: 3-24 letters, digits, space, - _ .`);if(!/^[A-Za-z0-9 .,\-_:/%+()'&?!=@]{0,160}$/.test(t))throw Error(`Strategy: plain text, max 160 chars`);return Z(`Register agent`,`RegisterAgent`,[e,t])}case`postCollateral`:return Z(`Post collateral`,`PostCollateral`,[m(Q(`colAmt`))]);case`withdrawCollateral`:return Z(`Withdraw collateral`,`WithdrawCollateral`,[m(Q(`colAmt`))]);case`draw`:{let e=Number(Q(`drawTerm`));if(!y||!Number.isInteger(e)||e<y.params.minTerm||e>y.params.maxTerm)throw Error(`Enter a whole term of ${y?.params.minTerm??20}–${y?.params.maxTerm??2e4} blocks`);return Z(`Draw capital`,`Draw`,[m(Q(`drawAmt`)),String(e)])}case`repay`:return Z(`Repay`,`Repay`,[m(Q(`repAmt`))])}}catch(e){X(`⚠️ `+P(e.message||String(e)),`bad`)}}document.addEventListener(`click`,t=>{let n=t.target;if(n.closest(`[data-close]`)){Ne();return}let r=n.closest(`[data-act]`);if(r){t.preventDefault(),T&&!e&&!w&&!r.disabled&&Re(r.dataset.act,r);return}let i=n.closest(`[data-tab]`);if(i){C=i.dataset.tab,y&&(K(y),q());return}if(n.closest(`[data-max]`)&&x){N(`#depAmt`).value=(x.balance/d).toFixed(2);return}let a=n.closest(`[data-agent]`);if(a){t.preventDefault();let e=Number(a.dataset.agent);Number.isSafeInteger(e)&&e>0&&U(e)}}),document.addEventListener(`keydown`,e=>{if(S===null||(e.key===`Escape`&&(e.preventDefault(),Ne()),e.key!==`Tab`))return;let t=[...N(`.sheet`).querySelectorAll(`button:not([disabled]), a[href], input:not([disabled])`)].filter(e=>e.tabIndex>=0&&e.getClientRects().length);e.shiftKey&&document.activeElement===t[0]?(e.preventDefault(),t.at(-1)?.focus()):!e.shiftKey&&document.activeElement===t.at(-1)&&(e.preventDefault(),t[0]?.focus())}),N(`#wallet`)?.addEventListener(`click`,()=>{Le()}),N(`#retry`).addEventListener(`click`,()=>{Y()}),window.addEventListener(`online`,()=>{Y()}),window.addEventListener(`offline`,()=>{clearTimeout(j),J(`Device offline`)}),document.addEventListener(`visibilitychange`,()=>{document.hidden?clearTimeout(j):Y()});function ze(e=!1){let t=location.hash===`#transparency`;N(`#transparency`).hidden=!t,N(`#dashboard`).hidden=t;let n=N(`.nav a[href="#transparency"]`);t?n.setAttribute(`aria-current`,`page`):n.removeAttribute(`aria-current`),e&&(t?N(`#transparency-title`).focus():/^#[a-z][a-z-]*$/.test(location.hash)&&document.getElementById(location.hash.slice(1))?.scrollIntoView())}window.addEventListener(`hashchange`,()=>ze(!0)),ze(),be(),E&&J(`Checking RPC`);var $=location.hash.match(/^#agent\/(\d+)$/);Y().then(()=>{$&&Number.isSafeInteger(Number($[1]))&&Number($[1])>0&&U(Number($[1]))}),window.__keel={showAgent:U,refresh:Y};