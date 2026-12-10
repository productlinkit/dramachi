// Bottom sheets (centred dialogs on desktop): price, save to playlist, new playlist, language.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useStore } from "../store.js";
import { LANGS, t } from "../i18n.js";
import { FREE_EPS, VIP_MONTH, rp, byId, epCoins } from "../data/catalog.js";
import { art, costToFinish, currentEp, pricing, statusText } from "../lib/logic.js";
import { buyEpisode, closePlayerNow, closeSheet, continueAsGuest, createPlaylist, go, openSheet, setLang, togglePlaylistItem } from "../lib/actions.jsx";
import { reduce } from "../lib/motion.js";
import { inertSiblings, returnFocus, trapTab } from "../lib/focus.js";
import { Icon } from "./Icon.jsx";
import { EpBar, PlaylistCover } from "./common.jsx";
import { Checkout, CoinShop, VipStop, checkoutTitle } from "./Checkout.jsx";

function DramaRow({ d }) {
  return <div className="sheet-drama"><span className="art" style={art(d)} /><span><b>{d.title}</b><small>{statusText(d)}</small></span></div>;
}

// Pick one option, then confirm with a single button. Nothing is bought on the first tap.
// Unlock flow: free episodes play straight away; a paid one opens here with three ways in:
// coins for this episode, the full-drama pass, or VIP. Coins are preselected when the balance covers it.
function PriceSheet({ d, n }) {
  const { coins } = useStore();
  const p = pricing(d);
  const cost = epCoins(d);
  const enough = coins >= cost;
  const from = n || currentEp(d);
  const [choice, setChoice] = useState(n && enough ? "ep" : "drama");
  const confirm = () => {
    if (choice === "ep") {
      if (!buyEpisode(d, n)) openSheet({ type: "coins", need: cost, then: { id: d.id, n } });
    } else if (choice === "vip") { closeSheet(); closePlayerNow(); go("#/vip"); }
    else openSheet({ type: "checkout", product: { kind: "drama", id: d.id }, step: "method" });
  };
  const label = choice === "ep" ? (enough ? t("Buka episode {n} · {c} koin", { n, c: cost }) : t("Isi koin untuk membuka Ep {n}", { n }))
    : choice === "vip" ? t("Lihat paket VIP")
    : `${t("Beli paket tamat")} · ${rp(p.bundle)}`;
  const opt = ({ value, title, sub, price, extra }) => (
    <label key={value} className={`offer${value === "drama" ? " best" : ""}`}>
      <input type="radio" name="offer" value={value} checked={choice === value} onChange={() => setChoice(value)} />
      <span className="offer-radio" aria-hidden="true" />
      <span className="offer-text">{extra}<b>{title}</b><small>{sub}</small></span>
      <span className="offer-price">{price}</span>
    </label>
  );
  return (
    <>
      <DramaRow d={d} />
      <fieldset className="offers">
        <legend className="sheet-lead">{n ? t("Pilih cara membuka episode {n}", { n }) : t("Pilih paket")}</legend>
        {n ? opt({ value: "ep", title: t("Episode {n} saja", { n }),
          sub: enough ? t("Pakai koin. Saldo {c} koin", { c: coins }) : t("Saldo {c} koin, isi koin dulu", { c: coins }),
          price: <span className="coin-price"><Icon.coin /><b>{cost}</b><small>{t("koin")}</small></span> }) : null}
        {opt({ value: "drama", title: t("Paket tamat"), sub: t("Semua {n} episode, termasuk yang belum tayang", { n: d.eps }),
          price: <><b>{rp(p.bundle)}</b><s>{rp(p.total)}</s></>,
          extra: <span className="save-badge">{t("Paling hemat, {s}% lebih murah", { s: p.save })}</span> })}
        {opt({ value: "vip", title: "DramaChi VIP", sub: t("Semua drama, tanpa iklan, 1080p/4K"), price: <><b>{rp(VIP_MONTH)}</b><small>/{t("bulan")}</small></> })}
      </fieldset>
      <details className="price-detail">
        <summary>{t("Lihat rincian harga")}</summary>
        <EpBar d={d} />
        <dl className="price-lines">
          <div><dt>{t("Episode 1–{f}", { f: FREE_EPS })}</dt><dd>{t("Gratis")}</dd></div>
          <div><dt>{t("Episode {a}–{b}", { a: FREE_EPS + 1, b: d.eps })}<small>{p.paidEps} × {rp(p.perEp)}</small></dt><dd>{rp(p.total)}</dd></div>
          <div><dt>{t("Sisa sampai tamat dari Ep {n}", { n: from })}</dt><dd>{rp(costToFinish(d, from))}</dd></div>
          <div className="total"><dt>{t("Paket tamat")}</dt><dd>{rp(p.bundle)}</dd></div>
        </dl>
      </details>
      <div className="sheet-foot">
        <button className="btn btn-gold offer-confirm" type="button" onClick={confirm}>{label}</button>
        <p className="sheet-note">{t("Prototipe: pembayaran hanya simulasi, tidak ada tagihan.")}</p>
      </div>
    </>
  );
}

function NewPlaylistForm({ withId }) {
  const submit = (e) => {
    e.preventDefault();
    const name = e.currentTarget.name.value.trim();
    if (!name) return;
    createPlaylist(name, withId);
    if (withId) openSheet({ type: "playlist", id: withId });
    else { closeSheet(); go("#/list"); }
  };
  return (
    <form className="pl-new" onSubmit={submit}>
      <label className="visually-hidden" htmlFor="pl-name">{t("Nama playlist baru")}</label>
      <input id="pl-name" name="name" maxLength={32} placeholder={withId ? t("Nama playlist baru") : t("Misalnya: Teman begadang")} autoComplete="off" required />
      <button className="btn btn-gold" type="submit">{t("Buat")}</button>
    </form>
  );
}

function PlaylistSheet({ d }) {
  const { playlists } = useStore();
  return (
    <>
      <DramaRow d={d} />
      <ul className="pick-list">
        {playlists.map((p) => (
          <li key={p.id}>
            <button className="pick-row" type="button" aria-pressed={p.items.includes(d.id)} onClick={() => togglePlaylistItem(p.id, d.id)}>
              <PlaylistCover p={p} size="small" /><span><b>{p.name}</b><small>{t("{n} drama", { n: p.items.length })}</small></span><i className="tick"><Icon.check /></i>
            </button>
          </li>
        ))}
      </ul>
      <NewPlaylistForm withId={d.id} />
    </>
  );
}

function LangSheet() {
  const { settings } = useStore();
  return (
    <>
      <ul className="pick-list" role="radiogroup" aria-label={t("Bahasa aplikasi")}>
        {LANGS.map((l) => (
          <li key={l.id}>
            <button className="pick-row lang-row" type="button" role="radio" aria-checked={settings.lang === l.id} aria-pressed={settings.lang === l.id} onClick={() => setLang(l.id)}>
              <span className="lang-code" lang={l.id === "zh" ? "zh-Hans" : l.id}>{l.short}</span>
              <span lang={l.id === "zh" ? "zh-Hans" : l.id}><b>{l.label}</b><small>{l.hint}</small></span><i className="tick"><Icon.check /></i>
            </button>
          </li>
        ))}
      </ul>
      <p className="sheet-note">{t("Mengganti bahasa tampilan aplikasi. Subtitle diatur terpisah di Profil.")}</p>
    </>
  );
}

// Asked when a signed-out viewer tries to play, save or buy. Says why, then offers the three ways in.
const LOGIN_WHY = {
  play: ["Masuk untuk mulai menonton", "Episode 1–10 gratis. Masuk supaya posisi nontonmu tersimpan dan bisa dilanjutkan di perangkat lain."],
  save: ["Masuk untuk menyimpan drama", "Daftarku tersimpan di akunmu, jadi tidak hilang saat ganti HP."],
  sheet: ["Masuk untuk membuka episode", "Koin, pembelian, dan VIP tercatat di akunmu."],
};
function LoginPrompt({ act }) {
  const [, text] = LOGIN_WHY[act?.type] || LOGIN_WHY.sheet;
  return (
    <div className="login-prompt">
      <p>{t(text)}</p>
      <a className="btn btn-gold" href="#/login" onClick={closeSheet}>{t("Masuk")}</a>
      <a className="btn btn-line" href="#/login/daftar" onClick={closeSheet}>{t("Buat akun")}</a>
      <button className="link-btn" type="button" onClick={continueAsGuest}>{t("Lanjut tanpa akun")}</button>
      <small>{t("Tanpa akun, riwayat hanya tersimpan di perangkat ini.")}</small>
    </div>
  );
}

function titleOf(s) {
  if (s.type === "login") return t((LOGIN_WHY[s.act?.type] || LOGIN_WHY.sheet)[0]);
  if (s.type === "price") return s.n ? t("Buka episode {n}", { n: s.n }) : t("Tamat dengan harga pasti");
  if (s.type === "playlist") return t("Simpan ke playlist");
  if (s.type === "newPlaylist") return t("Playlist baru");
  if (s.type === "checkout" || s.type === "vipStop") return checkoutTitle(s);
  if (s.type === "coins") return t("Isi koin");
  return t("Bahasa aplikasi");
}

export default function SheetHost() {
  const { sheet } = useStore();
  // Keep the last sheet mounted while it animates out.
  const [shown, setShown] = useState(sheet);
  const [open, setOpen] = useState(false);
  const layer = useRef(null);
  const returnTo = useRef(null);

  useEffect(() => {
    if (sheet) {
      if (!shown) returnTo.current = document.activeElement;
      setShown(sheet);
      requestAnimationFrame(() => setOpen(true));
      return;
    }
    if (!shown) return;
    setOpen(false);
    const id = setTimeout(() => setShown(null), reduce() ? 0 : 320);
    return () => clearTimeout(id);
  }, [sheet]); // eslint-disable-line react-hooks/exhaustive-deps

  // Focus the selected option, else the first control.
  useLayoutEffect(() => {
    if (!shown || !layer.current) return;
    const body = layer.current.querySelector(".sheet-body");
    (body.querySelector("input:checked") || body.querySelector("button, input, a"))?.focus({ preventScroll: true });
  }, [shown?.type, shown?.id, shown?.n, shown?.step]); // eslint-disable-line react-hooks/exhaustive-deps

  // Everything behind an open sheet is inert: no Tab, no screen-reader browsing, no stray clicks.
  // Once it is gone (and the page is live again), focus returns to the control that opened it,
  // unless the sheet handed over to the player, which takes focus itself.
  const isShown = !!shown;
  useEffect(() => {
    if (!isShown || !layer.current) return;
    const restore = inertSiblings(layer.current);
    return () => {
      restore();
      if (!document.activeElement?.closest(".player")) returnFocus(returnTo.current);
    };
  }, [isShown]);

  // Capture phase, so Esc closes the sheet without also closing a player underneath it,
  // and Tab cycles inside the sheet instead of leaving for the page or the browser bar.
  useEffect(() => {
    const onKey = (e) => {
      if (!layer.current) return;
      if (e.key === "Tab") { trapTab(e, layer.current); e.stopImmediatePropagation(); return; }
      if (e.key === "Escape" && sheet) { e.preventDefault(); e.stopImmediatePropagation(); closeSheet(); }
    };
    addEventListener("keydown", onKey, true);
    return () => removeEventListener("keydown", onKey, true);
  }, [sheet]);

  if (!shown) return null;
  const d = shown.id && byId(shown.id);
  const title = titleOf(shown);
  return (
    <div className={`sheet-layer${open ? " open" : ""}`} ref={layer}>
      <div className="sheet-backdrop" onClick={closeSheet} />
      <section className={`sheet liquid${shown.type === "price" ? " price-sheet" : ""}${shown.type === "checkout" ? " vip-sheet" : ""}`} role="dialog" aria-modal="true" aria-label={title}>
        <span className="sheet-grip" aria-hidden="true" />
        <div className="sheet-head"><h2>{title}</h2>
          <button className="icon-btn" type="button" aria-label={t("Tutup")} onClick={closeSheet}><Icon.close /></button></div>
        <div className="sheet-body">
          {shown.type === "login" && <LoginPrompt act={shown.act} />}
          {shown.type === "price" && <PriceSheet key={`${shown.id}${shown.n}`} d={d} n={shown.n} />}
          {shown.type === "playlist" && <PlaylistSheet d={d} />}
          {shown.type === "newPlaylist" && <NewPlaylistForm />}
          {shown.type === "lang" && <LangSheet />}
          {shown.type === "checkout" && <Checkout sheet={shown} />}
          {shown.type === "coins" && <CoinShop sheet={shown} />}
          {shown.type === "vipStop" && <VipStop />}
        </div>
      </section>
    </div>
  );
}
