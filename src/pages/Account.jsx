// Profile and settings. Sign-in screens live in Auth.jsx.
import { useStore } from "../store.js";
import { LANGS, LOCALE, t } from "../i18n.js";
import { initial } from "../lib/logic.js";
import { cycleQuality, logout, openSheet, setSetting } from "../lib/actions.jsx";
import { Icon } from "../components/Icon.jsx";
import { maskPhone } from "../components/Checkout.jsx";
import { ContinueSection, Stagger } from "../components/common.jsx";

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
  const { user: u, vip, settings, saved, continue: cont, coins, playlists } = useStore();
  const done = cont.reduce((n, c) => n + c.ep - 1, 0);
  const lang = LANGS.find((l) => l.id === settings.lang);
  const until = vip ? untilText(vip, settings.lang) : "";
  return (
    <div className="page profile">
      <div className="profile-head">
        <span className="monogram" aria-hidden="true">{initial(u.name)}</span>
        <div>
          <h1>{u.name}{vip ? <> <span className="vip-tag"><Icon.crown />VIP</span></> : null}</h1>
          <p>{u.guest ? t("Riwayatmu hanya tersimpan di perangkat ini.") : u.email || (u.phone && maskPhone(u.phone))}</p>
        </div>
        {u.guest && <a className="btn btn-gold" href="#/login">{t("Masuk atau daftar")}</a>}
      </div>
      <a className="vip-banner compact" href="#/vip">
        <span className="vip-crown"><Icon.crown /></span>
        <span><b>{vip ? t("VIP aktif sampai {date}", { date: until }) : t("Coba DramaChi VIP")}</b><small>{vip ? t("Tanpa iklan, 1080p/4K, episode baru lebih dulu.") : t("Tanpa iklan, 1080p/4K, semua episode terbuka.")}</small></span>
        <span className="set-value">{vip ? t("Kelola") : t("Lihat")}</span>
      </a>
      <div className="wallet-row liquid">
        <span className="vip-crown" aria-hidden="true"><Icon.coin /></span>
        <span><small>{t("Saldo koin")}</small><b>{t("{c} koin", { c: coins })}</b></span>
        <button className="btn btn-sm btn-line" type="button" onClick={() => openSheet({ type: "coins" })}>{t("Isi koin")}</button>
      </div>
      {u.guest && (
        <div className="guest-sync liquid">
          <b>{t("Simpan progresmu ke akun")}</b>
          <p>{t("Saat kamu masuk, semua ini ikut pindah ke akunmu dan bisa dibuka di perangkat lain.")}</p>
          <ul>
            <li>{t("{n} tontonan", { n: cont.length })}</li>
            <li>{t("{n} di Daftarku", { n: saved.size })}</li>
            <li>{t("{n} playlist", { n: playlists.length })}</li>
            {coins > 0 && <li>{t("{c} koin", { c: coins })}</li>}
          </ul>
          <a className="btn btn-sm btn-gold" href="#/login">{t("Masuk dan pindahkan")}</a>
        </div>
      )}
      <Stagger as="ul" className="stats" itemsKey="stats">
        <li><b>{cont.length}</b><span>{t("Sedang ditonton")}</span></li>
        <li><b>{saved.size}</b><span>{t("Di Daftarku")}</span></li>
        <li><b>{done}</b><span>{t("Episode selesai")}</span></li>
      </Stagger>
      <ContinueSection title={t("Riwayat tontonan")} />
      <section className="section settings">
        <div className="section-head"><h2>{t("Pengaturan")}</h2></div>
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
          <ToggleRow k="ifTimer" label="Batas waktu di film interaktif" hint="12 detik untuk memilih, lalu cerita memilih sendiri" />
          <ToggleRow k="notify"label="Kabari episode baru" hint="Untuk drama di Daftarku" />
        </Stagger>
        {!u.guest && <button className="logout" type="button" onClick={logout}>{t("Keluar")}</button>}
      </section>
    </div>
  );
}
