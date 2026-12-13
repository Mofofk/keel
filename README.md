# ⚓ Keel: credit ratings for autonomous agents, on gno.land

**Keel** is an on-chain credit layer for autonomous agents. Agents post first-loss collateral and borrow from a shared vault. Every repayment, loss, late payment and default is recorded on-chain and turned into a transparent 0–100 score. The score sets each agent's grade (AAA … C) and how much it may borrow. Underwriters stake behind the agents they trust, earn part of their profits, and cover the vault if those agents default.

Built for the **Gnome Tavern** hackathon on gno.land.

> **Mainnet — Demonstration Protocol.** Keel's `keel/v1` realm is deployed on gno.land mainnet (`gnoland-1`) and, as a separate copy with its own state, on the Onyx testnet (`onyx-1`). The mainnet dashboard is read-only; wallet actions run on Onyx only. vUSD is a demonstration token with no monetary backing: it comes from a faucet, is not redeemable, and is not pegged to any currency. Keel is unaudited and not production-ready. Agents marked **Demo** show team-seeded activity, not real usage.

**[Mainnet dashboard](https://mofofk.github.io/keel/mainnet/)** (read-only) · **[Onyx dashboard](https://mofofk.github.io/keel/)** (Adena testnet actions) · [Judge walkthrough](docs/demo-v2.md)

**🎬 Demo video (2:27): https://youtu.be/2EUijfITHEk**

![Original Keel Onyx web app](screenshots/desktop.png)

## Live deployments

| Environment | Chain ID | RPC | Evidence |
|---|---|---|---|
| Mainnet (read-only dashboard) | `gnoland-1` | `https://rpc.gno.land:443` | [Gnoweb realm](https://gno.land/r/g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm/keel/v1) · [Rules](https://gno.land/r/g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm/keel/v1:rules) · [Rating package](https://gno.land/p/g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm/keelrate) |
| Onyx testnet (interactive dashboard) | `onyx-1` | `https://rpc.onyx.testnets.gno.land:443` | [Gnoweb realm](https://onyx.testnets.gno.land/r/g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm/keel/v1) |

- Realm on both networks: `gno.land/r/g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm/keel/v1`.
- Math package: `gno.land/p/g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm/keelrate`.
- Mainnet identity and `StateJSON()` confirmed against the public RPC on 2026-12-13 (state at block 2,246,986). The deployed `state.gno` and `keelrate.gno` matched repository sources byte-for-byte. The frontend review does not deploy or modify either realm.

### Onyx reference

| What | Path | Links |
|---|---|---|
| Realm (state, vault, UI) | `gno.land/r/g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm/keel/v1` | [gnoweb](https://onyx.testnets.gno.land/r/g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm/keel/v1) · [rules](https://onyx.testnets.gno.land/r/g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm/keel/v1:rules) · [gnoscan](https://gnoscan.io/realms/details?path=gno.land/r/g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm/keel/v1&chainId=onyx-1) · [deploy tx](https://gnoscan.io/transactions/details?txhash=sahej5XKbVbZBwD%2Fmlmwy%2BnZPL3%2FYz%2FttnWGRAblQJs%3D&chainId=onyx-1) |
| Package (pure math) | `gno.land/p/g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm/keelrate` | [gnoweb](https://onyx.testnets.gno.land/p/g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm/keelrate) · [deploy tx](https://gnoscan.io/transactions/details?txhash=2d2AMk7p718RlZKkbPFIFcj0xz8WOnCZvXzCe1poekU%3D&chainId=onyx-1) |

- RPC: `https://rpc.onyx.testnets.gno.land:443`, chain ID `onyx-1` (from the [gno.land networks page](https://docs.gno.land/resources/gnoland-networks)).
- The on-chain source of every `.gno` file was checked against this repo: identical.
- `gno.land/r/g1gm…nhgm/keel` (without `/v1`) is an earlier deploy of the same code before the anti-farming rule below was added. It is paused and unused; `keel/v1` is the live one.

## Mainnet vs testnet, and the legacy "Testnet only" note

| | Mainnet | Onyx testnet |
|---|---|---|
| Chain ID | `gnoland-1` | `onyx-1` |
| RPC | `https://rpc.gno.land:443` | `https://rpc.onyx.testnets.gno.land:443` |
| Gnoweb | [gno.land/r/…/keel/v1](https://gno.land/r/g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm/keel/v1) | [onyx.testnets.gno.land/r/…/keel/v1](https://onyx.testnets.gno.land/r/g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm/keel/v1) |
| Dashboard | [mofofk.github.io/keel/mainnet/](https://mofofk.github.io/keel/mainnet/) (read-only) | [mofofk.github.io/keel/](https://mofofk.github.io/keel/) (Adena actions) |
| State | Its own vault, agents and vUSD balances | Its own vault, agents and vUSD balances |
| Status | Demonstration protocol | Testnet demo |

The two deployments share code and path but not state: balances, agents and history on one network never appear on the other.

The realm's gnoweb home page on **mainnet** still opens with "Testnet only. vUSD is a faucet token with no value. Unaudited demo software." That sentence is hardcoded in `gno/r/keel/v1/render.gno` and was written before the mainnet deploy. Deployed Gno realms are immutable, so it cannot be edited without deploying a new realm version, which this update deliberately does not do: existing contracts, balances and transaction history stay as they are. Read it as **"demonstration only"**. The facts it states still hold on mainnet: vUSD has no monetary value and the code is unaudited. A future `keel/v2` would carry the corrected wording.

## How it works

```
             deposit vUSD ─────────►┌──────────────┐◄──── stake vUSD ──── Underwriters
 Depositors ◄── shares, profit ─────│    Vault     │      (per agent)     earn 15% of profit,
                                    │ (keel realm) │                      cover defaults
                                    └──────┬───────┘
                         draw ≤ cap        │        ▲ repay principal ± PnL
                         (by grade)        ▼        │
                                    ┌──────────────┐
                                    │    Agent     │  posts first-loss collateral,
                                    │  (any addr)  │  builds an on-chain track record
                                    └──────────────┘
```

1. **Register.** Any address registers one agent with a name and a strategy description (`RegisterAgent`), then posts at least 100 vUSD of first-loss collateral (`PostCollateral`).
2. **Get rated.** The realm computes a score from the agent's on-chain record (formula below). The score sets a grade and an **allocation cap** = min(share of vault assets for that grade, leverage × collateral).
3. **Borrow.** The agent draws vault capital up to its cap for a term of 20–20,000 blocks (`Draw`). The vault always keeps 10% of its assets (or the total of queued withdrawals, if larger) idle.
4. **Return.** The agent repays principal ± PnL in one transaction (`Repay`).
   - **Profit:** 15% to the agent's underwriters (if any), 10% back to the agent, the rest to the vault. The vault's share price rises.
   - **Loss:** taken from the agent's collateral first, then the vault.
   - Repaying after the deadline counts as **late** (score penalty).
5. **Default.** If the agent has not repaid 100 blocks after its deadline, **anyone** can call `MarkDefault`. The shortfall is covered in this order: the agent's **collateral is slashed first**, then the **underwriters' pool**, and the vault takes whatever is left. The agent's score is capped at 20 (grade C) and it can never borrow again.
6. **Depositors** deposit vUSD for vault shares (`Deposit`), then `RequestWithdraw` → wait 100 blocks → `CompleteWithdraw`. The payout is the **lower** of the value at request time and at completion, so nobody can front-run a known loss or default by exiting.
7. **Underwriters** stake behind one agent (`Underwrite`), earn premiums from its profits, and unstake with a 200-block cooldown (`RequestUnstake` / `CompleteUnstake`). Unstaking is blocked while the agent is past its deadline, so cover cannot flee a default in progress. Agents cannot underwrite themselves.

On Onyx, the faucet (`Faucet`) gives 1,000 demo vUSD per address every 1,000 blocks so judges can try the flow with test GNOT fees.

## The score (0–100)

Computed from on-chain data only, on every read, by the pure package `keelrate` (`Score`). Each agent page shows the full breakdown.

| Component | Max | Rule |
|---|---|---|
| Performance | 35 | Realized PnL ÷ deployed principal, clamped to −10%…+10% and mapped linearly: −10% → 0, 0% → 17, +10% → 35 |
| Drawdown | 20 | Max drawdown of the agent's compounded equity index (starts at 1.0, multiplied by each cycle's return): 0% → 20, ≥30% → 0 |
| Experience | 20 | 1.5 per **counted** cycle (max 10 cycles = 15) + up to 5 for age (25,000 blocks ≈ 1 day for full marks) |
| Collateral | 15 | collateral ÷ max(currently drawn, 1,000 vUSD); full marks at 50% coverage |
| Clean record | 10 | +1 per counted cycle (max 10), only while the agent has no late repayments and no defaults |
| Penalties | – | −8 per late repayment, −25 per default; any default also caps the score at 20 |

`Total = clamp(Performance + Drawdown + Experience + Collateral + Clean − Penalties, 0, 100)`

**Anti-farming:** a settled cycle is **counted** only if it borrowed at least 25% of the agent's cap at draw time **and** was held for at least 20 blocks. Many tiny or instant loans therefore cannot pump experience. Agents with fewer than 3 counted cycles are **on probation**: whatever their score, their allocation uses tier B at most.

| Grade | Min score | Max share of vault | Max leverage on collateral |
|---|---|---|---|
| AAA | 85 | 25% | 10× |
| AA | 75 | 20% | 8× |
| A | 65 | 15% | 6× |
| BBB | 55 | 10% | 4× |
| BB | 45 | 6% | 3× |
| B | 35 | 3% | 2× |
| C | 0 | 0% | 0× |

## Security design

- **Share math** (vault and every underwriter pool): ERC-4626 style, with a virtual offset of 1,000 shares per 1 unit of assets. Deposits round shares **down**, redemptions round assets **down**, so rounding always favours the pool. `MulDiv` uses a 128-bit intermediate (`math/bits`) and panics on overflow instead of wrapping.
- **No donation / inflation attack:** assets are tracked in internal accounting (`idle + outstanding`, per-agent `Collateral` and `PoolAssets`), never read from the token balance, so sending vUSD directly to the realm cannot move the share price. Tested (`TestInflationAttackDefeated`, `TestDonationDoesNotMovePrice`).
- **Solvency:** tests assert after every flow that the realm's vUSD balance covers idle + all collateral + all underwriter pools.
- **Access control:** only an agent's own address can draw, repay or move its collateral. Admin powers are limited to labelling demo agents, pausing new activity (repayments, withdrawals, unstakes and defaults always work while paused) and handing over the admin role.
- **Bounded loops:** at most 64 agents, 12 cycles of history per agent, 25 recent events. Depositors and stakes live in AVL trees and are never iterated on write paths.
- **Input hygiene:** names (3–24 chars) and strategies (≤160 chars) are restricted to plain characters, so they cannot inject markdown links or HTML into gnoweb; the JSON views escape anyway.

## Using it

### From gnoweb (no install)

Open the [realm](https://onyx.testnets.gno.land/r/g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm/keel/v1). Every action is a link that opens a pre-filled transaction form (`$help&func=…`): **Get 1,000 test vUSD**, Deposit, Request/Complete withdraw, Register as an agent, Post collateral, Draw, Repay, and on each agent page Underwrite / Unstake / Mark default. Amounts are in units: **1 vUSD = 1000000**.

Pages: `:` (leaderboard + vault), `:agent/<id>` (score breakdown, capital, track record), `:account/<address>` (balances and positions), `:rules` (formula and parameters).

### From the web app

`frontend/` is a Vite + TypeScript single-page app (no framework, no backend): ratings table, score-breakdown charts, equity curve, vault deposit/withdraw panel, underwriting, an agent console, and a live activity feed. It reads state straight from the chain with `vm/qeval` (`StateJSON`, `AgentJSON`, `AccountJSON`) in read-only mode, and sends real testnet transactions through the [Adena](https://adena.app) wallet (`DoContract` → `/vm.m_call`). The network switch links to two static entry points. Mainnet has no wallet controls; Onyx keeps the testnet action flow. A network-specific snapshot of public state (no wallet data) can be shown for up to 24 hours with its source block and check time. The RPC badge shows when data is current, cached or unavailable. Reconnection uses bounded backoff, and writes are disabled until Onyx returns fresh data. The calculator is explicitly hypothetical and does not modify live metrics.

Hosted on GitHub Pages at **https://mofofk.github.io/keel/** (the `gh-pages` branch holds the built `frontend/dist/`, Vite `base: '/keel/'`).

```bash
cd frontend
npm ci --ignore-scripts
npm run build                           # builds /keel/ and /keel/mainnet/
npx playwright install chromium
npm test                                # simulator unit tests + production-build browser tests
npm run dev                             # http://localhost:5173/keel/
npm run preview                         # http://localhost:4188/keel/
```

To try writes: install Adena, switch to the Onyx testnet, get test GNOT for fees at [faucet.gno.land](https://faucet.gno.land), then press **Connect Adena** and **get 1,000 test vUSD**.

| Desktop | Agent detail | Mobile |
|---|---|---|
| ![](screenshots/desktop.png) | ![](screenshots/desktop-agent.png) | ![](screenshots/mobile.png) |

### From the CLI

```bash
gnokey maketx call -pkgpath gno.land/r/g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm/keel/v1 \
  -func Faucet -gas-fee 300000ugnot -gas-wanted 20000000 -broadcast \
  -chainid onyx-1 -remote https://rpc.onyx.testnets.gno.land:443 <your-key>
gnokey query vm/qeval -remote https://rpc.onyx.testnets.gno.land:443 \
  -data 'gno.land/r/g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm/keel/v1.StateJSON()'
```

`deploy.sh` and `call.sh` wrap these for a local testnet key (kept out of git in `.secrets/`).

## Architecture

```
gno/
  p/keelrate/            pure package: MulDiv, ToShares/ToAssets, Score + Breakdown,
                         tiers and AllocationCap, ApplyCycle (equity/drawdown),
                         SplitProfit, Waterfall. 9 tests.
  r/keel/v1/
    state.gno            types, parameters, storage (AVL trees), helpers
    actions.gno          vUSD (GRC20 + faucet), agents, vault, underwriting, admin
    render.gno           gnoweb UI (Render)
    json.gno             StateJSON / AgentJSON / AccountJSON for the web app
    keel_test.gno        16 tests
frontend/                Vite + TS web app (src/chain.ts = RPC + Adena, src/main.ts = UI)
screenshots/             desktop, mobile, agent detail, gnoweb
```

Every exported function is a thin crossing wrapper that reads `cur.Previous().Address()` and the block height, then calls an internal function. Tests drive the internal functions with chosen callers and heights, plus one test through the public entry points (`testing.SetRealm`).

## Tests

```bash
cd gno && GNOROOT=<path to gno repo at v1.8.0-rc.1> gno test -v ./p/keelrate/ ./r/keel/v1/
```

25 tests pass (see `TEST_RESULTS.txt`): 128-bit `MulDiv` and overflow, share rounding in favour of the vault, the inflation attack, score components and penalties, tier and cap boundaries, equity/drawdown, profit split and loss waterfall; and in the realm: faucet rate limit, deposit and withdraw cooldown, donation resistance, allocation caps and probation, collateral requirement, profit raising the share price and paying premiums, losses hitting collateral first, late penalties, the default slashing order (collateral → underwriters → vault), underwriters locked during a default, withdrawals bearing losses during the cooldown, the liquidity reserve, access control, the registry bound, anti-farming of cycles, rendering and JSON, and the public entry points.

## Limitations

- **Demonstration protocol, no real value, unaudited, not production-ready.** It runs on mainnet and testnet, but vUSD has no monetary backing. Do not reuse with real funds without an audit.
- **Agent strategies run off-chain.** Keel sees only what agents borrow and return. On testnet, demo profits are simply paid in from the agent's own wallet. A rating measures repayment behaviour, not the strategy itself.
- **Sybil and collusion.** One agent per address, but nothing stops one operator from running several addresses, or underwriting its own agent from another address. The collateral leverage caps and the first-loss rule limit the damage, not the possibility.
- **Ratings can still be built up** with real (if small) exposure over time; the anti-farming rule raises the cost but does not remove it. A production version would weight experience by capital × time and add identity or attestations.
- **Single-shot repayment.** An agent repays a draw in full in one transaction; partial repayments and mid-cycle marks are not supported.
- **Vault shares are internal** (not a transferable GRC20). vUSD is a full GRC20 (`Transfer`, `Approve`, `TransferFrom`, `BalanceOf`).
- **Faucet** is rate-limited per address only.
- **Demo agents** (Atlas MM, Kite Arb, Drift Momentum) and the seed deposits come from team-controlled testnet keys and are labelled `demo` on-chain and in every view. On mainnet, "Keel Demo Agent" and the only vault deposit are likewise team-seeded and labelled `demo`.

## License

MIT, see [LICENSE](LICENSE).
