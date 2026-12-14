import { CHAIN_ID, CHAIN_NAME, MAINNET, REALM, REALM_WEB, PKG_WEB, GNOSCAN_REALM, RPC } from "./chain";

export const transparency = `
<section id="transparency" class="transparency" hidden aria-labelledby="transparency-title">
  <header class="transparency-head">
    <p class="eyebrow">PUBLIC RECORD / ${CHAIN_ID}</p>
    <h1 id="transparency-title" tabindex="-1">Protocol transparency</h1>
    <p class="muted">Check where every number comes from, what the contracts enforce, and what this demo does not prove.</p>
    <a href="#top">← Back to dashboard</a>
  </header>
  <div class="trans-grid">
    <section class="card"><h2>Deployment &amp; evidence</h2><dl>
      <dt>Network</dt><dd>${CHAIN_NAME} (${CHAIN_ID}) · ${MAINNET ? "read-only" : "testnet wallet actions"}</dd>
      <dt>Realm path</dt><dd><code>${REALM}</code></dd>
      <dt>Status</dt><dd>${MAINNET ? "Mainnet — Demonstration Protocol. The same <code>keel/v1</code> code is deployed on gno.land mainnet (gnoland-1) and on the Onyx testnet (onyx-1); each network has its own separate state." : "Onyx testnet deployment (onyx-1). A separate copy with its own state runs on gno.land mainnet (gnoland-1)."}</dd>
      ${MAINNET ? '<dt>Legacy notice</dt><dd>The realm’s own gnoweb page still says “Testnet only”. That line is hardcoded in the deployed <code>render.gno</code>, which was written before the mainnet deploy. Gno realms cannot be edited in place, so the text stays until a future version is deployed. It does not change what runs on mainnet: a demonstration protocol using a no-value token.</dd>' : ""}
      <dt>RPC</dt><dd><a href="${RPC}/status" target="_blank" rel="noopener">${RPC}</a></dd>
      <dt>Dashboard data</dt><dd>Public realm JSON via <code>vm/qeval</code>. The dashboard shows the block returned by the realm and labels any cached snapshot with its check time.</dd></dl>
      <div class="foot-links"><a href="${REALM_WEB}">Gnoweb realm</a><a href="${GNOSCAN_REALM}">Gnoscan</a><a href="${PKG_WEB}">Rating source</a><a href="https://github.com/Mofofk/keel">GitHub</a></div>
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
      <a href="${REALM_WEB}:rules">Read the on-chain rules</a>
    </section>
  </div>
</section>`;
