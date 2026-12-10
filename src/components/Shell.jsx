// App chrome: splash, skip link, top bar, bottom dock with the liquid lens, and the toast.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useStore } from "../store.js";
import { LANGS, t } from "../i18n.js";
import { initial } from "../lib/logic.js";
import { openSheet, rememberReturn } from "../lib/actions.jsx";

const NAV_HREF = (k) => (k === "home" ? "#/" : `#/${k}`);

/* ---------- Liquid glass lens ---------- */
// The lens sits on the active tab. Press to lift it, drag to slide it, release to snap and navigate.
function useLens(barRef, lensRef, nav) {
  const api = useRef(null);
  useEffect(() => {
    const bar = barRef.current;
    const lens = lensRef.current;
    const items = [...bar.querySelectorAll("[data-nav]")];
    let drag = null;
    let suppressClick = false;
    const current = () => items.find((a) => a.getAttribute("aria-current") === "page");
    const centre = (a) => a.offsetLeft + a.offsetWidth / 2;
    const nearest = (x) => items.reduce((best, a) => (Math.abs(centre(a) - x) < Math.abs(centre(best) - x) ? a : best));
    const markUnder = (el) => items.forEach((a) => a.classList.toggle("under-lens", a === el));
    function moveTo(el) {
      if (!el) { lens.style.opacity = 0; return; }
      // Coming back from the login screen the bar is still display:none during this effect; measure once it shows.
      if (!el.offsetWidth) { setTimeout(() => { if (el.offsetWidth) moveTo(current()); }, 30); return; }
      lens.style.opacity = 1;
      lens.style.width = `${el.offsetWidth}px`;
      lens.style.transform = `translateX(${el.offsetLeft}px)`;
    }
    const onDragStart = (e) => e.preventDefault();
    const onDown = (e) => {
      const pressed = e.target.closest("[data-nav]");
      if (!pressed || e.button !== 0) return;
      bar.setPointerCapture(e.pointerId);
      drag = { startX: e.clientX, moved: false, pressed };
      moveTo(pressed);
      markUnder(pressed);
      lens.classList.add("lifted");
    };
    const onMove = (e) => {
      if (!drag) return;
      if (!drag.moved && Math.abs(e.clientX - drag.startX) < 4) return;
      drag.moved = true;
      lens.classList.add("dragging");
      const w = lens.offsetWidth;
      const min = items[0].offsetLeft;
      const max = items[items.length - 1].offsetLeft + items[items.length - 1].offsetWidth - w;
      const x = Math.min(max, Math.max(min, e.clientX - bar.getBoundingClientRect().left - w / 2));
      lens.style.transform = `translateX(${x}px)`;
      markUnder(nearest(x + w / 2));
    };
    const release = (cancelled) => {
      if (!drag) return;
      const target = cancelled ? current() : drag.moved ? items.find((a) => a.classList.contains("under-lens")) : drag.pressed;
      drag = null;
      lens.classList.remove("lifted", "dragging");
      markUnder(null);
      if (cancelled || !target) { moveTo(current()); return; }
      suppressClick = true;
      setTimeout(() => { suppressClick = false; }, 60);
      const href = target.getAttribute("href");
      if (location.hash === href || (href === "#/" && !location.hash.replace(/^#\/?/, ""))) moveTo(current());
      else location.hash = href;
    };
    const onUp = () => release(false);
    const onCancel = () => release(true);
    // Pointer navigation is handled above; keyboard Enter still goes through the plain link.
    const onClick = (e) => { if (suppressClick) { e.preventDefault(); suppressClick = false; } };
    bar.addEventListener("dragstart", onDragStart);
    bar.addEventListener("pointerdown", onDown);
    bar.addEventListener("pointermove", onMove);
    bar.addEventListener("pointerup", onUp);
    bar.addEventListener("pointercancel", onCancel);
    bar.addEventListener("click", onClick);
    api.current = (instant) => {
      if (instant) lens.classList.add("instant");
      moveTo(current());
      if (lens.classList.contains("instant")) requestAnimationFrame(() => requestAnimationFrame(() => lens.classList.remove("instant")));
    };
    const onResize = () => api.current(true);
    addEventListener("resize", onResize);
    document.fonts?.ready.then(onResize);
    return () => {
      bar.removeEventListener("dragstart", onDragStart);
      bar.removeEventListener("pointerdown", onDown);
      bar.removeEventListener("pointermove", onMove);
      bar.removeEventListener("pointerup", onUp);
      bar.removeEventListener("pointercancel", onCancel);
      bar.removeEventListener("click", onClick);
      removeEventListener("resize", onResize);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { api.current?.(); }, [nav]);
}

function NavLink({ k, nav, children, ...rest }) {
  return <a href={NAV_HREF(k)} data-nav={k} draggable="false" aria-current={nav === k ? "page" : undefined} {...rest}>{children}</a>;
}

/* ---------- Top bar ---------- */
export function Topbar({ nav, detail }) {
  const { user, settings } = useStore();
  const bar = useRef(null);
  const lens = useRef(null);
  const el = useRef(null);
  useLens(bar, lens, nav);
  const page = !!nav && nav !== "home";
  const [scrolled, setScrolled] = useState(false);
  const [hide, setHide] = useState(false);
  useEffect(() => {
    let lastY = scrollY;
    let queued = false;
    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        const y = scrollY;
        setScrolled(y > 40);
        if (y > lastY + 4 && y > 140) setHide(true);
        else if (y < lastY - 4 || y < 80) setHide(false);
        lastY = y;
      });
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);
  const lang = LANGS.find((l) => l.id === settings.lang) || LANGS[0];
  return (
    <header className={`topbar${scrolled || (page && !detail) ? " scrolled" : ""}${hide ? " hide" : ""}`} ref={el}>
      <a className="brand" href="#/" aria-label={t("DramaChi, beranda")}>
        <img className="brand-mark" src="img/dramachi-mark.png?v=2" alt="" width="36" height="36" />
        <span className="brand-name">Drama<b>Chi</b></span>
      </a>
      <nav className="topnav liquid" aria-label={t("Navigasi utama")} ref={bar}>
        <span className="lens instant" aria-hidden="true" ref={lens} />
        <NavLink k="home" nav={nav}>{t("Beranda")}</NavLink>
        <NavLink k="explore" nav={nav}>{t("Jelajah")}</NavLink>
        <NavLink k="list" nav={nav}>{t("Daftarku")}</NavLink>
      </nav>
      <div className="topbar-actions">
        <button className="lang-pill glass" type="button" data-act="lang" onClick={() => openSheet({ type: "lang" })}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.4 2.6 3.5 5.4 3.5 8.5s-1.1 5.9-3.5 8.5c-2.4-2.6-3.5-5.4-3.5-8.5s1.1-5.9 3.5-8.5z" /></svg>
          <span className="visually-hidden">{t("Bahasa aplikasi")}: </span><span data-lang-code>{lang.short}</span>
        </button>
        <button className="icon-btn glass" type="button" aria-label={t("Cari drama")} data-search-btn onClick={() => { location.hash = "#/search"; }}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></svg>
        </button>
        {user ? (
          <a className="avatar" href="#/profile" aria-label={t("Profil")} aria-current={nav === "profile" ? "page" : undefined}>
            <span data-avatar>{initial(user?.name)}</span>
          </a>
        ) : <a className="btn btn-gold btn-sm signin-btn" href="#/login" onClick={() => rememberReturn()}>{t("Masuk")}</a>}
      </div>
    </header>
  );
}

/* ---------- Bottom dock (phones) ---------- */
export function Dock({ nav }) {
  const bar = useRef(null);
  const lens = useRef(null);
  useLens(bar, lens, nav);
  return (
    <nav className="dock" aria-label={t("Navigasi bawah")}>
      <div className="dock-tabs liquid" ref={bar}>
        <span className="lens instant" aria-hidden="true" ref={lens} />
        <NavLink k="home" nav={nav}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10.5 12 4l8 6.5V20h-5v-6H9v6H4z" /></svg>
          <span>{t("Beranda")}</span>
        </NavLink>
        <NavLink k="explore" nav={nav}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="2" /><rect x="13" y="4" width="7" height="7" rx="2" /><rect x="4" y="13" width="7" height="7" rx="2" /><rect x="13" y="13" width="7" height="7" rx="2" /></svg>
          <span>{t("Jelajah")}</span>
        </NavLink>
        <NavLink k="list" nav={nav}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v16l-5-3.5L7 20z" /></svg>
          <span>{t("Daftarku")}</span>
        </NavLink>
      </div>
      <NavLink k="search" nav={nav} className="dock-search liquid" aria-label={t("Cari")}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></svg>
      </NavLink>
    </nav>
  );
}

/* ---------- Splash, once per browser session ---------- */
let splashSeen = false;
try { splashSeen = sessionStorage.getItem("dramachi:splash") === "1"; sessionStorage.setItem("dramachi:splash", "1"); } catch { /* private mode */ }
export function Splash() {
  const [stage, setStage] = useState(splashSeen ? "gone" : "up");
  useEffect(() => {
    if (stage === "gone") return;
    const a = setTimeout(() => setStage("done"), 1600);
    const b = setTimeout(() => setStage("gone"), 2200);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (stage === "gone") return null;
  return (
    <div className={`splash${stage === "done" ? " done" : ""}`} aria-hidden="true">
      <img className="splash-logo" src="img/dramachi-logo.png?v=2" alt="" width="640" height="640" />
      <span className="splash-tag">{t("Drama China, sub Indonesia")}</span>
    </div>
  );
}

/* ---------- Toast ---------- */
export function Toast() {
  const { toast } = useStore();
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!toast) return;
    setShow(true);
    const id = setTimeout(() => setShow(false), 2800);
    return () => clearTimeout(id);
  }, [toast?.key]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className={`toast liquid${show ? " show" : ""}`} role="status" aria-live="polite">{toast?.node}</div>;
}

/* ---------- Footer ---------- */
// Help and legal links on every page except sign-in (which has its own) and the detail page,
// where the sticky watch button owns the bottom of the screen.
export function Footer() {
  const { settings } = useStore();
  const lang = LANGS.find((l) => l.id === settings.lang);
  return (
    <footer className="site-foot">
      <div className="foot-brand">
        <img src="img/dramachi-mark.png?v=2" alt="" width="36" height="36" />
        <div>
          <b>DramaChi</b>
          <p>{t("Drama China pendek, 1–3 menit per episode. Episode 1–10 selalu gratis.")}</p>
        </div>
      </div>
      <nav className="foot-links" aria-label={t("Bantuan dan informasi")}>
        <a href="#/bantuan">{t("Bantuan & FAQ")}</a>
        <a href="#/bantuan/syarat">{t("Syarat & Ketentuan")}</a>
        <a href="#/bantuan/privasi">{t("Kebijakan Privasi")}</a>
        <a href="#/bantuan/kontak">{t("Hubungi kami")}</a>
      </nav>
      <div className="foot-base">
        <small>{t("© {y} DramaChi. Pembayaran pulsa diproses lewat operator seluler.", { y: new Date().getFullYear() })}</small>
        <button className="link-btn" type="button" onClick={() => openSheet({ type: "lang" })}>{lang.label}</button>
      </div>
    </footer>
  );
}
