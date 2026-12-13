import { simulate } from "./rating";

export const simulator = `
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
</section>`;

function amount(v: bigint) {
  const whole = (v / 1_000_000n).toLocaleString("en-US");
  const fraction = (v % 1_000_000n).toString().padStart(6, "0").replace(/0+$/, "");
  return fraction ? whole + "." + fraction : whole;
}

export function startSimulator() {
  const form = document.querySelector<HTMLFormElement>("#sim-form")!;
  const out = document.querySelector<HTMLElement>("#sim-output")!;
  function render() {
    if (Array.from(form.elements).some(el => el instanceof HTMLInputElement && !el.validity.valid)) {
      out.textContent = "Enter a value within the allowed range for every field.";
      return;
    }
    const input = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
    const n = (name: string) => input(name).valueAsNumber;
    const units = (name: string) => BigInt(Math.round(n(name) * 1_000_000));
    const x = { returnBps: Math.round(n("ret") * 100), drawdownBps: Math.round(n("dd") * 100),
      cycles: n("cycles"), age: n("age"), late: n("late"), defaults: n("defaults"),
      collateral: units("collateral"), vault: units("vault"), outstanding: units("outstanding") };
    const r = simulate(x);
    const constraints = [
      x.defaults > 0 && "Default history caps the score at 20.",
      x.collateral < 100_000_000n && "A draw requires at least 100 vUSD of collateral.",
      x.outstanding > 0n && "An outstanding draw must be repaid first.",
      r.cap < 10_000_000n && "The cap is below the 10 vUSD minimum draw.",
    ].filter(Boolean).join(" ");
    out.innerHTML = `<p class="eyebrow">SIMULATED RESULT</p>
      <p class="sim-score"><strong>${r.score}</strong><span> / 100 · grade ${r.grade}</span></p>
      <p>Allocation tier <b>${r.tier}</b>${r.probation ? " · probation cap applies" : ""}</p>
      <p>Allocation cap <b>${amount(r.cap)} vUSD</b></p>
      <p class="muted small">Vault ceiling ${amount(r.byVault)} vUSD · collateral ceiling ${amount(r.byCollateral)} vUSD</p>
      <p class="muted small">Performance ${r.performance}/35 · Drawdown ${r.drawdown}/20 · Experience ${r.experience}/20 · Collateral ${r.collateral}/15 · Clean record ${r.bonus}/10 · Penalty ${r.penalty}</p>
      ${constraints ? `<p class="hint">${constraints}</p>` : ""}`;
  }
  form.addEventListener("input", render);
  form.addEventListener("submit", event => event.preventDefault());
  form.addEventListener("reset", () => setTimeout(render, 0));
  render();
}
