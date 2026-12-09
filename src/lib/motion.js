// Motion helpers: view transitions, staggered reveal, ripple, poster tilt, save burst and fly-to-list.
import { useLayoutEffect } from "react";
import { flushSync } from "react-dom";
import { art } from "./logic.js";

const RM = matchMedia("(prefers-reduced-motion: reduce)");
const FINE = matchMedia("(hover: hover) and (pointer: fine)");
export const reduce = () => RM.matches;
export const EASE = "cubic-bezier(.2,.8,.2,1)";
export const SPRING = "cubic-bezier(.3,1.35,.45,1)";
export const visible = (el) => !!el && el.getClientRects().length > 0;
export const splashUp = () => !!document.querySelector(".splash:not(.done)");

// Run a state update inside a View Transition so the CSS in motion.css animates old -> new.
export function transition(update) {
  if (!document.startViewTransition || reduce()) { update(); return null; }
  return document.startViewTransition(() => flushSync(update));
}

/* ---------- Staggered reveal ---------- */
const io = typeof IntersectionObserver !== "undefined" && new IntersectionObserver((entries) => entries.forEach((en) => {
  if (!en.isIntersecting) return;
  io.unobserve(en.target);
  reveal(en.target);
}), { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });

function reveal(el) {
  const show = () => el.classList.add("in");
  // rAF can stall (background tab, throttled frames); the timeout guarantees content never stays hidden.
  const go = () => { requestAnimationFrame(show); setTimeout(show, 400); };
  splashUp() ? setTimeout(go, 1700) : go();
}
function stagger(el) {
  if (!el || reduce()) return;
  [...el.children].forEach((c, i) => c.style.setProperty("--i", Math.min(i, 10)));
  el.setAttribute("data-stagger", "");
  // A list that holds the morph target must stay visible, or the poster lands in an empty slot.
  if (el.querySelector('[style*="morph"]')) { el.classList.add("in"); return; }
  el.classList.add("no-tr");
  el.classList.remove("in");
  void el.offsetWidth;
  el.classList.remove("no-tr");
  const r = el.getBoundingClientRect();
  if (r.top < innerHeight && r.bottom > 0) reveal(el);
  else io && io.observe(el);
}
// Re-run the reveal whenever `key` changes (new items rendered into the list).
export function useStagger(ref, key) {
  useLayoutEffect(() => {
    const el = ref.current;
    stagger(el);
    return () => { if (el && io) io.unobserve(el); };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
}

/* ---------- Save feedback ---------- */
export function burst(btn) {
  const r = btn.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  const colors = ["#8FC9B5", "#D8B26A", "#C8483A", "#EDE6D6"];
  for (let i = 0; i < 12; i++) {
    const s = document.createElement("i");
    s.className = "spark";
    s.style.cssText = `left:${cx - 4}px;top:${cy - 4}px;background:${colors[i % 4]}`;
    document.body.append(s);
    const ang = (i / 12) * Math.PI * 2 + Math.random() * 0.4;
    const dist = 30 + Math.random() * 28;
    s.animate([
      { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1 },
      { transform: `translate(${Math.cos(ang) * dist}px,${Math.sin(ang) * dist}px) scale(.2) rotate(${Math.random() * 180}deg)`, opacity: 0 },
    ], { duration: 600 + Math.random() * 250, easing: EASE }).finished.then(() => s.remove());
  }
}
export function flyToList(btn, d) {
  const target = [...document.querySelectorAll('.dock-tabs [data-nav="list"], .topnav [data-nav="list"]')].find(visible);
  if (!target) return;
  const a = btn.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const g = document.createElement("div");
  g.className = "fly art";
  Object.assign(g.style, art(d), { left: `${a.left + a.width / 2 - 20}px`, top: `${a.top + a.height / 2 - 30}px`, width: "40px", height: "60px" });
  document.body.append(g);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  g.animate([
    { transform: "translate(0,0) scale(.6) rotate(0deg)", opacity: 0 },
    { transform: `translate(${dx * 0.35}px,${dy * 0.35 - 120}px) scale(1.1) rotate(-8deg)`, opacity: 1, offset: 0.4 },
    { transform: `translate(${dx}px,${dy}px) scale(.25) rotate(6deg)`, opacity: 0.5 },
  ], { duration: 820, easing: "cubic-bezier(.45,0,.3,1)" }).finished.then(() => {
    g.remove();
    target.animate([{ transform: "scale(1)" }, { transform: "scale(1.2)" }, { transform: "scale(1)" }], { duration: 450, easing: SPRING });
  });
}
export function pop(el, scale = 1.25) {
  if (reduce() || !el) return;
  el.animate([{ transform: "scale(1)" }, { transform: `scale(${scale})` }, { transform: "scale(.92)" }, { transform: "scale(1)" }], { duration: 480, easing: "ease-out" });
}

/* ---------- Global pointer effects (installed once) ---------- */
let installed = false;
export function installGlobalMotion() {
  if (installed) return;
  installed = true;

  // Ripple on press. The span is removed when its animation ends.
  document.addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".btn, .chip, .icon-btn, .ep-ranges button, .set-value");
    if (!b || reduce() || b.disabled) return;
    const r = b.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 2.2;
    const s = document.createElement("span");
    s.className = "ripple";
    s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    b.append(s);
    s.addEventListener("animationend", () => s.remove());
  });

  // Poster tilt with a light glare following the pointer.
  let tiltCard = null;
  const untilt = () => { if (tiltCard) { tiltCard.classList.remove("tilting"); tiltCard = null; } };
  document.addEventListener("pointermove", (e) => {
    if (!FINE.matches || reduce()) return;
    const card = e.target.closest && e.target.closest("main .poster-card, main .rank-card, main .continue-card");
    if (card !== tiltCard) untilt();
    if (!card || card.closest(".rail.dragging")) return;
    const img = card.querySelector(".poster, .art");
    const r = img.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    img.style.setProperty("--rx", `${((0.5 - y) * 10).toFixed(2)}deg`);
    img.style.setProperty("--ry", `${((x - 0.5) * 14).toFixed(2)}deg`);
    img.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
    img.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
    card.classList.add("tilting");
    tiltCard = card;
  });
  document.addEventListener("pointerleave", untilt);

  // Parallax variable for CSS. Written only on the hero (the only thing that reads it), not on <html>:
  // a custom property on the root makes the browser restyle the whole page every scroll frame.
  let queued = false;
  let lastSy = -1;
  addEventListener("scroll", () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      const sy = Math.min(Math.round(scrollY), 1200);
      if (sy === lastSy) return;
      lastSy = sy;
      document.querySelectorAll(".hero, .detail-hero").forEach((h) => h.style.setProperty("--sy", sy));
    });
  }, { passive: true });
  // A new page starts at the top; reset so its hero picks the value up again.
  addEventListener("hashchange", () => { lastSy = -1; });
}
