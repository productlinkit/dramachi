// Help centre: FAQ, terms, privacy and a contact form. One URL per tab: #/bantuan/{faq,syarat,privasi,kontak}.
import { useState } from "react";
import { useStore } from "../store.js";
import { t } from "../i18n.js";
import { CONTACT_TOPICS, FAQ, LEGAL_UPDATED, PRIVACY, TERMS } from "../data/help.js";
import { BackLink } from "../components/common.jsx";

const TABS = [["faq", "FAQ"], ["syarat", "Syarat & Ketentuan"], ["privasi", "Kebijakan Privasi"], ["kontak", "Hubungi kami"]];

function Faq() {
  const { settings } = useStore();
  const list = FAQ[settings.lang] || FAQ.id;
  return (
    <div className="faq">
      {list.map(([q, a], i) => (
        <details key={q} className="faq-item" open={i === 0}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}

// Legal text binds in Indonesian; readers in other languages are told so, and the article is marked lang="id".
function Legal({ title, sections }) {
  const { settings } = useStore();
  return (
    <>
      <p className="legal-draft" role="note">{t("Draf untuk prototipe. Perlu ditinjau tim legal sebelum rilis.")}</p>
      {settings.lang !== "id" && <p className="legal-lang">{t("Dokumen ini hanya tersedia dalam Bahasa Indonesia, versi yang berlaku secara hukum.")}</p>}
      <article className="legal" lang="id">
        <h2>{title}</h2>
        <p className="legal-updated">Terakhir diperbarui {LEGAL_UPDATED}</p>
        <ol>
          {sections.map(([h, body]) => <li key={h}><h3>{h}</h3><p>{body}</p></li>)}
        </ol>
      </article>
    </>
  );
}

function Contact() {
  const [sent, setSent] = useState("");
  const [errors, setErrors] = useState({});
  const submit = (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    const reach = f.reach.value.trim();
    const next = {
      reach: /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(reach) || /^(\+?62|0)8\d{8,11}$/.test(reach.replace(/[\s-]/g, "")) ? "" : t("Tulis email atau nomor HP yang bisa kami hubungi."),
      message: f.message.value.trim().length >= 10 ? "" : t("Ceritakan masalahnya, minimal 10 karakter."),
    };
    setErrors(next);
    const bad = Object.keys(next).find((k) => next[k]);
    if (bad) { f[bad].focus(); return; }
    setSent(reach);
  };
  if (sent) {
    return (
      <div className="auth-sent contact-sent" role="status">
        <p>{t("Pesanmu terkirim. Kami balas ke {c} dalam 1×24 jam.", { c: sent })}</p>
        <button className="btn btn-line" type="button" onClick={() => setSent("")}>{t("Kirim pesan lain")}</button>
      </div>
    );
  }
  return (
    <form className="contact" noValidate onSubmit={submit}>
      <p className="field-hint">{t("Layanan pelanggan setiap hari, pukul 08.00–22.00 WIB.")}</p>
      <div className="field">
        <label htmlFor="ct-topic">{t("Topik")}</label>
        <select id="ct-topic" name="topic">{CONTACT_TOPICS.map((x) => <option key={x} value={x}>{t(x)}</option>)}</select>
      </div>
      <div className="field">
        <label htmlFor="ct-reach">{t("Email atau nomor HP")}</label>
        <input id="ct-reach" name="reach" autoComplete="email" aria-invalid={!!errors.reach} aria-describedby={errors.reach ? "ct-reach-help" : undefined} />
        {errors.reach && <small id="ct-reach-help" className="field-error" role="alert">{errors.reach}</small>}
      </div>
      <div className="field">
        <label htmlFor="ct-msg">{t("Pesan")}</label>
        <textarea id="ct-msg" name="message" rows={5} aria-invalid={!!errors.message} aria-describedby="ct-msg-help"
          placeholder={t("Misalnya: pulsa terpotong jam 20.15 tapi Ep 12 masih terkunci.")} />
        <small id="ct-msg-help" className={errors.message ? "field-error" : "field-hint"} role={errors.message ? "alert" : undefined}>
          {errors.message || t("Untuk masalah pembayaran, sertakan nomor HP dan waktu transaksi.")}
        </small>
      </div>
      <button className="btn btn-gold" type="submit">{t("Kirim pesan")}</button>
    </form>
  );
}

export default function Help({ tab: raw }) {
  const tab = TABS.some(([k]) => k === raw) ? raw : "faq";
  return (
    <div className="page help">
      <BackLink />
      <h1 className="page-title">{t("Bantuan")}</h1>
      <nav className="help-tabs" aria-label={t("Bagian bantuan")}>
        {TABS.map(([k, label]) => <a key={k} href={k === "faq" ? "#/bantuan" : `#/bantuan/${k}`} aria-current={tab === k ? "page" : undefined}>{t(label)}</a>)}
      </nav>
      <div className="help-body">
        {tab === "faq" && <Faq />}
        {tab === "syarat" && <Legal title="Syarat & Ketentuan" sections={TERMS} />}
        {tab === "privasi" && <Legal title="Kebijakan Privasi" sections={PRIVACY} />}
        {tab === "kontak" && <Contact />}
      </div>
    </div>
  );
}
