// Building blocks shared by several pages.
import { useLayoutEffect, useRef, useState, useEffect } from "react";
import { useStore } from "../store.js";
import { t } from "../i18n.js";
import { FREE_EPS, VIP_MONTH, rp, byId, epCoins } from "../data/catalog.js";
import {
  art, episodeArt, episodeSeconds, genreLabel, isOngoing, aired, statusText, fmtTime, fmtViews,
  pricing, costToFinish, currentEp, latestContinue, syncText, sceneComments, access, resumeOf,
} from "../lib/logic.js";
import { toggleSave, toast, tNode, openSheet, openPlayer } from "../lib/actions.jsx";
import { burst, flyToList, pop, reduce, useStagger } from "../lib/motion.js";
import { Icon } from "./Icon.jsx";

/* ---------- Small pieces ---------- */

export function StatusBadge({ d }) {
  return isOngoing(d)
    ? <span className="status-badge live">{t("Ep {a}/{n}", { a: aired(d), n: d.eps })}</span>
    : <span className="status-badge done">{t("Tamat")}</span>;
}
export function MoveChip({ move }) {
  if (move === "new") return <span className="move new">{t("Baru")}</span>;
  if (!move) return <span className="move flat" aria-label={t("Posisi tetap")}>–</span>;
  const up = move > 0;
  return <span className={`move ${up ? "up" : "down"}`} aria-label={t(up ? "Naik {n}" : "Turun {n}", { n: Math.abs(move) })}>{up ? "▲" : "▼"}{Math.abs(move)}</span>;
}
export function Tags({ d, extra = [] }) {
  return (
    <ul className="tags">
      {d.isNew && <li className="seal">{t("Baru")}</li>}
      <li>{genreLabel(d.genre)}</li>
      <li>{t("{n} episode", { n: d.eps })}</li>
      <li>{d.year}</li>
      {extra.map((x) => <li key={x}>{x}</li>)}
    </ul>
  );
}
export function BackLink({ href = "#/", label }) {
  return <a className="back glass" href={href} aria-label={label || t("Kembali ke beranda")}><Icon.back /></a>;
}

export function PosterCard({ d, rank, move, sub }) {
  return (
    <a className={rank ? "rank-card" : "poster-card"} href={`#/d/${d.id}`}>
      <div className="poster-wrap">
        {rank && <span className="rank-num" aria-hidden="true">{rank}</span>}
        <div className="poster art" style={art(d)}>
          {d.isNew && <span className="badge">{t("Baru")}</span>}
          <StatusBadge d={d} />
        </div>
      </div>
      <p className="card-title">
        {rank && <span className="visually-hidden">{t("Peringkat {n}", { n: rank })}: </span>}
        {d.title}
        {move !== undefined && <MoveChip move={move} />}
      </p>
      <p className="card-sub">{sub ?? `${genreLabel(d.genre)} · ${isOngoing(d) ? t("Berjalan") : t("Tamat")}`}</p>
    </a>
  );
}

export function SaveButton({ d }) {
  const { saved } = useStore();
  const on = saved.has(d.id);
  const onClick = (e) => {
    const btn = e.currentTarget;
    const now = toggleSave(d);
    if (now === null) return;
    pop(btn);
    if (now && !reduce()) { burst(btn); flyToList(btn, d); }
    toast(now
      ? <><span>{tNode("{title} disimpan ke Daftarku", { title: <b>{d.title}</b> })}</span><a href="#/list">{t("Lihat")}</a></>
      : <span>{tNode("{title} dihapus dari Daftarku", { title: <b>{d.title}</b> })}</span>);
  };
  return (
    <button className="btn btn-glass glass" type="button" aria-pressed={on} onClick={onClick}
      aria-label={on ? t("Hapus dari Daftarku") : t("Simpan ke Daftarku")}><Icon.save /></button>
  );
}

/* ---------- Chips with a sliding pill ---------- */

export function ChipGroup({ className = "", label, options, value, onChange }) {
  const ref = useRef(null);
  const lens = useRef(null);
  const first = useRef(true);
  const place = (instant) => {
    const l = lens.current;
    const b = ref.current?.querySelector('[aria-pressed="true"]');
    if (!l || !b) return;
    if (instant) l.classList.add("instant");
    l.style.width = `${b.offsetWidth}px`;
    l.style.height = `${b.offsetHeight}px`;
    l.style.transform = `translate(${b.offsetLeft}px, ${b.offsetTop}px)`;
    if (instant) requestAnimationFrame(() => requestAnimationFrame(() => l.classList.remove("instant")));
  };
  useLayoutEffect(() => { place(first.current); first.current = false; });
  useEffect(() => {
    const onResize = () => place(true);
    addEventListener("resize", onResize);
    document.fonts?.ready.then(onResize);
    return () => removeEventListener("resize", onResize);
  }, []);
  return (
    <div className={`chips has-lens ${className}`} role="group" aria-label={label} ref={ref}>
      <span className="pill-lens" aria-hidden="true" ref={lens} />
      {options.map((o) => (
        <button key={o.value} className="chip" type="button" aria-pressed={value === o.value} data-value={o.value}
          onClick={(e) => { onChange(o.value); e.currentTarget.scrollIntoView({ inline: "nearest", block: "nearest", behavior: reduce() ? "auto" : "smooth" }); }}>
          {o.cn && <span aria-hidden="true" lang="zh-Hans">{o.cn}</span>}{o.label}
        </button>
      ))}
    </div>
  );
}

/* ---------- Rails: arrows on desktop, drag with the mouse, staggered reveal ---------- */

export function RailSection({ title, note, link, children, className = "rail-poster", itemsKey, between, railProps = {}, sectionClass = "section" }) {
  const rail = useRef(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  useStagger(rail, itemsKey);
  useEffect(() => {
    const r = rail.current;
    if (!r) return;
    // Only re-render when an arrow actually flips; scroll fires every frame.
    let queued = false;
    const measure = () => {
      queued = false;
      const start = r.scrollLeft < 4;
      const end = r.scrollLeft + r.clientWidth >= r.scrollWidth - 4;
      setEdge((e) => (e.start === start && e.end === end ? e : { start, end }));
    };
    const update = () => { if (!queued) { queued = true; requestAnimationFrame(measure); } };
    measure();
    r.addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    // Mouse drag to scroll; a drag never counts as a click on the card underneath.
    let drag = null;
    let justDragged = false;
    const down = (e) => { if (e.pointerType === "mouse" && e.button === 0) drag = { x: e.clientX, left: r.scrollLeft, moved: false, id: e.pointerId }; };
    const move = (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) < 6) return;
      if (!drag.moved) { drag.moved = true; r.setPointerCapture(drag.id); r.classList.add("dragging"); }
      r.scrollLeft = drag.left - dx;
    };
    const end = () => {
      if (!drag) return;
      if (drag.moved) { justDragged = true; setTimeout(() => { justDragged = false; }, 60); }
      drag = null;
      r.classList.remove("dragging");
    };
    const click = (e) => { if (justDragged) { e.preventDefault(); e.stopPropagation(); } };
    const noDrag = (e) => e.preventDefault();
    r.addEventListener("pointerdown", down);
    r.addEventListener("pointermove", move);
    r.addEventListener("pointerup", end);
    r.addEventListener("pointercancel", end);
    r.addEventListener("click", click, true);
    r.addEventListener("dragstart", noDrag);
    return () => {
      r.removeEventListener("scroll", update);
      removeEventListener("resize", update);
      r.removeEventListener("pointerdown", down);
      r.removeEventListener("pointermove", move);
      r.removeEventListener("pointerup", end);
      r.removeEventListener("pointercancel", end);
      r.removeEventListener("click", click, true);
      r.removeEventListener("dragstart", noDrag);
    };
  }, []);
  useEffect(() => { rail.current && rail.current.dispatchEvent(new Event("scroll")); }, [itemsKey]);
  const scroll = (dir) => rail.current.scrollBy({ left: dir * rail.current.clientWidth * 0.85, behavior: reduce() ? "auto" : "smooth" });
  return (
    <section className={sectionClass}>
      <div className="section-head">
        <h2>{title}</h2>
        {note && <span className="section-note">{note}</span>}
        {link}
        <div className="rail-nav">
          <button className="icon-btn glass" type="button" data-dir="-1" aria-label={t("Geser ke kiri")} disabled={edge.start} onClick={() => scroll(-1)}><Icon.back /></button>
          <button className="icon-btn glass" type="button" data-dir="1" aria-label={t("Geser ke kanan")} disabled={edge.end} onClick={() => scroll(1)}><Icon.back /></button>
        </div>
      </div>
      {between}
      <div className={`rail ${className}`} ref={rail} {...railProps}>{children}</div>
    </section>
  );
}

// A grid or list that reveals its items with a stagger.
export function Stagger({ as: Tag = "div", className, itemsKey, children, ...rest }) {
  const ref = useRef(null);
  useStagger(ref, itemsKey);
  return <Tag className={className} ref={ref} {...rest}>{children}</Tag>;
}

export function Grid({ list, empty, action }) {
  if (!list.length) return <div className="empty-state"><p className="empty">{empty}</p>{action}</div>;
  return <Stagger className="grid" itemsKey={list.map((d) => d.id).join()}>{list.map((d) => <PosterCard key={d.id} d={d} />)}</Stagger>;
}

/* ---------- Continue watching ---------- */

// Open the player, or the price sheet if the episode is locked.
export function playOrPrice(d, n, opts) {
  if (access(d, n) === "locked") { openSheet({ type: "price", id: d.id, n }); return; }
  openPlayer(d, n, opts);
}

export function ResumePill() {
  const { user } = useStore();
  const c = latestContinue();
  const d = c && byId(c.id);
  if (!d) return null;
  const synced = user && !user.guest;
  const SyncIcon = synced ? Icon.cloud : Icon.device;
  return (
    <div className="resume-wrap">
      <button className="resume-pill liquid" type="button" data-act="resume"
        onClick={(e) => playOrPrice(d, c.ep, { t: c.t, from: e.currentTarget.querySelector(".resume-art") })}>
        <span className="resume-art art" style={episodeArt(d, c.ep)}>
          <i><Icon.play /></i>
          {c.t ? <em style={{ width: `${Math.min(100, Math.round((c.t / episodeSeconds(d, c.ep)) * 100))}%` }} /> : null}
        </span>
        <span className="resume-text">
          <b>{t("Lanjut Ep {n}", { n: c.ep })}{c.t ? <> <small>{t("dari {time}", { time: fmtTime(c.t) })}</small></> : null}</b>
          <span>{d.title}</span>
        </span>
      </button>
      <span className={`resume-sync ${synced ? "on" : ""}`}><SyncIcon />{syncText()}</span>
    </div>
  );
}

export function ContinueSection({ title }) {
  const { continue: cont } = useStore();
  const list = [...cont].sort((a, b) => b.at - a.at);
  if (!list.length) return null; // nothing watched yet (or signed out): no empty heading
  return (
    <RailSection title={title} note={syncText()} className="rail-continue" itemsKey={list.map((c) => `${c.id}${c.ep}`).join()}>
      {list.map(({ id, ep, t: sec }) => {
        const d = byId(id);
        const dur = episodeSeconds(d, ep);
        return (
          <a key={id} className="continue-card" href={`#/d/${d.id}`}>
            <div className="art" style={episodeArt(d, ep)}>
              <span className="play glass" aria-hidden="true"><Icon.play /></span>
              <span className="progress"><i style={{ width: `${Math.min(100, Math.round((sec / dur) * 100))}%` }} /></span>
            </div>
            <h3>{d.title}</h3>
            <p>{t("Ep {n} dari {total}", { n: ep, total: d.eps })}{sec ? ` · ${t("berhenti di {time}", { time: fmtTime(Math.min(sec, dur)) })}` : ""}</p>
          </a>
        );
      })}
    </RailSection>
  );
}

/* ---------- Playlists ---------- */

export function PlaylistCover({ p, size = "" }) {
  const arts = p.items.slice(0, 4).map(byId).filter(Boolean);
  if (!arts.length) return <span className={`pl-cover empty ${size}`}><Icon.list /></span>;
  return <span className={`pl-cover ${size} n${Math.min(arts.length, 4)}`}>{arts.map((d) => <i key={d.id} className="art" style={art(d)} />)}</span>;
}

/* ---------- Transparent pricing ---------- */

export function EpBar({ d }) {
  const p = pricing(d);
  const free = Math.min(FREE_EPS, d.eps);
  return (
    <>
      <div className="ep-bar" role="img" aria-label={t("{f} episode gratis, {p} episode berbayar", { f: free, p: p.paidEps })}>
        <i className="free" style={{ flex: free }} /><i className="paid" style={{ flex: p.paidEps }} />
      </div>
      <div className="ep-legend" aria-hidden="true">
        <span><i className="free" />{t("Ep 1–{f} gratis", { f: free })}</span>
        <span><i className="paid" />{t("Ep {a}–{b} berbayar", { a: FREE_EPS + 1, b: d.eps })}</span>
      </div>
    </>
  );
}

export function PriceCard({ d }) {
  const { vip, owned } = useStore();
  const p = pricing(d);
  const from = currentEp(d);
  if (vip) return <div className="price-card owned"><span className="price-icon"><Icon.crown /></span><div><b>{t("Termasuk VIP")}</b><small>{t("Semua {n} episode terbuka tanpa biaya tambahan.", { n: d.eps })}</small></div></div>;
  if (owned.has(d.id)) return <div className="price-card owned"><span className="price-icon"><Icon.check /></span><div><b>{t("Drama ini milikmu")}</b><small>{t("Semua {n} episode terbuka, termasuk yang belum tayang.", { n: d.eps })}</small></div></div>;
  if (!p.paidEps) return <div className="price-card owned"><span className="price-icon"><Icon.check /></span><div><b>{t("Gratis sampai tamat")}</b></div></div>;
  const left = costToFinish(d, from);
  return (
    <div className="price-card">
      <div className="pc-head">
        <h2>{t("Tamat dengan harga pasti")}</h2>
        <span className="save-badge">{t("Hemat {s}%", { s: p.save })}</span>
      </div>
      <EpBar d={d} />
      <div className="pc-options">
        <div className="pc-opt">
          <span className="pc-label">{t("Beli per episode")}</span>
          <b className="pc-amount muted">{rp(p.total)}</b>
          <small>{t("{n} × {c} koin", { n: p.paidEps, c: epCoins(d) })}</small>
        </div>
        <div className="pc-opt best">
          <span className="pc-label">{t("Paket tamat")}</span>
          <b className="pc-amount">{rp(p.bundle)}</b>
          <small>{t("Sekitar {p} per episode", { p: rp(Math.round(p.bundle / p.paidEps / 10) * 10) })}</small>
        </div>
      </div>
      {from > FREE_EPS && left ? <p className="pc-progress">{tNode("Kamu di Ep {n}. Sisa sampai tamat kalau beli per episode: {p}", { n: from, p: <b>{rp(left)}</b> })}</p> : null}
      <button className="btn btn-gold pc-cta" type="button" onClick={() => openSheet({ type: "price", id: d.id, n: 0 })}>
        {t("Beli paket tamat")}<span className="pc-cta-price">{rp(p.bundle)}</span>
      </button>
      <ul className="pc-trust">
        <li><Icon.check />{t("Harga terkunci, tidak naik di tengah jalan")}</li>
        <li><Icon.check />{isOngoing(d) ? t("Episode yang belum tayang ikut terbuka saat rilis") : t("Sekali bayar, tonton ulang kapan saja")}</li>
      </ul>
      <a className="pc-vip" href="#/vip">{t("Atau VIP {p}/bulan untuk semua drama", { p: rp(VIP_MONTH) })}<Icon.back /></a>
    </div>
  );
}

/* ---------- Scene comments ---------- */

function CommentRow({ d, n, c }) {
  const { settings } = useStore();
  const [shown, setShown] = useState(false);
  const hide = c.spoiler && settings.hideSpoilers && !shown;
  return (
    <li className="cm-row">
      <button className="cm-time" type="button" aria-label={t("Tonton dari {time}", { time: fmtTime(c.t) })}
        onClick={(e) => playOrPrice(d, n, { t: Math.floor(c.t), from: e.currentTarget })}>
        <Icon.play />{fmtTime(c.t)}
      </button>
      {hide
        ? <button className="cm-text spoiler" type="button" onClick={() => setShown(true)}><span className="spoiler-tag">{t("Spoiler, ketuk untuk lihat")}</span><span className="spoiler-body">{c.text}</span></button>
        : <p className={`cm-text${shown ? " revealed" : ""}`}>{c.spoiler && <span className="spoiler-flag">{t("Spoiler")}</span>}{c.text}</p>}
    </li>
  );
}
export function CommentPreview({ d }) {
  useStore();
  const n = Math.min(currentEp(d), aired(d));
  const all = sceneComments(d, n).filter((c) => !c.react);
  const spoil = all.find((c) => c.spoiler);
  const plain = all.filter((c) => !c.spoiler);
  const pick = [plain[1], spoil, plain[Math.floor(plain.length / 2)], plain[plain.length - 2]].filter(Boolean).slice(0, 4).sort((a, b) => a.t - b.t);
  return (
    <section className="section flush comments">
      <div className="section-head flush"><h2>{t("Komentar per adegan")}</h2><span className="section-note">{t("Episode {n}", { n })}</span></div>
      <p className="cm-lead">{t("Penonton meninggalkan reaksi di detik tertentu. Ketuk waktunya untuk langsung ke adegan itu.")}</p>
      <Stagger as="ul" className="cm-list" itemsKey={`${d.id}${n}`}>{pick.map((c, i) => <CommentRow key={`${n}-${i}`} d={d} n={n} c={c} />)}</Stagger>
    </section>
  );
}
export { resumeOf, statusText, fmtViews };
