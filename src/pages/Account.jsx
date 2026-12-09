// Login, Profile and VIP.
import { useState } from "react";
import { useStore } from "../store.js";
import { LANGS, LOCALE, t } from "../i18n.js";
import { DRAMAS } from "../data/catalog.js";
import { art, initial } from "../lib/logic.js";
import { continueAsGuest, cycleQuality, login, logout, openSheet, setSetting } from "../lib/actions.jsx";
import { Icon } from "../components/Icon.jsx";
import { ContinueSection, Stagger } from "../components/common.jsx";

export function Login() {
  const { settings } = useStore();
  const [error, setError] = useState("");
  const wall = DRAMAS.filter((d) => !d.size || d.size[0] > 600).slice(0, 24);
  const submit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const email = form.email.value.trim();
    const problem = !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? t("Masukkan email yang valid, misalnya nama@email.com.")
      : form.password.value.length < 6 ? t("Kata sandi minimal 6 karakter.")
      : "";
    setError(problem);
    if (!problem) login(email);
  };
  return (
    <div className="auth">
      <div className="auth-wall" aria-hidden="true">{wall.map((d) => <span key={d.id} className="art" style={art(d)} />)}</div>
      <form className="auth-card liquid" noValidate onSubmit={submit}>
        <div className="auth-top">
          <img className="auth-logo" src="img/dramachi-logo.png?v=2" alt="DramaChi" width="640" height="640" />
          <button className="lang-pill glass" type="button" aria-label={t("Bahasa aplikasi")} onClick={() => openSheet({ type: "lang" })}>
            <Icon.globe /><span>{LANGS.find((l) => l.id === settings.lang).short}</span>
          </button>
        </div>
        <h1>{t("Masuk ke DramaChi")}</h1>
        <p className="auth-lead">{t("Simpan riwayat tontonan dan Daftarku di semua perangkatmu.")}</p>
        <label className="field"><span>{t("Email")}</span>
          <input type="email" name="email" autoComplete="email" inputMode="email" placeholder={t("nama@email.com")} required />
        </label>
        <label className="field"><span>{t("Kata sandi")}</span>
          <input type="password" name="password" autoComplete="current-password" placeholder={t("Minimal 6 karakter")} required />
        </label>
        <p className="form-error" role="alert" hidden={!error}>{error}</p>
        <button className="btn btn-gold" type="submit">{t("Masuk")}</button>
        <button className="btn btn-line" type="button" onClick={continueAsGuest}>{t("Lanjut tanpa akun")}</button>
      </form>
    </div>
  );
}

function ToggleRow({ k, label, hint }) {
  const { settings } = useStore();
  const on = !!settings[k];
  return (
    <li className="set-row">
      <span><b>{t(label)}</b><small>{t(hint)}</small></span>
      <button className="switch" type="button" role="switch" aria-checked={on} aria-label={t(label)} onClick={() => setSetting(k, !on)}><i /></button>
    </li>
  );
}

const untilText = (vip, lang) => new Date(vip).toLocaleDateString(LOCALE[lang], { day: "numeric", month: "long", year: "numeric" });

export function Profile() {
  const { user: u, vip, settings, saved, continue: cont } = useStore();
  const done = cont.reduce((n, c) => n + c.ep - 1, 0);
  const lang = LANGS.find((l) => l.id === settings.lang);
  const until = vip ? untilText(vip, settings.lang) : "";
  return (
    <div className="page profile">
      <div className="profile-head">
        <span className="monogram" aria-hidden="true">{initial(u.name)}</span>
        <div>
          <h1>{u.name}{vip ? <> <span className="vip-tag"><Icon.crown />VIP</span></> : null}</h1>
          <p>{u.guest ? t("Riwayatmu hanya tersimpan di perangkat ini.") : u.email}</p>
        </div>
        {u.guest && <a className="btn btn-gold" href="#/login">{t("Masuk atau daftar")}</a>}
      </div>
      <a className="vip-banner compact" href="#/vip">
        <span className="vip-crown"><Icon.crown /></span>
        <span><b>{vip ? t("VIP aktif sampai {date}", { date: until }) : t("Coba DramaChi VIP")}</b><small>{vip ? t("Tanpa iklan, 1080p/4K, episode baru lebih dulu.") : t("Tanpa iklan, 1080p/4K, semua episode terbuka.")}</small></span>
        <span className="set-value">{vip ? t("Kelola") : t("Lihat")}</span>
      </a>
      <Stagger as="ul" className="stats" itemsKey="stats">
        <li><b>{cont.length}</b><span>{t("Sedang ditonton")}</span></li>
        <li><b>{saved.size}</b><span>{t("Di Daftarku")}</span></li>
        <li><b>{done}</b><span>{t("Episode selesai")}</span></li>
      </Stagger>
      <ContinueSection title={t("Riwayat tontonan")} />
      <section className="section settings">
        <div className="section-head"><h3>{t("Pengaturan")}</h3></div>
        <Stagger as="ul" className="set-group" itemsKey="settings">
          <li className="set-row">
            <span><b>{t("Bahasa aplikasi")}</b><small>{t("Menu, tombol, dan label")}</small></span>
            <button className="set-value" type="button" onClick={() => openSheet({ type: "lang" })}>{lang.label}</button>
          </li>
          <li className="set-row"><span><b>{t("Bahasa subtitle")}</b><small>{t("Berlaku untuk semua drama")}</small></span><em>Indonesia</em></li>
          <li className="set-row">
            <span><b>{t("Kualitas video")}</b><small>{vip ? t("Ketuk untuk mengganti") : t("1080p dan 4K khusus VIP")}</small></span>
            <button className="set-value" type="button" onClick={cycleQuality}>{t(settings.quality)}</button>
          </li>
          <ToggleRow k="autoplay" label="Putar episode berikutnya" hint="Langsung lanjut saat episode selesai" />
          <ToggleRow k="danmaku" label="Komentar per adegan" hint="Tampilkan reaksi penonton di layar saat menonton" />
          <ToggleRow k="hideSpoilers" label="Sembunyikan spoiler" hint="Komentar bertanda spoiler diburamkan" />
          <ToggleRow k="notify" label="Kabari episode baru" hint="Untuk drama di Daftarku" />
        </Stagger>
        {!u.guest && <button className="logout" type="button" onClick={logout}>{t("Keluar")}</button>}
      </section>
    </div>
  );
}
