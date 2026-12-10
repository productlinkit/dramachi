// Derived data: access and pricing, airing status, recommendations, scene comments, recaps, art.
// Everything reads the current store, so call these during render.
import {
  DRAMAS, GENRES, TROPES, ONGOING, DAYS, TRENDING, GEMS, FREE_EPS, epPrice,
  CLIFF, CPOOL, SPOOL, REACTIONS, RECAP, byId,
} from "../data/catalog.js";
import { getState, read } from "../store.js";
import { t } from "../i18n.js";

export const genreLabel = (id) => t(GENRES.find((g) => g.id === id).label);
export const tropeLabel = (id) => t(TROPES.find((x) => x.id === id)?.label || id);
export const initial = (name) => (name || "?").trim().charAt(0).toUpperCase();

/* ---------- Art ---------- */

// The gradient stays visible while the cover loads or if it is missing.
export function art(d) {
  return { backgroundImage: `url(img/poster-${d.img}.jpg),linear-gradient(160deg,${d.hue[0]},${d.hue[1]})` };
}
// Zoom the cover so one face sits in the centre of a round avatar.
export function faceArt(d, i) {
  const [x, y] = d.faces[i];
  const [w, h] = d.size || [1024, 1536];
  const zoom = w < 600 ? 2.4 : 3.2; // small covers get a looser crop
  const ratio = (zoom * h) / w; // image height measured in avatar heights
  const px = ((zoom * x) / w - 0.5) / (zoom - 1);
  const py = ((ratio * y) / h - 0.5) / (ratio - 1);
  return { ...art(d), backgroundSize: `${zoom * 100}% auto`, backgroundPosition: `${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%` };
}
// Deterministic crop per episode so each tile looks like a different scene from the same drama.
export function episodeArt(d, n) {
  const h = (Math.imul(n, 2654435761) ^ Math.imul(d.img, 40503)) >>> 0;
  const zoom = 140 + (h % 70);
  const x = 15 + ((h >>> 8) % 70);
  const y = 10 + ((h >>> 16) % 28); // upper part of the cover, away from the printed title
  return { ...art(d), backgroundSize: `${zoom}% auto`, backgroundPosition: `${x}% ${y}%` };
}
export const stillArt = ([id, n]) => episodeArt(byId(id), n);

/* ---------- Episodes and airing ---------- */

export const PAGE = 12; // 4 rows of 3 tiles
export const rangeStart = (ep) => Math.floor((ep - 1) / PAGE) * PAGE + 1;
// Every episode is a short vertical episode of 1 to 3 minutes (60 to 180 seconds), fixed per drama and episode.
export const episodeSeconds = (d, n) => 60 + ((Math.imul(n, 37) + d.img * 53) % 121);
export const episodeMinutes = (d, n) => episodeSeconds(d, n) / 60;
export const durationText = (sec) => (sec % 60 ? t("{m} menit {s} detik", { m: Math.floor(sec / 60), s: sec % 60 }) : t("{m} menit", { m: sec / 60 }));
// Whole drama, for "finish it tonight" lists.
export const totalSeconds = (d) => { let s = 0; for (let n = 1; n <= d.eps; n++) s += episodeSeconds(d, n); return s; };

export const isOngoing = (d) => !!ONGOING[d.id];
export const aired = (d) => ONGOING[d.id]?.aired ?? d.eps;
export function scheduleText(d) {
  const o = ONGOING[d.id];
  if (!o) return "";
  return o.day === "daily" ? t("Episode baru setiap hari") : t("Episode baru tiap {day}", { day: t(DAYS[o.day]) });
}
export function statusText(d) {
  return isOngoing(d) ? t("Berjalan, {a} dari {n} episode tayang", { a: aired(d), n: d.eps }) : t("Tamat, {n} episode", { n: d.eps });
}

/* ---------- Ratings and views ---------- */

export const rating = (d) => (GEMS.includes(d.id) ? 4.7 + (d.img % 3) / 10 : 4.2 + ((d.img * 7) % 6) / 10);
export function views(d) {
  const i = TRENDING.findIndex((x) => x[0] === d.id);
  if (GEMS.includes(d.id)) return 0.3 + (d.img % 7) / 10;
  return i >= 0 ? 48 - i * 3.7 : 3 + ((d.img * 13) % 20);
}
export const dec = (n) => n.toFixed(1).replace(".", ["id", "ms"].includes(getState().settings.lang) ? "," : ".");
export const fmtViews = (v) => (v >= 1 ? t("{v} jt ditonton", { v: dec(v) }) : t("{v} rb ditonton", { v: Math.round(v * 1000) }));
export function fmtTime(s) {
  s = Math.max(0, Math.floor(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/* ---------- Pricing and access ---------- */

export function pricing(d) {
  const paidEps = Math.max(0, d.eps - FREE_EPS);
  const perEp = epPrice(d);
  const total = paidEps * perEp;
  const bundle = Math.max(9900, Math.round((total * 0.55) / 1000) * 1000 - 100);
  return { paidEps, perEp, total, bundle, save: total ? Math.round((1 - bundle / total) * 100) : 0 };
}
// "open" | "locked" (needs purchase) | "early" (next episode, VIP only) | "soon" (not aired yet)
export function access(d, n) {
  const s = getState();
  const a = aired(d);
  if (n > a) return n === a + 1 ? (s.vip ? "open" : "early") : "soon";
  if (n <= FREE_EPS || s.vip || s.owned.has(d.id) || s.unlocked.has(`${d.id}:${n}`)) return "open";
  return "locked";
}
// What it still costs to reach the final episode from `from`, buying episode by episode.
export function costToFinish(d, from = 1) {
  const s = getState();
  if (s.vip || s.owned.has(d.id)) return 0;
  let n = 0;
  for (let k = Math.max(from, FREE_EPS + 1); k <= d.eps; k++) if (!s.unlocked.has(`${d.id}:${k}`)) n++;
  return n * epPrice(d);
}
export const resumeOf = (d) => getState().continue.find((c) => c.id === d.id);
export const currentEp = (d) => resumeOf(d)?.ep || 1;
export const latestContinue = () => [...getState().continue].sort((a, b) => b.at - a.at)[0];
export function syncText() {
  const u = getState().user;
  return u && !u.guest ? t("Tersinkron ke akunmu") : t("Hanya di perangkat ini");
}

/* ---------- Taste and recommendations ---------- */

export function picks(limit = 10) {
  const { taste, continue: cont } = getState();
  const watched = new Set(cont.map((c) => c.id));
  const recent = [...cont].sort((a, b) => b.at - a.at).map((c) => byId(c.id)).filter(Boolean);
  return DRAMAS.filter((d) => !watched.has(d.id))
    .map((d) => {
      let s = (rating(d) - 4) * 2 + (taste[`g:${d.genre}`] || 0);
      let why = null;
      let top = 0;
      d.tropes.forEach((x) => {
        const w = taste[x] || 0;
        s += w;
        if (w > top) { top = w; why = x; }
      });
      const like = recent.find((r) => r.tropes.some((x) => d.tropes.includes(x)));
      return { d, s, why, like };
    })
    .sort((a, b) => b.s - a.s)
    .slice(0, limit);
}
export function whyText(p, i) {
  // Short on purpose: the card shows at most two lines.
  if (p.like && i % 2 === 0) return t("Mirip {title}", { title: p.like.title });
  if (p.why) return t("Kamu suka {x}", { x: tropeLabel(p.why) });
  return t("Rating tinggi minggu ini");
}
export function gemList() {
  const { taste } = getState();
  const score = (d) => d.tropes.reduce((s, x) => s + (taste[x] || 0), 0);
  return GEMS.map(byId).sort((a, b) => score(b) - score(a));
}
export function filtered({ byGenre = true } = {}) {
  const s = getState();
  const q = s.query.trim().toLowerCase();
  return DRAMAS.filter((d) =>
    (!byGenre || s.genre === "all" || d.genre === s.genre) &&
    (!byGenre || s.trope === "all" || d.tropes.includes(s.trope)) &&
    (!byGenre || s.status === "all" || (s.status === "live") === isOngoing(d)) &&
    (!q || d.title.toLowerCase().includes(q) || d.cn.includes(q) || d.cast.some((c) => c[1].toLowerCase().includes(q))
      || d.tropes.some((x) => tropeLabel(x).toLowerCase().includes(q)))
  );
}

/* ---------- Scene comments (light danmaku) ---------- */

export function seeded(d, n) {
  let h = (Math.imul(n, 2654435761) ^ Math.imul(d.img, 97531)) >>> 0;
  return () => {
    h = (Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9) >>> 0;
    return h / 4294967296;
  };
}
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
export function userComments(d, n) { return read("dramachi:danmaku", {})[`${d.id}:${n}`] || []; }
export function addComment(d, n, c) {
  const all = read("dramachi:danmaku", {});
  const key = `${d.id}:${n}`;
  (all[key] = all[key] || []).push(c);
  try { localStorage.setItem("dramachi:danmaku", JSON.stringify(all)); } catch {}
}
export function sceneComments(d, n) {
  const dur = episodeSeconds(d, n);
  const rnd = seeded(d, n);
  const names = { a: d.cast[0][1], b: d.cast[1]?.[1] || d.cast[0][1], k: Math.min(d.eps, n + 3 + Math.floor(rnd() * 6)) };
  const hot = [rnd(), rnd(), rnd()].map((x) => 0.08 + x * 0.84);
  const count = Math.round(dur / 7);
  const list = [];
  const used = new Set();
  // Text comments never repeat within one episode; walk forward from the random pick until unused.
  const pick = (pool) => {
    let k = Math.floor(rnd() * pool.length);
    for (let tries = 0; tries < pool.length && used.has(pool[k]); tries++) k = (k + 1) % pool.length;
    if (used.has(pool[k])) return null;
    used.add(pool[k]);
    return fill(pool[k], names);
  };
  for (let i = 0; i < count; i++) {
    const p = i % 3 === 2 ? rnd() : hot[i % 3] + (rnd() - 0.5) * 0.05;
    const roll = rnd();
    let spoiler = roll < 0.1;
    let react = !spoiler && roll > 0.72;
    let text = react ? REACTIONS[Math.floor(rnd() * REACTIONS.length)] : pick(spoiler ? SPOOL : CPOOL);
    if (text == null) { spoiler = false; react = true; text = REACTIONS[Math.floor(rnd() * REACTIONS.length)]; }
    list.push({ t: Math.max(2, Math.min(dur - 2, p * dur)), text, spoiler, react });
  }
  return list.concat(userComments(d, n).map((c) => ({ ...c, mine: true }))).sort((x, y) => x.t - y.t);
}

/* ---------- 30-second recap ---------- */

// How episode n ends: one line, the same every time for the same episode.
export function cliffLine(d, n) {
  const rnd = seeded(d, n * 17 + 3);
  return fill(t(CLIFF[Math.floor(rnd() * CLIFF.length)]), { a: d.cast[0][1], b: d.cast[1]?.[1] || t("seseorang") });
}
export function recapLines(d, ep) {
  const rnd = seeded(d, ep * 31);
  const names = { a: d.cast[0][1], b: d.cast[1]?.[1] || t("seseorang") };
  const pool = [...RECAP];
  const out = [];
  while (out.length < 3) out.push(fill(t(pool.splice(Math.floor(rnd() * pool.length), 1)[0]), names));
  return out;
}
