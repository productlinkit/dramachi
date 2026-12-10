// One checkout for everything that costs money: VIP, coin top-ups and full-drama passes.
// Steps: method -> review -> (otp | qris) -> processing -> done. Payment calls go through
// lib/payments.js (simulated until the LinkIT360 / PSP backend exists).
// Step and form values live in the sheet object, so each step change re-focuses the new step.
import { useEffect, useMemo, useState } from "react";
import { getState, useStore } from "../store.js";
import { LOCALE, t } from "../i18n.js";
import { VIP_MONTH, VIP_YEAR, byId, epCoins, packById, rp } from "../data/catalog.js";
import { addCoins, buyDrama, buyEpisode, closeSheet, go, openPlayer, openSheet, setRenew, startVip } from "../lib/actions.jsx";
import { art, currentEp, pricing } from "../lib/logic.js";
import { awaitPaid, confirmPin, startCharge } from "../lib/payments.js";
import { Icon } from "./Icon.jsx";

const WALLETS = ["GoPay", "OVO", "DANA", "ShopeePay"];
// Indonesian mobile prefixes -> operator, for carrier billing (Pulsa via LinkIT360).
const OPERATORS = [
  ["Telkomsel", /^08(11|12|13|21|22|23|51|52|53)/],
  ["Indosat", /^08(14|15|16|55|56|57|58)/],
  ["XL", /^08(17|18|19|59|77|78)/],
  ["Axis", /^08(31|32|33|38)/],
  ["Tri", /^08(95|96|97|98|99)/],
  ["Smartfren", /^08(81|82|83|84|85|86|87|88|89)/],
];
export const normalizePhone = (v) => {
  let d = String(v || "").replace(/\D/g, "");
  if (d.startsWith("62")) d = "0" + d.slice(2);
  else if (d.startsWith("8")) d = "0" + d;
  return d;
};
export const operatorOf = (phone) => (OPERATORS.find(([, re]) => re.test(phone)) || [])[0] || "";
export const maskPhone = (p) => `${p.slice(0, 4)} •••• ${p.slice(-4)}`;
const dateText = (ms, lang) => new Date(ms).toLocaleDateString(LOCALE[lang], { day: "numeric", month: "long", year: "numeric" });
const untilFor = (plan) => { const d = new Date(); d.setMonth(d.getMonth() + (plan === "year" ? 12 : 1)); return d.getTime(); };

function methodLabel(s) {
  if (s.method === "pulsa") return t("Pulsa {op} {phone}", { op: operatorOf(s.phone), phone: maskPhone(s.phone) });
  if (s.method === "wallet") return s.wallet;
  return "QRIS";
}

// What is being bought: label, price and what happens once it is paid.
function productOf(p) {
  if (p.kind === "vip") {
    return {
      price: p.plan === "year" ? VIP_YEAR : VIP_MONTH, per: t(p.plan === "year" ? "tahun" : "bulan"),
      name: `DramaChi VIP ${t(p.plan === "year" ? "Tahunan" : "Bulanan")}`, icon: <Icon.crown />,
      fulfil: (label) => startVip(p.plan === "year", label),
    };
  }
  if (p.kind === "coins") {
    const pack = packById(p.pack);
    return {
      price: pack.price, pack,
      name: pack.bonus ? t("{c} koin + {b} bonus", { c: pack.coins, b: pack.bonus }) : t("{c} koin", { c: pack.coins }), icon: <Icon.coin />,
      fulfil: () => addCoins(pack),
    };
  }
  const d = byId(p.id);
  return { price: pricing(d).bundle, d, name: t("Paket tamat: {title}", { title: d.title }), thumb: art(d), fulfil: () => buyDrama(d) };
}

export function checkoutTitle(s) {
  if (s.type === "vipStop") return t("Matikan perpanjangan otomatis?");
  const done = { vip: t("VIP aktif"), coins: t("Koin masuk"), drama: t("Paket tamat aktif") }[s.product?.kind];
  return {
    method: t("Pilih cara bayar"), review: t("Periksa pembayaran"), otp: t("Masukkan kode SMS"),
    qris: t("Bayar dengan QRIS"), processing: t("Memproses pembayaran"), done,
  }[s.step || "method"];
}

export function Checkout({ sheet }) {
  const { settings } = useStore();
  const s = { step: "method", method: "pulsa", phone: "", wallet: "GoPay", ...sheet };
  const upd = (patch) => openSheet({ ...s, ...patch });
  const prod = productOf(s.product);

  return (
    <div className="vco" data-step={s.step} data-kind={s.product.kind}>
      {s.step !== "done" && s.step !== "processing" && (
        <div className="vco-summary">
          <span className="vco-plan">
            {prod.thumb ? <i className="vco-thumb art" style={prod.thumb} aria-hidden="true" /> : prod.icon}
            {prod.name}
          </span>
          <b>{rp(prod.price)}{prod.per && <small>/{prod.per}</small>}</b>
        </div>
      )}
      {s.step === "method" && <MethodStep s={s} upd={upd} />}
      {s.step === "review" && <ReviewStep s={s} upd={upd} prod={prod} lang={settings.lang} />}
      {s.step === "otp" && <OtpStep s={s} upd={upd} />}
      {s.step === "qris" && <QrisStep upd={upd} price={prod.price} />}
      {s.step === "processing" && <Processing s={s} upd={upd} prod={prod} />}
      {s.step === "done" && <Done s={s} prod={prod} lang={settings.lang} />}
    </div>
  );
}

function MethodStep({ s, upd }) {
  const [phone, setPhone] = useState(s.phone);
  const [error, setError] = useState("");
  const norm = normalizePhone(phone);
  const op = operatorOf(norm);
  const next = () => {
    if (s.method === "pulsa") {
      if (!/^08\d{8,11}$/.test(norm)) { setError(t("Masukkan nomor HP yang valid, misalnya 0812 3456 7890.")); return; }
      if (!op) { setError(t("Operator nomor ini belum didukung. Pakai e-wallet atau QRIS.")); return; }
    }
    upd({ step: "review", phone: norm });
  };
  const opt = (value, title, sub) => (
    <label className="offer vco-method" key={value}>
      <input type="radio" name="pay" value={value} checked={s.method === value} onChange={() => { setError(""); upd({ method: value, phone: norm }); }} />
      <span className="offer-radio" aria-hidden="true" />
      <span className="offer-text"><b>{title}</b><small>{sub}</small></span>
    </label>
  );
  return (
    <>
      <fieldset className="offers">
        <legend className="sheet-lead">{t("Cara bayar")}</legend>
        {opt("pulsa", t("Pulsa"), t("Dipotong dari pulsa atau masuk tagihan pascabayar. Semua operator besar."))}
        {s.method === "pulsa" && (
          <div className="vco-field">
            <label htmlFor="vco-phone">{t("Nomor HP")}</label>
            <div className="vco-phone">
              <input id="vco-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="0812 3456 7890" value={phone}
                aria-invalid={!!error} aria-describedby="vco-phone-help"
                onChange={(e) => { setPhone(e.target.value); setError(""); }}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); next(); } }} />
              {op && <span className="vco-op">{op}</span>}
            </div>
            <small id="vco-phone-help" className={error ? "vco-error" : ""} role={error ? "alert" : undefined}>
              {error || t("Kode konfirmasi dikirim lewat SMS ke nomor ini.")}
            </small>
          </div>
        )}
        {opt("wallet", t("E-wallet"), "GoPay, OVO, DANA, ShopeePay")}
        {s.method === "wallet" && (
          <div className="vco-wallets" role="radiogroup" aria-label={t("Pilih e-wallet")}>
            {WALLETS.map((w) => (
              <button key={w} type="button" role="radio" aria-checked={s.wallet === w} onClick={() => upd({ wallet: w, phone: norm })}>{w}</button>
            ))}
          </div>
        )}
        {opt("qris", "QRIS", t("Pindai pakai aplikasi bank atau e-wallet apa pun."))}
      </fieldset>
      <div className="sheet-foot">
        <button className="btn btn-gold btn-lg" type="button" onClick={next}>{t("Lanjut")}</button>
        <p className="sheet-note">{t("Prototipe: pembayaran hanya simulasi, tidak ada tagihan.")}</p>
      </div>
    </>
  );
}

function ReviewStep({ s, upd, prod, lang }) {
  const [busy, setBusy] = useState(false);
  const { coins } = getState();
  const kind = s.product.kind;
  const pay = async () => {
    setBusy(true);
    const tx = await startCharge({ method: s.method, phone: s.phone, wallet: s.wallet, amount: prod.price });
    upd({ tx, step: tx.status === "pin_required" ? "otp" : tx.status === "awaiting_scan" ? "qris" : "processing" });
  };
  return (
    <>
      <dl className="vco-review">
        <div><dt>{kind === "coins" ? t("Isi koin") : t("Paket")}</dt><dd>{kind === "drama" ? prod.d.title : prod.name}</dd></div>
        <div><dt>{t("Cara bayar")}</dt><dd>{methodLabel(s)}{s.method === "pulsa" && <small>{t("Diproses oleh LinkIT360")}</small>}</dd></div>
        {kind === "vip" && <div><dt>{t("Berlaku sampai")}</dt><dd>{dateText(untilFor(s.product.plan), lang)}</dd></div>}
        {kind === "coins" && <div><dt>{t("Saldo setelah ini")}</dt><dd>{t("{c} koin", { c: coins + prod.pack.coins + prod.pack.bonus })}</dd></div>}
        {kind === "drama" && <div><dt>{t("Isi")}</dt><dd>{t("Semua {n} episode", { n: prod.d.eps })}</dd></div>}
        <div className="total"><dt>{t("Total hari ini")}</dt><dd>{rp(prod.price)}</dd></div>
      </dl>
      <p className="vco-terms">
        {kind === "vip" && t("Diperpanjang otomatis {p} setiap {per}. Kamu bisa mematikannya kapan saja di halaman VIP, dan VIP tetap aktif sampai masa berlakunya habis.", { p: rp(prod.price), per: prod.per })}
        {kind === "coins" && t("Koin tidak kedaluwarsa dan dipakai untuk membuka episode satuan. Koin tidak bisa diuangkan.")}
        {kind === "drama" && t("Sekali bayar, tanpa langganan. Episode yang belum tayang terbuka otomatis saat rilis.")}
      </p>
      <div className="sheet-foot vco-foot">
        <button className="btn btn-line" type="button" onClick={() => upd({ step: "method" })}>{t("Ubah")}</button>
        <button className="btn btn-gold btn-lg" type="button" onClick={pay} disabled={busy} aria-busy={busy}>{t("Bayar {p}", { p: rp(prod.price) })}</button>
      </div>
    </>
  );
}

function OtpStep({ s, upd }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState(s.pinError ? t("Kode salah. Periksa SMS-nya lalu coba lagi.") : "");
  const [wait, setWait] = useState(30);
  useEffect(() => {
    if (wait <= 0) return;
    const id = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(id);
  }, [wait]);
  const submit = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(code)) { setError(t("Kode terdiri dari 6 angka.")); return; }
    upd({ step: "processing", pin: code, pinError: false });
  };
  return (
    <form onSubmit={submit} noValidate>
      <p className="sheet-lead">{t("Kami mengirim 6 angka ke {phone}. Masukkan untuk menyetujui potongan pulsa.", { phone: maskPhone(s.phone) })}</p>
      <div className="vco-field">
        <label htmlFor="vco-otp">{t("Kode SMS")}</label>
        <input id="vco-otp" className="vco-otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code}
          aria-invalid={!!error} aria-describedby="vco-otp-help"
          onChange={(e) => { setCode(e.target.value.replace(/\D/g, "").slice(0, 6)); setError(""); }} />
        <small id="vco-otp-help" className={error ? "vco-error" : ""} role={error ? "alert" : undefined}>
          {error || t("Prototipe: masukkan 6 angka apa saja.")}
        </small>
      </div>
      <div className="vco-resend">
        {wait > 0
          ? <span>{t("Kirim ulang kode dalam {s} detik", { s: wait })}</span>
          : <button type="button" className="link-btn" onClick={() => setWait(30)}>{t("Kirim ulang kode")}</button>}
        {/* Announced once, when resending becomes possible, not every second. */}
        <span className="visually-hidden" aria-live="polite">{wait > 0 ? "" : t("Kode bisa dikirim ulang sekarang.")}</span>
      </div>
      <div className="sheet-foot vco-foot">
        <button className="btn btn-line" type="button" onClick={() => upd({ step: "review" })}>{t("Kembali")}</button>
        <button className="btn btn-gold btn-lg" type="submit">{t("Konfirmasi")}</button>
      </div>
    </form>
  );
}

function QrisStep({ upd, price }) {
  // A stand-in QR pattern: fixed finder squares plus a seeded dot field.
  const cells = useMemo(() => {
    let seed = 7;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    const N = 25;
    const finder = (x, y) => [[0, 0], [N - 7, 0], [0, N - 7]].some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7);
    const out = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (finder(x, y)) {
        const [fx, fy] = x < 7 && y < 7 ? [0, 0] : x >= N - 7 ? [N - 7, 0] : [0, N - 7];
        const dx = x - fx, dy = y - fy;
        out.push(dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4));
      } else out.push(rnd() > 0.52);
    }
    return out;
  }, []);
  return (
    <>
      <div className="vco-qr" role="img" aria-label={t("Kode QRIS untuk membayar {p}", { p: rp(price) })}>
        {cells.map((on, i) => <i key={i} className={on ? "on" : ""} />)}
      </div>
      <p className="sheet-lead vco-center">{t("Pindai kode ini dari aplikasi bank atau e-wallet, lalu tekan Sudah bayar.")}</p>
      <div className="sheet-foot vco-foot">
        <button className="btn btn-line" type="button" onClick={() => upd({ step: "review" })}>{t("Kembali")}</button>
        <button className="btn btn-gold btn-lg" type="button" onClick={() => upd({ step: "processing" })}>{t("Sudah bayar")}</button>
      </div>
    </>
  );
}

function Processing({ s, upd, prod }) {
  useEffect(() => {
    let live = true;
    (async () => {
      const res = s.pin ? await confirmPin(s.tx, s.pin) : await awaitPaid(s.tx);
      if (!live) return;
      if (res.status !== "paid") { upd({ step: "otp", pin: "", pinError: true }); return; }
      prod.fulfil(methodLabel(s));
      upd({ step: "done", pin: "" });
    })();
    return () => { live = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="vco-processing" role="status">
      <span className="vco-spinner" aria-hidden="true" />
      <p>{s.method === "pulsa" ? t("Menunggu konfirmasi dari operator…") : t("Menunggu konfirmasi pembayaran…")}</p>
      <button type="button" className="visually-hidden" tabIndex={-1}>{t("Memproses pembayaran")}</button>
    </div>
  );
}

function Done({ s, prod, lang }) {
  const { vip, sub, coins } = useStore();
  const kind = s.product.kind;
  const then = s.product.then && byId(s.product.then.id);
  let head, body, actions;
  if (kind === "vip") {
    head = t("Selamat datang di VIP");
    body = t("Iklan hilang dan semua episode terbuka sampai {date}.", { date: vip ? dateText(vip, lang) : "" });
    actions = <>
      <button className="btn btn-line" type="button" onClick={closeSheet}>{t("Lihat kartu VIP")}</button>
      <button className="btn btn-gold btn-lg" type="button" onClick={() => { closeSheet(); go("#/"); }}>{t("Mulai menonton")}</button>
    </>;
  } else if (kind === "coins") {
    head = t("{c} koin masuk", { c: prod.pack.coins + prod.pack.bonus });
    body = t("Saldo sekarang {c} koin.", { c: coins });
    const n = s.product.then?.n;
    actions = then && n ? <>
      <button className="btn btn-line" type="button" onClick={closeSheet}>{t("Nanti saja")}</button>
      <button className="btn btn-gold btn-lg" type="button" onClick={() => { if (buyEpisode(then, n)) openPlayer(then, n); }}>
        {t("Buka Ep {n} · {c} koin", { n, c: epCoins(then) })}
      </button>
    </> : <button className="btn btn-gold btn-lg" type="button" onClick={closeSheet}>{t("Selesai")}</button>;
  } else {
    head = t("{title} sekarang milikmu", { title: prod.d.title });
    body = t("Semua {n} episode terbuka, termasuk yang belum tayang.", { n: prod.d.eps });
    actions = <>
      <button className="btn btn-line" type="button" onClick={closeSheet}>{t("Tutup")}</button>
      <button className="btn btn-gold btn-lg" type="button" onClick={() => openPlayer(prod.d, currentEp(prod.d))}>{t("Tonton sekarang")}</button>
    </>;
  }
  return (
    <div className="vco-done">
      <span className="vco-check" aria-hidden="true">{kind === "coins" ? <Icon.coin /> : <Icon.check />}</span>
      <h3>{head}</h3>
      <p>{body}</p>
      {kind === "vip" && sub?.method && <p className="vco-done-method">{t("Dibayar dengan {m}", { m: sub.method })}</p>}
      <div className={`sheet-foot vco-foot${kind === "coins" && !(then && s.product.then?.n) ? " single" : ""}`}>{actions}</div>
    </div>
  );
}

/* ---------- Coin top-up: pick a pack, then the shared checkout ---------- */
export function CoinShop({ sheet }) {
  const { coins } = useStore();
  const [pick, setPick] = useState("c600");
  const need = sheet.need || 0;
  return (
    <>
      <div className="coin-balance">
        <span className="coin-ic" aria-hidden="true"><Icon.coin /></span>
        <span><small>{t("Saldo kamu")}</small><b>{t("{c} koin", { c: coins })}</b></span>
        {need > coins && <span className="coin-need">{t("Kurang {c} koin", { c: need - coins })}</span>}
      </div>
      <fieldset className="offers">
        <legend className="sheet-lead">{t("Pilih paket koin. 1 episode = 15 sampai 30 koin.")}</legend>
        {["c100", "c300", "c600", "c1500"].map((id) => {
          const p = packById(id);
          return (
            <label key={id} className={`offer${p.best ? " best" : ""}`}>
              <input type="radio" name="pack" value={id} checked={pick === id} onChange={() => setPick(id)} />
              <span className="offer-radio" aria-hidden="true" />
              <span className="offer-text">
                {p.best && <span className="save-badge">{t("Paling banyak dipilih")}</span>}
                <b>{t("{c} koin", { c: p.coins })}{p.bonus ? <em className="coin-bonus"> +{p.bonus} {t("bonus")}</em> : null}</b>
                <small>{t("Cukup untuk {n} episode", { n: Math.floor((p.coins + p.bonus) / 30) })}</small>
              </span>
              <span className="offer-price"><b>{rp(p.price)}</b></span>
            </label>
          );
        })}
      </fieldset>
      <div className="sheet-foot">
        <button className="btn btn-gold btn-lg" type="button"
          onClick={() => openSheet({ type: "checkout", product: { kind: "coins", pack: pick, then: sheet.then }, step: "method" })}>
          {t("Isi {c} koin · {p}", { c: packById(pick).coins + packById(pick).bonus, p: rp(packById(pick).price) })}
        </button>
        <p className="sheet-note">{t("Koin tidak kedaluwarsa dan tidak bisa diuangkan.")}</p>
      </div>
    </>
  );
}

/* ---------- Cancel renewal ---------- */
export function VipStop() {
  const { vip, settings } = useStore();
  const lose = [
    t("Iklan 6 detik muncul lagi sebelum episode"),
    t("Kualitas kembali ke maksimal 720p"),
    t("Episode baru tayang sesuai jadwal, tidak lebih dulu"),
    t("Episode berbayar perlu dibeli per episode atau per drama"),
  ];
  return (
    <>
      <p className="sheet-lead">{t("VIP tetap aktif sampai {date}. Setelah itu:", { date: vip ? dateText(vip, settings.lang) : "" })}</p>
      <ul className="vco-lose">{lose.map((l) => <li key={l}>{l}</li>)}</ul>
      <div className="sheet-foot vco-foot">
        <button className="btn btn-gold btn-lg" type="button" onClick={closeSheet}>{t("Tetap VIP")}</button>
        <button className="btn btn-line btn-danger" type="button" onClick={() => setRenew(false)}>{t("Matikan perpanjangan")}</button>
      </div>
    </>
  );
}
