// VIP page. One memorable thing: the pass, a cinema-ticket card that follows the pointer and
// rewrites itself when the plan changes. Everything else stays quiet: one perk panel and an honest
// savings calculator that also says when VIP is not worth it.
import { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "../store.js";
import { LOCALE, t } from "../i18n.js";
import { DRAMAS, VIP_MONTH, VIP_YEAR, rp } from "../data/catalog.js";
import { pricing } from "../lib/logic.js";
import { openSheet, setRenew } from "../lib/actions.jsx";
import { reduce } from "../lib/motion.js";
import { Icon } from "../components/Icon.jsx";

const PERKS = [
  ["noads", "Tanpa iklan", "Langsung ke cerita, tidak ada iklan sebelum episode.", "Tanpa VIP: iklan 6 detik sebelum episode"],
  ["hd", "1080p dan 4K", "Gambar paling tajam di layar besar.", "Tanpa VIP: sampai 720p"],
  ["early", "Episode baru lebih dulu", "Tonton episode berikutnya 24 jam sebelum pengguna lain.", "Tanpa VIP: sesuai jadwal tayang"],
  ["unlock", "Semua episode terbuka", "Tidak perlu beli per drama selama VIP aktif.", "Tanpa VIP: beli per episode atau per drama"],
];
const YEAR_MONTHLY = Math.round(VIP_YEAR / 12 / 100) * 100;
const YEAR_SAVE = Math.round((1 - VIP_YEAR / (VIP_MONTH * 12)) * 100);

// Average full-drama pass across dramas that have paid episodes.
const AVG_BUNDLE = (() => {
  const paid = DRAMAS.map(pricing).filter((p) => p.paidEps > 0);
  return Math.round(paid.reduce((s, p) => s + p.bundle, 0) / paid.length / 100) * 100;
})();

const dateText = (ms, lang) => new Date(ms).toLocaleDateString(LOCALE[lang], { day: "numeric", month: "long", year: "numeric" });

// Count a number toward its new value so a price change reads as a change.
function useTween(value, ms = 420) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (reduce()) { setShown(value); from.current = value; return; }
    const a = from.current;
    const start = performance.now();
    let raf;
    const step = (now) => {
      const k = Math.min(1, (now - start) / ms);
      const e = 1 - Math.pow(1 - k, 3);
      const v = Math.round(a + (value - a) * e);
      setShown(v);
      from.current = v;
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    // Timer fallback: rAF can stall in background tabs.
    const done = setTimeout(() => { setShown(value); from.current = value; }, ms + 80);
    return () => { cancelAnimationFrame(raf); clearTimeout(done); };
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps
  return shown;
}

/* ---------- The pass ---------- */
function Pass({ name, plan, vip, lang, stamped }) {
  const el = useRef(null);
  const until = vip || (() => { const d = new Date(); d.setMonth(d.getMonth() + (plan === "year" ? 12 : 1)); return d.getTime(); })();
  const move = (e) => {
    if (reduce() || e.pointerType !== "mouse") return;
    const r = el.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.current.style.setProperty("--rx", `${((0.5 - y) * 12).toFixed(2)}deg`);
    el.current.style.setProperty("--ry", `${((x - 0.5) * 16).toFixed(2)}deg`);
    el.current.style.setProperty("--px", `${(x * 100).toFixed(1)}%`);
    el.current.style.setProperty("--py", `${(y * 100).toFixed(1)}%`);
    el.current.classList.add("live");
  };
  const leave = () => el.current.classList.remove("live");
  return (
    <div className="pass-stage" onPointerMove={move} onPointerLeave={leave}>
      <div className={`pass${vip ? " active" : ""}${stamped ? " stamped" : ""}`} ref={el} role="img"
        aria-label={vip ? t("VIP aktif sampai {date}", { date: dateText(until, lang) }) : t("Kartu VIP {plan}, belum aktif", { plan: t(plan === "year" ? "Tahunan" : "Bulanan") })}>
        <div className="pass-top">
          <img src="img/dramachi-mark.png?v=2" alt="" width="40" height="40" />
          <span className="pass-brand">DramaChi <b>VIP</b></span>
          <span className="pass-crown"><Icon.crown /></span>
        </div>
        <div className="pass-mid" aria-hidden="true" lang="zh-Hans">会员</div>
        <div className="pass-foot">
          <div><small>{t("Nama")}</small><b>{name}</b></div>
          {/* Before purchase the card says plainly that nothing is active yet, and shows no end date. */}
          <div key={vip ? "a" : "p"} className="pass-swap"><small>{t("Status")}</small><b className={vip ? "" : "pass-pending"}>{vip ? t("Aktif") : t("Belum aktif")}</b></div>
          {vip
            ? <div key={until} className="pass-swap"><small>{t("Berlaku sampai")}</small><b>{dateText(until, lang)}</b></div>
            : <div key={plan} className="pass-swap"><small>{t("Paket")}</small><b>{t(plan === "year" ? "Tahunan" : "Bulanan")}</b></div>}
        </div>
        <i className="pass-sheen" aria-hidden="true" />
      </div>
    </div>
  );
}

/* ---------- Savings calculator ---------- */
function Calculator({ plan }) {
  const [n, setN] = useState(3);
  const vipCost = plan === "year" ? YEAR_MONTHLY : VIP_MONTH;
  const buyCost = n * AVG_BUNDLE;
  const save = buyCost - vipCost;
  const max = Math.max(buyCost, vipCost);
  const shownBuy = useTween(buyCost, 300);
  return (
    <section className="vip-calc liquid" aria-labelledby="calc-title">
      <h2 id="calc-title">{t("Hitung hematmu")}</h2>
      <label className="calc-q" htmlFor="calc-n">{t("Berapa drama berbayar yang kamu tamatkan sebulan?")}</label>
      <div className="calc-input">
        <input id="calc-n" type="range" min="1" max="8" step="1" value={n} onChange={(e) => setN(Number(e.target.value))}
          style={{ "--fill": `${((n - 1) / 7) * 100}%` }} aria-valuetext={t("{n} drama", { n })} />
        <output htmlFor="calc-n">{t("{n} drama", { n })}</output>
      </div>
      <div className="calc-bars">
        <div className="calc-row">
          <span>{t("Beli paket tamat")}</span>
          <div className="calc-track"><i style={{ width: `${(buyCost / max) * 100}%` }} /></div>
          <b>{rp(shownBuy)}</b>
        </div>
        <div className="calc-row vip">
          <span>VIP {t(plan === "year" ? "Tahunan" : "Bulanan").toLowerCase()}</span>
          <div className="calc-track"><i style={{ width: `${(vipCost / max) * 100}%` }} /></div>
          <b>{rp(vipCost)}</b>
        </div>
      </div>
      <p className={`calc-verdict${save > 0 ? " good" : ""}`} aria-live="polite">
        {save > 0 ? t("Dengan VIP kamu hemat {p} sebulan.", { p: rp(save) }) : t("Untuk {n} drama sebulan, beli paket tamat masih lebih murah.", { n })}
      </p>
      <small className="calc-note">{t("Dihitung dari rata-rata paket tamat {p} per drama.", { p: rp(AVG_BUNDLE) })}</small>
    </section>
  );
}

export default function Vip() {
  const { vip, sub, settings, user, sheet } = useStore();
  const [plan, setPlan] = useState("year");
  const [stamped, setStamped] = useState(false);
  // Stamp the pass once VIP starts, after the checkout sheet has closed so it can be seen.
  const pending = useRef(false);
  const wasVip = useRef(!!vip);
  useEffect(() => {
    if (vip && !wasVip.current) pending.current = true;
    wasVip.current = !!vip;
    if (pending.current && !sheet) {
      pending.current = false;
      setStamped(true);
      const id = setTimeout(() => setStamped(false), 1400);
      return () => clearTimeout(id);
    }
  }, [vip, sheet]);
  const price = useTween(plan === "year" ? VIP_YEAR : VIP_MONTH);
  const lang = settings.lang;
  const name = user?.name || t("Tamu");
  const start = () => openSheet({ type: "checkout", product: { kind: "vip", plan }, step: "method" });
  const perks = useMemo(() => PERKS, []);

  return (
    <div className="page vip-page">
      <header className="vip-head">
        <h1>{t("Tonton semuanya, tanpa jeda.")}</h1>
        <p>{t("Satu kartu untuk semua drama di DramaChi: tanpa iklan, gambar paling tajam, dan episode baru lebih dulu.")}</p>
      </header>

      <aside className="vip-checkout">
        <Pass name={name} plan={sub?.plan || plan} vip={vip} lang={lang} stamped={stamped} />
        <div className="checkout liquid">
          {vip ? (
            <>
              <p className="checkout-active"><Icon.check />{t("VIP aktif sampai {date}.", { date: dateText(vip, lang) })}</p>
              <dl className="checkout-sub-info">
                {sub?.method && <div><dt>{t("Cara bayar")}</dt><dd>{sub.method}</dd></div>}
                <div><dt>{t("Perpanjangan otomatis")}</dt><dd className={sub?.renew === false ? "off" : "on"}>
                  {sub?.renew === false ? t("Mati, VIP berakhir {date}", { date: dateText(vip, lang) }) : t("Nyala, berikutnya {date}", { date: dateText(vip, lang) })}
                </dd></div>
              </dl>
              {sub?.renew === false
                ? <button className="btn btn-gold" type="button" onClick={() => setRenew(true)}>{t("Nyalakan lagi perpanjangan")}</button>
                : <button className="btn btn-line btn-danger" type="button" onClick={() => openSheet({ type: "vipStop" })}>{t("Berhenti VIP")}</button>}
            </>
          ) : (
            <>
              <div className="seg" role="radiogroup" aria-label={t("Pilih paket")} data-v={plan}>
                <i className="seg-pill" aria-hidden="true" />
                <button type="button" role="radio" aria-checked={plan === "month"} onClick={() => setPlan("month")}>{t("Bulanan")}</button>
                <button type="button" role="radio" aria-checked={plan === "year"} onClick={() => setPlan("year")}>
                  {t("Tahunan")}<span className="seg-save">{t("Hemat {s}%", { s: YEAR_SAVE })}</span>
                </button>
              </div>
              <div className="checkout-price">
                <span className="checkout-amount">{rp(price)}</span>
                <span className="checkout-per">/{t(plan === "year" ? "tahun" : "bulan")}</span>
              </div>
              <p className="checkout-sub">{plan === "year" ? t("Setara {p} per bulan", { p: rp(YEAR_MONTHLY) }) : t("Bisa berhenti kapan saja")}</p>
              <button className="btn btn-gold checkout-cta" type="button" onClick={start}><Icon.crown />{t("Mulai VIP")}</button>
            </>
          )}
          <p className="checkout-note">{t("Prototipe: pembayaran hanya simulasi, tidak ada tagihan.")}</p>
        </div>
      </aside>

      <section className="vip-perks liquid" aria-label={t("Yang kamu dapat")}>
        <ul>
          {perks.map(([icon, h, p, free]) => (
            <li key={h}>
              <img src={`img/vip-${icon}.png`} alt="" width="56" height="56" loading="lazy" />
              <div><b>{t(h)}</b><span>{t(p)}</span><small>{t(free)}</small></div>
            </li>
          ))}
        </ul>
      </section>

      {!vip && <Calculator plan={plan} />}
    </div>
  );
}
