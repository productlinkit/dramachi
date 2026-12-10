// Hash router and app shell. URLs stay the same as the single-file version: #/, #/explore, #/d/:id …
import { useEffect, useLayoutEffect, useState } from "react";
import { useStore } from "./store.js";
import { byId } from "./data/catalog.js";
import { learn, rememberReturn } from "./lib/actions.jsx";
import { installGlobalMotion, transition, visible } from "./lib/motion.js";
import { Dock, Splash, Toast, Topbar } from "./components/Shell.jsx";
import SheetHost from "./components/Sheets.jsx";
import PlayerHost from "./components/Player.jsx";
import Home from "./pages/Home.jsx";
import Detail from "./pages/Detail.jsx";
import Interactive from "./pages/Interactive.jsx";
import { Explore, MyList, PlaylistPage, Search } from "./pages/Browse.jsx";
import { Profile } from "./pages/Account.jsx";
import { Login } from "./pages/Auth.jsx";
import Help from "./pages/Help.jsx";
import { Footer } from "./components/Shell.jsx";
import Vip from "./pages/Vip.jsx";
import { t } from "./i18n.js";

const PAGES = ["explore", "search", "list", "profile", "login", "vip", "interaktif", "bantuan"];
// Pages anyone can open before signing in: the legal pages are linked from the sign-up form.
// Pages that only make sense with an account; everything else can be browsed signed out.
const PRIVATE = ["list", "profile", "playlist"];

/* ---------- Shared-element morph between a poster and the detail page ---------- */
let lastDetail = null;
const main = () => document.getElementById("main");
function clearMorph() {
  document.querySelectorAll('[style*="view-transition-name"]').forEach((el) => {
    if (el.style.viewTransitionName === "morph") el.style.viewTransitionName = "";
  });
}
function sourceFor(a) {
  if (a.closest(".hero")) {
    const cover = main().querySelector(".hero-cover");
    return visible(cover) ? cover : main().querySelector(".hero .hero-art");
  }
  return a.querySelector(".poster, .art");
}
function onLinkClick(e) {
  if (e.defaultPrevented) return;
  const a = e.target.closest && e.target.closest('a[href^="#/d/"]');
  if (!a || !main()?.contains(a) || a.getAttribute("href") === location.hash) return;
  clearMorph();
  const src = sourceFor(a);
  if (src) src.style.viewTransitionName = "morph";
  lastDetail = a.getAttribute("href").slice(4);
}
function afterRoute(isDetail) {
  clearMorph();
  const m = main();
  if (!m) return;
  if (isDetail) {
    const p = m.querySelector(".detail-poster");
    const target = visible(p) ? p : m.querySelector(".detail-hero .hero-art");
    if (target) target.style.viewTransitionName = "morph";
    lastDetail = location.hash.split("/")[2];
    return;
  }
  if (!lastDetail) return;
  const link = [...m.querySelectorAll(`a[href="#/d/${lastDetail}"]`)].find((a) => {
    const s = sourceFor(a);
    if (!visible(s)) return false;
    const r = s.getBoundingClientRect();
    return r.bottom > 0 && r.top < innerHeight;
  });
  if (link) sourceFor(link).style.viewTransitionName = "morph";
}

function parse(hash) {
  const [view, id] = hash.replace(/^#\/?/, "").split("/");
  return { view, id };
}

export default function App() {
  const { user, playlists, vip, player, settings } = useStore();
  const [hash, setHash] = useState(location.hash);

  useEffect(() => {
    installGlobalMotion();
    document.addEventListener("click", onLinkClick, true);
    const onHash = () => transition(() => setHash(location.hash));
    addEventListener("hashchange", onHash);
    return () => { removeEventListener("hashchange", onHash); document.removeEventListener("click", onLinkClick, true); };
  }, []);

  const { view, id } = parse(hash);
  const blocked = !user && PRIVATE.includes(view);
  const detail = view === "d" && byId(id);
  const playlist = view === "playlist" && playlists.find((p) => p.id === id);
  const nav = detail ? null : playlist ? "list" : PAGES.includes(view) ? view : "home";

  // Runs inside the view transition's flush, so the morph target is named before the new snapshot.
  useLayoutEffect(() => {
    // Set the hash and render the login page directly. Waiting for hashchange fails on first load:
    // the listener is attached in useEffect, after this layout effect has already redirected.
    if (blocked) { rememberReturn(); history.replaceState(null, "", location.pathname + location.search + "#/login"); setHash("#/login"); return; }
    const b = document.body.classList;
    b.toggle("is-auth", nav === "login");
    b.toggle("is-detail", !!detail);
    b.toggle("is-page", !!nav && nav !== "home");
    b.toggle("is-sub", !!playlist || nav === "interaktif" || nav === "bantuan");
    b.toggle("is-anon", !user);
    document.title = detail ? `${detail.title} | DramaChi` : playlist ? `${playlist.name} | DramaChi` : nav === "bantuan" ? `${t("Bantuan")} | DramaChi` : "DramaChi";
    window.scrollTo(0, 0);
    afterRoute(!!detail);
  }, [hash, blocked]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (detail) learn(detail, 1); }, [detail?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { document.body.classList.toggle("is-vip", !!vip); }, [vip]);
  useEffect(() => { document.body.classList.toggle("has-player", !!player); }, [player]);
  useEffect(() => { document.documentElement.lang = settings.lang === "zh" ? "zh-Hans" : settings.lang; }, [settings.lang]);

  const page = blocked ? null
    : detail ? <Detail key={detail.id} d={detail} />
    : playlist ? <PlaylistPage key={playlist.id} p={playlist} />
    : nav === "explore" ? <Explore />
    : nav === "search" ? <Search />
    : nav === "list" ? <MyList />
    : nav === "profile" ? <Profile />
    : nav === "login" ? <Login mode={id || ""} />
    : nav === "bantuan" ? <Help tab={id || "faq"} />
    : nav === "vip" ? <Vip />
    : nav === "interaktif" ? <Interactive />
    : <Home />;

  return (
    <>
      <Splash />
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); main()?.focus(); main()?.scrollIntoView(); }}>{t("Lewati ke konten")}</a>
      <Topbar nav={nav} detail={!!detail} />
      <main id="main" tabIndex={-1}>{page}</main>
      {nav !== "login" && !detail && <Footer />}
      <Dock nav={nav} />
      <SheetHost />
      <PlayerHost />
      <Toast />
    </>
  );
}
