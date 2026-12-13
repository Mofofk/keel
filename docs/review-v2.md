# Keel V2: Gnome Tavern review

**Branch:** `review/keel-v2`, based on upstream `main` at `af9a4e4ed8f9283cb42b6d0fd96e4b479bc08001`. This is a frontend/documentation review. No on-chain transactions, contract changes, or GitHub Pages deployment were made.

## Implementation priorities

1. **P0: Make network and data provenance obvious.** The original source only built the Onyx app; the read-only mainnet preview lived on `gh-pages`. One shared Vite build now emits both existing URLs, with an explicit switch, network-specific explorer links, and separate caches. Mainnet omits wallet controls and also rejects signing at the chain adapter. Onyx checks the still-selected chain and account before passing a request to Adena.
2. **P0: Make outages honest and recoverable.** The badge checks chain identity, catch-up state and recent block time before calling data current. Public snapshots are scoped to network and realm, show their source block and check time, and expire after 24 hours. Automatic retry uses exponential backoff capped at one minute; coming online or returning to a visible tab retries immediately. No cache means an unavailable state, not zero values. Testnet writes freeze without fresh data. Account-query failures do not hide otherwise valid public state.
3. **P1: Make the product legible on a phone and easy to judge.** The responsive dashboard, network controls, empty/loading/hard-error states and mobile cards retain the existing vault, agent details, track record and activity. Transparency is an independently linkable view (`#transparency`) with deployment evidence, risk, admin powers and clear demo limitations. The simulator uses v1 integer scoring and allocation rules, explains probation and draw constraints, and never touches either network.
4. **P1: Verify and document.** Updated README, a two-minute [judge script](demo-v2.md), TypeScript/build validation, browser tests in CI, and keyboard/focus/contrast checks. Selective rerenders avoid replacing unchanged tables and retain draft values on refresh. Production JS + CSS is about 22.6 kB gzip; no runtime dependencies or external fonts were introduced. No benchmark claims are made.

## Verification

| Check | Result |
|---|---|
| Clean frontend dependency install and TypeScript/Vite production build | Passed. Emits `dist/index.html` and `dist/mainnet/index.html`, sharing the same assets. |
| Scoring and allocation unit tests | 5/5 passed. Covers rounding, clamps, probation, lateness, default and cap limits. |
| Production-build browser integration | 5/5 passed on Chromium 145. Includes network switching/no mainnet wallet access, cached/outage/recovery states, phone calculator and transparency page, Onyx wallet stub and wrong-chain rejection, keyboard modal and axe WCAG A/AA checks on public views. Automated accessibility checks are not a conformance audit. |
| Public mainnet | RPC reported `gnoland-1`; deployed scoring package and realm state source matched repo bytes. The review build rendered unmodified live public RPC payloads (relayed via workspace egress) on desktop at block 2,247,038 and phone at 2,247,040, with no page exceptions. It showed 600 **demo vUSD** and one team-marked Demo agent. These are dated observations, not adoption or financial figures. |
| Public Onyx | Gnoweb rendered the three named demo agents. Public Onyx RPC requests timed out from this environment. Onyx UI and the wallet path were verified with fixtures; real Adena signing was not attempted. |
| Scope | Contract source tree is unchanged. No credentials, signing, broadcasts, pushes, or production deployments. |

## Before publishing

- Import the attached review branch and inspect the diff. Run the frontend and existing Gno jobs on GitHub.
- From the intended deployment origin, check that both RPC endpoints answer and allow browser requests. Repeat the real Onyx read-only smoke and optionally connect a test wallet on Onyx without sending a transaction. Do not publish over the working testnet app if this check fails.
- Verify both URL paths from a staging preview. Publish only after approval; no realm redeploy is needed.
