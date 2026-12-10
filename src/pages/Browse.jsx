// Explore, Search, Daftarku (My List) and a single playlist.
import { useEffect, useRef } from "react";
import { setState, useStore } from "../store.js";
import { t } from "../i18n.js";
import { DRAMAS, GENRES, byId } from "../data/catalog.js";
import { art, filtered, statusText } from "../lib/logic.js";
import { deletePlaylist, openSheet, removeFromPlaylist } from "../lib/actions.jsx";
import { Icon } from "../components/Icon.jsx";
import { BackLink, ChipGroup, Grid, PlaylistCover, Stagger } from "../components/common.jsx";
import { TropeChips } from "./Home.jsx";

export function Explore() {
  const { genre, status, trope } = useStore();
  const list = filtered();
  const active = [genre, status, trope].filter((v) => v !== "all").length;
  const reset = () => {
    setState({ genre: "all", status: "all", trope: "all" });
    requestAnimationFrame(() => document.querySelector(".trope-chips [aria-pressed='true'], .trope-chips button")?.focus({ preventScroll: true }));
  };
  return (
    <div className="page">
      <h1 className="page-title">{t("Jelajah")}</h1>
      <p className="filter-label">{t("Trope")}</p>
      <TropeChips />
      <p className="filter-label">{t("Genre")}</p>
      <ChipGroup label={t("Filter genre")} value={genre} onChange={(v) => setState({ genre: v })}
        options={GENRES.map((g) => ({ value: g.id, label: t(g.label), cn: g.cn }))} />
      <p className="filter-label">{t("Status tayang")}</p>
      <ChipGroup className="status-chips" label={t("Filter status tayang")} value={status} onChange={(v) => setState({ status: v })}
        options={[["all", "Semua status"], ["done", "Sudah tamat"], ["live", "Masih berjalan"]].map(([value, label]) => ({ value, label: t(label) }))} />
      <div className="result-bar">
        <p className="result-count" aria-live="polite">{t("{n} drama", { n: list.length })}</p>
        {active > 0 && list.length > 0 && <button className="link-btn" type="button" onClick={reset}>{t("Reset filter ({n})", { n: active })}</button>}
      </div>
      <div data-slot="grid"><Grid list={list} empty={t("Belum ada drama yang cocok dengan filter ini.")}
        action={<button className="btn btn-gold" type="button" onClick={reset}>{t("Reset filter")}</button>} /></div>
    </div>
  );
}

export function Search() {
  const { query } = useStore();
  const clear = () => { setState({ query: "" }); input.current?.focus(); };
  const input = useRef(null);
  useEffect(() => { input.current?.focus(); }, []);
  return (
    <div className="page">
      <h1 className="page-title">{t("Cari")}</h1>
      <label className="search glass">
        <Icon.search />
        <span className="visually-hidden">{t("Judul, nama pemain, trope, atau huruf Mandarin")}</span>
        <input ref={input} type="search" value={query} onChange={(e) => setState({ query: e.target.value })}
          placeholder={t("Judul, pemain, trope, atau 北京")} autoComplete="off" />
      </label>
      <div data-slot="grid"><Grid list={filtered({ byGenre: false })} empty={t("Tidak ada drama yang cocok. Coba judul lain atau nama pemain.")}
        action={<button className="btn btn-line" type="button" onClick={clear}>{t("Hapus pencarian")}</button>} /></div>
    </div>
  );
}

function PlaylistsBlock() {
  const { playlists } = useStore();
  return (
    <section className="section">
      <div className="section-head"><h2>{t("Playlist")}</h2><button className="link-btn" type="button" onClick={() => openSheet({ type: "newPlaylist" })}>{t("Buat playlist")}</button></div>
      <Stagger as="ul" className="pl-grid" itemsKey={playlists.length}>
        {playlists.map((p) => (
          <li key={p.id}><a className="pl-card" href={`#/playlist/${p.id}`}><PlaylistCover p={p} /><b>{p.name}</b><small>{t("{n} drama", { n: p.items.length })}</small></a></li>
        ))}
        <li><button className="pl-card pl-add" type="button" onClick={() => openSheet({ type: "newPlaylist" })}><span className="pl-cover empty"><Icon.plus /></span><b>{t("Playlist baru")}</b><small>{t("Kumpulkan drama favoritmu")}</small></button></li>
      </Stagger>
    </section>
  );
}

export function MyList() {
  const { saved } = useStore();
  const list = DRAMAS.filter((d) => saved.has(d.id));
  return (
    <div className="page">
      <h1 className="page-title">{t("Daftarku")}</h1>
      <PlaylistsBlock />
      <section className="section">
        <div className="section-head"><h2>{t("Disimpan")}</h2><span className="section-note">{t("{n} drama", { n: list.length })}</span></div>
        {list.length ? <Grid list={list} /> : (
          <div className="empty-state">
            <p>{t("Daftarmu masih kosong. Tekan ikon simpan di halaman drama untuk menaruhnya di sini.")}</p>
            <a className="btn btn-gold" href="#/explore">{t("Jelajah drama")}</a>
          </div>
        )}
      </section>
    </div>
  );
}

export function PlaylistPage({ p }) {
  useStore();
  const list = p.items.map(byId).filter(Boolean);
  const total = list.reduce((s, d) => s + d.eps, 0);
  return (
    <div className="page">
      <BackLink href="#/list" label={t("Kembali ke Daftarku")} />
      <div className="pl-head">
        <PlaylistCover p={p} size="big" />
        <div>
          <span className="if-kicker">{t("Playlist")}</span>
          <h1 className="page-title">{p.name}</h1>
          <p>{t("{n} drama, {e} episode", { n: list.length, e: total })}</p>
          <div className="actions">
            {list.length > 0 && <a className="btn btn-gold" href={`#/d/${list[0].id}`}><Icon.play />{t("Mulai dari awal")}</a>}
            <button className="btn btn-line" type="button" onClick={() => deletePlaylist(p.id)}>{t("Hapus playlist")}</button>
          </div>
        </div>
      </div>
      {list.length ? (
        <Stagger as="ol" className="pl-items" itemsKey={list.map((d) => d.id).join()}>
          {list.map((d, i) => (
            <li key={d.id}>
              <span className="pl-idx">{i + 1}</span>
              <a className="pl-item" href={`#/d/${d.id}`}><span className="art" style={art(d)} /><span><b>{d.title}</b><small>{statusText(d)}</small></span></a>
              <button className="icon-btn" type="button" onClick={() => removeFromPlaylist(p.id, d.id)} aria-label={t("Hapus {title} dari playlist", { title: d.title })}><Icon.close /></button>
            </li>
          ))}
        </Stagger>
      ) : (
        <div className="empty-state">
          <p>{t("Playlist ini masih kosong. Buka halaman drama dan tekan tombol playlist untuk menambahkannya.")}</p>
          <a className="btn btn-gold" href="#/explore">{t("Jelajah drama")}</a>
        </div>
      )}
    </div>
  );
}
