// Every state change the UI can make. Components call these; nothing else writes to the store.
import { Fragment } from "react";
import { getState, setState } from "../store.js";
import { VIP_QUALITIES, QUALITIES, byId, epCoins } from "../data/catalog.js";
import { LANGS, t } from "../i18n.js";

export const go = (hash) => { location.hash = hash; };

/* ---------- Toast and sheets ---------- */
export function toast(node) { setState({ toast: { node, key: Date.now() + Math.random() } }); }
export const openSheet = (sheet) => setState({ sheet });
export const closeSheet = () => setState({ sheet: null });

/* ---------- Taste ---------- */
export function learn(d, w = 1) {
  const taste = { ...getState().taste };
  const bump = (k, v) => { taste[k] = Math.round(((taste[k] || 0) + v) * 10) / 10; };
  d.tropes.forEach((x) => bump(x, w));
  bump(`g:${d.genre}`, w / 2);
  setState({ taste });
}

/* ---------- Saved list ---------- */
export function toggleSave(d) {
  const saved = new Set(getState().saved);
  const on = !saved.has(d.id);
  on ? saved.add(d.id) : saved.delete(d.id);
  setState({ saved });
  if (on) learn(d, 2);
  return on;
}

/* ---------- Watch progress ---------- */
// Remember episode and second; the newest entry leads "Lanjut nonton" and the resume button.
export function saveProgress(d, ep, sec) {
  const rest = getState().continue.filter((x) => x.id !== d.id);
  setState({ continue: [{ id: d.id, ep, t: Math.floor(sec), at: Date.now() }, ...rest] });
}

/* ---------- Purchases and VIP ---------- */
// Unlock one episode with coins. Returns false (and changes nothing) when the balance is short.
export function buyEpisode(d, n, { close = true } = {}) {
  const cost = epCoins(d);
  if (getState().coins < cost) return false;
  setState((s) => ({ coins: s.coins - cost, unlocked: new Set(s.unlocked).add(`${d.id}:${n}`), ...(close ? { sheet: null } : {}) }));
  toast(<span>{t("Episode {n} terbuka, {c} koin terpakai", { n, c: cost })}</span>);
  return true;
}
// Called once the full-drama payment succeeds; the checkout sheet shows the confirmation.
export function buyDrama(d) {
  setState((s) => ({ owned: new Set(s.owned).add(d.id) }));
}
export function addCoins(pack) {
  setState((s) => ({ coins: s.coins + pack.coins + pack.bonus }));
}
// Called once a (simulated) payment succeeds. The checkout sheet shows its own confirmation.
export function startVip(yearly, method = "") {
  const until = new Date();
  until.setMonth(until.getMonth() + (yearly ? 12 : 1));
  const s = getState();
  setState({
    vip: until.getTime(),
    sub: { plan: yearly ? "year" : "month", method, renew: true },
    settings: { ...s.settings, quality: s.settings.quality === "Otomatis" ? "1080p" : s.settings.quality },
  });
}
// Ends VIP right away (when it runs out). Cancelling from the VIP page only stops the renewal.
export function stopVip() {
  const s = getState();
  setState({ vip: false, sub: null, settings: { ...s.settings, quality: VIP_QUALITIES.includes(s.settings.quality) ? "Otomatis" : s.settings.quality } });
}
export function setRenew(on) {
  const s = getState();
  if (!s.vip) return;
  setState({ sub: { plan: "month", method: "", ...s.sub, renew: on }, sheet: null });
  toast(<span>{on ? t("Perpanjangan otomatis dinyalakan lagi.") : t("Perpanjangan otomatis dimatikan. VIP tetap aktif sampai masa berlakunya habis.")}</span>);
}

/* ---------- Settings ---------- */
export function setSetting(key, value) {
  setState((s) => ({ settings: { ...s.settings, [key]: value } }));
}
export function setLang(lang) {
  setState((s) => ({ settings: { ...s.settings, lang }, sheet: null }));
  toast(<span>{t("Bahasa diganti ke {lang}", { lang: LANGS.find((l) => l.id === lang).label })}</span>);
}
// Free accounts cycle through the qualities they can use; 1080p and 4K are VIP only.
export function cycleQuality() {
  const s = getState();
  const allowed = s.vip ? QUALITIES : QUALITIES.filter((q) => !VIP_QUALITIES.includes(q));
  const quality = allowed[(allowed.indexOf(s.settings.quality) + 1) % allowed.length];
  setSetting("quality", quality);
  if (!s.vip && quality === "720p") toast(<><span>{t("1080p dan 4K khusus VIP")}</span><a href="#/vip">{t("Lihat VIP")}</a></>);
}

/* ---------- Account ---------- */
// Signing in from guest mode keeps everything the guest built up on this device and moves it to the
// account: watch history, My List, playlists, purchases, coins and taste.
const nameFromEmail = (email) => email.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
// Email + password, a new account, or a phone number confirmed by SMS code all end here.
export function login(email, { name, phone, fresh } = {}) {
  const s = getState();
  const wasGuest = !!s.user?.guest;
  const user = { name: name || (email ? nameFromEmail(email) : t("Pengguna {d}", { d: phone.slice(-4) })), syncedAt: Date.now() };
  if (email) user.email = email;
  if (phone) user.phone = phone;
  setState({ user });
  go("#/");
  if (fresh && !wasGuest) toast(<span>{t("Akun dibuat. Selamat datang, {name}!", { name: user.name })}</span>);
  if (wasGuest) {
    toast(<span>{t("Riwayat tamu dipindahkan ke akunmu: {a} tontonan, {b} di Daftarku, {c} playlist.", { a: s.continue.length, b: s.saved.size, c: s.playlists.length })}</span>);
  }
}
// What guest mode has saved so far; shown on the login and profile screens.
export function guestSummary() {
  const s = getState();
  return { history: s.continue.length, saved: s.saved.size, playlists: s.playlists.length, coins: s.coins };
}
export function continueAsGuest() {
  setState({ user: { name: "Tamu", guest: true } });
  go("#/");
}
export function logout() {
  setState({ user: null });
  go("#/login");
}

/* ---------- Playlists ---------- */
export function createPlaylist(name, withId) {
  const p = { id: `pl-${Date.now().toString(36)}`, name: name.trim().slice(0, 32), items: withId ? [withId] : [] };
  setState((s) => ({ playlists: [...s.playlists, p] }));
  toast(<span>{tNode("Playlist {name} dibuat", { name: <b>{p.name}</b> })}</span>);
  return p;
}
export function togglePlaylistItem(pid, id) {
  const p = getState().playlists.find((x) => x.id === pid);
  const on = !p.items.includes(id);
  const items = on ? [...p.items, id] : p.items.filter((x) => x !== id);
  setState((s) => ({ playlists: s.playlists.map((x) => (x.id === pid ? { ...x, items } : x)) }));
  toast(<span>{tNode(on ? "Ditambahkan ke {name}" : "Dihapus dari {name}", { name: <b>{p.name}</b> })}</span>);
}
export function removeFromPlaylist(pid, id) {
  setState((s) => ({ playlists: s.playlists.map((x) => (x.id === pid ? { ...x, items: x.items.filter((i) => i !== id) } : x)) }));
}
export function deletePlaylist(pid) {
  const p = getState().playlists.find((x) => x.id === pid);
  if (!confirm(t("Hapus playlist {name}?", { name: p.name }))) return;
  setState((s) => ({ playlists: s.playlists.filter((x) => x.id !== pid) }));
  go("#/list");
  toast(<span>{t("Playlist dihapus")}</span>);
}

/* ---------- Player and interactive film ---------- */
export function openPlayer(d, n, opts = {}) {
  setState({ player: { id: d.id, n, t: opts.t, recap: !!opts.recap, from: opts.from || null, key: Date.now() }, sheet: null });
}
export const closePlayerNow = () => setState({ player: null });
export function addEnding(k) {
  setState((s) => ({ endings: new Set(s.endings).add(k) }));
}
export const dramaOf = (id) => byId(id);

// t() with React nodes as variables: "Playlist {name} dibuat" with name = <b>…</b>.
export function tNode(s, vars) {
  const parts = t(s).split(/(\{\w+\})/g);
  return parts.map((p, i) => {
    const m = p.match(/^\{(\w+)\}$/);
    return m && m[1] in vars ? <Fragment key={i}>{vars[m[1]]}</Fragment> : p;
  });
}
