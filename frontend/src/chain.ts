// Chain access: read state over the gno.land JSON-RPC (vm/qeval) and send
// transactions through the Adena wallet. No backend, no indexer.

// Each static entry selects its network before any RPC request or wallet access.
export const MAINNET = document.documentElement.dataset.network === "mainnet";
export const CHAIN_ID = MAINNET ? "gnoland-1" : "onyx-1";
export const CHAIN_NAME = MAINNET ? "Gno.land mainnet" : "Gno.land Onyx testnet";
export const RPC = MAINNET ? "https://rpc.gno.land:443" : "https://rpc.onyx.testnets.gno.land:443";
export const REALM = "gno.land/r/g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm/keel/v1";
export const PKG = "gno.land/p/g1gmllmzz8kx2m75f0t2ylmc5gcfpcl4yaf9nhgm/keelrate";
export const GNOWEB = MAINNET ? "https://gno.land" : "https://onyx.testnets.gno.land";
export const REALM_WEB = GNOWEB + REALM.replace("gno.land", "");
export const PKG_WEB = GNOWEB + PKG.replace("gno.land", "");
export const GNOSCAN_REALM = `https://gnoscan.io/realms/details?path=${REALM}&chainId=${CHAIN_ID}`;
export const GNOSCAN_TX = (hash: string) => `https://gnoscan.io/transactions/details?txhash=${encodeURIComponent(hash)}&chainId=${CHAIN_ID}`;
export const UNIT = 1_000_000;

export interface Score {
  total: number; grade: string; probation: boolean; tierGrade: string;
  performance: number; drawdown: number; experience: number; collateral: number; bonus: number; penalty: number;
  returnBps: number; coverageBps: number;
}
export interface Cycle { principal: number; returned: number; pnl: number; start: number; end: number; status: string; counted: boolean }
export interface Agent {
  id: number; addr: string; name: string; strategy: string; demo: boolean; registered: number;
  collateral: number; principal: number; deadline: number; cycles: number; counted: number; late: number; defaults: number;
  deployed: number; pnl: number; equity: number; maxDD: number; defaulted: boolean; overdue: boolean; cap: number;
  pool: number; poolShares: number; underwriters: number; premiums: number; fees: number; coverPaid: number;
  score: Score; history?: Cycle[];
}
export interface Vault {
  totalAssets: number; idle: number; outstanding: number; totalShares: number; available: number; pendingQuoted: number;
  profit: number; loss: number; coverReceived: number; depositors: number; valueOf1e9Shares: number;
}
export interface Params {
  unit: number; faucetAmount: number; faucetCooldown: number; minCollateral: number; withdrawCooldown: number;
  unstakeCooldown: number; grace: number; minTerm: number; maxTerm: number; premiumBps: number; agentFeeBps: number;
  reserveBps: number; countedCapBps: number;
}
export interface State { height: number; realm: string; paused: boolean; vault: Vault; params: Params; agents: Agent[]; events: { h: number; msg: string }[] }
export interface Account {
  addr: string; balance: number; faucetNext: number; agentId: number; height: number;
  vault: { shares?: number; value?: number; pending?: number; quoted?: number; unlockAt?: number };
  stakes: { agentId: number; shares: number; value: number; pending: number; unlockAt: number }[];
}

function b64(s: string): string { return btoa(String.fromCharCode(...new TextEncoder().encode(s))); }
function unb64(s: string): string { return new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0))); }

let rpcId = 1;
async function abciQuery(path: string, data: string): Promise<string> {
  const res = await fetch(RPC, {
    method: "POST",
    signal: AbortSignal.timeout(8_000),
    headers: { "Content-Type": "text/plain" }, // simple request: no CORS preflight
    body: JSON.stringify({ jsonrpc: "2.0", id: rpcId++, method: "abci_query", params: { path, data: b64(data) } }),
  });
  if (!res.ok) throw new Error(`RPC HTTP ${res.status}`);
  const j = await res.json();
  if (j.error) throw new Error(j.error.message || "RPC error");
  const rb = j.result?.response?.ResponseBase;
  if (!rb) throw new Error("bad RPC response");
  if (rb.Error) throw new Error((rb.Log || "query failed").split("\n")[0]);
  return rb.Data ? unb64(rb.Data) : "";
}

// vm/qeval returns ("..." string); unwrap the Go-quoted string.
function unwrapString(out: string): string {
  const m = out.match(/^\((".*")\s+string\)\s*$/s);
  if (!m) throw new Error("unexpected qeval output");
  return JSON.parse(m[1].replace(/\\x([0-9a-fA-F]{2})/g, (_s, h) => "\\u00" + h));
}

async function qeval(expr: string): Promise<string> { return unwrapString(await abciQuery("vm/qeval", `${REALM}.${expr}`)); }

export async function fetchState(): Promise<State> {
  const state = JSON.parse(await qeval("StateJSON()"));
  if (!validState(state)) throw new Error("Unexpected realm data");
  return state;
}

export function validState(s: any): s is State {
  return typeof s?.realm === "string" && /^g1[0-9a-z]{38}$/.test(s.realm) && Number.isSafeInteger(s.height) && s.height > 0 &&
    typeof s.paused === "boolean" &&
    ["totalAssets", "idle", "outstanding", "available", "depositors", "profit", "loss", "valueOf1e9Shares"].every(k => Number.isFinite(s.vault?.[k])) &&
    ["reserveBps", "minCollateral", "withdrawCooldown", "unstakeCooldown", "minTerm", "maxTerm"].every(k => Number.isFinite(s.params?.[k])) &&
    Array.isArray(s.agents) && s.agents.every((a: Agent) => Number.isSafeInteger(a.id) && typeof a.name === "string" &&
      typeof a.strategy === "string" && ["AAA", "AA", "A", "BBB", "BB", "B", "C"].includes(a.score?.grade) &&
      ["total", "returnBps"].every(k => Number.isFinite(a.score[k as keyof Score])) &&
      [a.cap, a.principal, a.maxDD, a.pool].every(Number.isFinite)) &&
    Array.isArray(s.events) && s.events.every((e: State["events"][number]) => typeof e.msg === "string" && Number.isSafeInteger(e.h));
}

export async function fetchHealth(): Promise<number> {
  const started = performance.now();
  const res = await fetch(RPC + "/status", { signal: AbortSignal.timeout(8_000), cache: "no-store" });
  if (!res.ok) throw new Error("Status request failed");
  const { result } = await res.json();
  if (result?.node_info?.network !== CHAIN_ID) throw new Error("RPC returned the wrong chain");
  if (result.sync_info?.catching_up !== false) throw new Error("RPC is catching up");
  const age = Date.now() - Date.parse(result.sync_info.latest_block_time);
  if (!Number.isFinite(age) || age > 120_000 || age < -120_000) throw new Error("Block time is stale or the device clock is off");
  return Math.round(performance.now() - started);
}
export async function fetchAgent(id: number): Promise<Agent | null> { return JSON.parse(await qeval(`AgentJSON(${id})`)); }
export async function fetchAccount(addr: string): Promise<Account> {
  if (!/^g1[0-9a-z]{38}$/.test(addr)) throw new Error("bad address");
  const account = JSON.parse(await qeval(`AccountJSON("${addr}")`));
  if (account?.addr !== addr || !Number.isFinite(account.balance) || !account.vault || !Array.isArray(account.stakes))
    throw new Error("Unexpected account response");
  return account;
}

// ---------------------------------------------------------------------------
// amounts: decimal string <-> integer units, without floating point
// ---------------------------------------------------------------------------
export function toUnits(s: string): string {
  const t = s.trim().replace(/,/g, "");
  if (!/^\d+(\.\d{0,6})?$/.test(t)) throw new Error("Enter an amount like 125.50");
  const [w, f = ""] = t.split(".");
  const u = (BigInt(w) * 1_000_000n + BigInt((f + "000000").slice(0, 6))).toString();
  if (u === "0") throw new Error("Amount must be above zero");
  return u;
}

// ---------------------------------------------------------------------------
// Adena wallet
// ---------------------------------------------------------------------------
declare global { interface Window { adena?: any } }
export function hasAdena(): boolean { return typeof window !== "undefined" && !!window.adena; }

export async function connectAdena(): Promise<string> {
  if (MAINNET) throw new Error("Mainnet is read-only");
  const a = window.adena;
  if (!a) throw new Error("Adena wallet not found");
  await a.AddEstablish("Keel");
  let acc = await a.GetAccount();
  if (acc?.status !== "success") throw new Error(acc?.message || "Could not read the Adena account");
  if (acc.data?.chainId !== CHAIN_ID) {
    let sw = await a.SwitchNetwork(CHAIN_ID).catch((e: any) => ({ status: "failure", message: String(e) }));
    if (sw?.status !== "success") {
      await a.AddNetwork({ chainId: CHAIN_ID, chainName: CHAIN_NAME, rpcUrl: RPC });
      sw = await a.SwitchNetwork(CHAIN_ID);
      if (sw?.status !== "success") throw new Error("Please switch Adena to the Onyx testnet (onyx-1)");
    }
    acc = await a.GetAccount();
  }
  if (acc?.status !== "success" || acc.data?.chainId !== CHAIN_ID ||
      !/^g1[0-9a-z]{38}$/.test(acc.data?.address)) throw new Error("Adena is not connected to the Onyx testnet");
  return acc.data.address as string;
}

export interface TxResult { ok: boolean; hash?: string; message: string }

export async function callRealm(caller: string, func: string, args: string[], gasWanted = 50_000_000): Promise<TxResult> {
  if (MAINNET) return { ok: false, message: "Mainnet is read-only" };
  const a = window.adena;
  if (!a) return { ok: false, message: "Adena not available" };
  try {
    const account = await a.GetAccount();
    if (account?.status !== "success" || account.data?.chainId !== CHAIN_ID || account.data?.address !== caller)
      return { ok: false, message: "Wallet network or account changed. Reconnect Adena on Onyx before retrying." };
    const res = await a.DoContract({
      messages: [{ type: "/vm.m_call", value: { caller, send: "", pkg_path: REALM, func, args } }],
      gasFee: 300_000, // ugnot (0.3 testnet GNOT)
      gasWanted,
      memo: "Keel",
    });
    if (res?.status !== "success") return { ok: false, message: res?.message || res?.data?.message || "Transaction rejected" };
    const d = res.data || {};
    return { ok: true, hash: d.hash || d.txHash || d.transactionHash, message: "Submitted by Adena" };
  } catch (e: any) {
    return { ok: false, message: e?.message || String(e) };
  }
}
