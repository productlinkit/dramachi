import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useStore } from "../store.js";
import { t } from "../i18n.js";
import { FREE_EPS, epCoins } from "../data/catalog.js";
import {
  PAGE, access, aired, art, episodeArt, durationText, episodeSeconds, faceArt, fmtTime, fmtViews, isOngoing, picks,
  rangeStart, rating, dec, resumeOf, scheduleText, statusText, tropeLabel, views,
} from "../lib/logic.js";
import { openPlayer, openSheet, toast } from "../lib/actions.jsx";
import { setState } from "../store.js";
import { go } from "../lib/actions.jsx";
import { visible } from "../lib/motion.js";
import { Icon } from "../components/Icon.jsx";
import { BackLink, CommentPreview, PosterCard, PriceCard, RailSection, SaveButton, Stagger, Tags } from "../components/common.jsx";

// Episode tile press: play, or explain why it can't play yet.
function pressEpisode(d, n, fromEl) {
  const gate = access(d, n);
  if (gate === "locked") { openSheet({ type: "price", id: d.id, n }); return; }
  if (gate === "early") { toast(<><span>{t("Episode {n} sudah bisa ditonton VIP", { n })}</span><a href="#/vip">{t("Lihat VIP")}</a></>); return; }
  if (gate === "soon") { toast(<span>{t("Episode {n} belum tayang", { n })}. {scheduleText(d)}.</span>); return; }
  const resume = resumeOf(d);
  openPlayer(d, n, { t: resume && resume.ep === n ? resume.t : 0, from: fromEl });
}

function EpisodeRanges({ d, start, onPick }) {
  const ref = useRef(null);
  const lens = useRef(null);
  const first = useRef(true);
  useLayoutEffect(() => {
    const b = ref.current?.querySelector('[aria-pressed="true"]');
    const l = lens.current;
    if (!b || !l) return;
    if (first.current) l.classList.add("instant");
    l.style.width = `${b.offsetWidth}px`;
    l.style.height = `${b.offsetHeight}px`;
    l.style.transform = `translate(${b.offsetLeft}px, ${b.offsetTop}px)`;
    if (first.current) requestAnimationFrame(() => requestAnimationFrame(() => l.classList.remove("instant")));
    first.current = false;
  });
  if (d.eps <= PAGE) return null;
  const starts = Array.from({ length: Math.ceil(d.eps / PAGE) }, (_, i) => i * PAGE + 1);
  return (
    <div className="ep-ranges has-lens" role="group" aria-label={t("Rentang episode")} ref={ref}>
      <span className="pill-lens" aria-hidden="true" ref={lens} />
      {starts.map((s) => (
        <button key={s} type="button" data-range={s} aria-pressed={s === start} onClick={() => onPick(s)}>{s}–{Math.min(s + PAGE - 1, d.eps)}</button>
      ))}
    </div>
  );
}

function EpisodeTiles({ d, current, start }) {
  const { vip, owned } = useStore();
  const resume = resumeOf(d);
  const end = Math.min(start + PAGE - 1, d.eps);
  const tiles = [];
  for (let n = start; n <= end; n++) {
    const gate = access(d, n);
    const status = gate === "open" ? (n < current ? "watched" : n === current ? "current" : "") : gate;
    const label = status === "watched" ? t("sudah ditonton")
      : status === "current" ? t("lanjutkan")
      : status === "locked" ? t("terkunci, {c} koin", { c: epCoins(d) })
      : status === "early" ? t("khusus VIP lebih dulu")
      : status === "soon" ? t("belum tayang")
      : durationText(episodeSeconds(d, n));
    const pct = status === "current" && resume ? Math.max(4, Math.round((resume.t / episodeSeconds(d, n)) * 100)) : 0;
    const isFree = n <= FREE_EPS && !vip && !owned.has(d.id) && status !== "watched" && status !== "current";
    tiles.push(
      <li key={n}>
        {/* The accessible name comes from the visible number and "Gratis" plus hidden words around them,
            so what a voice-control user sees is exactly what they can say. */}
        <button className={`ep-tile art ${status}`} type="button" style={episodeArt(d, n)}
          aria-disabled={status === "soon" || undefined} onClick={(e) => pressEpisode(d, n, e.currentTarget)}>
          <span className="visually-hidden">{t("Episode")} </span>
          <span className="ep-num">{n}</span>
          <span className="visually-hidden">{isFree ? " " : ", "}</span>
          {isFree && <span className="ep-free">{t("Gratis")}</span>}
          <span className="visually-hidden">{isFree ? ", " : ""}{label}</span>
          {status === "current" && <span className="play glass" aria-hidden="true"><Icon.play /></span>}
          {status === "locked" && <span className="ep-lock" aria-hidden="true"><Icon.coin /><b>{epCoins(d)}</b></span>}
          {status === "early" && <span className="ep-flag vip" aria-hidden="true">VIP</span>}
          {status === "soon" && <span className="ep-flag" aria-hidden="true">{t("Segera")}</span>}
          {status === "watched" && <span className="progress"><i style={{ width: "100%" }} /></span>}
          {pct ? <span className="progress"><i style={{ width: `${pct}%` }} /></span> : null}
        </button>
      </li>
    );
  }
  return <Stagger as="ol" className="ep-list" itemsKey={`${d.id}${start}`} data-slot="eps">{tiles}</Stagger>;
}

export default function Detail({ d }) {
  const { vip } = useStore();
  const resume = resumeOf(d);
  const current = resume ? resume.ep : 1;
  const [start, setStart] = useState(rangeStart(current));
  // A new drama, or progress saved from the player, moves the page to the current episode range.
  useEffect(() => { setStart(rangeStart(current)); }, [d.id, current]);

  const more = picks(36).map((p) => p.d).filter((x) => x.id !== d.id && (x.genre === d.genre || x.tropes.some((k) => d.tropes.includes(k)))).slice(0, 10);
  // Covers cut from the contact sheet are ~300px wide; show them as a card instead of stretching them.
  const lowres = d.size && d.size[0] < 600 ? " lowres" : "";
  const label = resume ? (resume.t ? t("Lanjut Ep {n} dari {time}", { n: current, time: fmtTime(resume.t) }) : t("Lanjut episode {n}", { n: current })) : t("Tonton episode 1");

  const playCurrent = (e) => {
    e.preventDefault();
    const from = [document.querySelector(".detail-poster"), document.querySelector(".detail-hero .hero-art")].find(visible);
    pressEpisode(d, current, from);
  };
  const tropeLink = (x) => { setState({ trope: x, genre: "all", status: "all" }); go("#/explore"); };

  return (
    <>
      <BackLink />
      <section className={`detail-hero${lowres}`}>
        <div className="hero-art art" style={art(d)} />
      </section>
      <div className={`detail-wrap${lowres}`}>
        <div className="detail-poster art" style={art(d)} aria-hidden="true" />
        <div className="detail-body">
          <Tags d={d} extra={[t("Sub Indonesia")]} />
          <h1>{d.title}</h1>
          <p className="detail-cn" lang="zh-Hans">{d.cn}</p>
          <p className={`status-line ${isOngoing(d) ? "live" : "done"}`}><i aria-hidden="true" />{statusText(d)}{isOngoing(d) ? ` · ${scheduleText(d)}` : ` · ${t("Bisa ditonton sampai habis tanpa menunggu")}`}</p>
          <div className="trope-tags">{d.tropes.map((x) => <button key={x} type="button" className="trope-tag" onClick={() => tropeLink(x)}>#{tropeLabel(x)}</button>)}</div>
          <p className="synopsis">{d.synopsis}</p>
          <p className="rating-line">★ {dec(rating(d))} · {fmtViews(views(d))}</p>
          <div className="sticky-cta glass">
            <a className="btn btn-gold" href={`#/d/${d.id}`} onClick={playCurrent}><Icon.play />{label}</a>
            <SaveButton d={d} />
            <button className="btn btn-glass glass" type="button" aria-label={t("Simpan ke playlist")} onClick={() => openSheet({ type: "playlist", id: d.id })}><Icon.addList /></button>
          </div>
          {resume && current > 1 && (
            <button className="recap-btn" type="button" onClick={(e) => openPlayer(d, current, { t: resume.t, recap: true, from: e.currentTarget })}>
              <Icon.recap /><span><b>{t("Ringkasan 30 detik")}</b><small>{t("Ingat lagi cerita sampai Ep {n}, tanpa spoiler", { n: current - 1 })}</small></span>
            </button>
          )}
          <div data-slot="price"><PriceCard d={d} /></div>
          <section className="section flush">
            <div className="section-head flush"><h2>{t("Pemain")}</h2></div>
            <Stagger className="cast" itemsKey={d.id} tabIndex={0} role="region" aria-label={t("Pemain")}>
              {d.cast.map(([f, name, role]) => (
                <figure key={name}>
                  <div className="art" style={faceArt(d, f)} />
                  <figcaption>{name}<span>{role}</span></figcaption>
                </figure>
              ))}
            </Stagger>
          </section>
          <CommentPreview d={d} />
        </div>
        <aside className="detail-side section">
          <div className="ep-head"><h2>{t("Episode")}</h2><span>{resume ? t("{a} dari {n} sudah ditonton", { a: current - 1, n: d.eps }) : t("{n} episode", { n: d.eps })}</span></div>
          {isOngoing(d) && <p className="ep-note">{scheduleText(d)}. {vip ? t("Sebagai VIP kamu bisa menonton Ep {n} lebih dulu.", { n: aired(d) + 1 }) : t("VIP bisa menonton Ep {n} lebih dulu.", { n: aired(d) + 1 })}</p>}
          <EpisodeRanges d={d} start={start} onPick={setStart} />
          <EpisodeTiles d={d} current={current} start={start} />
        </aside>
      </div>
      <RailSection title={t("Mungkin kamu suka")} itemsKey={more.map((x) => x.id).join()}>
        {more.map((x) => <PosterCard key={x.id} d={x} />)}
      </RailSection>
    </>
  );
}
