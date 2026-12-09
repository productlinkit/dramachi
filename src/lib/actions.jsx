// Every state change the UI can make. Components call these; nothing else writes to the store.
import { Fragment } from "react";
import { getState, setState } from "../store.js";
import { VIP_QUALITIES, QUALITIES, byId } from "../data/catalog.js";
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
export function buyEpisode(d, n) {
  setState((s) => ({ unlocked: new Set(s.unlocked).add(`${d.id}:${n}`), sheet: null }));
  toast(<span>{t("Episode {n} terbuka", { n })}</span>);
}
export function buyDrama(d) {
  setState((s) => ({ owned: new Set(s.owned).add(d.id), sheet: null }));
  toast(<span>{tNode("{title} sekarang milikmu, semua episode terbuka", { title: <b>{d.title}</b> })}</span>);
}
export function startVip(yearly) {
  const until = new Date();
  until.setMonth(until.getMonth() + (yearly ? 12 : 1));
  const s = getState();
  setState({ vip: until.getTime(), settings: { ...s.settings, quality: s.settings.quality === "Otomatis" ? "1080p" : s.settings.quality } });
  toast(<span>{t("Selamat datang di VIP. Iklan hilang, semua episode terbuka.")}</span>);
}
export function stopVip() {
  const s = getState();
  setState({ vip: false, settings: { ...s.settings, quality: VIP_QUALITIES.includes(s.settings.quality) ? "Otomatis" : s.settings.quality } });
  toast(<span>{t("VIP dihentikan")}</span>);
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
export function login(email) {
  const local = email.split("@")[0].replace(/[._-]+/g, " ");
  setState({ user: { name: local.replace(/\b\w/g, (c) => c.toUpperCase()), email } });
  go("#/");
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
