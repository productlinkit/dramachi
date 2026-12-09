// DramaChi features: tropes, airing status, transparent pricing, VIP, playlists, taste-based picks,
// trending, scene comments, 30-second recaps, the interactive film, and the bottom sheets behind them.
// Loaded after app.js and before motion.js. It boots the router at the end, once every view exists.

const ICON2 = {
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>',
  unlock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 7.6-1.7"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  addList: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M4 12h10M4 17h6M18 13v8M14 17h8"/></svg>',
  list: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 7h12M8 12h12M8 17h12M4 7h.01M4 12h.01M4 17h.01"/></svg>',
  globe: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.6 3.5 5.4 3.5 8.5s-1.1 5.9-3.5 8.5c-2.4-2.6-3.5-5.4-3.5-8.5s1.1-5.9 3.5-8.5z"/></svg>',
  crown: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5l4 3.5 4-6 4 6 4-3.5-1.6 10H5.6z"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  recap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8v4.5l3 1.8"/><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/></svg>',
  chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5.5h14v10H10l-4 3.5v-3.5H5z"/></svg>',
  branch: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="8" r="2"/><path d="M6 8v8M6 13c0-3 3-5 10-5"/></svg>',
  cloud: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7.1 9.1 4.5 4.5 0 0 0 7 18z"/></svg>',
  device: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="3.5" width="10" height="17" rx="2.5"/><path d="M11 17.5h2"/></svg>',
  noads: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="6" width="17" height="12" rx="2.5"/><path d="M5 19.5 19 4.5"/></svg>',
  hd: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="6" width="17" height="12" rx="2.5"/><path d="M7.5 9.5v5M10.5 9.5v5M7.5 12h3M13.5 9.5v5h1.5a2.5 2.5 0 0 0 0-5z"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
  spark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l1.9 5.6 5.6 1.9-5.6 1.9L12 18.5l-1.9-5.6L4.5 11l5.6-1.9z"/></svg>',
  gem: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5h10l3.5 5L12 20 3.5 9.5z"/><path d="M3.5 9.5h17M9.5 4.5 12 9.5l2.5-5M12 9.5V20"/></svg>',
  fire: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21c3.6 0 6-2.4 6-5.8 0-3.7-2.8-5.6-3.6-9.7-2.4 1.6-3.4 3.9-3.4 5.8-1-.6-1.7-1.8-1.8-3.1C7.4 10 6 12.4 6 15.2 6 18.6 8.4 21 12 21z"/></svg>',
};

/* ---------- Catalogue extensions ---------- */

const TROPES = [
  { id: "ceo-dingin", label: "CEO dingin" },
  { id: "nikah-kontrak", label: "Nikah kontrak" },
  { id: "balas-dendam", label: "Balas dendam" },
  { id: "time-travel", label: "Time travel & reinkarnasi" },
  { id: "identitas", label: "Identitas tersembunyi" },
  { id: "cinta-lama", label: "Cinta lama" },
  { id: "musuh-jadi-cinta", label: "Musuh jadi cinta" },
  { id: "pura-pacaran", label: "Pacaran pura-pura" },
  { id: "intrik-istana", label: "Intrik istana" },
  { id: "rahasia-keluarga", label: "Rahasia keluarga" },
];
const TROPE_OF = {
  "forbidden-love": ["cinta-lama", "musuh-jadi-cinta"],
  starlight: ["pura-pacaran"],
  "red-lantern": ["rahasia-keluarga"],
  "nine-heavens": ["time-travel", "cinta-lama"],
  heartbeat: ["musuh-jadi-cinta"],
  roommate: ["musuh-jadi-cinta"],
  "jade-palace": ["balas-dendam", "intrik-istana"],
  "lost-heiress": ["identitas", "balas-dendam"],
  "married-deadline": ["nikah-kontrak", "ceo-dingin"],
  "cold-ceo": ["ceo-dingin", "pura-pacaran"],
  "queen-vows": ["balas-dendam", "cinta-lama"],
  "immortal-destiny": ["identitas"],
  "campus-days": ["cinta-lama"],
  "hidden-truth": ["rahasia-keluarga"],
  "ceo-lost-family": ["ceo-dingin", "cinta-lama", "identitas"],
  "beloved-consort": ["intrik-istana", "balas-dendam"],
  "substitute-bride": ["ceo-dingin", "nikah-kontrak", "identitas"],
  "reborn-palace": ["time-travel", "balas-dendam", "intrik-istana"],
  "genius-baby": ["ceo-dingin", "identitas"],
  "immortal-contract": ["nikah-kontrak", "time-travel"],
  "back-to-past": ["time-travel"],
  "swordsman-heart": ["musuh-jadi-cinta"],
  "fake-love-real": ["nikah-kontrak", "ceo-dingin"],
  "reborn-1990": ["time-travel", "balas-dendam"],
  "countryside-wife": ["musuh-jadi-cinta"],
  "beneath-mist": ["rahasia-keluarga"],
  "contract-ceo": ["nikah-kontrak", "ceo-dingin"],
  "once-hangzhou": ["cinta-lama"],
  "winter-stars": ["musuh-jadi-cinta"],
  "billionaire-bride": ["nikah-kontrak", "ceo-dingin"],
  flashlights: ["pura-pacaran"],
  "her-door": ["rahasia-keluarga"],
  "above-clouds": ["musuh-jadi-cinta"],
  "lucky-seatmate": ["musuh-jadi-cinta"],
  "phoenix-court": ["intrik-istana", "rahasia-keluarga"],
  "code-blue": ["musuh-jadi-cinta"],
};
DRAMAS.forEach((d) => { d.tropes = TROPE_OF[d.id] || []; });
const tropeLabel = (id) => t(TROPES.find((x) => x.id === id)?.label || id);

// Dramas still airing. day: 0 = Minggu ... 6 = Sabtu, or "daily".
const ONGOING = {
  "queen-vows": { aired: 28, day: 5 },
  "immortal-destiny": { aired: 34, day: 3 },
  "hidden-truth": { aired: 20, day: 1 },
  "substitute-bride": { aired: 64, day: "daily" },
  "reborn-palace": { aired: 72, day: "daily" },
  "above-clouds": { aired: 30, day: 4 },
  "winter-stars": { aired: 18, day: 6 },
  flashlights: { aired: 22, day: 2 },
};
const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const isOngoing = (d) => !!ONGOING[d.id];
const aired = (d) => ONGOING[d.id]?.aired ?? d.eps;
function scheduleText(d) {
  const o = ONGOING[d.id];
  if (!o) return "";
  return o.day === "daily" ? t("Episode baru setiap hari") : t("Episode baru tiap {day}", { day: t(DAYS[o.day]) });
}
function statusText(d) {
  return isOngoing(d) ? t("Berjalan, {a} dari {n} episode tayang", { a: aired(d), n: d.eps }) : t("Tamat, {n} episode", { n: d.eps });
}
function statusBadge(d) {
  return isOngoing(d)
    ? `<span class="status-badge live">${t("Ep {a}/{n}", { a: aired(d), n: d.eps })}</span>`
    : `<span class="status-badge done">${t("Tamat")}</span>`;
}

// Weekly trending order; move = places gained since last week, "new" = entered this week.
const TRENDING = [
  ["queen-vows", 0], ["reborn-palace", 4], ["cold-ceo", -1], ["phoenix-court", 2], ["substitute-bride", "new"],
  ["hidden-truth", 1], ["nine-heavens", -3], ["contract-ceo", 3], ["immortal-destiny", "new"], ["above-clouds", -2],
];
// Well rated, rarely watched.
const GEMS = ["her-door", "lucky-seatmate", "countryside-wife", "once-hangzhou", "swordsman-heart", "winter-stars", "beneath-mist", "code-blue"];
const rating = (d) => (GEMS.includes(d.id) ? 4.7 + (d.img % 3) / 10 : 4.2 + ((d.img * 7) % 6) / 10);
function views(d) {
  const i = TRENDING.findIndex((x) => x[0] === d.id);
  if (GEMS.includes(d.id)) return 0.3 + (d.img % 7) / 10;
  return i >= 0 ? 48 - i * 3.7 : 3 + ((d.img * 13) % 20);
}
const dec = (n) => n.toFixed(1).replace(".", state.settings.lang === "id" || state.settings.lang === "ms" ? "," : ".");
const fmtViews = (v) => (v >= 1 ? t("{v} jt ditonton", { v: dec(v) }) : t("{v} rb ditonton", { v: Math.round(v * 1000) }));
function moveChip(move) {
  if (move === "new") return `<span class="move new">${t("Baru")}</span>`;
  if (!move) return `<span class="move flat" aria-label="${t("Posisi tetap")}">–</span>`;
  const up = move > 0;
  return `<span class="move ${up ? "up" : "down"}" aria-label="${t(up ? "Naik {n}" : "Turun {n}", { n: Math.abs(move) })}">${up ? "▲" : "▼"}${Math.abs(move)}</span>`;
}

/* ---------- Pricing and access ---------- */

const FREE_EPS = 10;
const VIP_MONTH = 49000;
const VIP_YEAR = 399000;
const epPrice = (d) => (d.short ? 1500 : 3000);
const rp = (n) => `Rp ${n.toLocaleString("id-ID")}`;
function pricing(d) {
  const paidEps = Math.max(0, d.eps - FREE_EPS);
  const perEp = epPrice(d);
  const total = paidEps * perEp;
  const bundle = Math.max(9900, Math.round((total * 0.55) / 1000) * 1000 - 100);
  return { paidEps, perEp, total, bundle, save: Math.round((1 - bundle / total) * 100) };
}
// "open" | "locked" (needs purchase) | "early" (next episode, VIP only) | "soon" (not aired yet)
function access(d, n) {
  const a = aired(d);
  if (n > a) return n === a + 1 ? (state.vip ? "open" : "early") : "soon";
  if (n <= FREE_EPS || state.vip || state.owned.has(d.id) || state.unlocked.has(`${d.id}:${n}`)) return "open";
  return "locked";
}
// What it still costs to reach the final episode from `from`, buying episode by episode.
function costToFinish(d, from = 1) {
  if (state.vip || state.owned.has(d.id)) return 0;
  let n = 0;
  for (let k = Math.max(from, FREE_EPS + 1); k <= d.eps; k++) if (!state.unlocked.has(`${d.id}:${k}`)) n++;
  return n * epPrice(d);
}
const currentEp = (d) => CONTINUE.find((c) => c.id === d.id)?.ep || 1;

function priceCard(d) {
  const p = pricing(d);
  const from = currentEp(d);
  if (state.vip) {
    return `<div class="price-card owned"><span class="price-icon">${ICON2.crown}</span><div><b>${t("Termasuk VIP")}</b><small>${t("Semua {n} episode terbuka tanpa biaya tambahan.", { n: d.eps })}</small></div></div>`;
  }
  if (state.owned.has(d.id)) {
    return `<div class="price-card owned"><span class="price-icon">${ICON2.check}</span><div><b>${t("Drama ini milikmu")}</b><small>${t("Semua {n} episode terbuka, termasuk yang belum tayang.", { n: d.eps })}</small></div></div>`;
  }
  const left = costToFinish(d, from);
  if (!p.paidEps) return `<div class="price-card owned"><span class="price-icon">${ICON2.check}</span><div><b>${t("Gratis sampai tamat")}</b></div></div>`;
  return `<div class="price-card">
    <div class="pc-head">
      <h3>${t("Tamat dengan harga pasti")}</h3>
      <span class="save-badge">${t("Hemat {s}%", { s: p.save })}</span>
    </div>
    ${epBar(d)}
    <div class="pc-options">
      <div class="pc-opt">
        <span class="pc-label">${t("Beli per episode")}</span>
        <b class="pc-amount muted">${rp(p.total)}</b>
        <small>${p.paidEps} × ${rp(p.perEp)}</small>
      </div>
      <div class="pc-opt best">
        <span class="pc-label">${t("Paket tamat")}</span>
        <b class="pc-amount">${rp(p.bundle)}</b>
        <small>${t("Sekitar {p} per episode", { p: rp(Math.round(p.bundle / p.paidEps / 10) * 10) })}</small>
      </div>
    </div>
    ${from > FREE_EPS && left ? `<p class="pc-progress">${t("Kamu di Ep {n}. Sisa sampai tamat kalau beli per episode: {p}", { n: from, p: `<b>${rp(left)}</b>` })}</p>` : ""}
    <button class="btn btn-gold pc-cta" type="button" data-act="price" data-id="${d.id}">${t("Beli paket tamat")}<span class="pc-cta-price">${rp(p.bundle)}</span></button>
    <ul class="pc-trust">
      <li>${ICON2.check}${t("Harga terkunci, tidak naik di tengah jalan")}</li>
      <li>${ICON2.check}${isOngoing(d) ? t("Episode yang belum tayang ikut terbuka saat rilis") : t("Sekali bayar, tonton ulang kapan saja")}</li>
    </ul>
    <a class="pc-vip" href="#/vip">${t("Atau VIP {p}/bulan untuk semua drama", { p: rp(VIP_MONTH) })}${icon.back}</a>
  </div>`;
}
// Segmented bar: free episodes vs paid episodes, with a legend
function epBar(d) {
  const p = pricing(d);
  const free = Math.min(FREE_EPS, d.eps);
  return `<div class="ep-bar" role="img" aria-label="${t("{f} episode gratis, {p} episode berbayar", { f: free, p: p.paidEps })}">
      <i class="free" style="flex:${free}"></i><i class="paid" style="flex:${p.paidEps}"></i>
    </div>
    <div class="ep-legend" aria-hidden="true">
      <span><i class="free"></i>${t("Ep 1–{f} gratis", { f: free })}</span>
      <span><i class="paid"></i>${t("Ep {a}–{b} berbayar", { a: FREE_EPS + 1, b: d.eps })}</span>
    </div>`;
}

/* ---------- Taste and recommendations ---------- */

function bump(key, w) { state.taste[key] = Math.round(((state.taste[key] || 0) + w) * 10) / 10; }
function learn(d, w = 1) {
  d.tropes.forEach((x) => bump(x, w));
  bump(`g:${d.genre}`, w / 2);
  persist();
}
if (!Object.keys(state.taste).length) {
  CONTINUE.forEach((c) => byId(c.id) && byId(c.id).tropes.forEach((x) => bump(x, 3)));
  state.saved.forEach((id) => byId(id) && byId(id).tropes.forEach((x) => bump(x, 2)));
}
function picks(limit = 10) {
  const watched = new Set(CONTINUE.map((c) => c.id));
  const recent = [...CONTINUE].sort((a, b) => b.at - a.at).map((c) => byId(c.id)).filter(Boolean);
  return DRAMAS.filter((d) => !watched.has(d.id))
    .map((d) => {
      let s = (rating(d) - 4) * 2 + (state.taste[`g:${d.genre}`] || 0);
      let why = null;
      let top = 0;
      d.tropes.forEach((x) => {
        const w = state.taste[x] || 0;
        s += w;
        if (w > top) { top = w; why = x; }
      });
      const like = recent.find((r) => r.tropes.some((x) => d.tropes.includes(x)));
      return { d, s, why, like };
    })
    .sort((a, b) => b.s - a.s)
    .slice(0, limit);
}
function whyText(p, i) {
  if (p.like && i % 2 === 0) return t("Karena kamu menonton {title}", { title: p.like.title });
  if (p.why) return t("Kamu suka trope {x}", { x: tropeLabel(p.why) });
  return t("Rating tinggi minggu ini");
}
function gemList() {
  const score = (d) => d.tropes.reduce((s, x) => s + (state.taste[x] || 0), 0);
  return GEMS.map(byId).sort((a, b) => score(b) - score(a));
}

/* ---------- Continue watching ---------- */

function fmtTime(s) {
  s = Math.max(0, Math.floor(s));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
const latestContinue = () => [...CONTINUE].sort((a, b) => b.at - a.at)[0];
function syncText() {
  return state.user && !state.user.guest ? t("Tersinkron ke akunmu") : t("Hanya di perangkat ini");
}
function resumePill() {
  const c = latestContinue();
  const d = c && byId(c.id);
  if (!d) return "";
  const synced = state.user && !state.user.guest;
  return `<div class="resume-wrap">
    <button class="resume-pill liquid" type="button" data-act="resume" data-id="${d.id}">
      <span class="resume-art art" style="${episodeArt(d, c.ep)}"><i>${icon.play}</i>${c.t ? `<em style="width:${Math.round((c.t / (episodeMinutes(d, c.ep) * 60)) * 100)}%"></em>` : ""}</span>
      <span class="resume-text"><b>${t("Lanjut Ep {n}", { n: c.ep })}${c.t ? ` <small>${t("dari {time}", { time: fmtTime(c.t) })}</small>` : ""}</b><span>${esc(d.title)}</span></span>
    </button>
    <span class="resume-sync ${synced ? "on" : ""}">${synced ? ICON2.cloud : ICON2.device}${syncText()}</span>
  </div>`;
}

/* ---------- Playlists ---------- */

function playlistCover(p, size = "") {
  const arts = p.items.slice(0, 4).map((id) => byId(id)).filter(Boolean);
  if (!arts.length) return `<span class="pl-cover empty ${size}">${ICON2.list}</span>`;
  return `<span class="pl-cover ${size} n${Math.min(arts.length, 4)}">${arts.map((d) => `<i class="art" style="${art(d)}"></i>`).join("")}</span>`;
}
function createPlaylist(name) {
  const p = { id: `pl-${Date.now().toString(36)}`, name: name.trim().slice(0, 32), items: [] };
  state.playlists.push(p);
  persist();
  return p;
}

/* ---------- Scene comments (light danmaku) ---------- */

const REACTIONS = ["😂", "😭", "😍", "😱", "🔥"];
const CPOOL = [
  "Adegan ini bikin merinding", "AKHIRNYA ketemu juga!", "Tatapannya itu lho", "Aku teriak jam segini",
  "Siapa yang nangis juga?", "Musiknya pas banget", "Pasti dia yang jebak", "Jangan percaya dia!!",
  "Gemas banget berdua", "Replay lima kali", "Plot twist lagi", "Sabar, sabar...", "Ini kode keras",
  "Kostumnya cantik banget", "Ngakak di bagian ini", "Kok baru sadar sekarang", "{a} jangan pergi dulu",
  "{b} kenapa diam aja", "Chemistry-nya kuat", "Dialog ini nyelekit",
];
const SPOOL = [
  "Nanti di Ep {k} {a} tahu semuanya", "{b} itu sebenarnya keluarga {a}", "Tunggu sampai {a} buka surat itu",
  "Yang nolong {a} di akhir ternyata {b}", "Ep {k} ada yang meninggal, siapkan tisu",
];
function seeded(d, n) {
  let h = (Math.imul(n, 2654435761) ^ Math.imul(d.img, 97531)) >>> 0;
  return () => {
    h = (Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9) >>> 0;
    return h / 4294967296;
  };
}
const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
function userComments(d, n) { return read("dramachi:danmaku", {})[`${d.id}:${n}`] || []; }
function addComment(d, n, c) {
  const all = read("dramachi:danmaku", {});
  const key = `${d.id}:${n}`;
  (all[key] = all[key] || []).push(c);
  try { localStorage.setItem("dramachi:danmaku", JSON.stringify(all)); } catch {}
}
function sceneComments(d, n) {
  const dur = episodeMinutes(d, n) * 60;
  const rnd = seeded(d, n);
  const names = { a: d.cast[0][1], b: d.cast[1]?.[1] || d.cast[0][1], k: Math.min(d.eps, n + 3 + Math.floor(rnd() * 6)) };
  const hot = [rnd(), rnd(), rnd()].map((x) => 0.08 + x * 0.84);
  const count = d.short ? 14 : 40;
  const list = [];
  const used = new Set();
  // Text comments never repeat within one episode; walk forward from the random pick until unused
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
function commentRow(d, n, c) {
  const hide = c.spoiler && state.settings.hideSpoilers;
  return `<li class="cm-row">
    <button class="cm-time" type="button" data-act="jump" data-id="${d.id}" data-n="${n}" data-t="${Math.floor(c.t)}" aria-label="${t("Tonton dari {time}", { time: fmtTime(c.t) })}">${icon.play}${fmtTime(c.t)}</button>
    ${hide ? `<button class="cm-text spoiler" type="button" data-act="reveal"><span class="spoiler-tag">${t("Spoiler, ketuk untuk lihat")}</span><span class="spoiler-body">${esc(c.text)}</span></button>`
      : `<p class="cm-text">${c.spoiler ? `<span class="spoiler-flag">${t("Spoiler")}</span>` : ""}${esc(c.text)}</p>`}
  </li>`;
}
function commentPreview(d) {
  const n = Math.min(currentEp(d), aired(d));
  const all = sceneComments(d, n).filter((c) => !c.react);
  const spoil = all.find((c) => c.spoiler);
  const plain = all.filter((c) => !c.spoiler);
  const pick = [plain[1], spoil, plain[Math.floor(plain.length / 2)], plain[plain.length - 2]].filter(Boolean).slice(0, 4).sort((a, b) => a.t - b.t);
  return `<section class="section flush comments">
    <div class="section-head flush"><h3>${t("Komentar per adegan")}</h3><span class="section-note">${t("Episode {n}", { n })}</span></div>
    <p class="cm-lead">${t("Penonton meninggalkan reaksi di detik tertentu. Ketuk waktunya untuk langsung ke adegan itu.")}</p>
    <ul class="cm-list">${pick.map((c) => commentRow(d, n, c)).join("")}</ul>
  </section>`;
}

/* ---------- 30-second recap ---------- */

const RECAP = [
  "{a} menemukan sesuatu yang selama ini disembunyikan {b}.",
  "{b} hampir mengatakan yang sebenarnya, tapi seseorang menyela.",
  "Rahasia kecil dari episode sebelumnya mulai terbongkar.",
  "{a} memilih diam, dan pilihan itu ada harganya.",
  "Pertemuan yang tidak direncanakan mengubah rencana {b}.",
  "Seseorang dari masa lalu {a} muncul lagi.",
  "{a} dan {b} terpaksa bekerja sama untuk pertama kalinya.",
  "Episode ditutup dengan satu pesan yang belum sempat dibaca.",
];
function recapLines(d, ep) {
  const rnd = seeded(d, ep * 31);
  const names = { a: d.cast[0][1], b: d.cast[1]?.[1] || t("seseorang") };
  const pool = [...RECAP];
  const out = [];
  while (out.length < 3) out.push(fill(t(pool.splice(Math.floor(rnd() * pool.length), 1)[0]), names));
  return out;
}

/* ---------- Interactive film ---------- */

const STORY = {
  title: "Satu Malam di Bund",
  cn: "外滩一夜",
  start: "s1",
  scenes: {
    s1: { still: ["forbidden-love", 3], text: "Pukul 23.40. Hujan turun di Bund. Ponselmu bergetar: nomor yang lima tahun tidak pernah muncul. Lu Feng.",
      choices: [["Angkat teleponnya", "s2a"], ["Biarkan berdering", "s2b"]] },
    s2a: { still: ["queen-vows", 6], text: "\"Aku di seberang jalan,\" katanya. \"Lima menit saja.\" Dari balik payung kamu melihat mobil hitam dengan lampu menyala.",
      choices: [["Seberangi jalan", "s3a"], ["Minta dia yang datang", "s3b"]] },
    s2b: { still: ["hidden-truth", 4], text: "Telepon berhenti. Satu pesan masuk: \"Ada yang mengikutimu. Jangan pulang lewat jalan biasa.\" Di kaca etalase, pria berjas abu-abu ikut berhenti saat kamu berhenti.",
      choices: [["Masuk ke kafe yang masih buka", "s3c"], ["Telepon balik Lu Feng", "s3b"]] },
    s3a: { still: ["cold-ceo", 12], text: "Di dalam mobil, Lu Feng menyerahkan map berisi kontrak dengan tanda tanganmu, yang tidak pernah kamu tulis. \"Perusahaan keluargaku memakai namamu. Besok pagi ini jadi berita.\"",
      choices: [["Bawa map itu ke polisi", "eA"], ["Percaya dan bantu dia", "eB"]] },
    s3b: { still: ["once-hangzhou", 8], text: "Lu Feng datang tanpa payung, basah kuyup. Sebelum ia sempat bicara, pria berjas abu-abu itu mendekat dan menyebut nama aslimu, nama yang kamu tinggalkan lima tahun lalu.",
      choices: [["Lari bersama Lu Feng", "eB"], ["Hadapi pria itu", "eC"]] },
    s3c: { still: ["her-door", 5], text: "Kafe itu kosong kecuali satu meja. Pemiliknya menyodorkan teh dan berbisik, \"Dia menunggumu sejak jam sepuluh.\" Di pojok duduk Lu Feng, memegang cincin yang dulu kamu kembalikan.",
      choices: [["Duduk di depannya", "eD"], ["Pergi lewat pintu belakang", "eC"]] },
  },
  endings: {
    eA: { still: ["hidden-truth", 18], title: "Saksi", text: "Kamu memilih kebenaran lebih dulu. Bukti di map itu ternyata menjerat ayah Lu Feng sendiri. Sebulan kemudian ia mengirim satu pesan: \"Terima kasih tidak langsung percaya padaku.\"" },
    eB: { still: ["nine-heavens", 20], title: "Pelarian", text: "Kalian menyetir sampai matahari terbit di Hangzhou. Tanpa rencana, hanya dua orang yang akhirnya memilih hal yang sama di waktu yang sama." },
    eC: { still: ["red-lantern", 14], title: "Nama Lama", text: "Pria itu ternyata pengacara warisan ibumu. Kamu pulang sendirian malam itu, membawa kunci rumah di Suzhou dan pertanyaan tentang Lu Feng yang belum terjawab." },
    eD: { still: ["married-deadline", 9], title: "Janji Kedua", text: "Ia tidak menjelaskan lima tahun itu, dan kamu tidak bertanya. Ia menaruh cincin di meja, dan kali ini kamu yang memutuskan kapan memakainya." },
  },
};
const CHOICE_SECONDS = 12;
const IF = { node: null, path: [], timer: null };
const stillArt = ([id, n]) => episodeArt(byId(id), n);

function interactiveBanner() {
  const found = state.endings.size;
  return `<section class="section">
    <a class="if-banner" href="#/interaktif">
      <span class="if-banner-art art" style="${stillArt(STORY.scenes.s1.still)}"></span>
      <span class="if-banner-body">
        <span class="if-kicker">${ICON2.branch}${t("Film interaktif pertama di DramaChi")}</span>
        <b>${t(STORY.title)}</b>
        <span>${t("Kamu yang menentukan jalan ceritanya. 4 ending berbeda.")}</span>
        <span class="if-meta">${t("Live-action, sekitar 8 menit")}${found ? ` · ${t("{n} dari 4 ending ditemukan", { n: found })}` : ""}</span>
      </span>
      <span class="btn btn-gold if-go">${icon.play}${t(found ? "Main lagi" : "Mulai")}</span>
    </a>
  </section>`;
}

function interactiveView() {
  return `<div class="page if-page">
    <a class="back glass" href="#/" aria-label="${t("Kembali ke beranda")}">${icon.back}</a>
    <div class="if-stage" data-slot="if-stage">${ifIntro()}</div>
    <section class="section" data-slot="if-endings">${endingsBlock()}</section>
  </div>`;
}
function endingsBlock() {
  return `<div class="section-head"><h3>${t("Koleksi ending")}</h3><span class="section-note">${t("{n} dari 4 ending ditemukan", { n: state.endings.size })}</span></div>
    <ul class="if-endings">${Object.entries(STORY.endings).map(([k, e]) => {
      const got = state.endings.has(k);
      return `<li class="${got ? "got" : ""}"><span class="art" style="${got ? stillArt(e.still) : ""}">${got ? "" : icon.lock}</span><b>${got ? esc(t(e.title)) : "???"}</b><small>${got ? t("Ditemukan") : t("Belum ditemukan")}</small></li>`;
    }).join("")}</ul>`;
}
function ifIntro() {
  return `<div class="if-scene art" style="${stillArt(STORY.scenes.s1.still)}"></div>
    <div class="if-card liquid">
      <span class="if-kicker">${ICON2.branch}${t("Film interaktif pertama di DramaChi")}</span>
      <h1>${t(STORY.title)} <span lang="zh">${STORY.cn}</span></h1>
      <p>${t("Kamu adalah Qin Yue, penerjemah di Shanghai. Satu panggilan tengah malam membuka lagi cerita yang kamu kira sudah selesai. Setiap pilihan membawa ke adegan berbeda.")}</p>
      <p class="if-meta">${t("Waktu memilih {s} detik. Kalau habis, cerita memilih untukmu.", { s: CHOICE_SECONDS })}</p>
      <button class="btn btn-gold" type="button" data-act="if-start">${icon.play}${t("Mulai cerita")}</button>
      <p class="if-note">${t("Pratinjau: adegan ditampilkan sebagai foto still.")}</p>
    </div>`;
}
function ifRender(key) {
  clearTimeout(IF.timer);
  const stage = document.querySelector('[data-slot="if-stage"]');
  if (!stage) return;
  IF.node = key;
  const end = STORY.endings[key];
  const sc = end || STORY.scenes[key];
  const crumbs = IF.path.map((p, i) => `<li>${i + 1}. ${esc(t(p))}</li>`).join("");
  if (end) {
    const fresh = !state.endings.has(key);
    state.endings.add(key);
    persist();
    stage.innerHTML = `<div class="if-scene art" style="${stillArt(sc.still)}"></div>
      <div class="if-card liquid ending">
        <span class="if-kicker">${t("Ending")} · ${t("{n} dari 4 ditemukan", { n: state.endings.size })}${fresh ? ` · <em>${t("Baru!")}</em>` : ""}</span>
        <h1>${esc(t(sc.title))}</h1>
        <p>${esc(t(sc.text))}</p>
        ${crumbs ? `<ol class="if-path">${crumbs}</ol>` : ""}
        <div class="actions"><button class="btn btn-gold" type="button" data-act="if-start">${t("Main lagi, pilih jalan lain")}</button></div>
      </div>`;
    const block = document.querySelector('[data-slot="if-endings"]');
    if (block) block.innerHTML = endingsBlock();
    return;
  }
  stage.innerHTML = `<div class="if-scene art" style="${stillArt(sc.still)}"></div>
    <div class="if-card liquid">
      <span class="if-kicker">${t("Adegan {n}", { n: IF.path.length + 1 })}</span>
      <p class="if-line">${esc(t(sc.text))}</p>
      <div class="if-timer" style="--s:${CHOICE_SECONDS}s" aria-hidden="true"><i></i></div>
      <div class="if-choices" role="group" aria-label="${t("Pilih langkahmu")}">
        ${sc.choices.map(([label, next], i) => `<button class="if-choice" type="button" data-act="if-choose" data-next="${next}" data-label="${esc(label)}"><span>${i ? "B" : "A"}</span>${esc(t(label))}</button>`).join("")}
      </div>
    </div>`;
  stage.querySelector(".if-choice")?.focus({ preventScroll: true });
  IF.timer = setTimeout(() => {
    const first = document.querySelector('[data-act="if-choose"]');
    if (first && IF.node === key) {
      window.Motion?.toast(`<span>${t("Waktu habis, cerita memilih untukmu.")}</span>`);
      ifChoose(first);
    }
  }, CHOICE_SECONDS * 1000);
}
function ifChoose(btn) {
  IF.path.push(btn.dataset.label);
  btn.classList.add("chosen");
  btn.parentElement.querySelectorAll("button").forEach((b) => { b.disabled = true; });
  setTimeout(() => ifRender(btn.dataset.next), 360);
}

/* ---------- VIP ---------- */

function vipView() {
  const perks = [
    [ICON2.noads, "Tanpa iklan", "Langsung ke cerita, tidak ada iklan sebelum episode."],
    [ICON2.hd, "1080p dan 4K", "Gambar paling tajam di layar besar."],
    [ICON2.clock, "Episode baru lebih dulu", "Tonton episode berikutnya 24 jam sebelum pengguna lain."],
    [ICON2.unlock, "Semua episode terbuka", "Tidak perlu beli per drama selama VIP aktif."],
  ];
  const until = state.vip ? new Date(state.vip).toLocaleDateString(LOCALE[state.settings.lang], { day: "numeric", month: "long", year: "numeric" }) : "";
  return `<div class="page vip-page">
    <div class="vip-hero">
      <span class="vip-crown">${ICON2.crown}</span>
      <h1 class="page-title">DramaChi VIP</h1>
      <p>${state.vip ? t("VIP aktif sampai {date}.", { date: until }) : t("Satu langganan untuk semua drama, tanpa iklan.")}</p>
    </div>
    <ul class="vip-perks">${perks.map(([ic, h, p]) => `<li class="glass">${ic}<b>${t(h)}</b><span>${t(p)}</span></li>`).join("")}</ul>
    ${state.vip ? `<div class="vip-active"><button class="btn btn-line" type="button" data-act="vip-stop">${t("Berhenti VIP")}</button></div>` : `
    <div class="vip-plans" role="radiogroup" aria-label="${t("Pilih paket")}">
      <button class="vip-plan" type="button" role="radio" aria-checked="false" data-act="vip-plan" data-plan="month">
        <b>${t("Bulanan")}</b><span class="vip-price">${rp(VIP_MONTH)}<small>/${t("bulan")}</small></span><small>${t("Bisa berhenti kapan saja")}</small>
      </button>
      <button class="vip-plan" type="button" role="radio" aria-checked="true" data-act="vip-plan" data-plan="year">
        <span class="vip-flag">${t("Hemat {s}%", { s: Math.round((1 - VIP_YEAR / (VIP_MONTH * 12)) * 100) })}</span>
        <b>${t("Tahunan")}</b><span class="vip-price">${rp(VIP_YEAR)}<small>/${t("tahun")}</small></span><small>${t("Setara {p} per bulan", { p: rp(Math.round(VIP_YEAR / 12 / 100) * 100) })}</small>
      </button>
    </div>
    <div class="vip-cta"><button class="btn btn-gold" type="button" data-act="vip-start">${ICON2.crown}${t("Mulai VIP")}</button></div>`}
    <table class="vip-compare">
      <thead><tr><th></th><th>${t("Gratis")}</th><th>VIP</th></tr></thead>
      <tbody>
        <tr><td>${t("Iklan sebelum episode")}</td><td>${t("Ada")}</td><td>${t("Tidak ada")}</td></tr>
        <tr><td>${t("Kualitas video")}</td><td>720p</td><td>1080p / 4K</td></tr>
        <tr><td>${t("Episode baru")}</td><td>${t("Sesuai jadwal")}</td><td>${t("24 jam lebih awal")}</td></tr>
        <tr><td>${t("Episode berbayar")}</td><td>${t("Beli per drama")}</td><td>${t("Semua terbuka")}</td></tr>
      </tbody>
    </table>
    <p class="sheet-note">${t("Prototipe: pembayaran hanya simulasi, tidak ada tagihan.")}</p>
  </div>`;
}

/* ---------- Playlist pages ---------- */

function playlistsBlock() {
  return `<section class="section">
    <div class="section-head"><h3>${t("Playlist")}</h3><button class="link-btn" type="button" data-act="pl-new">${t("Buat playlist")}</button></div>
    <ul class="pl-grid">
      ${state.playlists.map((p) => `<li><a class="pl-card" href="#/playlist/${p.id}">${playlistCover(p)}<b>${esc(p.name)}</b><small>${t("{n} drama", { n: p.items.length })}</small></a></li>`).join("")}
      <li><button class="pl-card pl-add" type="button" data-act="pl-new"><span class="pl-cover empty">${ICON2.plus}</span><b>${t("Playlist baru")}</b><small>${t("Kumpulkan drama favoritmu")}</small></button></li>
    </ul>
  </section>`;
}
function playlistView(p) {
  const list = p.items.map(byId).filter(Boolean);
  const total = list.reduce((s, d) => s + d.eps, 0);
  return `<div class="page">
    <a class="back glass" href="#/list" aria-label="${t("Kembali ke Daftarku")}">${icon.back}</a>
    <div class="pl-head">
      ${playlistCover(p, "big")}
      <div>
        <span class="if-kicker">${t("Playlist")}</span>
        <h1 class="page-title">${esc(p.name)}</h1>
        <p>${t("{n} drama, {e} episode", { n: list.length, e: total })}</p>
        <div class="actions">
          ${list.length ? `<a class="btn btn-gold" href="#/d/${list[0].id}">${icon.play}${t("Mulai dari awal")}</a>` : ""}
          <button class="btn btn-line" type="button" data-act="pl-delete" data-plist="${p.id}">${t("Hapus playlist")}</button>
        </div>
      </div>
    </div>
    ${list.length ? `<ol class="pl-items">${list.map((d, i) => `<li>
        <span class="pl-idx">${i + 1}</span>
        <a class="pl-item" href="#/d/${d.id}"><span class="art" style="${art(d)}"></span><span><b>${esc(d.title)}</b><small>${statusText(d)}</small></span></a>
        <button class="icon-btn" type="button" data-act="pl-remove" data-plist="${p.id}" data-id="${d.id}" aria-label="${t("Hapus {title} dari playlist", { title: d.title })}">${ICON2.close}</button>
      </li>`).join("")}</ol>`
      : `<div class="empty-state"><p>${t("Playlist ini masih kosong. Buka halaman drama dan tekan tombol playlist untuk menambahkannya.")}</p><a class="btn btn-gold" href="#/explore">${t("Jelajah drama")}</a></div>`}
  </div>`;
}

/* ---------- Bottom sheets ---------- */

let sheetLayer = null;
let sheetReturn = null;
function openSheet(title, bodyHtml, cls = "") {
  closeSheet(true);
  sheetReturn = document.activeElement;
  const el = document.createElement("div");
  el.className = "sheet-layer";
  el.innerHTML = `<div class="sheet-backdrop" data-act="close-sheet"></div>
    <section class="sheet liquid ${cls}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <span class="sheet-grip" aria-hidden="true"></span>
      <header class="sheet-head"><h2>${esc(title)}</h2>
        <button class="icon-btn" type="button" data-act="close-sheet" aria-label="${t("Tutup")}">${ICON2.close}</button></header>
      <div class="sheet-body">${bodyHtml}</div>
    </section>`;
  document.body.append(el);
  sheetLayer = el;
  requestAnimationFrame(() => el.classList.add("open"));
  (el.querySelector(".sheet-body input:checked") || el.querySelector(".sheet-body button, .sheet-body input, .sheet-body a"))?.focus({ preventScroll: true });
  return el;
}
function closeSheet(instant) {
  if (!sheetLayer) return;
  const el = sheetLayer;
  sheetLayer = null;
  if (instant || reduceMotion.matches) el.remove();
  else {
    el.classList.remove("open");
    setTimeout(() => el.remove(), 320);
  }
  if (!instant && sheetReturn && document.contains(sheetReturn)) sheetReturn.focus({ preventScroll: true });
}

// Pick one option, then confirm with a single button. Nothing is bought on the first tap.
function priceSheet(d, n) {
  const p = pricing(d);
  const from = n || currentEp(d);
  const opt = (value, checked, title, sub, price, extra = "") => `<label class="offer${value === "drama" ? " best" : ""}">
      <input type="radio" name="offer" value="${value}"${checked ? " checked" : ""}>
      <span class="offer-radio" aria-hidden="true"></span>
      <span class="offer-text">${extra}<b>${title}</b><small>${sub}</small></span>
      <span class="offer-price">${price}</span>
    </label>`;
  openSheet(n ? t("Buka episode {n}", { n }) : t("Tamat dengan harga pasti"), `
    <div class="sheet-drama"><span class="art" style="${art(d)}"></span><span><b>${esc(d.title)}</b><small>${statusText(d)}</small></span></div>
    <fieldset class="offers">
      <legend class="sheet-lead">${n ? t("Pilih cara membuka episode {n}", { n }) : t("Pilih paket")}</legend>
      ${n ? opt("ep", false, t("Episode {n} saja", { n }), t("Sekali bayar, tonton ulang kapan saja"), `<b>${rp(p.perEp)}</b>`) : ""}
      ${opt("drama", true, t("Paket tamat"), t("Semua {n} episode, termasuk yang belum tayang", { n: d.eps }),
        `<b>${rp(p.bundle)}</b><s>${rp(p.total)}</s>`, `<span class="save-badge">${t("Paling hemat, {s}% lebih murah", { s: p.save })}</span>`)}
      ${opt("vip", false, "DramaChi VIP", t("Semua drama, tanpa iklan, 1080p/4K"), `<b>${rp(VIP_MONTH)}</b><small>/${t("bulan")}</small>`)}
    </fieldset>
    <details class="price-detail">
      <summary>${t("Lihat rincian harga")}</summary>
      ${epBar(d)}
      <dl class="price-lines">
        <div><dt>${t("Episode 1–{f}", { f: FREE_EPS })}</dt><dd>${t("Gratis")}</dd></div>
        <div><dt>${t("Episode {a}–{b}", { a: FREE_EPS + 1, b: d.eps })}<small>${p.paidEps} × ${rp(p.perEp)}</small></dt><dd>${rp(p.total)}</dd></div>
        <div><dt>${t("Sisa sampai tamat dari Ep {n}", { n: from })}</dt><dd>${rp(costToFinish(d, from))}</dd></div>
        <div class="total"><dt>${t("Paket tamat")}</dt><dd>${rp(p.bundle)}</dd></div>
      </dl>
    </details>
    <div class="sheet-foot">
      <button class="btn btn-gold offer-confirm" type="button" data-act="buy-drama" data-id="${d.id}" data-n="${n || ""}">${t("Beli paket tamat")} · ${rp(p.bundle)}</button>
      <p class="sheet-note">${t("Prototipe: pembayaran hanya simulasi, tidak ada tagihan.")}</p>
    </div>`, "price-sheet");
}
// Keep the confirm button's label and action in step with the chosen option
document.addEventListener("change", (e) => {
  if (e.target.name !== "offer") return;
  const sheet = e.target.closest(".sheet");
  const btn = sheet && sheet.querySelector(".offer-confirm");
  if (!btn) return;
  const d = byId(btn.dataset.id);
  const p = pricing(d);
  const n = btn.dataset.n;
  const v = e.target.value;
  btn.dataset.act = v === "ep" ? "buy-ep" : v === "vip" ? "go-vip" : "buy-drama";
  btn.textContent = v === "ep" ? `${t("Buka episode {n}", { n })} · ${rp(p.perEp)}`
    : v === "vip" ? t("Lihat paket VIP")
    : `${t("Beli paket tamat")} · ${rp(p.bundle)}`;
});

function playlistSheet(d) {
  openSheet(t("Simpan ke playlist"), `
    <div class="sheet-drama"><span class="art" style="${art(d)}"></span><span><b>${esc(d.title)}</b><small>${statusText(d)}</small></span></div>
    <ul class="pick-list">${state.playlists.map((p) => `<li>
      <button class="pick-row" type="button" data-act="pl-toggle" data-plist="${p.id}" data-id="${d.id}" aria-pressed="${p.items.includes(d.id)}">
        ${playlistCover(p, "small")}<span><b>${esc(p.name)}</b><small>${t("{n} drama", { n: p.items.length })}</small></span><i class="tick">${ICON2.check}</i>
      </button></li>`).join("")}</ul>
    <form class="pl-new" data-form="pl-create" data-id="${d.id}">
      <label class="visually-hidden" for="pl-name">${t("Nama playlist baru")}</label>
      <input id="pl-name" name="name" maxlength="32" placeholder="${t("Nama playlist baru")}" autocomplete="off" required>
      <button class="btn btn-gold" type="submit">${t("Buat")}</button>
    </form>`);
}

function newPlaylistSheet() {
  openSheet(t("Playlist baru"), `
    <form class="pl-new" data-form="pl-create">
      <label class="visually-hidden" for="pl-name">${t("Nama playlist baru")}</label>
      <input id="pl-name" name="name" maxlength="32" placeholder="${t("Misalnya: Teman begadang")}" autocomplete="off" required>
      <button class="btn btn-gold" type="submit">${t("Buat")}</button>
    </form>`);
}

function langSheet() {
  openSheet(t("Bahasa aplikasi"), `
    <ul class="pick-list" role="radiogroup" aria-label="${t("Bahasa aplikasi")}">${LANGS.map((l) => `<li>
      <button class="pick-row lang-row" type="button" role="radio" data-act="set-lang" data-lang="${l.id}" aria-checked="${state.settings.lang === l.id}" aria-pressed="${state.settings.lang === l.id}">
        <span class="lang-code">${l.short}</span><span><b>${l.label}</b><small>${l.hint}</small></span><i class="tick">${ICON2.check}</i>
      </button></li>`).join("")}</ul>
    <p class="sheet-note">${t("Mengganti bahasa tampilan aplikasi. Subtitle diatur terpisah di Profil.")}</p>`);
}

/* ---------- Partial refresh after a purchase or VIP change ---------- */

function refreshDetail() {
  const id = location.hash.split("/")[2];
  const d = id && byId(id);
  if (!d || !document.body.classList.contains("is-detail")) return;
  const list = main.querySelector('[data-slot="eps"]');
  const range = main.querySelector('[data-range][aria-pressed="true"]');
  if (list) list.innerHTML = episodeRows(d, currentEp(d), range ? Number(range.dataset.range) : rangeStart(currentEp(d)));
  const price = main.querySelector('[data-slot="price"]');
  if (price) price.innerHTML = priceCard(d);
}

/* ---------- Static chrome in index.html ---------- */

function applyStatic() {
  document.documentElement.lang = state.settings.lang === "zh" ? "zh-Hans" : state.settings.lang;
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-label]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.i18nLabel)));
  const code = document.querySelector("[data-lang-code]");
  if (code) code.textContent = LANGS.find((l) => l.id === state.settings.lang).short;
}

/* ---------- Actions ---------- */

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act]");
  if (!el) return;
  const act = el.dataset.act;
  const d = el.dataset.id ? byId(el.dataset.id) : null;

  if (act === "close-sheet") { closeSheet(); return; }
  if (act === "go-vip") { // links navigate on their own; the sheet's confirm button navigates here
    closeSheet(true); window.Motion?.closePlayer(true);
    if (el.tagName === "BUTTON") location.hash = "#/vip";
    return;
  }
  if (act === "lang") { langSheet(); return; }
  if (act === "set-lang") {
    state.settings.lang = el.dataset.lang;
    persist();
    closeSheet(true);
    applyStatic();
    route();
    window.Motion?.afterRoute();
    lenses.forEach((l) => l.update(true));
    window.Motion?.toast(`<span>${t("Bahasa diganti ke {lang}", { lang: LANGS.find((l) => l.id === state.settings.lang).label })}</span>`);
    return;
  }
  if (act === "resume") {
    const c = CONTINUE.find((x) => x.id === d.id);
    if (access(d, c.ep) === "locked") { priceSheet(d, c.ep); return; }
    window.Motion?.play(d, c.ep, { t: c.t, from: el.querySelector(".resume-art") });
    return;
  }
  if (act === "jump") {
    const n = Number(el.dataset.n);
    if (access(d, n) === "locked") { priceSheet(d, n); return; }
    window.Motion?.play(d, n, { t: Number(el.dataset.t), from: el });
    return;
  }
  if (act === "recap") {
    const c = CONTINUE.find((x) => x.id === d.id);
    window.Motion?.play(d, c ? c.ep : 1, { t: c ? c.t : 0, recap: true, from: el });
    return;
  }
  if (act === "reveal") { el.classList.add("revealed"); el.replaceWith(Object.assign(document.createElement("p"), { className: "cm-text revealed", innerHTML: `<span class="spoiler-flag">${t("Spoiler")}</span>${el.querySelector(".spoiler-body").innerHTML}` })); return; }
  if (act === "price") { priceSheet(d, el.dataset.n ? Number(el.dataset.n) : 0); return; }
  if (act === "buy-ep") {
    const n = Number(el.dataset.n);
    state.unlocked.add(`${d.id}:${n}`);
    persist();
    closeSheet(true);
    refreshDetail();
    window.Motion?.toast(`<span>${t("Episode {n} terbuka", { n })}</span>`);
    window.Motion?.unlocked(d, n);
    return;
  }
  if (act === "buy-drama") {
    state.owned.add(d.id);
    persist();
    closeSheet(true);
    refreshDetail();
    window.Motion?.toast(`<span>${t("{title} sekarang milikmu, semua episode terbuka", { title: `<b>${esc(d.title)}</b>` })}</span>`);
    window.Motion?.unlocked(d);
    return;
  }
  if (act === "playlist") { playlistSheet(d); return; }
  if (act === "pl-new") { newPlaylistSheet(); return; }
  if (act === "pl-toggle") {
    const p = state.playlists.find((x) => x.id === el.dataset.plist);
    const on = !p.items.includes(d.id);
    p.items = on ? [...p.items, d.id] : p.items.filter((x) => x !== d.id);
    persist();
    el.setAttribute("aria-pressed", on);
    el.querySelector("small").textContent = t("{n} drama", { n: p.items.length });
    el.querySelector(".pl-cover").outerHTML = playlistCover(p, "small");
    window.Motion?.toast(`<span>${t(on ? "Ditambahkan ke {name}" : "Dihapus dari {name}", { name: `<b>${esc(p.name)}</b>` })}</span>`);
    return;
  }
  if (act === "pl-remove") {
    const p = state.playlists.find((x) => x.id === el.dataset.plist);
    p.items = p.items.filter((x) => x !== d.id);
    persist();
    route();
    return;
  }
  if (act === "pl-delete") {
    const p = state.playlists.find((x) => x.id === el.dataset.plist);
    if (!confirm(t("Hapus playlist {name}?", { name: p.name }))) return;
    state.playlists = state.playlists.filter((x) => x !== p);
    persist();
    location.hash = "#/list";
    window.Motion?.toast(`<span>${t("Playlist dihapus")}</span>`);
    return;
  }
  if (act === "trope" || act === "status") {
    const key = act === "trope" ? "trope" : "status";
    state[key] = el.dataset.value;
    el.parentElement.querySelectorAll("[data-act]").forEach((b) => b.setAttribute("aria-pressed", b === el));
    refreshLists();
    return;
  }
  if (act === "trope-link") {
    state.trope = el.dataset.value;
    state.genre = "all";
    state.status = "all";
    location.hash = "#/explore";
    return;
  }
  if (act === "vip-plan") {
    el.parentElement.querySelectorAll("[data-plan]").forEach((b) => b.setAttribute("aria-checked", b === el));
    return;
  }
  if (act === "vip-start") {
    const yearly = document.querySelector('[data-plan="year"][aria-checked="true"]');
    const until = new Date();
    until.setMonth(until.getMonth() + (yearly ? 12 : 1));
    state.vip = until.getTime();
    if (state.settings.quality === "Otomatis") state.settings.quality = "1080p";
    persist();
    route();
    window.Motion?.afterRoute();
    window.Motion?.toast(`<span>${t("Selamat datang di VIP. Iklan hilang, semua episode terbuka.")}</span>`);
    return;
  }
  if (act === "vip-stop") {
    state.vip = false;
    if (VIP_QUALITIES.includes(state.settings.quality)) state.settings.quality = "Otomatis";
    persist();
    route();
    window.Motion?.afterRoute();
    window.Motion?.toast(`<span>${t("VIP dihentikan")}</span>`);
    return;
  }
  if (act === "if-start") { IF.path = []; ifRender(STORY.start); return; }
  if (act === "if-choose") { ifChoose(el); }
});

document.addEventListener("submit", (e) => {
  const form = e.target.closest('[data-form="pl-create"]');
  if (!form) return;
  e.preventDefault();
  const name = form.name.value.trim();
  if (!name) return;
  const p = createPlaylist(name);
  const d = form.dataset.id && byId(form.dataset.id);
  if (d) {
    p.items.push(d.id);
    persist();
    playlistSheet(d);
  } else {
    closeSheet(true);
    if (location.hash === "#/list") route();
    else location.hash = "#/list";
  }
  window.Motion?.toast(`<span>${t("Playlist {name} dibuat", { name: `<b>${esc(p.name)}</b>` })}</span>`);
});

// Capture phase so Esc closes the sheet without also closing a player underneath it.
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && sheetLayer) {
    e.preventDefault();
    e.stopImmediatePropagation();
    closeSheet();
  }
}, true);

function refreshLists() {
  const gridSlot = main.querySelector('[data-slot="grid"]');
  if (gridSlot) gridSlot.innerHTML = grid(filtered(), t("Belum ada drama yang cocok dengan filter ini."));
  const rail = main.querySelector('[data-slot="trope-rail"]');
  if (rail) { rail.innerHTML = tropeRail(); rail.scrollLeft = 0; }
  const count = main.querySelector("[data-count]");
  if (count) count.textContent = t("{n} drama", { n: filtered().length });
}
function tropeRail() {
  const list = DRAMAS.filter((d) => state.trope === "all" || d.tropes.includes(state.trope));
  return list.map((d) => posterCard(d)).join("");
}

// Learn from what gets opened, once per visit.
let lastLearned = null;
addEventListener("hashchange", () => {
  clearTimeout(IF.timer);
  const id = location.hash.split("/")[2];
  if (location.hash.startsWith("#/d/") && id !== lastLearned && byId(id)) { lastLearned = id; learn(byId(id), 1); }
});

/* ---------- Boot ---------- */
applyStatic();
route();
