// "Satu Malam di Bund": the viewer picks each turn; a 12-second timer picks for them if they wait.
// The timer can be switched off (WCAG 2.2.1), before the story or mid-scene.
import { useEffect, useRef, useState } from "react";
import { useStore } from "../store.js";
import { t } from "../i18n.js";
import { STORY, CHOICE_SECONDS } from "../data/catalog.js";
import { stillArt } from "../lib/logic.js";
import { addEnding, setSetting, toast } from "../lib/actions.jsx";
import { Icon } from "../components/Icon.jsx";
import { BackLink, Stagger } from "../components/common.jsx";

function TimerSwitch() {
  const { settings } = useStore();
  const on = settings.ifTimer !== false;
  return (
    <div className="if-timer-row">
      <span id="if-timer-label">{t("Batas waktu memilih ({s} detik)", { s: CHOICE_SECONDS })}</span>
      <button className="switch" type="button" role="switch" aria-checked={on} aria-labelledby="if-timer-label" onClick={() => setSetting("ifTimer", !on)}><i /></button>
    </div>
  );
}

function Intro({ onStart }) {
  const { settings } = useStore();
  const timed = settings.ifTimer !== false;
  return (
    <>
      <div className="if-scene art" style={stillArt(STORY.scenes.s1.still)} />
      <div className="if-card liquid">
        <span className="if-kicker"><Icon.branch />{t("Film interaktif pertama di DramaChi")}</span>
        <h1>{t(STORY.title)} <span lang="zh-Hans">{STORY.cn}</span></h1>
        <p>{t("Kamu adalah Qin Yue, penerjemah di Shanghai. Satu panggilan tengah malam membuka lagi cerita yang kamu kira sudah selesai. Setiap pilihan membawa ke adegan berbeda.")}</p>
        <p className="if-meta">{timed ? t("Waktu memilih {s} detik. Kalau habis, cerita memilih untukmu.", { s: CHOICE_SECONDS }) : t("Tanpa batas waktu. Pilih kapan pun kamu siap.")}</p>
        <TimerSwitch />
        <button className="btn btn-gold" type="button" onClick={onStart}><Icon.play />{t("Mulai cerita")}</button>
        <p className="if-note">{t("Pratinjau: adegan ditampilkan sebagai foto still.")}</p>
      </div>
    </>
  );
}

function Scene({ node, step, onChoose }) {
  const sc = STORY.scenes[node];
  const { settings } = useStore();
  const timed = settings.ifTimer !== false;
  const [chosen, setChosen] = useState(null);
  const first = useRef(null);
  useEffect(() => { first.current?.focus({ preventScroll: true }); }, []);
  // Time runs out: the first choice is taken. Switching the timer off cancels it at once.
  useEffect(() => {
    if (!timed) return;
    const id = setTimeout(() => {
      toast(<span>{t("Waktu habis, cerita memilih untukmu.")}</span>);
      pick(0);
    }, CHOICE_SECONDS * 1000);
    return () => clearTimeout(id);
  }, [timed]); // eslint-disable-line react-hooks/exhaustive-deps
  const taken = useRef(false); // a ref, so the timeout sees a choice made a moment earlier
  const pick = (i) => {
    if (taken.current) return;
    taken.current = true;
    setChosen(i);
    setTimeout(() => onChoose(sc.choices[i]), 360);
  };
  return (
    <>
      <div className="if-scene art" style={stillArt(sc.still)} />
      <div className="if-card liquid">
        <span className="if-kicker">{t("Adegan {n}", { n: step })}</span>
        <p className="if-line">{t(sc.text)}</p>
        {timed && (
          <div className="if-timer-wrap">
            <div className="if-timer" style={{ "--s": `${CHOICE_SECONDS}s` }} aria-hidden="true"><i /></div>
            <button className="link-btn" type="button" onClick={() => setSetting("ifTimer", false)}>{t("Matikan timer")}</button>
          </div>
        )}
        <p className="visually-hidden" aria-live="polite">{timed ? t("Kamu punya {s} detik untuk memilih.", { s: CHOICE_SECONDS }) : t("Timer mati. Pilih kapan pun kamu siap.")}</p>
        <div className="if-choices" role="group" aria-label={t("Pilih langkahmu")}>
          {sc.choices.map(([label], i) => (
            <button key={label} ref={i === 0 ? first : undefined} className={`if-choice${chosen === i ? " chosen" : ""}`} type="button"
              disabled={chosen !== null} onClick={() => pick(i)}>
              <span>{i ? "B" : "A"}</span>{t(label)}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

function Ending({ k, fresh, path, found, onRestart }) {
  const e = STORY.endings[k];
  return (
    <>
      <div className="if-scene art" style={stillArt(e.still)} />
      <div className="if-card liquid ending">
        <span className="if-kicker">{t("Ending")} · {t("{n} dari 4 ditemukan", { n: found })}{fresh && <> · <em>{t("Baru!")}</em></>}</span>
        <h1>{t(e.title)}</h1>
        <p>{t(e.text)}</p>
        {path.length > 0 && <ol className="if-path">{path.map((p, i) => <li key={i}>{i + 1}. {t(p)}</li>)}</ol>}
        <div className="actions"><button className="btn btn-gold" type="button" onClick={onRestart}>{t("Main lagi, pilih jalan lain")}</button></div>
      </div>
    </>
  );
}

export default function Interactive() {
  const { endings } = useStore();
  const [run, setRun] = useState({ node: null, path: [], fresh: false, key: 0 });
  const start = () => setRun((r) => ({ node: STORY.start, path: [], fresh: false, key: r.key + 1 }));
  const choose = ([label, next]) => {
    const path = [...run.path, label];
    if (STORY.endings[next]) {
      const fresh = !endings.has(next);
      addEnding(next);
      setRun((r) => ({ ...r, node: next, path, fresh }));
    } else setRun((r) => ({ ...r, node: next, path, key: r.key + 1 }));
  };
  const isEnd = run.node && STORY.endings[run.node];
  return (
    <div className="page if-page">
      <BackLink />
      <div className="if-stage" data-slot="if-stage">
        {!run.node ? <Intro onStart={start} />
          : isEnd ? <Ending k={run.node} fresh={run.fresh} path={run.path} found={endings.size} onRestart={start} />
          : <Scene key={run.key} node={run.node} step={run.path.length + 1} onChoose={choose} />}
      </div>
      <section className="section" data-slot="if-endings">
        <div className="section-head"><h2>{t("Koleksi ending")}</h2><span className="section-note">{t("{n} dari 4 ending ditemukan", { n: endings.size })}</span></div>
        <Stagger as="ul" className="if-endings" itemsKey={endings.size}>
          {Object.entries(STORY.endings).map(([k, e]) => {
            const got = endings.has(k);
            return (
              <li key={k} className={got ? "got" : ""}>
                <span className="art" style={got ? stillArt(e.still) : undefined}>{got ? null : <Icon.lock />}</span>
                <b>{got ? t(e.title) : "???"}</b><small>{got ? t("Ditemukan") : t("Belum ditemukan")}</small>
              </li>
            );
          })}
        </Stagger>
      </section>
    </div>
  );
}
