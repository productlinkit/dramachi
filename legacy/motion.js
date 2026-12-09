// DramaChi motion layer: page transitions, reveal, tilt, sliding pills, hero autoplay, save feedback, player.
// Uses globals from app.js and features.js (DRAMAS, byId, art, episodeArt, episodeMinutes, episodeRows, rangeStart, CONTINUE, state, icon, esc, t, access, priceSheet, sceneComments, recapLines, ...).
(() => {
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  const FINE = matchMedia("(hover: hover) and (pointer: fine)");
  const reduce = () => RM.matches;
  const main = document.getElementById("main");
  const body = document.body;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const visible = (el) => !!el && el.getClientRects().length > 0;
  const EASE = "cubic-bezier(.2,.8,.2,1)";
  const SPRING = "cubic-bezier(.3,1.35,.45,1)";
  const splashUp = () => !!document.querySelector(".splash:not(.done)");

  /* ---------- Toast ---------- */
  const toastEl = document.createElement("div");
  toastEl.className = "toast liquid";
  toastEl.setAttribute("role", "status");
  toastEl.setAttribute("aria-live", "polite");
  body.append(toastEl);
  let toastTimer;
  function toast(html) {
    toastEl.innerHTML = html;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2800);
  }

  /* ---------- Player interception (registered first so it can cancel navigation) ---------- */
  document.addEventListener("click", (e) => {
    if (!body.classList.contains("is-detail")) return;
    const tile = e.target.closest(".ep-tile");
    const cta = e.target.closest(".sticky-cta .btn-gold");
    if (!tile && !cta) return;
    e.preventDefault();
    const d = byId(location.hash.split("/")[2]);
    if (!d) return;
    const resume = CONTINUE.find((c) => c.id === d.id);
    const n = tile ? parseInt(tile.querySelector(".ep-num").textContent, 10) : (resume?.ep || 1);
    const gate = access(d, n);
    if (gate === "locked") { priceSheet(d, n); return; }
    if (gate === "early") { toast(`<span>${t("Episode {n} sudah bisa ditonton VIP", { n })}</span><a href="#/vip">${t("Lihat VIP")}</a>`); return; }
    if (gate === "soon") { toast(`<span>${t("Episode {n} belum tayang", { n })}. ${scheduleText(d)}.</span>`); return; }
    const from = tile || [main.querySelector(".detail-poster"), main.querySelector(".detail-hero .hero-art")].find(visible);
    P.opener = tile || cta;
    openPlayer(d, n, from, { t: resume && resume.ep === n ? resume.t : 0 });
  }, true);

  /* ---------- Shared-element morph between poster and detail ---------- */
  let lastDetail = null;
  function clearMorph() {
    $$('[style*="view-transition-name"]').forEach((el) => {
      if (el.style.viewTransitionName === "morph") el.style.viewTransitionName = "";
    });
  }
  function sourceFor(a) {
    if (a.closest(".hero")) {
      const cover = main.querySelector(".hero-cover");
      return visible(cover) ? cover : main.querySelector(".hero .hero-art");
    }
    return a.querySelector(".poster, .art");
  }
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented) return;
    const a = e.target.closest('a[href^="#/d/"]');
    if (!a || !main.contains(a) || a.getAttribute("href") === location.hash) return;
    clearMorph();
    const src = sourceFor(a);
    if (src) src.style.viewTransitionName = "morph";
    lastDetail = a.getAttribute("href").slice(4);
  }, true);

  function afterRoute() {
    clearMorph();
    if (body.classList.contains("is-detail")) {
      const p = main.querySelector(".detail-poster");
      const target = visible(p) ? p : main.querySelector(".detail-hero .hero-art");
      if (target) target.style.viewTransitionName = "morph";
      lastDetail = location.hash.split("/")[2];
      return;
    }
    if (!lastDetail) return;
    const link = $$(`a[href="#/d/${lastDetail}"]`, main).find((a) => {
      const s = sourceFor(a);
      if (!visible(s)) return false;
      const r = s.getBoundingClientRect();
      return r.bottom > 0 && r.top < innerHeight;
    });
    if (link) sourceFor(link).style.viewTransitionName = "morph";
  }

  /* ---------- Staggered reveal ---------- */
  const STAGGER = ".rail, .grid, .cast, .ep-list, .stats, .set-group, .pl-grid, .vip-perks, .if-endings, .cm-list, .pl-items";
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    io.unobserve(en.target);
    reveal(en.target);
  }), { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });

  function reveal(el) {
    const show = () => el.classList.add("in");
    // rAF can stall (background tab, throttled frames); the timeout guarantees content never stays hidden.
    const go = () => { requestAnimationFrame(show); setTimeout(show, 400); };
    splashUp() ? setTimeout(go, 1700) : go();
  }
  function stagger(el) {
    if (reduce()) return;
    [...el.children].forEach((c, i) => c.style.setProperty("--i", Math.min(i, 10)));
    el.setAttribute("data-stagger", "");
    // A rail that holds the morph target must stay visible, or the poster lands in an empty slot.
    if (el.querySelector('[style*="morph"]')) { el.classList.add("in"); return; }
    el.classList.add("no-tr");
    el.classList.remove("in");
    void el.offsetWidth;
    el.classList.remove("no-tr");
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) reveal(el);
    else io.observe(el);
  }

  /* ---------- Sliding pill for chips and episode ranges ---------- */
  const LENS = ".chips, .ep-ranges";
  function placeLens(group, instant) {
    const l = group.querySelector(":scope > .pill-lens");
    const b = group.querySelector('[aria-pressed="true"]');
    if (!l || !b) return;
    if (instant) l.classList.add("instant");
    l.style.width = `${b.offsetWidth}px`;
    l.style.height = `${b.offsetHeight}px`;
    l.style.transform = `translate(${b.offsetLeft}px, ${b.offsetTop}px)`;
    if (instant) requestAnimationFrame(() => requestAnimationFrame(() => l.classList.remove("instant")));
  }
  function lens(group) {
    if (group.querySelector(":scope > .pill-lens")) return;
    const l = document.createElement("span");
    l.className = "pill-lens";
    l.setAttribute("aria-hidden", "true");
    group.prepend(l);
    group.classList.add("has-lens");
    placeLens(group, true);
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".chips > button, .ep-ranges > button");
    if (!b) return;
    requestAnimationFrame(() => {
      placeLens(b.parentElement);
      b.scrollIntoView({ inline: "nearest", block: "nearest", behavior: reduce() ? "auto" : "smooth" });
    });
  });

  /* ---------- Rails: arrows on desktop, drag with mouse ---------- */
  function railize(rail) {
    if (rail.dataset.railized) return;
    rail.dataset.railized = "1";

    const head = rail.parentElement && rail.parentElement.querySelector(":scope > .section-head");
    if (head && !head.querySelector(".rail-nav")) {
      const nav = document.createElement("div");
      nav.className = "rail-nav";
      nav.innerHTML = `<button class="icon-btn glass" type="button" data-dir="-1" aria-label="${t("Geser ke kiri")}">${icon.back}</button>
        <button class="icon-btn glass" type="button" data-dir="1" aria-label="${t("Geser ke kanan")}">${icon.back}</button>`;
      head.append(nav);
      nav.addEventListener("click", (e) => {
        const b = e.target.closest("[data-dir]");
        if (b) rail.scrollBy({ left: Number(b.dataset.dir) * rail.clientWidth * 0.85, behavior: reduce() ? "auto" : "smooth" });
      });
      const update = () => {
        nav.children[0].disabled = rail.scrollLeft < 4;
        nav.children[1].disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4;
      };
      rail.addEventListener("scroll", update, { passive: true });
      rail._update = update;
      requestAnimationFrame(update);
    }

    let drag = null;
    rail.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag = { x: e.clientX, left: rail.scrollLeft, moved: false, id: e.pointerId };
    });
    rail.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) < 6) return;
      if (!drag.moved) { drag.moved = true; rail.setPointerCapture(drag.id); rail.classList.add("dragging"); }
      rail.scrollLeft = drag.left - dx;
    });
    const end = () => {
      if (!drag) return;
      const moved = drag.moved;
      drag = null;
      rail.classList.remove("dragging");
      if (moved) { rail.dataset.justDragged = "1"; setTimeout(() => delete rail.dataset.justDragged, 60); }
    };
    rail.addEventListener("pointerup", end);
    rail.addEventListener("pointercancel", end);
    rail.addEventListener("click", (e) => { if (rail.dataset.justDragged) { e.preventDefault(); e.stopPropagation(); } }, true);
    rail.addEventListener("dragstart", (e) => e.preventDefault());
  }

  /* ---------- Enhance new content ---------- */
  function enhance(root) {
    if (!(root instanceof Element)) return;
    const pick = (sel) => (root.matches(sel) ? [root] : []).concat($$(sel, root));
    pick(STAGGER).forEach(stagger);
    pick(LENS).forEach(lens);
    pick(".rail").forEach(railize);
  }
  new MutationObserver((muts) => {
    const added = new Set();
    const targets = new Set();
    muts.forEach((m) => {
      if (m.target.matches && m.target.matches(STAGGER)) targets.add(m.target);
      m.addedNodes.forEach((n) => { if (n.nodeType === 1 && !n.classList.contains("ripple")) added.add(n); });
    });
    added.forEach(enhance);
    targets.forEach(stagger);
  }).observe(main, { childList: true, subtree: true });

  /* ---------- Ripple ---------- */
  document.addEventListener("pointerdown", (e) => {
    const b = e.target.closest(".btn, .chip, .icon-btn, .ep-ranges button, .set-value");
    if (!b || reduce() || b.disabled) return;
    const r = b.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 2.2;
    const s = document.createElement("span");
    s.className = "ripple";
    s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    b.append(s);
    s.addEventListener("animationend", () => s.remove());
  });

  /* ---------- Poster tilt ---------- */
  let tiltCard = null;
  function untilt() {
    if (!tiltCard) return;
    tiltCard.classList.remove("tilting");
    tiltCard = null;
  }
  main.addEventListener("pointermove", (e) => {
    if (!FINE.matches || reduce()) return;
    const card = e.target.closest(".poster-card, .rank-card, .continue-card");
    if (card !== tiltCard) untilt();
    if (!card || card.closest(".rail.dragging")) return;
    const img = card.querySelector(".poster, .art");
    const r = img.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    img.style.setProperty("--rx", `${((0.5 - y) * 10).toFixed(2)}deg`);
    img.style.setProperty("--ry", `${((x - 0.5) * 14).toFixed(2)}deg`);
    img.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
    img.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
    card.classList.add("tilting");
    tiltCard = card;
  });
  main.addEventListener("pointerleave", untilt);

  /* ---------- Hero: autoplay with progress, swipe, parallax ---------- */
  const HERO_MS = 7000;
  let heroP = 0;
  let heroLast = performance.now();
  function heroStep(dir) {
    const n = FEATURED.length;
    const i = (state.hero + dir + n) % n;
    const b = main.querySelector(`.hero [data-hero="${i}"]`);
    if (b) b.click();
  }
  function heroLoop(now) {
    const dt = now - heroLast;
    heroLast = now;
    const h = main.querySelector(".hero");
    if (h && !reduce() && !splashUp() && !P.el && document.visibilityState === "visible" && !h.matches(":hover, :focus-within")) {
      heroP += dt / HERO_MS;
      if (heroP >= 1) { heroP = 0; heroStep(1); }
      h.style.setProperty("--hp", heroP.toFixed(4));
    }
    requestAnimationFrame(heroLoop);
  }
  requestAnimationFrame(heroLoop);

  let swipe = null;
  main.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" || !e.target.closest(".hero") || e.target.closest("a, button")) return;
    swipe = { x: e.clientX, y: e.clientY };
  });
  main.addEventListener("pointerup", (e) => {
    if (!swipe) return;
    const dx = e.clientX - swipe.x;
    const dy = e.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) heroStep(dx < 0 ? 1 : -1);
  });
  main.addEventListener("pointercancel", () => { swipe = null; });

  main.addEventListener("pointermove", (e) => {
    if (!FINE.matches || reduce()) return;
    const h = e.target.closest(".hero");
    if (!h) return;
    const r = h.getBoundingClientRect();
    h.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    h.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  });

  /* ---------- Scroll: parallax variable and auto-hiding top bar ---------- */
  const topbar = document.querySelector(".topbar");
  let lastY = scrollY;
  let scrollQueued = false;
  addEventListener("scroll", () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      scrollQueued = false;
      const y = scrollY;
      document.documentElement.style.setProperty("--sy", Math.min(y, 1200).toFixed(0));
      if (y > lastY + 4 && y > 140) topbar.classList.add("hide");
      else if (y < lastY - 4 || y < 80) topbar.classList.remove("hide");
      lastY = y;
    });
  }, { passive: true });

  /* ---------- Save feedback ---------- */
  function burst(btn) {
    const r = btn.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const colors = ["#8FC9B5", "#D8B26A", "#C8483A", "#EDE6D6"];
    for (let i = 0; i < 12; i++) {
      const s = document.createElement("i");
      s.className = "spark";
      s.style.cssText = `left:${cx - 4}px;top:${cy - 4}px;background:${colors[i % 4]}`;
      body.append(s);
      const ang = (i / 12) * Math.PI * 2 + Math.random() * 0.4;
      const dist = 30 + Math.random() * 28;
      s.animate([
        { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1 },
        { transform: `translate(${Math.cos(ang) * dist}px,${Math.sin(ang) * dist}px) scale(.2) rotate(${Math.random() * 180}deg)`, opacity: 0 },
      ], { duration: 600 + Math.random() * 250, easing: EASE }).finished.then(() => s.remove());
    }
  }
  function flyToList(btn, d) {
    const target = $$('.dock-tabs [data-nav="list"], .topnav [data-nav="list"]').find(visible);
    if (!target) return;
    const a = btn.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    const g = document.createElement("div");
    g.className = "fly art";
    g.style.cssText = `${art(d)};left:${a.left + a.width / 2 - 20}px;top:${a.top + a.height / 2 - 30}px;width:40px;height:60px`;
    body.append(g);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    g.animate([
      { transform: "translate(0,0) scale(.6) rotate(0deg)", opacity: 0 },
      { transform: `translate(${dx * 0.35}px,${dy * 0.35 - 120}px) scale(1.1) rotate(-8deg)`, opacity: 1, offset: 0.4 },
      { transform: `translate(${dx}px,${dy}px) scale(.25) rotate(6deg)`, opacity: 0.5 },
    ], { duration: 820, easing: "cubic-bezier(.45,0,.3,1)" }).finished.then(() => {
      g.remove();
      target.animate([{ transform: "scale(1)" }, { transform: "scale(1.2)" }, { transform: "scale(1)" }], { duration: 450, easing: SPRING });
    });
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-save]");
    if (!b) return;
    const d = byId(b.dataset.save);
    const on = b.getAttribute("aria-pressed") === "true";
    if (!reduce()) {
      b.animate([{ transform: "scale(1)" }, { transform: "scale(1.25)" }, { transform: "scale(.92)" }, { transform: "scale(1)" }], { duration: 480, easing: "ease-out" });
      if (on) { burst(b); flyToList(b, d); }
    }
    toast(on
      ? `<span>${t("{title} disimpan ke Daftarku", { title: `<b>${esc(d.title)}</b>` })}</span><a href="#/list">${t("Lihat")}</a>`
      : `<span>${t("{title} dihapus dari Daftarku", { title: `<b>${esc(d.title)}</b>` })}</span>`);
  });

  /* ---------- Player ---------- */
  const PI = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="3.5" height="14" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="5" width="3.5" height="14" rx="1" fill="currentColor" stroke="none"/></svg>',
    back10: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/><text x="12.5" y="15.2" font-size="7" text-anchor="middle" fill="currentColor" stroke="none" font-family="sans-serif" font-weight="700">10</text></svg>',
    fwd10: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4.5v4h-4"/><text x="11.5" y="15.2" font-size="7" text-anchor="middle" fill="currentColor" stroke="none" font-family="sans-serif" font-weight="700">10</text></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5v14l9.5-7z" fill="currentColor" stroke="none"/><path d="M18 5v14"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    danmaku: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M7 12h13M4 17h8"/></svg>',
  };
  const P = { el: null };
  const fmt = (s) => { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  const AD_SECONDS = 6;
  const AD_SKIP_AFTER = 3;
  const RECAP_SECONDS = 30;
  const LANES = 4;

  function openPlayer(d, n, fromEl, opts = {}) {
    closePlayer(true);
    const resume = CONTINUE.find((c) => c.id === d.id);
    const dur = episodeMinutes(d, n) * 60;
    const startT = Math.min(dur - 5, Math.max(0, opts.t ?? (resume && resume.ep === n ? resume.t : 0)));
    const stale = resume && resume.ep === n && Date.now() - resume.at > 2 * DAY;
    Object.assign(P, {
      d, n, t: startT, dur, playing: false, last: performance.now(), sec: -1, cd: null, scrubbing: false,
      queue: [...(state.vip ? [] : ["ad"]), ...(n > 1 && (opts.recap || stale) ? ["recap"] : [])],
      phase: null, phaseTimer: null, waiting: null, lane: 0,
    });
    const el = document.createElement("div");
    el.className = "player";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", t("Pemutar {title}", { title: d.title }));
    el.innerHTML = `
      <div class="pl-bg art" style="${art(d)}" aria-hidden="true"></div>
      <div class="pl-frame">
        <div class="pl-video art" aria-hidden="true"></div>
        <div class="pl-shade" aria-hidden="true"></div>
        <div class="pl-danmaku" aria-hidden="true"></div>
        <header class="pl-top">
          <button class="icon-btn glass" type="button" data-pl="close" aria-label="${t("Tutup pemutar")}">${PI.close}</button>
          <div class="pl-title"><b>${esc(d.title)}</b><span data-pl-ep></span></div>
          <span class="pl-tag">${t("Pratinjau")}</span>
        </header>
        <button class="pl-big liquid" type="button" data-pl="toggle" aria-label="${t("Putar")}">${PI.play}</button>
        <p class="pl-note"></p>
        <div class="pl-upnext liquid" hidden></div>
        <div class="pl-pre" hidden></div>
        <form class="pl-compose liquid" hidden>
          <div class="pl-reacts" role="group" aria-label="${t("Reaksi cepat")}">${REACTIONS.map((r) => `<button type="button" data-pl="react" data-r="${r}">${r}</button>`).join("")}</div>
          <div class="pl-compose-row">
            <label class="visually-hidden" for="pl-comment">${t("Komentar")}</label>
            <input id="pl-comment" name="text" maxlength="40" autocomplete="off" required>
            <button class="btn btn-gold" type="submit">${t("Kirim")}</button>
          </div>
          <label class="pl-spoiler"><input type="checkbox" name="spoiler"> ${t("Tandai sebagai spoiler")}</label>
        </form>
        <div class="pl-controls liquid">
          <div class="pl-scrub" role="slider" tabindex="0" aria-label="${t("Posisi pemutaran")}" aria-valuemin="0">
            <div class="pl-track"><i class="pl-fill"></i><span class="pl-heat"></span><i class="pl-knob"></i></div>
            <span class="pl-hover" aria-hidden="true"></span>
          </div>
          <div class="pl-row">
            <span class="pl-time"></span>
            <div class="pl-btns">
              <button type="button" data-pl="back10" aria-label="${t("Mundur 10 detik")}">${PI.back10}</button>
              <button type="button" data-pl="toggle" aria-label="${t("Jeda")}">${PI.pause}</button>
              <button type="button" data-pl="fwd10" aria-label="${t("Maju 10 detik")}">${PI.fwd10}</button>
              <button type="button" data-pl="next" aria-label="${t("Episode berikutnya")}">${PI.next}</button>
            </div>
            <div class="pl-extra">
              <button type="button" data-pl="compose" aria-label="${t("Tulis komentar di detik ini")}" aria-expanded="false">${ICON2.chat}</button>
              <button type="button" data-pl="danmaku" aria-label="${t("Komentar di layar")}" aria-pressed="${state.settings.danmaku}">${PI.danmaku}</button>
              <div class="pl-q-wrap">
                <button class="pl-q" type="button" data-pl="quality" aria-haspopup="true" aria-expanded="false">${t(state.settings.quality)}</button>
                <ul class="pl-qmenu liquid" hidden>${QUALITIES.map((q) => `<li><button type="button" data-pl="set-q" data-q="${q}" aria-pressed="${state.settings.quality === q}">${t(q)}${VIP_QUALITIES.includes(q) && !state.vip ? `<span class="pl-vip">VIP</span>` : ""}</button></li>`).join("")}</ul>
              </div>
            </div>
          </div>
        </div>
      </div>`;
    body.append(el);
    body.classList.add("has-player");
    Object.assign(P, {
      el,
      frame: el.querySelector(".pl-frame"),
      video: el.querySelector(".pl-video"),
      fill: el.querySelector(".pl-fill"),
      knob: el.querySelector(".pl-knob"),
      track: el.querySelector(".pl-track"),
      heat: el.querySelector(".pl-heat"),
      scrub: el.querySelector(".pl-scrub"),
      hover: el.querySelector(".pl-hover"),
      time: el.querySelector(".pl-time"),
      epLabel: el.querySelector("[data-pl-ep]"),
      upnext: el.querySelector(".pl-upnext"),
      pre: el.querySelector(".pl-pre"),
      note: el.querySelector(".pl-note"),
      dm: el.querySelector(".pl-danmaku"),
      compose: el.querySelector(".pl-compose"),
    });
    paintEpisode();
    paint();
    bindPlayer(el);
    if (startT > 0) resumeNote(startT);

    if (!reduce()) {
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: EASE });
      if (fromEl && visible(fromEl)) {
        const a = fromEl.getBoundingClientRect();
        const b = P.frame.getBoundingClientRect();
        P.frame.animate([
          { transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`, borderRadius: "16px" },
          { transform: "none" },
        ], { duration: 620, easing: "cubic-bezier(.3,1.05,.4,1)" });
      }
    }
    el.querySelector('[data-pl="close"]').focus({ preventScroll: true });
    P.raf = requestAnimationFrame(loop);
    nextPhase();
  }

  function resumeNote(sec) {
    P.note.innerHTML = `${t("Dilanjutkan dari {time}", { time: fmt(sec) })} <button type="button" data-pl="restart">${t("Mulai dari awal")}</button>`;
    const note = P.note;
    setTimeout(() => { if (note.querySelector('[data-pl="restart"]')) note.textContent = ""; }, 7000);
  }

  /* Pre-roll: an ad for free accounts, then the recap when coming back after a break. */
  function nextPhase() {
    clearInterval(P.phaseTimer);
    const phase = P.queue.shift() || null;
    P.phase = phase;
    P.el.classList.toggle("pre", !!phase);
    if (!phase) {
      P.pre.hidden = true;
      P.pre.innerHTML = "";
      setPlaying(true);
      return;
    }
    setPlaying(false);
    P.pre.hidden = false;
    if (phase === "ad") {
      let left = AD_SECONDS;
      P.pre.innerHTML = `<div class="pl-ad">
        <span class="pl-ad-tag">${t("Iklan")} · <em>${left}</em></span>
        <div class="pl-ad-card"><b>${t("Ruang iklan sponsor")}</b><small>${t("Contoh iklan di prototipe")}</small></div>
        <div class="pl-ad-foot">
          <a class="pl-ad-vip" href="#/vip" data-act="go-vip">${ICON2.crown}${t("Tonton tanpa iklan dengan VIP")}</a>
          <button class="btn btn-line" type="button" data-pl="skip" disabled>${t("Lewati dalam {s}", { s: AD_SKIP_AFTER })}</button>
        </div>
      </div>`;
      const em = P.pre.querySelector("em");
      const skip = P.pre.querySelector('[data-pl="skip"]');
      P.phaseTimer = setInterval(() => {
        left -= 1;
        if (em) em.textContent = left;
        const wait = left - (AD_SECONDS - AD_SKIP_AFTER);
        if (wait > 0) skip.textContent = t("Lewati dalam {s}", { s: wait });
        else if (skip.disabled) { skip.disabled = false; skip.textContent = t("Lewati iklan"); }
        if (left <= 0) nextPhase();
      }, 1000);
      return;
    }
    // recap
    const prev = P.n - 1;
    const lines = recapLines(P.d, prev);
    P.pre.innerHTML = `<div class="pl-recap liquid">
      <span class="pl-recap-kicker">${ICON2.recap}${t("Ringkasan 30 detik")}</span>
      <h3>${t("Sebelumnya, sampai Ep {n}", { n: prev })}</h3>
      <ol>${lines.map((l, i) => `<li style="--d:${i * 8}s">${esc(l)}</li>`).join("")}</ol>
      <div class="pl-recap-bar" style="--s:${RECAP_SECONDS}s"><i></i></div>
      <p>${t("Hanya dari episode yang sudah kamu tonton. Tanpa spoiler.")}</p>
      <button class="btn btn-gold" type="button" data-pl="skip">${PI.play}${t("Mulai Ep {n}", { n: P.n })}</button>
    </div>`;
    P.phaseTimer = setInterval(() => nextPhase(), RECAP_SECONDS * 1000);
  }

  function paintEpisode() {
    P.video.style.cssText = episodeArt(P.d, P.n);
    P.epLabel.textContent = t("Episode {n} dari {total}", { n: P.n, total: P.d.eps });
    P.el.querySelector('[data-pl="next"]').disabled = P.n >= P.d.eps;
    P.scrub.setAttribute("aria-valuemax", Math.floor(P.dur));
    P.note.textContent = t("Video belum tersedia di prototipe ini. Semua kontrol sudah bisa dicoba.");
    P.sec = -1;
    P.comments = sceneComments(P.d, P.n);
    syncComments();
    paintHeat();
  }
  // The three busiest stretches of the episode get a mark on the track.
  function paintHeat() {
    const bins = new Array(40).fill(0);
    P.comments.forEach((c) => { bins[Math.min(39, Math.floor((c.t / P.dur) * 40))] += 1; });
    const top = bins.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 3).filter(([v]) => v > 2);
    P.heat.innerHTML = top.map(([, i]) => `<i style="left:${(i + 0.5) * 2.5}%" title="${t("Momen ramai")}"></i>`).join("");
  }
  function syncComments() {
    P.ci = P.comments.findIndex((c) => c.t >= P.t);
    if (P.ci < 0) P.ci = P.comments.length;
  }
  function spawn(c, fresh) {
    if (!state.settings.danmaku && !fresh) return;
    if (reduce() && !fresh) return;
    const lane = P.lane++ % LANES;
    if (c.react) {
      const r = document.createElement("span");
      r.className = "dm-react";
      r.textContent = c.text;
      r.style.setProperty("--x", `${70 + Math.random() * 22}%`);
      P.dm.append(r);
      r.addEventListener("animationend", () => r.remove());
      return;
    }
    const hide = c.spoiler && state.settings.hideSpoilers;
    const m = document.createElement(hide ? "button" : "span");
    m.className = `dm${c.mine ? " mine" : ""}${hide ? " spoiler" : ""}`;
    m.style.top = `${10 + lane * 9}%`;
    if (hide) {
      m.type = "button";
      m.innerHTML = `<span class="dm-tag">${t("Spoiler")}</span><span class="dm-body">${esc(c.text)}</span>`;
      m.addEventListener("click", () => m.classList.add("revealed"));
    } else {
      m.textContent = c.text;
    }
    P.dm.append(m);
    m.addEventListener("animationend", () => m.remove());
  }

  function paint() {
    const p = P.dur ? P.t / P.dur : 0;
    P.fill.style.width = `${p * 100}%`;
    P.knob.style.left = `${p * 100}%`;
    const s = Math.floor(P.t);
    if (s !== P.sec) {
      P.sec = s;
      P.time.textContent = `${fmt(P.t)} / ${fmt(P.dur)}`;
      P.scrub.setAttribute("aria-valuenow", s);
      P.scrub.setAttribute("aria-valuetext", t("{a} dari {b}", { a: fmt(P.t), b: fmt(P.dur) }));
      const ph = P.compose.querySelector("input");
      if (ph) ph.placeholder = t("Komentar di {time}", { time: fmt(P.t) });
    }
  }
  function loop(now) {
    if (!P.el) return;
    const dt = Math.min(0.25, (now - P.last) / 1000);
    P.last = now;
    if (P.playing && !P.scrubbing && !P.phase) {
      P.t += dt;
      while (P.ci < P.comments.length && P.comments[P.ci].t <= P.t) spawn(P.comments[P.ci++]);
      if (P.t >= P.dur) { P.t = P.dur; ended(); }
    }
    paint();
    P.raf = requestAnimationFrame(loop);
  }
  function setPlaying(on, flash) {
    if (on && P.phase) return;
    if (on && P.t >= P.dur) { P.t = 0; syncComments(); }
    if (on) hideUpNext();
    P.playing = on;
    P.el.classList.toggle("paused", !on);
    $$('[data-pl="toggle"]', P.el).forEach((b) => {
      b.innerHTML = on ? (b.classList.contains("pl-big") ? PI.play : PI.pause) : PI.play;
      b.setAttribute("aria-label", on ? t("Jeda") : t("Putar"));
    });
    if (flash && !reduce()) {
      const f = document.createElement("span");
      f.className = "pl-flash";
      f.innerHTML = on ? PI.play : PI.pause;
      P.frame.append(f);
      f.addEventListener("animationend", () => f.remove());
    }
    wake();
  }
  function seekTo(sec) {
    P.t = Math.min(P.dur, Math.max(0, sec));
    P.dm.innerHTML = "";
    syncComments();
    if (P.t < P.dur) hideUpNext();
  }
  function seekBy(sec) {
    seekTo(P.t + sec);
    if (P.t >= P.dur) ended();
    wake();
  }
  function ended() {
    setPlaying(false);
    if (P.n >= P.d.eps) { P.note.textContent = t("Ini episode terakhir."); return; }
    const gate = access(P.d, P.n + 1);
    if (gate !== "open") gateNotice(P.n + 1, gate);
    else if (state.settings.autoplay) showUpNext();
  }
  // Explains why the next episode will not play, with the way forward.
  function gateNotice(k, gate) {
    clearInterval(P.cd);
    P.waiting = k;
    P.upnext.hidden = false;
    const msg = gate === "locked" ? t("Episode {n} terkunci", { n: k })
      : gate === "early" ? t("Episode {n} sudah bisa ditonton VIP", { n: k })
      : t("Episode {n} belum tayang", { n: k });
    const sub = gate === "locked" ? t("Buka satu episode atau beli dramanya dengan harga pasti.")
      : gate === "early" ? t("Pengguna lain bisa menontonnya saat tayang. {s}.", { s: scheduleText(P.d) })
      : `${scheduleText(P.d)}.`;
    P.upnext.innerHTML = `<div class="pl-up-art art" style="${episodeArt(P.d, k)}"><span class="pl-lock">${ICON2.lock}</span></div>
      <div class="pl-up-text"><span>${t("Berikutnya")}</span><b>${msg}</b><small>${sub}</small></div>
      ${gate === "locked" ? `<button class="btn btn-gold" type="button" data-act="price" data-id="${P.d.id}" data-n="${k}">${t("Lihat harga")}</button>`
        : gate === "early" ? `<a class="btn btn-gold" href="#/vip" data-act="go-vip">${t("Lihat VIP")}</a>` : ""}
      <button class="btn btn-line" type="button" data-pl="cancel">${t("Tutup")}</button>`;
    wake();
  }
  function showUpNext() {
    const k = P.n + 1;
    P.upnext.hidden = false;
    P.upnext.innerHTML = `<div class="pl-up-art art" style="${episodeArt(P.d, k)}"><i></i></div>
      <div class="pl-up-text"><span>${t("Berikutnya")}</span><b>${t("Episode {n}", { n: k })}</b><small>${t("Diputar dalam {s} detik", { s: "<em>5</em>" })}</small></div>
      <button class="btn btn-gold" type="button" data-pl="next">${t("Putar sekarang")}</button>
      <button class="btn btn-line" type="button" data-pl="cancel">${t("Batal")}</button>`;
    let left = 5;
    const em = P.upnext.querySelector("em");
    clearInterval(P.cd);
    P.cd = setInterval(() => {
      left -= 1;
      if (em) em.textContent = left;
      if (left <= 0) goEpisode(k);
    }, 1000);
    wake();
  }
  function hideUpNext() {
    clearInterval(P.cd);
    P.cd = null;
    P.waiting = null;
    if (P.upnext) { P.upnext.hidden = true; P.upnext.innerHTML = ""; }
  }
  function goEpisode(k) {
    if (k < 1 || k > P.d.eps) return;
    const gate = access(P.d, k);
    if (gate !== "open") { setPlaying(false); gateNotice(k, gate); return; }
    hideUpNext();
    const dir = k > P.n ? 1 : -1;
    saveProgress(P.d, k, 0);
    P.n = k;
    P.t = 0;
    P.dur = episodeMinutes(P.d, k) * 60;
    P.dm.innerHTML = "";
    paintEpisode();
    if (!reduce()) {
      P.video.animate([{ opacity: 0, transform: `translateX(${dir * 48}px)` }, { opacity: 1, transform: "none" }], { duration: 480, easing: EASE });
      P.epLabel.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 360, easing: EASE });
    }
    setPlaying(true);
  }
  function wake() {
    if (!P.el) return;
    P.el.classList.remove("idle");
    clearTimeout(P.idle);
    const busy = () => P.scrubbing || !P.compose.hidden || P.el.querySelector(".pl-qmenu:not([hidden])");
    if (P.playing) P.idle = setTimeout(() => P.el && !busy() && P.el.classList.add("idle"), 2600);
  }
  function seekFromX(x) {
    const r = P.track.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (x - r.left) / r.width));
    seekTo(p * P.dur);
    paint();
  }
  function toggleCompose(open = P.compose.hidden) {
    P.compose.hidden = !open;
    P.el.querySelector('[data-pl="compose"]').setAttribute("aria-expanded", open);
    if (open) P.compose.querySelector("input").focus({ preventScroll: true });
    wake();
  }
  function toggleQuality(open) {
    const menu = P.el.querySelector(".pl-qmenu");
    menu.hidden = !open;
    P.el.querySelector('[data-pl="quality"]').setAttribute("aria-expanded", open);
    if (open) menu.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
    wake();
  }
  function bindPlayer(el) {
    el.addEventListener("pointermove", wake);
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-pl]");
      if (b) {
        const a = b.dataset.pl;
        if (a === "close") closePlayer();
        else if (a === "toggle") setPlaying(!P.playing, true);
        else if (a === "back10") seekBy(-10);
        else if (a === "fwd10") seekBy(10);
        else if (a === "next") goEpisode(P.n + 1);
        else if (a === "cancel") { hideUpNext(); P.note.textContent = t("Putar otomatis dibatalkan."); }
        else if (a === "skip") nextPhase();
        else if (a === "restart") { seekTo(0); P.note.textContent = ""; wake(); }
        else if (a === "compose") toggleCompose();
        else if (a === "danmaku") {
          state.settings.danmaku = !state.settings.danmaku;
          persist();
          b.setAttribute("aria-pressed", state.settings.danmaku);
          if (!state.settings.danmaku) P.dm.innerHTML = "";
          P.note.textContent = state.settings.danmaku ? t("Komentar di layar aktif") : t("Komentar di layar disembunyikan");
        } else if (a === "react") {
          const c = { t: P.t, text: b.dataset.r, react: true };
          addComment(P.d, P.n, c);
          P.comments.push({ ...c, mine: true });
          spawn({ ...c, mine: true }, true);
          if (!reduce()) b.animate([{ transform: "scale(1)" }, { transform: "scale(1.35)" }, { transform: "scale(1)" }], { duration: 320 });
        } else if (a === "quality") toggleQuality(P.el.querySelector(".pl-qmenu").hidden);
        else if (a === "set-q") {
          const q = b.dataset.q;
          if (VIP_QUALITIES.includes(q) && !state.vip) {
            toggleQuality(false);
            toast(`<span>${t("{q} khusus VIP", { q })}</span><a href="#/vip" data-act="go-vip">${t("Lihat VIP")}</a>`);
            return;
          }
          state.settings.quality = q;
          persist();
          $$('[data-pl="set-q"]', P.el).forEach((x) => x.setAttribute("aria-pressed", x === b));
          P.el.querySelector('[data-pl="quality"]').textContent = t(q);
          toggleQuality(false);
          P.note.textContent = t("Kualitas: {q}", { q: t(q) });
        }
        return;
      }
      if (!e.target.closest(".pl-q-wrap")) {
        const menu = P.el.querySelector(".pl-qmenu");
        if (!menu.hidden) toggleQuality(false);
      }
      if (e.target.closest(".pl-shade")) {
        if (!P.compose.hidden) { toggleCompose(false); return; }
        if (el.classList.contains("idle")) wake();
        else setPlaying(!P.playing, true);
      }
    });
    P.compose.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = P.compose.text.value.trim();
      if (!text) return;
      const c = { t: P.t, text, spoiler: P.compose.spoiler.checked };
      addComment(P.d, P.n, c);
      P.comments.push({ ...c, mine: true });
      spawn({ ...c, mine: true, spoiler: false }, true);
      P.compose.reset();
      toggleCompose(false);
      P.note.textContent = t("Komentarmu muncul di {time} untuk penonton lain", { time: fmt(c.t) });
    });
    const s = P.scrub;
    s.addEventListener("pointerdown", (e) => {
      P.scrubbing = true;
      s.setPointerCapture(e.pointerId);
      s.classList.add("active");
      seekFromX(e.clientX);
    });
    s.addEventListener("pointermove", (e) => {
      const r = P.track.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      P.hover.style.left = `${e.clientX - s.getBoundingClientRect().left}px`;
      P.hover.textContent = fmt(p * P.dur);
      if (P.scrubbing) seekFromX(e.clientX);
    });
    const release = () => {
      if (!P.scrubbing) return;
      P.scrubbing = false;
      s.classList.remove("active");
      if (P.t >= P.dur) ended();
      wake();
    };
    s.addEventListener("pointerup", release);
    s.addEventListener("pointercancel", release);
  }

  // Remember episode and second; the newest entry leads "Lanjut nonton" and the resume button.
  function saveProgress(d, ep, sec) {
    const i = CONTINUE.findIndex((x) => x.id === d.id);
    const entry = { id: d.id, ep, t: Math.floor(sec), at: Date.now() };
    if (i >= 0) CONTINUE.splice(i, 1);
    CONTINUE.unshift(entry);
    persist();
    const list = main.querySelector('[data-slot="eps"]');
    if (list && list.dataset.drama === d.id) {
      const start = rangeStart(ep);
      list.innerHTML = episodeRows(d, ep, start);
      main.querySelectorAll("[data-range]").forEach((b) => b.setAttribute("aria-pressed", Number(b.dataset.range) === start));
      const g = main.querySelector(".ep-ranges");
      if (g) placeLens(g);
      const head = main.querySelector(".ep-head span");
      if (head) head.textContent = t("{a} dari {n} sudah ditonton", { a: ep - 1, n: d.eps });
    }
    const cta = main.querySelector(".sticky-cta .btn-gold");
    if (cta && body.classList.contains("is-detail") && location.hash.split("/")[2] === d.id) {
      cta.innerHTML = `${icon.play}${entry.t ? t("Lanjut Ep {n} dari {time}", { n: ep, time: fmt(entry.t) }) : t("Lanjut episode {n}", { n: ep })}`;
    }
    const pill = main.querySelector(".resume-wrap");
    if (pill) pill.outerHTML = resumePill();
    const rail = main.querySelector(".rail-continue");
    if (rail) rail.outerHTML = continueRail();
  }
  function closePlayer(instant) {
    if (!P.el) return;
    const { el, frame, d } = P;
    cancelAnimationFrame(P.raf);
    clearTimeout(P.idle);
    clearInterval(P.phaseTimer);
    hideUpNext();
    P.el = null;
    body.classList.remove("has-player");
    const finished = P.t >= P.dur - 1;
    const reached = finished ? Math.min(P.n + 1, d.eps) : P.n;
    const sec = finished ? 0 : P.t;
    saveProgress(d, reached, sec);
    learn(d, 1);
    if (instant || reduce()) el.remove();
    else {
      el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, easing: EASE });
      frame.animate([{ transform: "none" }, { transform: "scale(.94) translateY(12px)" }], { duration: 280, easing: EASE }).finished.then(() => el.remove());
    }
    if (!instant) {
      toast(`<span>${t("Tersimpan: Ep {n}", { n: reached })}${sec ? `, ${fmt(sec)}` : ""} · ${syncText()}</span>`);
      if (P.opener && document.contains(P.opener)) P.opener.focus({ preventScroll: true });
    }
  }
  addEventListener("keydown", (e) => {
    if (!P.el) return;
    const typing = e.target.matches && e.target.matches("input, textarea");
    if (e.key === "Escape") {
      e.preventDefault();
      if (!P.el.querySelector(".pl-qmenu").hidden) toggleQuality(false);
      else if (!P.compose.hidden) toggleCompose(false);
      else closePlayer();
      return;
    }
    if (typing) return;
    const onButton = e.target.closest && e.target.closest("button");
    if ((e.key === " " && !onButton) || e.key === "k") { e.preventDefault(); setPlaying(!P.playing, true); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); seekBy(-10); }
    else if (e.key === "ArrowRight") { e.preventDefault(); seekBy(10); }
    else if (e.key === "n" || e.key === "N") goEpisode(P.n + 1);
    else if (e.key === "c" || e.key === "C") { e.preventDefault(); toggleCompose(); }
    else wake();
  });
  // A purchase made from inside the player continues where the viewer was headed.
  function unlocked(d, n) {
    if (!P.el || P.d.id !== d.id || !P.waiting) return;
    const k = P.waiting;
    if (!n || n === k) goEpisode(k);
  }

  /* ---------- Init ---------- */
  addEventListener("resize", () => {
    $$(LENS, main).forEach((g) => placeLens(g, true));
    $$(".rail", main).forEach((r) => r._update && r._update());
  });
  document.fonts?.ready.then(() => $$(LENS, main).forEach((g) => placeLens(g, true)));
  enhance(main);
  afterRoute();

  window.Motion = {
    afterRoute, toast, unlocked,
    heroChanged: () => { heroP = 0; },
    closePlayer: (instant) => closePlayer(instant),
    play: (d, n, opts = {}) => { P.opener = opts.from; openPlayer(d, n, opts.from, opts); },
  };
})();
