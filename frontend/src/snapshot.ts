import { CHAIN_ID, REALM, validState, type State } from "./chain";

export interface Snapshot { state: State; at: number }
const key = `keel:snapshot:v1:${CHAIN_ID}:${REALM}`;
export function readSnapshot(): Snapshot | null {
  try {
    const item = JSON.parse(localStorage.getItem(key) ?? "null");
    // Retain only recent, public, network-scoped reads. Never persist wallet data.
    if (item && validState(item.state) && Number.isSafeInteger(item.at) &&
        item.at <= Date.now() && Date.now() - item.at <= 24 * 60 * 60 * 1000) return item;
  } catch { /* Private browsing or corrupt storage: stay usable without cache. */ }
  return null;
}
export function saveSnapshot(item: Snapshot) {
  try { localStorage.setItem(key, JSON.stringify(item)); } catch { /* best effort */ }
}
