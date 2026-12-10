// Preview player. There is no real video yet: time advances on a clock, comments fly at their second,
// and every control (seek, next, quality, comments, reactions, ads, recap) behaves as it will for real.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { DAY, getState, useStore } from "../store.js";
import { t } from "../i18n.js";
import { QUALITIES, REACTIONS, VIP_QUALITIES, byId, epCoins } from "../data/catalog.js";
import {
  access, addComment, art, cliffLine, durationText, episodeArt, episodeSeconds, fmtTime, recapLines, resumeOf, scheduleText, sceneComments, syncText,
} from "../lib/logic.js";
import { closePlayerNow, learn, openSheet, saveProgress, setSetting, toast, toggleSave } from "../lib/actions.jsx";
import { EASE, reduce, visible } from "../lib/motion.js";
import { Icon } from "./Icon.jsx";
import { inertSiblings, returnFocus, trapTab } from "../lib/focus.js";

const AD_SECONDS = 6;
// No pre-roll for anyone who has paid: VIP, the full drama pass, or this episode opened with coins.
const adFree = (id, n) => {
  const s = getState();
  return !!s.vip || s.owned.has(id) || s.unlocked.has(`${id}:${n}`);
};
const AD_SKIP_AFTER = 3;
const RECAP_SECONDS = 30;
const LANES = 4;
const SWIPE_MIN = 70;
// Mouse wheel / trackpad over the picture: one episode per deliberate scroll, not per wheel tick.
const WHEEL_MIN = 60;
const WHEEL_GAP = 900;
const COUNTDOWN = 5;
const HINT_KEY = "dramachi:swipeHint";
// Phone held upright: the player becomes a full-height feed with an action rail and swipe between episodes.
const VERTICAL_Q = "(max-width: 700px) and (orientation: portrait)";

function useVertical() {
  const [on, setOn] = useState(() => matchMedia(VERTICAL_Q).matches);
  useEffect(() => {
    const mq = matchMedia(VERTICAL_Q);
    const f = () => setOn(mq.matches);
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);
  return on;
}

export default function PlayerHost() {
  const { player } = useStore();
  return player ? <Player key={player.key} {...player} /> : null;
}

function Player({ id, n: n0, t: t0, recap, from }) {
  const d = byId(id);
  const { settings, vip, owned, unlocked, saved } = useStore();
  const vertical = useVertical();
  const [hint, setHint] = useState(() => !localStorage.getItem(HINT_KEY));

  // Mutable playback state read by the animation loop.
  const P = useRef(null);
  const opener = useRef(null);
  if (!opener.current) opener.current = document.activeElement;
  if (!P.current) {
    const resume = resumeOf(d);
    const dur = episodeSeconds(d, n0);
    const startT = Math.min(dur - 5, Math.max(0, t0 ?? (resume && resume.ep === n0 ? resume.t : 0)));
    const stale = resume && resume.ep === n0 && Date.now() - resume.at > 2 * DAY;
    P.current = {
      n: n0, t: startT, dur, startT, last: performance.now(), sec: -1, ci: 0, lane: 0, comments: [],
      playing: false, scrubbing: false, phase: null, closed: false, compose: false, qOpen: false,
      queue: [...(adFree(id, n0) ? [] : ["ad"]), ...(n0 > 1 && (recap || stale) ? ["recap"] : [])],
    };
  }
  const p = P.current;

  const [n, setN] = useState(n0);
  const [phase, setPhaseState] = useState(null);
  const [adLeft, setAdLeft] = useState(AD_SECONDS);
  const [playing, setPlayingState] = useState(false);
  const [upnext, setUpnext] = useState(null); // { kind: "next", k, left } | { kind: "gate", k, gate }
  const [note, setNote] = useState(t("Video belum tersedia di prototipe ini. Semua kontrol sudah bisa dicoba."));
  const [compose, setComposeState] = useState(false);
  const [qOpen, setQOpenState] = useState(false);
  const [idle, setIdle] = useState(false);
  const [flash, setFlash] = useState(null);

  const el = useRef(null);
  const frame = useRef(null);
  const video = useRef(null);
  const fill = useRef(null);
  const knob = useRef(null);
  const track = useRef(null);
  const scrub = useRef(null);
  const hover = useRef(null);
  const time = useRef(null);
  const dm = useRef(null);
  const input = useRef(null);
  const epLabel = useRef(null);
  const idleTimer = useRef(null);

  const setPhase = (v) => { p.phase = v; setPhaseState(v); };
  const setCompose = (v) => { p.compose = v; setComposeState(v); };
  const setQOpen = (v) => { p.qOpen = v; setQOpenState(v); };

  /* ---------- Episode ---------- */
  const baseComments = useMemo(() => sceneComments(d, n), [d, n]);
  useEffect(() => {
    p.comments = [...baseComments];
    syncComments();
    p.sec = -1;
  }, [baseComments]); // eslint-disable-line react-hooks/exhaustive-deps
  // The three busiest stretches of the episode get a mark on the track.
  const heat = useMemo(() => {
    const bins = new Array(40).fill(0);
    baseComments.forEach((c) => { bins[Math.min(39, Math.floor((c.t / episodeSeconds(d, n)) * 40))] += 1; });
    return bins.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 3).filter(([v]) => v > 2).map(([, i]) => i);
  }, [baseComments]); // eslint-disable-line react-hooks/exhaustive-deps

  function syncComments() {
    p.ci = p.comments.findIndex((c) => c.t >= p.t);
    if (p.ci < 0) p.ci = p.comments.length;
  }
  function spawn(c, fresh) {
    const box = dm.current;
    if (!box) return;
    const s = getState().settings;
    if (!s.danmaku && !fresh) return;
    if (reduce() && !fresh) return;
    const lane = p.lane++ % LANES;
    if (c.react) {
      const r = document.createElement("span");
      r.className = "dm-react";
      r.textContent = c.text;
      r.style.setProperty("--x", `${70 + Math.random() * 22}%`);
      box.append(r);
      r.addEventListener("animationend", () => r.remove());
      return;
    }
    const hide = c.spoiler && s.hideSpoilers;
    const m = document.createElement(hide ? "button" : "span");
    m.className = `dm${c.mine ? " mine" : ""}${hide ? " spoiler" : ""}`;
    m.style.top = `${10 + lane * 9}%`;
    if (hide) {
      m.type = "button";
      const tag = document.createElement("span");
      tag.className = "dm-tag";
      tag.textContent = t("Spoiler");
      const body = document.createElement("span");
      body.className = "dm-body";
      body.textContent = c.text;
      m.append(tag, body);
      m.addEventListener("click", () => m.classList.add("revealed"));
    } else {
      m.textContent = c.text;
    }
    box.append(m);
    m.addEventListener("animationend", () => m.remove());
  }
  const clearDanmaku = () => { if (dm.current) dm.current.textContent = ""; };

  /* ---------- Painting (imperative, every frame) ---------- */
  function paint() {
    const r = p.dur ? p.t / p.dur : 0;
    if (fill.current) fill.current.style.width = `${r * 100}%`;
    if (knob.current) knob.current.style.left = `${r * 100}%`;
    const s = Math.floor(p.t);
    if (s !== p.sec) {
      p.sec = s;
      if (time.current) time.current.textContent = `${fmtTime(p.t)} / ${fmtTime(p.dur)}`;
      if (scrub.current) {
        scrub.current.setAttribute("aria-valuenow", s);
        scrub.current.setAttribute("aria-valuetext", t("{a} dari {b}", { a: fmtTime(p.t), b: fmtTime(p.dur) }));
      }
      if (input.current) input.current.placeholder = t("Komentar di {time}", { time: fmtTime(p.t) });
    }
  }

  /* ---------- Play state ---------- */
  function wake() {
    setIdle(false);
    clearTimeout(idleTimer.current);
    if (p.playing) idleTimer.current = setTimeout(() => { if (!p.scrubbing && !p.compose && !p.qOpen) setIdle(true); }, 2600);
  }
  function setPlaying(on, withFlash) {
    if (on && p.phase) return;
    if (on && p.t >= p.dur) { p.t = 0; syncComments(); }
    if (on) hideUpNext();
    p.playing = on;
    setPlayingState(on);
    if (withFlash && !reduce()) setFlash({ on, key: Date.now() });
    wake();
  }
  function seekTo(sec) {
    p.t = Math.min(p.dur, Math.max(0, sec));
    clearDanmaku();
    syncComments();
    if (p.t < p.dur) hideUpNext();
  }
  function seekBy(sec) {
    seekTo(p.t + sec);
    if (p.t >= p.dur) ended();
    wake();
  }
  function hideUpNext() { setUpnext(null); }
  function ended() {
    setPlaying(false);
    if (p.n >= d.eps) { setNote(t("Ini episode terakhir.")); return; }
    const k = p.n + 1;
    const gate = access(d, k);
    if (gate !== "open") setUpnext({ kind: "gate", k, gate, ended: true });
    else setUpnext({ kind: "next", k, left: getState().settings.autoplay ? COUNTDOWN : null, ended: true });
  }
  function goEpisode(k) {
    if (k < 1 || k > d.eps) return;
    const gate = access(d, k);
    if (gate !== "open") { setPlaying(false); setUpnext({ kind: "gate", k, gate }); return; }
    hideUpNext();
    const dir = k > p.n ? 1 : -1;
    saveProgress(d, k, 0);
    p.n = k;
    p.t = 0;
    p.dur = episodeSeconds(d, k);
    clearDanmaku();
    setN(k);
    paint();
    setNote(t("Video belum tersedia di prototipe ini. Semua kontrol sudah bisa dicoba."));
    if (!reduce()) {
      const from = p.vertical ? `translateY(${dir * 18}%)` : `translateX(${dir * 48}px)`;
      video.current?.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: "none" }], { duration: 480, easing: EASE });
      epLabel.current?.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 360, easing: EASE });
    }
    setPlaying(true);
  }
  // Latest handlers for the loop and timers.
  const fns = useRef({});
  fns.current = { ended, goEpisode, setPlaying, spawn, paint, nextPhase };

  /* ---------- Pre-roll: an ad for free accounts, then a recap after a break ---------- */
  function nextPhase() {
    const next = p.queue.shift() || null;
    setPhase(next);
    if (!next) { setPlayingState(false); p.playing = false; fns.current.setPlaying(true); return; }
    p.playing = false;
    setPlayingState(false);
    if (next === "ad") setAdLeft(AD_SECONDS);
  }
  useEffect(() => {
    if (phase !== "ad") return;
    const id = setInterval(() => setAdLeft((x) => x - 1), 1000);
    return () => clearInterval(id);
  }, [phase]);
  useEffect(() => { if (phase === "ad" && adLeft <= 0) nextPhase(); }, [adLeft]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (phase !== "recap") return;
    const id = setTimeout(() => fns.current.nextPhase(), RECAP_SECONDS * 1000);
    return () => clearTimeout(id);
  }, [phase]);

  /* ---------- Up next countdown ---------- */
  useEffect(() => {
    if (!upnext || upnext.kind !== "next" || upnext.left == null) return;
    if (upnext.left <= 0) { fns.current.goEpisode(upnext.k); return; }
    const id = setTimeout(() => setUpnext((u) => (u && u.kind === "next" ? { ...u, left: u.left - 1 } : u)), 1000);
    return () => clearTimeout(id);
  }, [upnext]);
  const cliffGo = useRef(null);
  useEffect(() => { if (upnext) cliffGo.current?.focus({ preventScroll: true }); }, [upnext?.k, upnext?.kind]); // eslint-disable-line react-hooks/exhaustive-deps
  // A purchase made from inside the player continues where the viewer was headed.
  useEffect(() => {
    if (upnext && upnext.kind === "gate" && access(d, upnext.k) === "open") fns.current.goEpisode(upnext.k);
  }, [vip, owned, unlocked]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- Mount: open animation, loop, first phase ---------- */
  useLayoutEffect(() => {
    if (!reduce() && el.current) {
      el.current.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: EASE });
      if (from && document.contains(from) && visible(from)) {
        const a = from.getBoundingClientRect();
        const b = frame.current.getBoundingClientRect();
        frame.current.animate([
          { transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`, borderRadius: "16px" },
          { transform: "none" },
        ], { duration: 620, easing: "cubic-bezier(.3,1.05,.4,1)" });
      }
    }
    // The page behind is inert while the player is open, so Tab and screen readers stay inside.
    const restore = el.current ? inertSiblings(el.current) : () => {};
    el.current?.querySelector('[data-pl="close"]')?.focus({ preventScroll: true });
    if (p.startT > 0) {
      setNote(<>{t("Dilanjutkan dari {time}", { time: fmtTime(p.startT) })} <button type="button" data-pl="restart" onClick={() => { seekTo(0); setNote(""); wake(); }}>{t("Mulai dari awal")}</button></>);
      setTimeout(() => setNote((x) => (typeof x === "string" ? x : "")), 7000);
    }
    let raf;
    const loop = (now) => {
      const dt = Math.min(0.25, (now - p.last) / 1000);
      p.last = now;
      if (p.playing && !p.scrubbing && !p.phase) {
        p.t += dt;
        while (p.ci < p.comments.length && p.comments[p.ci].t <= p.t) fns.current.spawn(p.comments[p.ci++]);
        if (p.t >= p.dur) { p.t = p.dur; fns.current.ended(); }
      }
      fns.current.paint();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    paint();
    nextPhase();
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(idleTimer.current);
      restore();
      // Closed from outside (navigation, a VIP link): still remember where the viewer stopped.
      if (!p.closed) { p.closed = true; remember(); }
      // Back to the button that opened the player, once the page is live again.
      else if (p.refocus) returnFocus(opener.current);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  function remember() {
    const finished = p.t >= p.dur - 1;
    const reached = finished ? Math.min(p.n + 1, d.eps) : p.n;
    const sec = finished ? 0 : p.t;
    saveProgress(d, reached, sec);
    learn(d, 1);
    return { reached, sec };
  }
  function close(instant) {
    if (p.closed) return;
    p.closed = true;
    const { reached, sec } = remember();
    const done = () => closePlayerNow();
    if (instant || reduce() || !el.current) done();
    else {
      el.current.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, easing: EASE });
      frame.current.animate([{ transform: "none" }, { transform: "scale(.94) translateY(12px)" }], { duration: 280, easing: EASE });
      // Timer rather than .finished: animations can stall in background tabs.
      setTimeout(done, 280);
    }
    if (!instant) {
      p.refocus = true;
      toast(<span>{t("Tersimpan: Ep {n}", { n: reached })}{sec ? `, ${fmtTime(sec)}` : ""} · {syncText()}</span>);
    }
  }

  /* ---------- Keyboard ---------- */
  useEffect(() => {
    const onKey = (e) => {
      if (getState().sheet) return;
      if (e.key === "Tab") { trapTab(e, el.current); wake(); return; }
      const typing = e.target.matches && e.target.matches("input, textarea");
      if (e.key === "Escape") {
        e.preventDefault();
        if (p.qOpen) setQOpen(false);
        else if (p.compose) setCompose(false);
        else close();
        return;
      }
      if (typing) return;
      const onButton = e.target.closest && e.target.closest("button");
      if ((e.key === " " && !onButton) || e.key === "k") { e.preventDefault(); fns.current.setPlaying(!p.playing, true); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); seekBy(-10); }
      else if (e.key === "ArrowRight") { e.preventDefault(); seekBy(10); }
      else if (e.key === "ArrowDown" && !p.phase && !p.qOpen) { e.preventDefault(); dismissHint(); fns.current.goEpisode(p.n + 1); }
      else if (e.key === "ArrowUp" && !p.phase && !p.qOpen) { e.preventDefault(); dismissHint(); fns.current.goEpisode(p.n - 1); }
      else if (e.key === "n" || e.key === "N") fns.current.goEpisode(p.n + 1);
      else if (e.key === "c" || e.key === "C") { e.preventDefault(); toggleCompose(); }
      else wake();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }); // re-bound each render so handlers see current state

  /* ---------- Controls ---------- */
  function toggleCompose(open = !p.compose) {
    setCompose(open);
    if (open) requestAnimationFrame(() => input.current?.focus({ preventScroll: true }));
    wake();
  }
  function toggleQuality(open) {
    setQOpen(open);
    if (open) requestAnimationFrame(() => el.current?.querySelector('.pl-qmenu [aria-pressed="true"]')?.focus({ preventScroll: true }));
    wake();
  }
  function react(e, r) {
    const c = { t: p.t, text: r, react: true };
    addComment(d, p.n, c);
    p.comments.push({ ...c, mine: true });
    spawn({ ...c, mine: true }, true);
    if (!reduce()) e.currentTarget.animate([{ transform: "scale(1)" }, { transform: "scale(1.35)" }, { transform: "scale(1)" }], { duration: 320 });
  }
  function submitComment(e) {
    e.preventDefault();
    const f = e.currentTarget;
    const text = f.text.value.trim();
    if (!text) return;
    const c = { t: p.t, text, spoiler: f.spoiler.checked };
    addComment(d, p.n, c);
    p.comments.push({ ...c, mine: true });
    spawn({ ...c, mine: true, spoiler: false }, true);
    f.reset();
    toggleCompose(false);
    setNote(t("Komentarmu muncul di {time} untuk penonton lain", { time: fmtTime(c.t) }));
  }
  function setQuality(q) {
    if (VIP_QUALITIES.includes(q) && !vip) {
      toggleQuality(false);
      toast(<><span>{t("{q} khusus VIP", { q })}</span><a href="#/vip">{t("Lihat VIP")}</a></>);
      return;
    }
    setSetting("quality", q);
    toggleQuality(false);
    setNote(t("Kualitas: {q}", { q: t(q) }));
  }
  function toggleDanmaku() {
    const on = !settings.danmaku;
    setSetting("danmaku", on);
    if (!on) clearDanmaku();
    setNote(on ? t("Komentar di layar aktif") : t("Komentar di layar disembunyikan"));
  }
  function seekFromX(x) {
    const r = track.current.getBoundingClientRect();
    seekTo(Math.min(1, Math.max(0, (x - r.left) / r.width)) * p.dur);
    paint();
  }
  const scrubHandlers = {
    onPointerDown: (e) => { p.scrubbing = true; e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.classList.add("active"); seekFromX(e.clientX); },
    onPointerMove: (e) => {
      const r = track.current.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      hover.current.style.left = `${e.clientX - e.currentTarget.getBoundingClientRect().left}px`;
      hover.current.textContent = fmtTime(ratio * p.dur);
      if (p.scrubbing) seekFromX(e.clientX);
    },
    onPointerUp: (e) => release(e),
    onPointerCancel: (e) => release(e),
  };
  function release(e) {
    if (!p.scrubbing) return;
    p.scrubbing = false;
    e.currentTarget.classList.remove("active");
    if (p.t >= p.dur) ended();
    wake();
  }
  p.vertical = vertical;
  // Vertical swipe on the picture: up for the next episode, down for the previous one.
  const swipe = useRef(null);
  const dismissHint = () => { if (hint) { setHint(false); localStorage.setItem(HINT_KEY, "1"); } };
  const settle = () => {
    const v = video.current;
    if (!v || !v.style.transform) return;
    const from = v.style.transform;
    v.style.transform = "";
    if (!reduce()) v.animate([{ transform: from }, { transform: "none" }], { duration: 260, easing: EASE });
  };
  const swipeHandlers = vertical ? {
    onPointerDown: (e) => { if (e.target.closest(".pl-shade")) swipe.current = { x: e.clientX, y: e.clientY }; },
    onPointerMove: (e) => {
      const s = swipe.current;
      if (!s || p.phase || reduce() || !video.current) return;
      const dy = e.clientY - s.y;
      const edge = (dy < 0 && p.n >= d.eps) || (dy > 0 && p.n <= 1);
      video.current.style.transform = `translateY(${dy * (edge ? 0.12 : 0.35)}px)`;
    },
    onPointerUp: (e) => {
      const s = swipe.current;
      swipe.current = null;
      if (!s || p.phase) { settle(); return; }
      const dx = e.clientX - s.x, dy = e.clientY - s.y;
      if (Math.abs(dy) < SWIPE_MIN || Math.abs(dy) < Math.abs(dx) * 1.5) { settle(); return; }
      p.swiped = true; // the click that follows this pointerup must not toggle play
      dismissHint();
      const k = p.n + (dy < 0 ? 1 : -1);
      if (k < 1 || k > d.eps) { settle(); return; }
      if (video.current) video.current.style.transform = "";
      goEpisode(k);
    },
    onPointerCancel: () => { swipe.current = null; settle(); },
  } : {};
  // Wheel or trackpad: the desktop version of the swipe.
  const wheel = useRef({ acc: 0, at: 0, reset: 0 });
  function onWheel(e) {
    if (p.phase || p.compose || p.qOpen || e.target.closest(".pl-qmenu, .pl-compose")) return;
    const w = wheel.current;
    clearTimeout(w.reset);
    w.reset = setTimeout(() => { w.acc = 0; }, 220);
    w.acc += e.deltaY;
    if (Math.abs(w.acc) < WHEEL_MIN || performance.now() - w.at < WHEEL_GAP) return;
    const k = p.n + (w.acc > 0 ? 1 : -1);
    w.acc = 0;
    w.at = performance.now();
    if (k < 1 || k > d.eps) return;
    dismissHint();
    goEpisode(k);
  }
  useEffect(() => {
    if (!hint) return;
    const id = setTimeout(dismissHint, 6000);
    return () => clearTimeout(id);
  }, [hint]); // eslint-disable-line react-hooks/exhaustive-deps
  const isSaved = saved.has(d.id);
  function saveFromPlayer(e) {
    const on = toggleSave(d);
    if (!reduce()) e.currentTarget.animate([{ transform: "scale(1)" }, { transform: "scale(1.3)" }, { transform: "scale(1)" }], { duration: 320 });
    setNote(on ? t("{title} disimpan ke Daftarku", { title: d.title }) : t("{title} dihapus dari Daftarku", { title: d.title }));
    wake();
  }

  function frameClick(e) {
    if (p.swiped) { p.swiped = false; return; }
    if (qOpen && !e.target.closest(".pl-q-wrap")) setQOpen(false);
    if (e.target.closest(".pl-shade")) {
      if (compose) { toggleCompose(false); return; }
      if (idle) wake();
      else setPlaying(!playing, true);
    }
  }
  const leaveToVip = () => close(true);

  /* ---------- Render ---------- */
  const gateText = upnext && upnext.kind === "gate" && {
    msg: upnext.gate === "locked" ? t("Episode {n} terkunci", { n: upnext.k })
      : upnext.gate === "early" ? t("Episode {n} sudah bisa ditonton VIP", { n: upnext.k })
      : t("Episode {n} belum tayang", { n: upnext.k }),
    sub: upnext.gate === "locked" ? t("Buka satu episode atau beli dramanya dengan harga pasti.")
      : upnext.gate === "early" ? t("Pengguna lain bisa menontonnya saat tayang. {s}.", { s: scheduleText(d) })
      : `${scheduleText(d)}.`,
  };
  const skipWait = adLeft - (AD_SECONDS - AD_SKIP_AFTER);
  const PlayPause = playing ? Icon.pPause : Icon.pPlay;
  // Screen-reader announcements for the countdowns. Each message is fixed while its countdown runs,
  // so it is read once when something changes, not every second.
  const live = phase === "ad" ? (skipWait > 0 ? t("Iklan diputar. Bisa dilewati dalam {s} detik.", { s: AD_SKIP_AFTER }) : t("Iklan bisa dilewati sekarang."))
    : phase === "recap" ? t("Ringkasan 30 detik sebelum episode {n}.", { n })
    : upnext?.kind === "next" ? (upnext.left != null ? t("Episode {n} diputar otomatis dalam 5 detik.", { n: upnext.k }) : t("Episode {n} siap ditonton.", { n: upnext.k }))
    : upnext?.kind === "gate" ? gateText.msg
    : "";

  return (
    <div className={`player${playing ? "" : " paused"}${phase ? " pre" : ""}${idle ? " idle" : ""}${vertical ? " vertical" : ""}${upnext ? " has-cliff" : ""}`} role="dialog" aria-modal="true"
      aria-label={t("Pemutar {title}", { title: d.title })} ref={el} onPointerMove={wake}>
      <div className="pl-bg art" style={art(d)} aria-hidden="true" />
      <div className="pl-frame" ref={frame} onClick={frameClick} onWheel={onWheel} {...swipeHandlers}>
        <div className="pl-video art" aria-hidden="true" ref={video} style={episodeArt(d, n)} />
        <div className="pl-shade" aria-hidden="true" />
        <div className="pl-danmaku" aria-hidden="true" ref={dm} />
        {flash && <span key={flash.key} className="pl-flash" onAnimationEnd={() => setFlash(null)}>{flash.on ? <Icon.pPlay /> : <Icon.pPause />}</span>}
        <div className="pl-top">
          <button className="icon-btn glass" type="button" data-pl="close" aria-label={t("Tutup pemutar")} onClick={() => close()}><Icon.close /></button>
          <div className="pl-title"><b>{d.title}</b><span ref={epLabel}>{t("Episode {n} dari {total}", { n, total: d.eps })}</span></div>
          <span className="pl-tag">{t("Pratinjau")}</span>
        </div>
        <button className="pl-big liquid" type="button" data-pl="toggle" aria-label={playing ? t("Jeda") : t("Putar")} onClick={() => setPlaying(!playing, true)}><Icon.pPlay /></button>
        <p className="pl-note">{note}</p>
        <p className="visually-hidden" aria-live="polite" aria-atomic="true">{live}</p>

        {vertical && (
          <div className="pl-rail" role="group" aria-label={t("Aksi")}>
            <button type="button" data-pl="save" aria-pressed={isSaved} onClick={saveFromPlayer}>
              <span><Icon.save /></span><small>{isSaved ? t("Tersimpan") : t("Simpan")}</small>
            </button>
            <button type="button" data-pl="compose" aria-expanded={compose} onClick={() => toggleCompose()}>
              <span><Icon.chat /></span><small>{t("Komentar")}</small>
            </button>
            <button type="button" data-pl="danmaku" aria-pressed={!!settings.danmaku} onClick={toggleDanmaku}>
              <span><Icon.danmaku /></span><small>{settings.danmaku ? t("Layar on") : t("Layar off")}</small>
            </button>
            <button type="button" data-pl="next" disabled={n >= d.eps} onClick={() => goEpisode(n + 1)}>
              <span><Icon.next /></span><small>{t("Ep {n}", { n: Math.min(n + 1, d.eps) })}</small>
            </button>
          </div>
        )}
        {!vertical && (
          <div className="pl-step" role="group" aria-label={t("Pindah episode")}>
            <button type="button" data-pl="prev-ep" aria-label={t("Episode sebelumnya")} disabled={n <= 1} onClick={() => { dismissHint(); goEpisode(n - 1); }}><Icon.epUp /></button>
            <span aria-hidden="true"><b>{n}</b><small>/{d.eps}</small></span>
            <button type="button" data-pl="next-ep" aria-label={t("Episode berikutnya")} disabled={n >= d.eps} onClick={() => { dismissHint(); goEpisode(n + 1); }}><Icon.epDown /></button>
          </div>
        )}
        {hint && !phase && !upnext && (
          <button className="pl-swipe-hint liquid" type="button" onClick={dismissHint}>
            <Icon.swipe /><span>{vertical ? t("Geser ke atas untuk episode berikutnya") : t("Scroll atau tekan ↓ untuk episode berikutnya")}</span>
          </button>
        )}

        {upnext && (
          <>
            <div className="pl-cliff-scrim" aria-hidden="true" />
            <section className="pl-cliff" aria-labelledby="pl-cliff-next">
              {upnext.ended && (
                <div className="pl-cliff-hook">
                  <span>{t("Ep {n} berakhir di sini", { n: upnext.k - 1 })}</span>
                  <blockquote>{cliffLine(d, upnext.k - 1)}</blockquote>
                </div>
              )}
              <div className="pl-cliff-next">
                <div className="pl-cliff-art art" style={episodeArt(d, upnext.k)}>
                  {upnext.kind === "gate" ? <span className="pl-lock"><Icon.lock /></span>
                    : upnext.left != null ? (
                      <svg className="pl-ring" viewBox="0 0 40 40" aria-hidden="true" key={upnext.k}>
                        <circle cx="20" cy="20" r="17" /><circle className="go" cx="20" cy="20" r="17" style={{ "--s": `${COUNTDOWN}s` }} />
                        <text x="20" y="25" textAnchor="middle">{Math.max(0, upnext.left)}</text>
                      </svg>
                    ) : <span className="pl-lock"><Icon.pPlay /></span>}
                </div>
                <div className="pl-cliff-text">
                  {upnext.kind === "next" ? (
                    <>
                      <b id="pl-cliff-next">{t("Episode {n}", { n: upnext.k })}</b>
                      <small>{upnext.left != null ? t("Diputar dalam {s} detik", { s: Math.max(0, upnext.left) }) : durationText(episodeSeconds(d, upnext.k))}</small>
                    </>
                  ) : (
                    <>
                      <b id="pl-cliff-next">{gateText.msg}</b>
                      <small>{gateText.sub}</small>
                    </>
                  )}
                </div>
              </div>
              <div className="pl-cliff-actions">
                {upnext.kind === "next" && <button ref={cliffGo} className="btn btn-gold" type="button" data-pl="cliff-go" onClick={() => goEpisode(upnext.k)}><Icon.pPlay />{t("Tonton Ep {n}", { n: upnext.k })}</button>}
                {upnext.kind === "gate" && upnext.gate === "locked" && <button ref={cliffGo} className="btn btn-gold" type="button" data-pl="cliff-go" onClick={() => openSheet({ type: "price", id: d.id, n: upnext.k })}><Icon.unlock />{t("Buka Ep {n} · {c} koin", { n: upnext.k, c: epCoins(d) })}</button>}
                {upnext.kind === "gate" && upnext.gate === "early" && <a ref={cliffGo} className="btn btn-gold" href="#/vip" data-pl="cliff-go" onClick={leaveToVip}><Icon.crown />{t("Tonton sekarang dengan VIP")}</a>}
                {upnext.kind === "next" && upnext.left != null
                  ? <button className="btn btn-line" type="button" data-pl="cliff-cancel" onClick={() => { setUpnext((u) => ({ ...u, left: null })); setNote(t("Putar otomatis dibatalkan.")); requestAnimationFrame(() => cliffGo.current?.focus({ preventScroll: true })); }}>{t("Batal")}</button>
                  : <button ref={upnext.kind === "gate" && upnext.gate === "soon" ? cliffGo : undefined} className="btn btn-line" type="button" data-pl="cliff-close" onClick={hideUpNext}>{t("Tutup")}</button>}
              </div>
            </section>
          </>
        )}

        {phase && (
          <div className="pl-pre">
            {phase === "ad" ? (
              <div className="pl-ad">
                <span className="pl-ad-tag">{t("Iklan")} · <em>{Math.max(0, adLeft)}</em></span>
                <div className="pl-ad-card"><b>{t("Ruang iklan sponsor")}</b><small>{t("Contoh iklan di prototipe")}</small></div>
                <div className="pl-ad-foot">
                  <a className="pl-ad-vip" href="#/vip" onClick={leaveToVip}><Icon.crown />{t("Tonton tanpa iklan dengan VIP")}</a>
                  <button className="btn btn-line" type="button" data-pl="skip" disabled={skipWait > 0} onClick={() => nextPhase()}>
                    {skipWait > 0 ? t("Lewati dalam {s}", { s: skipWait }) : t("Lewati iklan")}
                  </button>
                </div>
              </div>
            ) : (
              <div className="pl-recap liquid">
                <span className="pl-recap-kicker"><Icon.recap />{t("Ringkasan 30 detik")}</span>
                <h3>{t("Sebelumnya, sampai Ep {n}", { n: n - 1 })}</h3>
                <ol>{recapLines(d, n - 1).map((l, i) => <li key={i} style={{ "--d": `${i * 8}s` }}>{l}</li>)}</ol>
                <div className="pl-recap-bar" style={{ "--s": `${RECAP_SECONDS}s` }}><i /></div>
                <p>{t("Hanya dari episode yang sudah kamu tonton. Tanpa spoiler.")}</p>
                <button className="btn btn-gold" type="button" data-pl="skip" onClick={() => nextPhase()}><Icon.pPlay />{t("Mulai Ep {n}", { n })}</button>
              </div>
            )}
          </div>
        )}

        <form className="pl-compose liquid" hidden={!compose} onSubmit={submitComment}>
          <div className="pl-reacts" role="group" aria-label={t("Reaksi cepat")}>
            {REACTIONS.map((r) => <button key={r} type="button" data-pl="react" onClick={(e) => react(e, r)}>{r}</button>)}
          </div>
          <div className="pl-compose-row">
            <label className="visually-hidden" htmlFor="pl-comment">{t("Komentar")}</label>
            <input id="pl-comment" name="text" maxLength={40} autoComplete="off" required ref={input} />
            <button className="btn btn-gold" type="submit">{t("Kirim")}</button>
          </div>
          <label className="pl-spoiler"><input type="checkbox" name="spoiler" /> {t("Tandai sebagai spoiler")}</label>
        </form>

        <div className="pl-controls liquid">
          <div className="pl-scrub" role="slider" tabIndex={0} aria-label={t("Posisi pemutaran")} aria-valuemin={0} aria-valuemax={episodeSeconds(d, n)} ref={scrub} {...scrubHandlers}>
            <div className="pl-track" ref={track}>
              <i className="pl-fill" ref={fill} />
              <span className="pl-heat">{heat.map((i) => <i key={i} style={{ left: `${(i + 0.5) * 2.5}%` }} title={t("Momen ramai")} />)}</span>
              <i className="pl-knob" ref={knob} />
            </div>
            <span className="pl-hover" aria-hidden="true" ref={hover} />
          </div>
          <div className="pl-row">
            <span className="pl-time" ref={time} />
            <div className="pl-btns">
              <button type="button" aria-label={t("Mundur 10 detik")} onClick={() => seekBy(-10)}><Icon.back10 /></button>
              <button type="button" data-pl="toggle" aria-label={playing ? t("Jeda") : t("Putar")} onClick={() => setPlaying(!playing, true)}><PlayPause /></button>
              <button type="button" aria-label={t("Maju 10 detik")} onClick={() => seekBy(10)}><Icon.fwd10 /></button>
              {!vertical && <button type="button" data-pl="next" aria-label={t("Episode berikutnya")} disabled={n >= d.eps} onClick={() => goEpisode(n + 1)}><Icon.next /></button>}
            </div>
            <div className="pl-extra">
              {!vertical && <>
                <button type="button" data-pl="compose" aria-label={t("Tulis komentar di detik ini")} aria-expanded={compose} onClick={() => toggleCompose()}><Icon.chat /></button>
                <button type="button" data-pl="danmaku" aria-label={t("Komentar di layar")} aria-pressed={!!settings.danmaku} onClick={toggleDanmaku}><Icon.danmaku /></button>
              </>}
              <div className="pl-q-wrap">
                <button className="pl-q" type="button" data-pl="quality" aria-haspopup="true" aria-expanded={qOpen} onClick={() => toggleQuality(!qOpen)}>{t(settings.quality)}</button>
                <ul className="pl-qmenu liquid" hidden={!qOpen}>
                  {QUALITIES.map((q) => (
                    <li key={q}><button type="button" data-pl="set-q" data-q={q} aria-pressed={settings.quality === q} onClick={() => setQuality(q)}>
                      {t(q)}{VIP_QUALITIES.includes(q) && !vip && <span className="pl-vip">VIP</span>}
                    </button></li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
