/* ==========================================================================
   main.js — brings the scrapbook to life.
   ========================================================================== */
(function () {
  'use strict';

  const { Art, CONTENT } = window;
  const C = Art.C;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const col = (k) => C[k] || k;

  let lang = 'th';
  try { lang = localStorage.getItem('pp-lang') || 'th'; } catch (e) { /* private mode */ }
  const t = (key, vars) => {
    let s = (CONTENT.STR[lang] && CONTENT.STR[lang][key]) ?? CONTENT.STR.th[key] ?? key;
    if (vars) for (const k in vars) s = s.replace(`{${k}}`, vars[k]);
    return s;
  };

  /* ---------------------------- draw illustrations ---------------------------- */
  function drawArt(root = document) {
    $$('[data-art]', root).forEach((el) => {
      if (el.dataset.drawn) return;
      const fn = Art[el.dataset.art];
      if (!fn) return;
      const o = {};
      if (el.dataset.color) o.color = col(el.dataset.color);
      if (el.dataset.center) o.center = col(el.dataset.center);
      if (el.dataset.ribbon) o.ribbon = col(el.dataset.ribbon);
      if (el.dataset.seed) o.seed = el.dataset.seed;
      if (el.dataset.petals) o.petals = el.dataset.petals;
      el.innerHTML = fn(o);
      el.dataset.drawn = '1';
    });
  }

  /* ------------------------------ build sections ------------------------------ */
  function buildGifts() {
    const row = $('#giftRow');
    row.innerHTML = CONTENT.gifts.map((g, i) => `
      <div class="gift-item reveal" style="transition-delay:${i * 0.12}s">
        <button class="gift" type="button" aria-expanded="false" data-i18n-aria="gift_label" data-n="${i + 1}">
          <span class="gift-note hand-th"><span data-i18n="${g.wish}"></span><span class="mini-heart" data-art="heart" data-color="${['rose', 'pink', 'lavDeep'][i]}"></span></span>
          <span class="g-body" data-art="giftBody" data-color="${g.color}" data-ribbon="${g.ribbon}" data-seed="${i * 3 + 2}"></span>
          <span class="g-lid" data-art="giftLid" data-color="${g.color}" data-ribbon="${g.ribbon}" data-seed="${i * 3 + 2}"></span>
        </button>
        <span class="gift-label hand" data-i18n="gift_hint"></span>
      </div>`).join('');
    $$('.gift', row).forEach((b) => b.addEventListener('click', () => {
      const open = !b.classList.contains('open');
      b.classList.toggle('open', open);
      b.setAttribute('aria-expanded', open);
      if (open) { const r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height * 0.35, 16); chime('gift'); }
    }));
  }

  function buildMemories() {
    const box = $('#polaroids');
    box.innerHTML = CONTENT.memories.map((m, i) => `
      <button class="polaroid reveal" type="button" style="--tilt:${m.tilt}deg;transition-delay:${i * 0.1}s" aria-pressed="false" data-front="${m.front}">
        <span class="tape tape-${m.tape}"></span>
        <span class="p-card">
          <span class="p-face p-front">
            <span class="p-img">${m.photo ? `<img src="${m.photo}" alt="" loading="lazy">` : `<span data-art="${m.scene}"></span>`}</span>
            <span class="p-cap hand-th" data-i18n="${m.front}"></span>
          </span>
          <span class="p-face p-back">
            <span data-i18n="${m.back}"></span>
            <span class="mini-heart" data-art="heart" data-color="${['rose', 'lavDeep', 'pink', 'butterDeep'][i]}"></span>
          </span>
        </span>
        ${i === 1 ? `<span class="pin-note"><span data-art="star" data-color="butter" class="twinkle" style="width:40px;height:40px;display:block;margin-left:auto"></span></span>` : ''}
      </button>`).join('');
    $$('.polaroid', box).forEach((p) => {
      p.addEventListener('click', () => {
        const f = !p.classList.contains('flipped');
        p.classList.toggle('flipped', f);
        p.setAttribute('aria-pressed', f);
        chime('flip');
      });
      if (!reduced) {
        p.addEventListener('pointermove', (e) => {
          const r = p.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
          p.style.setProperty('--ry', `${x * 16}deg`);
          p.style.setProperty('--rx', `${-y * 12}deg`);
        });
        p.addEventListener('pointerleave', () => { p.style.setProperty('--rx', '0deg'); p.style.setProperty('--ry', '0deg'); });
      }
    });
  }

  function buildBalloons() {
    const row = $('#balloonRow');
    row.innerHTML = CONTENT.balloons.map((b, i) => `
      <button class="balloon-btn" type="button" data-i18n-aria="balloon_label" aria-pressed="false">
        <span class="bob" style="animation-delay:${-i * 0.7}s" data-art="balloon" data-color="${b.color}" data-seed="${i}"></span>
        <span class="balloon-word" data-i18n="${b.word}"></span>
      </button>`).join('');
    $$('.balloon-btn', row).forEach((b) => b.addEventListener('click', () => {
      if (b.classList.contains('popped')) return;
      b.classList.add('popped');
      b.setAttribute('aria-pressed', 'true');
      const r = b.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + 70, 12);
      chime('pop');
      if ($$('.balloon-btn:not(.popped)', row).length === 0) setTimeout(() => rain(40), 400);
    }));
    $('#balloonReset').onclick = () => $$('.balloon-btn', row).forEach((b) => { b.classList.remove('popped'); b.setAttribute('aria-pressed', 'false'); });
  }

  /* ------------------------------ cake & candles ------------------------------ */
  function setupCake() {
    const cake = $('#cake');
    const candles = $$('.candle', cake);
    const status = $('#wishStatus');
    const reset = $('#wishReset');
    const update = () => {
      const left = candles.filter((c) => !c.classList.contains('out')).length;
      status.textContent = left ? t('wish_left', { n: left }) : t('wish_done');
      reset.hidden = left > 0;
      candles.forEach((c, i) => c.setAttribute('aria-label', t('candle_label', { n: i + 1 })));
      return left;
    };
    const blow = (c) => {
      if (c.classList.contains('out')) return;
      c.classList.add('out');
      chime('blow');
      if (update() === 0) {
        const r = cake.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height * 0.25, 30);
        setTimeout(() => rain(50), 300);
        chime('tada');
      }
    };
    candles.forEach((c) => {
      c.addEventListener('click', () => blow(c));
      c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); blow(c); } });
    });
    reset.addEventListener('click', () => { candles.forEach((c) => c.classList.remove('out')); update(); candles[0].focus(); });
    setupCake.update = update;
    update();
  }

  /* --------------------------------- envelope --------------------------------- */
  function setupLetter() {
    const env = $('#envelope'), sheet = $('#letterSheet');
    env.addEventListener('click', () => {
      if (env.classList.contains('open')) { sheet.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); return; }
      env.classList.add('open');
      env.setAttribute('aria-expanded', 'true');
      chime('flip');
      setTimeout(() => {
        sheet.hidden = false;
        setTimeout(() => sheet.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' }), 250);
        const r = env.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + 20, 14, ['heart']);
      }, reduced ? 0 : 900);
    });
    $('#letterClose').addEventListener('click', () => {
      sheet.hidden = true;
      env.classList.remove('open');
      env.setAttribute('aria-expanded', 'false');
      env.focus();
    });
  }

  /* --------------------------------- language --------------------------------- */
  function applyLang() {
    document.documentElement.lang = lang;
    document.body.classList.toggle('lang-th', lang === 'th');
    document.body.classList.toggle('lang-en', lang === 'en');
    document.title = t('doc_title');
    $$('[data-i18n]').forEach((el) => { el.innerHTML = t(el.dataset.i18n); });
    $$('[data-i18n-aria]').forEach((el) => {
      el.setAttribute('aria-label', t(el.dataset.i18nAria, { n: el.dataset.n || '' }));
    });
    $$('.polaroid').forEach((p) => p.setAttribute('aria-label', t('mem_flip', { t: t(p.dataset.front) })));
    $('#soundBtn span').textContent = sound ? t('sound_on') : t('sound_off');
    if (setupCake.update) setupCake.update();
    requestAnimationFrame(sketchAll);
  }
  $('#langBtn').addEventListener('click', () => {
    lang = lang === 'th' ? 'en' : 'th';
    try { localStorage.setItem('pp-lang', lang); } catch (e) { /* ignore */ }
    applyLang();
  });

  /* ------------------------- gentle sound (Web Audio) ------------------------- */
  let sound = false, ac = null;
  $('#soundBtn').addEventListener('click', () => {
    sound = !sound;
    $('#soundBtn').setAttribute('aria-pressed', sound);
    $('#soundBtn span').textContent = sound ? t('sound_on') : t('sound_off');
    if (sound) chime('gift');
  });
  function note(freq, at, dur = 0.5, vol = 0.12, type = 'sine') {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g).connect(ac.destination);
    o.start(at); o.stop(at + dur + 0.05);
  }
  function chime(kind) {
    if (!sound) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const n = ac.currentTime + 0.01;
      const seq = {
        blow: [[880, 0, 0.25, 0.05, 'triangle']],
        flip: [[660, 0, 0.3], [990, 0.07, 0.35]],
        gift: [[784, 0, 0.4], [988, 0.08, 0.4], [1175, 0.16, 0.6]],
        pop: [[523, 0, 0.18, 0.1, 'triangle'], [1046, 0.05, 0.3, 0.06]],
        tada: [[523, 0, 0.5], [659, 0.12, 0.5], [784, 0.24, 0.5], [1046, 0.36, 0.9]]
      }[kind] || [];
      seq.forEach(([f, d, du, v, ty]) => note(f, n + d, du, v ?? 0.1, ty));
    } catch (e) { /* audio unavailable */ }
  }

  /* --------------------------- confetti from the same hand --------------------------- */
  const CONF_COLORS = [C.pink, C.rose, C.lav, C.butter, C.sage, C.lavDeep];
  const layer = $('.confetti');
  function bit(kind) {
    const el = document.createElement('div');
    el.className = 'bit';
    el.innerHTML = Art.bit(kind, CONF_COLORS[Math.floor(Math.random() * CONF_COLORS.length)]);
    return el;
  }
  function burst(x, y, n = 18, kinds = ['heart', 'star', 'sparkle']) {
    if (reduced) return;
    for (let i = 0; i < n; i++) {
      const el = bit(kinds[i % kinds.length]);
      const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 120;
      const s = 14 + Math.random() * 16;
      Object.assign(el.style, { left: `${x - s / 2}px`, top: `${y - s / 2}px`, width: `${s}px`, height: `${s}px` });
      el.style.setProperty('--dx', `${Math.cos(a) * d}px`);
      el.style.setProperty('--dy', `${Math.sin(a) * d - 40}px`);
      el.style.setProperty('--rot', `${(Math.random() - 0.5) * 300}deg`);
      el.addEventListener('animationend', () => el.remove());
      layer.appendChild(el);
    }
  }
  function rain(n = 40) {
    if (reduced) return;
    for (let i = 0; i < n; i++) {
      const el = bit(['heart', 'star', 'sparkle'][i % 3]);
      el.classList.add('fall');
      const s = 14 + Math.random() * 18;
      Object.assign(el.style, { left: `${Math.random() * 100}vw`, top: '0', width: `${s}px`, height: `${s}px`, animationDelay: `${Math.random() * 1.2}s` });
      el.style.setProperty('--dx', `${(Math.random() - 0.5) * 160}px`);
      el.style.setProperty('--rot', `${(Math.random() - 0.5) * 720}deg`);
      el.style.setProperty('--dur', `${2.6 + Math.random() * 1.8}s`);
      el.addEventListener('animationend', () => el.remove());
      layer.appendChild(el);
    }
  }

  /* ------------------------------ background doodles ------------------------------ */
  function buildFloaters() {
    const box = $('.floaters');
    const kinds = ['heart', 'star', 'sparkle', 'heart', 'star'];
    const colors = ['pink', 'butter', 'lav', 'rose', 'sage'];
    let html = '';
    const N = innerWidth < 760 ? 14 : 26;
    for (let i = 0; i < N; i++) {
      const s = 16 + ((i * 37) % 22);
      const left = (i * 61) % 100, top = ((i * 0.97) / N) * 100 + ((i * 13) % 4);
      const anim = ['floaty', 'twinkle'][i % 2];
      html += `<div class="floater layer" data-depth="${((i % 5) - 2) * 6 || 4}" style="left:${left}%;top:${top}%;width:${s}px;height:${s}px">
        <div class="${anim}" style="animation-delay:${-(i % 7)}s" data-art="${kinds[i % 5]}" data-color="${colors[i % 5]}" data-seed="${(i % 8) + 1}"></div></div>`;
    }
    box.innerHTML = html;

    // a butterfly that wanders across the page every now and then
    if (reduced) return;
    const fb = document.createElement('div');
    fb.className = 'fly-butterfly';
    fb.innerHTML = '<div data-art="butterfly" data-color="#DED5F2"></div>';
    document.body.appendChild(fb);
    let t0 = performance.now(), y0 = 0.3;
    const LOOP = 22000;
    (function fly(now) {
      const p = ((now - t0) % LOOP) / LOOP;
      if (p < 0.004) y0 = 0.15 + Math.random() * 0.6;
      const x = -80 + p * (innerWidth + 160);
      const y = innerHeight * y0 + Math.sin(p * Math.PI * 6) * 40 + Math.sin(p * Math.PI * 17) * 10;
      const r = Math.cos(p * Math.PI * 6) * 14;
      fb.style.transform = `translate(${x}px, ${y}px) rotate(${r + 8}deg)`;
      requestAnimationFrame(fly);
    })(t0);
  }

  /* ----------------------- hand-drawn borders around each page ----------------------- */
  function rngFor(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function sketchPath(w, h, seed, inset = 0) {
    const r = rngFor(seed), j = (a) => (r() - 0.5) * a;
    const pts = [];
    const step = 70;
    const side = (x0, y0, x1, y1) => {
      const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(len / step));
      for (let i = 0; i < n; i++) {
        const k = i / n;
        pts.push([x0 + (x1 - x0) * k + j(3), y0 + (y1 - y0) * k + j(3)]);
      }
    };
    const a = inset;
    side(a, a, w - a, a); side(w - a, a, w - a, h - a); side(w - a, h - a, a, h - a); side(a, h - a, a, a);
    let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i], q = pts[i - 1];
      d += ` Q${((p[0] + q[0]) / 2 + j(2)).toFixed(1)} ${((p[1] + q[1]) / 2 + j(2)).toFixed(1)} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
    }
    // overshoot past the start like a real pen stroke
    d += ` L${(pts[0][0] + 14).toFixed(1)} ${(pts[0][1] + j(3)).toFixed(1)}`;
    return d;
  }
  function sketch(el, i) {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    const corners = [[12, 12], [w - 12, 12], [w - 12, h - 12], [12, h - 12]];
    const dots = corners.map(([x, y], k) =>
      `<path d="M${x} ${y - 7} Q${x + 1} ${y - 1} ${x + 7} ${y} Q${x + 1} ${y + 1} ${x} ${y + 7} Q${x - 1} ${y + 1} ${x - 7} ${y} Q${x - 1} ${y - 1} ${x} ${y - 7}Z" fill="${[C.butter, C.pink, C.lav, C.sage][k]}" stroke="${Art.INK}" stroke-width="1.4" filter="url(#rough)"/>`).join('');
    el.innerHTML = `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
      <path d="${sketchPath(w, h, 101 + i * 7, 2)}" fill="none" stroke="${Art.INK}" stroke-width="2.2" stroke-linecap="round" filter="url(#rough)" opacity=".75"/>
      <path d="${sketchPath(w, h, 203 + i * 11, 8)}" fill="none" stroke="${Art.INK}" stroke-width="1.2" stroke-dasharray="2 7" stroke-linecap="round" opacity=".45"/>
      ${dots}</svg>`;
  }
  function sketchAll() { $$('.sketch-border').forEach(sketch); }

  /* ----------------------------- 2.5D parallax ----------------------------- */
  let layers = [];
  function measure() {
    layers = $$('.layer').map((el) => {
      let top = 0, n = el;
      while (n) { top += n.offsetTop; n = n.offsetParent; }
      el.style.setProperty('--d', el.dataset.depth || 0);
      return { el, top, h: el.offsetHeight, d: +(el.dataset.depth || 0) };
    });
  }
  let ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const mid = scrollY + innerHeight / 2;
      for (const L of layers) {
        const off = (L.top + L.h / 2 - mid) * L.d * -0.012;
        L.el.style.setProperty('--sy', Math.max(-70, Math.min(70, off)).toFixed(1));
      }
      // active bookmark
      let cur = 'cover';
      $$('main .page').forEach((p) => { if (p.getBoundingClientRect().top < innerHeight * 0.45) cur = p.id; });
      $$('.tab').forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
      ticking = false;
    });
  }
  if (!reduced) {
    addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      document.documentElement.style.setProperty('--mx', ((e.clientX / innerWidth - 0.5) * 2).toFixed(3));
      document.documentElement.style.setProperty('--my', ((e.clientY / innerHeight - 0.5) * 2).toFixed(3));
    }, { passive: true });
    addEventListener('scroll', onScroll, { passive: true });
  } else {
    addEventListener('scroll', onScroll, { passive: true });
  }

  /* ------------------------------- reveal on scroll ------------------------------- */
  function setupReveal() {
    if (!('IntersectionObserver' in window)) { $$('.reveal').forEach((e) => e.classList.add('in')); return; }
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });
    $$('.reveal').forEach((e) => io.observe(e));
  }

  /* ------------------------------------ init ------------------------------------ */
  buildGifts();
  buildMemories();
  buildBalloons();
  buildFloaters();
  drawArt();
  // the cake on the cover is just a picture: keep its candles out of the tab order
  $$('.cover-cake .candle').forEach((c) => { c.removeAttribute('tabindex'); c.removeAttribute('role'); });
  setupCake();
  setupLetter();
  applyLang();
  setupReveal();
  measure();
  onScroll();

  let rz;
  const relayout = () => { clearTimeout(rz); rz = setTimeout(() => { sketchAll(); measure(); onScroll(); }, 120); };
  addEventListener('resize', relayout);
  if ('ResizeObserver' in window) new ResizeObserver(relayout).observe(document.querySelector('main'));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(relayout);

  // a small welcome sprinkle on first load
  setTimeout(() => { const h = $('.big-name'); if (h) { const r = h.getBoundingClientRect(); burst(r.left + r.width * 0.8, r.top + r.height * 0.3, 10); } }, 900);
})();
