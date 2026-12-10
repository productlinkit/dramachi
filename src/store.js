// One app-wide store. Persistent slices are written to localStorage (same `dramachi:*` keys as the
// pre-React version, so existing data carries over); UI slices (sheet, toast, player, filters) are not.
import { useSyncExternalStore } from "react";
import { DRAMAS } from "./data/catalog.js";

const DAY = 864e5;
export { DAY };

export function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
const exists = (id) => DRAMAS.some((d) => d.id === id);

function initialState() {
  const s = {
    // persistent
    saved: new Set(read("dramachi:saved", ["heartbeat", "starlight"]).filter(exists)),
    user: read("dramachi:user", null),
    settings: { autoplay: true, notify: true, quality: "Otomatis", lang: "id", danmaku: true, hideSpoilers: true, ifTimer: true, ...read("dramachi:settings", {}) },
    vip: read("dramachi:vip", false), // false, or the time VIP ends
    // Subscription details while VIP is on: plan, how it is paid, and whether it renews.
    sub: read("dramachi:sub", null), // { plan: "month" | "year", method: string, renew: boolean }
    owned: new Set(read("dramachi:owned", ["cold-ceo"])),
    coins: read("dramachi:coins", 0), // balance for single-episode unlocks
    unlocked: new Set(read("dramachi:unlocked", [])),
    playlists: read("dramachi:playlists", [
      { id: "pl-begadang", name: "Teman begadang", items: ["cold-ceo", "married-deadline", "queen-vows", "contract-ceo"] },
      { id: "pl-istana", name: "Intrik istana terbaik", items: ["phoenix-court", "jade-palace", "beloved-consort"] },
    ]),
    taste: read("dramachi:taste", {}),
    endings: new Set(read("dramachi:endings", [])),
    // Watch position per drama: episode, second inside it, and when it was last watched.
    continue: (read("dramachi:continue", null) || [
      { id: "cold-ceo", ep: 31, t: 94, at: Date.now() - 3 * DAY },
      { id: "red-lantern", ep: 9, t: 71, at: Date.now() - 9 * DAY },
      { id: "roommate", ep: 4, t: 0, at: Date.now() - 20 * DAY },
    // Episodes are at most 3 minutes now; a position saved under the old 45-minute episodes starts over.
    ]).filter((c) => exists(c.id)).map((c) => (c.t > 180 ? { ...c, t: 0 } : c)),
    // UI only
    hero: 0,
    genre: "all",
    trope: "all",
    status: "all",
    query: "",
    sheet: null, // { type, id?, n? }
    toast: null, // { node, key }
    player: null, // { id, n, t, recap, from }
  };
  if (s.vip && s.vip < Date.now()) { s.vip = false; s.sub = null; }
  // First visit: seed taste from what is already being watched and saved.
  if (!Object.keys(s.taste).length) {
    const bump = (k, w) => { s.taste[k] = (s.taste[k] || 0) + w; };
    s.continue.forEach((c) => DRAMAS.find((d) => d.id === c.id)?.tropes.forEach((x) => bump(x, 3)));
    s.saved.forEach((id) => DRAMAS.find((d) => d.id === id)?.tropes.forEach((x) => bump(x, 2)));
  }
  return s;
}

let state = initialState();
const listeners = new Set();

function persist() {
  try {
    localStorage.setItem("dramachi:saved", JSON.stringify([...state.saved]));
    localStorage.setItem("dramachi:settings", JSON.stringify(state.settings));
    localStorage.setItem("dramachi:continue", JSON.stringify(state.continue));
    localStorage.setItem("dramachi:vip", JSON.stringify(state.vip));
    localStorage.setItem("dramachi:sub", JSON.stringify(state.sub));
    localStorage.setItem("dramachi:owned", JSON.stringify([...state.owned]));
    localStorage.setItem("dramachi:coins", JSON.stringify(state.coins));
    localStorage.setItem("dramachi:unlocked", JSON.stringify([...state.unlocked]));
    localStorage.setItem("dramachi:playlists", JSON.stringify(state.playlists));
    localStorage.setItem("dramachi:taste", JSON.stringify(state.taste));
    localStorage.setItem("dramachi:endings", JSON.stringify([...state.endings]));
    if (state.user) localStorage.setItem("dramachi:user", JSON.stringify(state.user));
    else localStorage.removeItem("dramachi:user");
  } catch {}
}

// Signed out, the viewer has no history, purchases, list, coins or VIP: those belong to an account
// (or guest mode). The data is kept, just not shown, and comes back on sign-in or "Lanjut tanpa akun".
// Cached per state object so useSyncExternalStore sees a stable snapshot.
const SIGNED_OUT = {
  continue: [], saved: new Set(), owned: new Set(), unlocked: new Set(), playlists: [],
  coins: 0, vip: false, sub: null, taste: {}, endings: new Set(),
};
let viewOf = null, view = null;
export const getState = () => {
  if (state.user) return state;
  if (viewOf !== state) { viewOf = state; view = { ...state, ...SIGNED_OUT }; }
  return view;
};
export function setState(patch) {
  const next = typeof patch === "function" ? patch(state) : patch;
  state = { ...state, ...next };
  persist();
  listeners.forEach((l) => l());
}
export function subscribe(l) {
  listeners.add(l);
  return () => listeners.delete(l);
}
export const useStore = () => useSyncExternalStore(subscribe, getState);

// For headless tests and debugging in the console.
if (typeof window !== "undefined") window.__dramachi = { getState, setState };
