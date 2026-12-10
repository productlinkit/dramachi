import { useEffect, useRef, useState } from "react";
import { getState, setState, useStore } from "../store.js";
import { t } from "../i18n.js";
import { DRAMAS, FEATURED, TRENDING, TROPES, STORY, byId } from "../data/catalog.js";
import { art, isOngoing, picks, whyText, gemList, rating, views, dec, fmtViews, stillArt, totalSeconds } from "../lib/logic.js";
import { reduce, splashUp, transition } from "../lib/motion.js";
import { Icon } from "../components/Icon.jsx";
import { ChipGroup, ContinueSection, PosterCard, RailSection, ResumePill, SaveButton, Tags } from "../components/common.jsx";

const HERO_MS = 7000;
const FINE = matchMedia("(hover: hover) and (pointer: fine)");

function setHero(i) {
  transition(() => setState({ hero: i }));
}

// Featured drama: autoplays with a progress line, swipes on touch, and follows the pointer slightly.
function Hero() {
  const { hero } = useStore();
  const ref = useRef(null);
  const progress = useRef(0);
  const d = byId(FEATURED[hero]);
  // WCAG 2.2.2: anything that moves on its own for more than 5 seconds needs a way to stop it.
  const [paused, setPaused] = useState(() => localStorage.getItem("dramachi:heroPaused") === "1");
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const togglePause = () => {
    const on = !paused;
    setPaused(on);
    localStorage.setItem("dramachi:heroPaused", on ? "1" : "0");
  };

  useEffect(() => { progress.current = 0; }, [hero]);
  useEffect(() => {
    let last = performance.now();
    let raf;
    // Pause while the hero is scrolled out of view, so scrolling the rest of the page stays light.
    let inView = true;
    const io = new IntersectionObserver(([en]) => { inView = en.isIntersecting; });
    if (ref.current) io.observe(ref.current);
    const loop = (now) => {
      const dt = now - last;
      last = now;
      const h = ref.current;
      if (h && inView && !pausedRef.current && !reduce() && !splashUp() && !getState().player && document.visibilityState === "visible" && !h.matches(":hover, :focus-within")) {
        progress.current += dt / HERO_MS;
        if (progress.current >= 1) { progress.current = 0; setHero((getState().hero + 1) % FEATURED.length); }
        h.style.setProperty("--hp", progress.current.toFixed(4));
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  // Touch swipe and pointer parallax.
  const swipe = useRef(null);
  const step = (dir) => setHero((getState().hero + dir + FEATURED.length) % FEATURED.length);
  const handlers = {
    onPointerDown: (e) => { if (e.pointerType !== "mouse" && !e.target.closest("a, button")) swipe.current = { x: e.clientX, y: e.clientY }; },
    onPointerUp: (e) => {
      const s = swipe.current;
      swipe.current = null;
      if (!s) return;
      const dx = e.clientX - s.x;
      const dy = e.clientY - s.y;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) step(dx < 0 ? 1 : -1);
    },
    onPointerCancel: () => { swipe.current = null; },
    onPointerMove: (e) => {
      if (!FINE.matches || reduce()) return;
      const r = ref.current.getBoundingClientRect();
      ref.current.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      ref.current.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    },
  };

  return (
    <section className={`hero${paused ? " hero-paused" : ""}`} aria-label={t("Drama pilihan")} ref={ref} {...handlers}>
      <div className="hero-art art" style={art(d)} />
      <div className="hero-cover art" style={art(d)} aria-hidden="true" />
      <div className="hero-stage" aria-hidden="true">
        <p className="hero-cn" lang="zh-Hans" style={{ "--n": [...d.cn].length }}>{d.cn}</p>
      </div>
      <div className="hero-panel glass">
        <button className="hero-pause" type="button" aria-pressed={paused} aria-label={t("Jeda pergantian otomatis")} onClick={togglePause}>
          {paused ? <Icon.pPlay /> : <Icon.pPause />}
        </button>
        <Tags d={d} extra={[isOngoing(d) ? t("Berjalan") : t("Tamat")]} />
        <h1>{d.title}</h1>
        <p>{d.blurb}</p>
        <div className="actions">
          <a className="btn btn-gold" href={`#/d/${d.id}`}><Icon.play />{t("Tonton episode 1")}</a>
          <SaveButton d={d} />
        </div>
      </div>
      <div className="hero-dots" role="group" aria-label={t("Pilih drama pilihan")}>
        {FEATURED.map((id, i) => <button key={id} type="button" aria-current={i === hero} aria-label={byId(id).title} onClick={() => setHero(i)} />)}
      </div>
      <div className="hero-thumbs" role="group" aria-label={t("Pilih drama pilihan")}>
        {FEATURED.map((id, i) => <button key={id} className="art" type="button" aria-current={i === hero} aria-label={byId(id).title} style={art(byId(id))} onClick={() => setHero(i)} />)}
      </div>
    </section>
  );
}

export function InteractiveBanner() {
  const { endings } = useStore();
  const found = endings.size;
  return (
    <section className="section">
      <a className="if-banner" href="#/interaktif">
        <span className="if-banner-art art" style={stillArt(STORY.scenes.s1.still)} />
        <span className="if-banner-body">
          <span className="if-kicker"><Icon.branch />{t("Film interaktif pertama di DramaChi")}</span>
          <b>{t(STORY.title)}</b>
          <span>{t("Kamu yang menentukan jalan ceritanya. 4 ending berbeda.")}</span>
          <span className="if-meta">{t("Live-action, sekitar 8 menit")}{found ? ` · ${t("{n} dari 4 ending ditemukan", { n: found })}` : ""}</span>
        </span>
        <span className="btn btn-gold if-go"><Icon.play />{t(found ? "Main lagi" : "Mulai")}</span>
      </a>
    </section>
  );
}

export function TropeChips() {
  const { trope } = useStore();
  const options = [{ value: "all", label: t("Semua trope") }, ...TROPES.map((x) => ({ value: x.id, label: t(x.label) }))];
  const onChange = (v) => {
    setState({ trope: v });
    const rail = document.querySelector('[data-slot="trope-rail"]');
    if (rail) rail.scrollLeft = 0;
  };
  return <ChipGroup className="trope-chips" label={t("Filter trope")} options={options} value={trope} onChange={onChange} />;
}

export default function Home() {
  const { trope, vip, user } = useStore();
  const CAP = 12; // a rail longer than this stops being browsable; "Lihat semua" covers the rest
  const newest = DRAMAS.filter((d) => d.isNew).slice(0, CAP);
  // Every episode is 1 to 3 minutes, so "short" now means the whole drama fits in an hour.
  const shorts = DRAMAS.filter((d) => totalSeconds(d) <= 3600).sort((a, b) => totalSeconds(a) - totalSeconds(b)).slice(0, CAP);
  const forYou = picks(10);
  const tropeList = DRAMAS.filter((d) => trope === "all" || d.tropes.includes(trope)).slice(0, CAP);
  const gems = gemList().slice(0, CAP);

  return (
    <>
      <ResumePill />
      <Hero />
      <ContinueSection title={t("Lanjut nonton")} />
      <RailSection title={<><Icon.spark />{t("Untukmu")}</>} note={user ? t("Belajar dari yang kamu tonton dan simpan") : t("Pilihan populer minggu ini")} itemsKey={forYou.map((p) => p.d.id).join()}>
        {forYou.map((p, i) => <PosterCard key={p.d.id} d={p.d} sub={<span className="why">{whyText(p, i)}</span>} />)}
      </RailSection>
      <RailSection title={<><Icon.fire />{t("Trending minggu ini")}</>} link={<a href="#/explore">{t("Lihat semua")}</a>} className="rail-rank" itemsKey="trending">
        {TRENDING.slice(0, 10).map(([id, move], i) => <PosterCard key={id} d={byId(id)} rank={i + 1} move={move} sub={fmtViews(views(byId(id)))} />)}
      </RailSection>
      {!vip && (
        <section className="section">
          <a className="vip-banner" href="#/vip">
            <span className="vip-crown"><Icon.crown /></span>
            <span><b>{t("Nonton tanpa iklan dengan VIP")}</b><small>{t("1080p/4K, episode baru lebih dulu, semua episode terbuka.")}</small></span>
            <span className="btn btn-gold">{t("Lihat VIP")}</span>
          </a>
        </section>
      )}
      <RailSection title={t("Cari per trope")} note={t("Pilih cerita yang kamu suka, bukan cuma genre")} between={<TropeChips />}
        link={<a href="#/explore">{t("Lihat semua")}</a>} itemsKey={trope} railProps={{ "data-slot": "trope-rail" }}>
        {tropeList.map((d) => <PosterCard key={d.id} d={d} />)}
      </RailSection>
      <RailSection title={t("Baru rilis")} note={t("Episode pertama tayang bulan ini")} itemsKey="new">
        {newest.map((d) => <PosterCard key={d.id} d={d} />)}
      </RailSection>
      <InteractiveBanner />
      <RailSection title={<><Icon.gem />{t("Hidden gem")}</>} note={t("Rating tinggi, belum banyak yang tahu")} itemsKey={gems.map((d) => d.id).join()}>
        {gems.map((d) => <PosterCard key={d.id} d={d} sub={`★ ${dec(rating(d))} · ${fmtViews(views(d))}`} />)}
      </RailSection>
      <RailSection title={t("Tamat dalam 1 jam")} note={t("Episode 1–3 menit, cukup untuk sekali duduk")} itemsKey="shorts">
        {shorts.map((d) => <PosterCard key={d.id} d={d} sub={t("{m} menit total", { m: Math.round(totalSeconds(d) / 60) })} />)}
      </RailSection>
    </>
  );
}
