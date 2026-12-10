// Sign-in screens. One card, four modes, each with its own URL so Back works:
//   #/login          email + password
//   #/login/hp       phone number, then a 6-digit SMS code (simulated)
//   #/login/daftar   create an account
//   #/login/lupa     reset the password by email
import { useEffect, useRef, useState } from "react";
import { useStore } from "../store.js";
import { LANGS, t } from "../i18n.js";
import { DRAMAS } from "../data/catalog.js";
import { art } from "../lib/logic.js";
import { continueAsGuest, guestSummary, login, openSheet } from "../lib/actions.jsx";
import { maskPhone, normalizePhone, operatorOf } from "../components/Checkout.jsx";
import { Icon } from "../components/Icon.jsx";

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const RESEND_AFTER = 30;
export const AUTH_MODES = ["", "hp", "daftar", "lupa"];

// A labelled input with its own error line, wired for screen readers.
function Field({ id, label, error, hint, children }) {
  const help = `${id}-help`;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children({ id, "aria-invalid": !!error, "aria-describedby": error || hint ? help : undefined })}
      {(error || hint) && <small id={help} className={error ? "field-error" : "field-hint"} role={error ? "alert" : undefined}>{error || hint}</small>}
    </div>
  );
}

function PasswordInput({ name, autoComplete, ...rest }) {
  const [show, setShow] = useState(false);
  return (
    <div className="pw-wrap">
      <input type={show ? "text" : "password"} name={name} autoComplete={autoComplete} placeholder={t("Minimal 6 karakter")} {...rest} />
      <button className="pw-toggle" type="button" aria-pressed={show} onClick={() => setShow(!show)}>{show ? t("Sembunyikan") : t("Tampilkan")}</button>
    </div>
  );
}

// Email and phone are two ways to sign in, shown as a switch above the form.
function MethodSwitch({ mode }) {
  return (
    <nav className="auth-switch" aria-label={t("Cara masuk")}>
      <a href="#/login" aria-current={mode === "" ? "page" : undefined}>{t("Email")}</a>
      <a href="#/login/hp" aria-current={mode === "hp" ? "page" : undefined}>{t("Nomor HP")}</a>
    </nav>
  );
}

function EmailLogin() {
  const [errors, setErrors] = useState({});
  const submit = (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    const email = f.email.value.trim();
    const next = {
      email: EMAIL_RE.test(email) ? "" : t("Masukkan email yang valid, misalnya nama@email.com."),
      password: f.password.value.length >= 6 ? "" : t("Kata sandi minimal 6 karakter."),
    };
    setErrors(next);
    const bad = Object.keys(next).find((k) => next[k]);
    if (bad) { f[bad].focus(); return; }
    login(email);
  };
  return (
    <form noValidate onSubmit={submit} className="auth-form">
      <Field id="li-email" label={t("Email")} error={errors.email}>
        {(a) => <input {...a} type="email" name="email" autoComplete="email" inputMode="email" placeholder={t("nama@email.com")} />}
      </Field>
      <Field id="li-pass" label={t("Kata sandi")} error={errors.password}>
        {(a) => <PasswordInput {...a} name="password" autoComplete="current-password" />}
      </Field>
      <a className="link-btn auth-forgot" href="#/login/lupa">{t("Lupa kata sandi?")}</a>
      <button className="btn btn-gold" type="submit">{t("Masuk")}</button>
    </form>
  );
}

function PhoneLogin() {
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [wait, setWait] = useState(0);
  const [busy, setBusy] = useState(false);
  const codeRef = useRef(null);
  const norm = normalizePhone(phone);
  const op = operatorOf(norm);
  useEffect(() => {
    if (wait <= 0) return;
    const id = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(id);
  }, [wait]);
  const send = (e) => {
    e.preventDefault();
    if (!/^08\d{8,11}$/.test(norm)) { setError(t("Masukkan nomor HP yang valid, misalnya 0812 3456 7890.")); return; }
    setError("");
    setSent(true);
    setWait(RESEND_AFTER);
    requestAnimationFrame(() => codeRef.current?.focus());
  };
  const verify = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(code)) { setError(t("Kode terdiri dari 6 angka.")); codeRef.current?.focus(); return; }
    setBusy(true);
    setTimeout(() => login("", { phone: norm }), 900); // simulated check with the SMS gateway
  };
  if (!sent) {
    return (
      <form noValidate onSubmit={send} className="auth-form">
        <Field id="li-phone" label={t("Nomor HP")} error={error} hint={t("Kami kirim kode 6 angka lewat SMS.")}>
          {(a) => (
            <div className="vco-phone">
              <input {...a} type="tel" name="phone" inputMode="tel" autoComplete="tel" placeholder="0812 3456 7890" value={phone}
                onChange={(e) => { setPhone(e.target.value); setError(""); }} />
              {op && <span className="vco-op">{op}</span>}
            </div>
          )}
        </Field>
        <button className="btn btn-gold" type="submit">{t("Kirim kode")}</button>
      </form>
    );
  }
  return (
    <form noValidate onSubmit={verify} className="auth-form">
      <p className="auth-lead">{t("Kode dikirim ke {phone}.", { phone: maskPhone(norm) })} <button className="link-btn" type="button" onClick={() => { setSent(false); setCode(""); setError(""); }}>{t("Ganti nomor")}</button></p>
      <Field id="li-otp" label={t("Kode SMS")} error={error} hint={t("Prototipe: masukkan 6 angka apa saja.")}>
        {(a) => <input {...a} ref={codeRef} className="vco-otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code}
          onChange={(e) => { setCode(e.target.value.replace(/\D/g, "").slice(0, 6)); setError(""); }} />}
      </Field>
      <div className="vco-resend">
        {wait > 0
          ? <span>{t("Kirim ulang kode dalam {s} detik", { s: wait })}</span>
          : <button type="button" className="link-btn" onClick={() => setWait(RESEND_AFTER)}>{t("Kirim ulang kode")}</button>}
        <span className="visually-hidden" aria-live="polite">{wait > 0 ? "" : t("Kode bisa dikirim ulang sekarang.")}</span>
      </div>
      <button className="btn btn-gold" type="submit" disabled={busy} aria-busy={busy}>{busy ? t("Memeriksa kode…") : t("Masuk")}</button>
    </form>
  );
}

function Register() {
  const [errors, setErrors] = useState({});
  const submit = (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    const name = f.name.value.trim();
    const email = f.email.value.trim();
    const next = {
      name: name.length >= 2 ? "" : t("Tulis namamu, minimal 2 huruf."),
      email: EMAIL_RE.test(email) ? "" : t("Masukkan email yang valid, misalnya nama@email.com."),
      password: f.password.value.length >= 6 ? "" : t("Kata sandi minimal 6 karakter."),
      agree: f.agree.checked ? "" : t("Setujui Syarat & Ketentuan dan Kebijakan Privasi untuk lanjut."),
    };
    setErrors(next);
    const bad = Object.keys(next).find((k) => next[k]);
    if (bad) { f[bad].focus(); return; }
    login(email, { name, fresh: true });
  };
  return (
    <form noValidate onSubmit={submit} className="auth-form">
      <Field id="rg-name" label={t("Nama")} error={errors.name}>
        {(a) => <input {...a} name="name" autoComplete="name" placeholder={t("Nama panggilan")} />}
      </Field>
      <Field id="rg-email" label={t("Email")} error={errors.email}>
        {(a) => <input {...a} type="email" name="email" autoComplete="email" inputMode="email" placeholder={t("nama@email.com")} />}
      </Field>
      <Field id="rg-pass" label={t("Kata sandi")} error={errors.password}>
        {(a) => <PasswordInput {...a} name="password" autoComplete="new-password" />}
      </Field>
      <div className="auth-agree">
        <input id="rg-agree" type="checkbox" name="agree" aria-invalid={!!errors.agree} aria-describedby={errors.agree ? "rg-agree-help" : undefined} />
        <label htmlFor="rg-agree">
          {t("Saya setuju dengan")} <a href="#/bantuan/syarat">{t("Syarat & Ketentuan")}</a> {t("dan")} <a href="#/bantuan/privasi">{t("Kebijakan Privasi")}</a>
        </label>
        {errors.agree && <small id="rg-agree-help" className="field-error">{errors.agree}</small>}
      </div>
      <button className="btn btn-gold" type="submit">{t("Buat akun")}</button>
    </form>
  );
}

function Forgot() {
  const [sentTo, setSentTo] = useState("");
  const [error, setError] = useState("");
  const [wait, setWait] = useState(0);
  const done = useRef(null);
  useEffect(() => {
    if (wait <= 0) return;
    const id = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(id);
  }, [wait]);
  const submit = (e) => {
    e.preventDefault();
    const email = e.currentTarget.email.value.trim();
    if (!EMAIL_RE.test(email)) { setError(t("Masukkan email yang valid, misalnya nama@email.com.")); e.currentTarget.email.focus(); return; }
    setSentTo(email);
    setWait(RESEND_AFTER);
    requestAnimationFrame(() => done.current?.focus());
  };
  if (sentTo) {
    return (
      <div className="auth-form">
        <div className="auth-sent" role="status" tabIndex={-1} ref={done}>
          <span className="auth-sent-ic" aria-hidden="true"><Icon.check /></span>
          <p>{t("Kalau {email} terdaftar, tautan untuk membuat kata sandi baru sudah kami kirim. Tautan berlaku 30 menit.", { email: sentTo })}</p>
        </div>
        <p className="field-hint">{t("Tidak ada di kotak masuk? Cek folder spam.")}</p>
        <div className="vco-resend">
          {wait > 0
            ? <span>{t("Kirim ulang dalam {s} detik", { s: wait })}</span>
            : <button type="button" className="link-btn" onClick={() => setWait(RESEND_AFTER)}>{t("Kirim ulang tautan")}</button>}
        </div>
        <a className="btn btn-gold" href="#/login">{t("Kembali ke halaman masuk")}</a>
      </div>
    );
  }
  return (
    <form noValidate onSubmit={submit} className="auth-form">
      <Field id="fg-email" label={t("Email akunmu")} error={error}>
        {(a) => <input {...a} type="email" name="email" autoComplete="email" inputMode="email" placeholder={t("nama@email.com")} onChange={() => setError("")} />}
      </Field>
      <button className="btn btn-gold" type="submit">{t("Kirim tautan reset")}</button>
    </form>
  );
}

const HEAD = {
  "": ["Masuk ke DramaChi", "Simpan riwayat tontonan dan Daftarku di semua perangkatmu."],
  hp: ["Masuk dengan nomor HP", "Tanpa kata sandi. Kami kirim kode lewat SMS."],
  daftar: ["Buat akun DramaChi", "Gratis. Riwayat, Daftarku, dan koin tersimpan di semua perangkat."],
  lupa: ["Lupa kata sandi", "Masukkan email akunmu. Kami kirim tautan untuk membuat kata sandi baru."],
};

export function Login({ mode: raw = "" }) {
  const mode = AUTH_MODES.includes(raw) ? raw : "";
  const { settings, user } = useStore();
  const g = user?.guest ? guestSummary() : null;
  const hasGuestData = g && (g.history + g.saved + g.playlists + g.coins) > 0;
  const wall = DRAMAS.filter((d) => !d.size || d.size[0] > 600).slice(0, 24);
  const card = useRef(null);
  const first = useRef(true);
  // Moving between modes: put focus on the new heading so screen readers hear where they are.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    card.current?.querySelector("h1")?.focus({ preventScroll: true });
  }, [mode]);
  const [title, lead] = HEAD[mode];
  return (
    <div className="auth">
      <div className="auth-wall" aria-hidden="true">{wall.map((d) => <span key={d.id} className="art" style={art(d)} />)}</div>
      <div className="auth-card liquid" ref={card}>
        <div className="auth-top">
          {mode === "daftar" || mode === "lupa"
            ? <a className="icon-btn glass" href="#/login" aria-label={t("Kembali ke halaman masuk")}><Icon.back /></a>
            : <img className="auth-logo" src="img/dramachi-logo.png?v=2" alt="DramaChi" width="640" height="640" />}
          <button className="lang-pill glass" type="button" onClick={() => openSheet({ type: "lang" })}>
            <Icon.globe /><span className="visually-hidden">{t("Bahasa aplikasi")}: </span><span>{LANGS.find((l) => l.id === settings.lang).short}</span>
          </button>
        </div>
        <h1 tabIndex={-1}>{t(title)}</h1>
        <p className="auth-lead">{t(lead)}</p>
        {hasGuestData && mode !== "lupa" && <p className="auth-sync">{t("Riwayat tamu ({a} tontonan, {b} di Daftarku) akan dipindahkan ke akun ini setelah masuk.", { a: g.history, b: g.saved })}</p>}
        {(mode === "" || mode === "hp") && <MethodSwitch mode={mode} />}
        {mode === "" && <EmailLogin />}
        {mode === "hp" && <PhoneLogin key="hp" />}
        {mode === "daftar" && <Register />}
        {mode === "lupa" && <Forgot />}
        {(mode === "" || mode === "hp") && (
          <>
            <p className="auth-alt">{t("Belum punya akun?")} <a href="#/login/daftar">{t("Daftar")}</a></p>
            <button className="btn btn-line" type="button" onClick={continueAsGuest}>{t("Lanjut tanpa akun")}</button>
          </>
        )}
        {mode === "daftar" && <p className="auth-alt">{t("Sudah punya akun?")} <a href="#/login">{t("Masuk")}</a></p>}
        <p className="auth-legal">
          <a href="#/bantuan">{t("Bantuan")}</a><a href="#/bantuan/syarat">{t("Syarat & Ketentuan")}</a><a href="#/bantuan/privasi">{t("Privasi")}</a>
        </p>
      </div>
    </div>
  );
}
