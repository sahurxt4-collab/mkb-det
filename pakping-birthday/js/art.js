/* ==========================================================================
   art.js — original hand-drawn SVG illustrations for Pakping's scrapbook.

   One illustrator, one set of rules:
   • every outline is drawn in the same warm-brown "pencil" (INK) with the
     #rough filter (wobbly line + pencil grain);
   • every fill is a watercolour wash (#wc filter) that is slightly
     mis-registered from its outline, like colouring done by hand;
   • shading uses the same diagonal pencil hatch (#hatch pattern);
   • shapes are built from jittered points, so nothing is perfectly regular.
   The filters / patterns live once in index.html (<svg id="art-defs">).
   ========================================================================== */
(function () {
  'use strict';

  const INK = '#80665D';
  const C = {
    cream: '#FFF8EE', paper: '#FFFDF8', white: '#FFFFFF',
    pink: '#F6C5D3', pinkDeep: '#EFA9BF', rose: '#E8A6B8', roseDeep: '#D98BA2',
    lav: '#DED5F2', lavDeep: '#C5B8E6', butter: '#F8E7A9', butterDeep: '#F2D47C',
    sage: '#C9D8BE', sageDeep: '#A9C29A', brown: INK, sky: '#D9E8F2', skyDeep: '#B9D3E6',
    peach: '#F9D3B8', night: '#8E86B5'
  };

  /* ---------- tiny seeded RNG so wobble is stable between renders ---------- */
  function rng(seed) {
    let s = (seed * 9301 + 49297) % 233280 || 1;
    return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  }
  const f = (n) => Math.round(n * 10) / 10;

  /* Catmull-Rom → cubic Bézier through points (closed or open). */
  function smooth(pts, closed = true) {
    const n = pts.length;
    const P = (i) => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
    }
    return closed ? d + 'Z' : d;
  }

  /* An organic ellipse-ish blob. */
  function blob(cx, cy, rx, ry, seed = 1, wob = 0.07, n = 9) {
    const r = rng(seed), pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + r() * 0.2;
      const k = 1 + (r() - 0.5) * 2 * wob;
      pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    return smooth(pts, true);
  }

  /* A hand-drawn rectangle: straight-ish sides with a little give. */
  function wrect(x, y, w, h, seed = 1, amp = 1.6) {
    const r = rng(seed), j = () => (r() - 0.5) * 2 * amp;
    const p = [
      [x + j(), y + j()], [x + w * 0.5 + j(), y + j() * 0.6], [x + w + j(), y + j()],
      [x + w + j() * 0.6, y + h * 0.5 + j()], [x + w + j(), y + h + j()],
      [x + w * 0.5 + j(), y + h + j() * 0.6], [x + j(), y + h + j()], [x + j() * 0.6, y + h * 0.5 + j()]
    ];
    return 'M' + p.map((q) => f(q[0]) + ' ' + f(q[1])).join(' L') + 'Z';
  }

  /* ---------------- painting primitives (the illustrator's hand) ---------------- */
  function wash(d, fill, o = {}) {
    const dx = o.dx ?? 1.4, dy = o.dy ?? 1.8;
    return `<path d="${d}" fill="${fill}" filter="url(#wc)" opacity="${o.opacity ?? 1}" transform="translate(${dx} ${dy})"/>`;
  }
  function ink(d, o = {}) {
    return `<path d="${d}" fill="none" stroke="${o.color || INK}" stroke-width="${o.w || 2.3}" stroke-linecap="round" stroke-linejoin="round" filter="url(#rough)"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''} opacity="${o.opacity ?? 1}"/>`;
  }
  function paint(d, fill, o = {}) {
    // o.solid: lay an opaque coat first so nothing behind shows through the wash
    const base = o.solid ? `<path d="${d}" fill="${o.solid === true ? fill : o.solid}"/>` : '';
    return base + wash(d, fill, o) + ink(d, o);
  }
  function hatch(d, o = {}) {
    return `<path d="${d}" fill="url(#hatch)" opacity="${o.opacity ?? 0.55}"/>`;
  }
  function shine(d, w = 3) {
    return `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" opacity=".85"/>`;
  }
  function dot(x, y, r, fill) { return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" filter="url(#rough)"/>`; }

  function svg(vb, body, cls = '', extra = '') {
    return `<svg class="art ${cls}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" ${extra}>${body}</svg>`;
  }

  /* ================================ shapes ================================ */
  const HEART_D = 'M50 86 C 24 68, 8 50, 13 33 C 18 17, 40 13, 50 31 C 59 14, 81 15, 87 32 C 93 50, 77 68, 50 86 Z';

  function starPath(cx, cy, R, r, seed = 1, pts = 5, rot = -90) {
    const rr = rng(seed); let d = '';
    for (let i = 0; i < pts; i++) {
      const a = ((rot + (360 / pts) * i) * Math.PI) / 180;
      const b = ((rot + (360 / pts) * (i + 0.5)) * Math.PI) / 180;
      const k = 1 + (rr() - 0.5) * 0.12;
      const tip = [cx + Math.cos(a) * R * k, cy + Math.sin(a) * R * k];
      const ctl = [cx + Math.cos(b) * r, cy + Math.sin(b) * r];
      const a2 = ((rot + (360 / pts) * (i + 1)) * Math.PI) / 180;
      const next = [cx + Math.cos(a2) * R, cy + Math.sin(a2) * R];
      d += (i === 0 ? `M${f(tip[0])} ${f(tip[1])}` : '') + ` Q${f(ctl[0])} ${f(ctl[1])} ${f(next[0])} ${f(next[1])}`;
    }
    return d + 'Z';
  }

  const Art = {};

  Art.heart = ({ color = C.rose } = {}) => svg('0 0 100 100',
    paint(HEART_D, color) + shine('M25 36 C 26 29, 31 25, 37 25', 3.4), 'heart');

  Art.star = ({ color = C.butter, seed = 3 } = {}) => {
    const d = starPath(50, 52, 44, 24, +seed);
    return svg('0 0 100 100', paint(d, color) + shine('M44 30 L 47 22', 3), 'star');
  };

  Art.sparkle = ({ color = C.butter } = {}) => svg('0 0 100 100',
    paint('M50 6 Q 56 44 94 50 Q 56 56 50 94 Q 44 56 6 50 Q 44 44 50 6 Z', color), 'sparkle');

  Art.flower = ({ color = C.pink, center = C.butter, seed = 2, petals = 7 } = {}) => {
    const r = rng(+seed); let p = '';
    const n = +petals;
    for (let i = 0; i < n; i++) {
      const a = (360 / n) * i + r() * 10;
      const L = 30 + r() * 6, W = 11 + r() * 3;
      const d = `M0 0 C ${-W} -8, ${-W - 2} ${-L + 8}, 0 ${-L} C ${W + 2} ${-L + 8}, ${W} -8, 0 0 Z`;
      p += `<g transform="translate(60 52) rotate(${f(a)})">${paint(d, color, { dx: 1, dy: 1.4 })}${ink(`M0 -6 L0 ${-L + 12}`, { w: 1.2, opacity: 0.45 })}</g>`;
    }
    const stem = 'M60 62 C 56 92, 66 118, 60 158';
    const leafL = 'M59 112 C 44 96, 28 100, 22 108 C 34 118, 50 120, 59 112 Z';
    const leafR = 'M61 132 C 74 116, 92 118, 98 126 C 88 138, 72 140, 61 132 Z';
    const body =
      `<g class="stem">${ink(stem, { color: C.sageDeep, w: 5 })}${ink(stem)}` +
      paint(leafL, C.sage) + ink('M57 111 C 46 106, 36 106, 26 108', { w: 1.3 }) +
      paint(leafR, C.sage) + ink('M63 131 C 74 126, 84 125, 94 126', { w: 1.3 }) + `</g>` +
      `<g class="bloom">${p}${paint(blob(60, 52, 12, 11, +seed + 4), center)}` +
      dot(56, 49, 1.6, INK) + dot(63, 51, 1.6, INK) + dot(59, 56, 1.6, INK) + `</g>`;
    return svg('0 0 120 160', body, 'flower');
  };

  Art.tulip = ({ color = C.rose, seed = 5 } = {}) => {
    const head = 'M40 62 C 34 40, 40 24, 46 20 L 52 36 L 60 18 L 68 36 L 74 20 C 80 24, 86 40, 80 62 C 76 76, 44 76, 40 62 Z';
    const stem = 'M60 74 C 62 100, 56 126, 60 158';
    const leaf = 'M60 150 C 44 132, 36 110, 40 96 C 54 108, 62 128, 60 150 Z';
    const body = `<g class="stem">${ink(stem, { color: C.sageDeep, w: 5 })}${ink(stem)}${paint(leaf, C.sage)}</g>` +
      `<g class="bloom">${paint(head, color)}${hatch('M64 30 L68 36 L74 20 C 80 24, 86 40, 80 62 C 78 70, 70 74, 64 74 Z', { opacity: 0.4 })}` +
      ink('M60 18 C 58 40, 58 56, 60 72', { w: 1.3, opacity: 0.6 }) + shine('M46 40 C 46 34, 47 30, 48 28', 2.6) + `</g>`;
    return svg('0 0 120 160', body, 'flower tulip');
  };

  Art.leafSprig = () => {
    const stem = 'M20 110 C 40 80, 60 50, 100 14';
    let b = ink(stem);
    const leaves = [[34, 90, -30], [48, 70, 20], [60, 56, -40], [76, 38, 30], [88, 26, -20]];
    leaves.forEach(([x, y, a], i) => {
      b += `<g transform="translate(${x} ${y}) rotate(${a + (i % 2 ? 40 : -50)})">${paint('M0 0 C 6 -8, 20 -8, 24 0 C 20 8, 6 8, 0 0 Z', i % 2 ? C.sage : C.sageDeep)}</g>`;
    });
    return svg('0 0 120 120', b, 'sprig');
  };

  Art.balloon = ({ color = C.pink, seed = 1 } = {}) => {
    const body = 'M50 8 C 76 7, 88 30, 86 52 C 84 76, 64 95, 50 98 C 36 95, 16 76, 14 52 C 12 30, 24 8, 50 8 Z';
    const b =
      `<g class="string">${ink('M50 104 C 42 118, 58 128, 50 142 C 44 152, 55 160, 50 170', { w: 1.6 })}</g>` +
      paint(body, color) + hatch('M66 20 C 80 30, 88 46, 84 62 C 80 80, 66 92, 56 96 C 70 80, 76 50, 66 20 Z', { opacity: 0.35 }) +
      paint('M44 105 L50 97 L56 105 Q 50 108 44 105 Z', color) +
      shine('M27 38 C 28 27, 36 19, 45 17', 3.6) + shine('M24 48 L 24 52', 3.6);
    return svg('0 0 100 172', b, 'balloon');
  };

  Art.butterfly = ({ color = C.lav, accent = C.pink } = {}) => {
    const up = 'M50 40 C 34 6, 8 6, 9 26 C 10 42, 34 46, 50 40 Z';
    const lo = 'M50 43 C 36 48, 20 62, 27 72 C 35 80, 48 62, 50 43 Z';
    const wing = `${paint(up, color)}${paint(lo, accent)}${dot(24, 24, 3.2, C.white)}${dot(32, 30, 2, C.white)}${dot(34, 64, 2.2, C.white)}`;
    const b =
      `<g class="wing wing-l">${wing}</g>` +
      `<g transform="translate(100 0) scale(-1 1)"><g class="wing wing-r">${wing}</g></g>` +
      paint(blob(50, 46, 4, 17, 8, 0.05, 8), INK, { dx: 0.5, dy: 0.5 }) +
      ink('M48 30 C 44 20, 40 16, 36 16', { w: 1.6 }) + ink('M52 30 C 56 20, 60 16, 64 16', { w: 1.6 }) +
      dot(36, 16, 2, INK) + dot(64, 16, 2, INK);
    return svg('0 0 100 84', b, 'butterfly');
  };

  Art.bow = ({ color = C.rose } = {}) => {
    const L = 'M60 40 C 40 10, 10 14, 14 36 C 18 54, 46 50, 60 40 Z';
    const R = 'M60 40 C 80 10, 110 14, 106 36 C 102 54, 74 50, 60 40 Z';
    const tl = 'M56 44 C 48 60, 40 72, 32 86 L 44 84 L 48 92 C 54 76, 60 60, 60 46 Z';
    const tr = 'M64 44 C 72 60, 80 72, 88 86 L 76 84 L 72 92 C 66 76, 60 60, 60 46 Z';
    const b = paint(tl, color) + paint(tr, color) + paint(L, color) + paint(R, color) +
      ink('M56 38 C 44 30, 30 28, 22 32', { w: 1.2, opacity: 0.5 }) + ink('M64 38 C 76 30, 90 28, 98 32', { w: 1.2, opacity: 0.5 }) +
      paint(blob(60, 41, 8, 9, 12), color) + shine('M55 37 L 57 35', 2.4);
    return svg('0 0 120 100', b, 'bow');
  };

  /* ---------------------- gift box (body + lid, stacked) ---------------------- */
  Art.giftBody = ({ color = C.lav, ribbon = C.rose, seed = 4 } = {}) => {
    const box = wrect(22, 64, 96, 78, +seed);
    const r = rng(+seed + 9); let dots = '';
    for (let i = 0; i < 9; i++) dots += dot(f(30 + r() * 80), f(74 + r() * 60), 2.4, C.paper);
    const b = paint(box, color, { solid: true }) + `<g opacity=".9">${dots}</g>` +
      hatch('M92 66 L116 66 L116 140 L92 140 Z', { opacity: 0.4 }) +
      paint(wrect(62, 64, 16, 78, +seed + 2, 0.8), ribbon, { dx: 0.8, dy: 1 }) +
      ink('M26 70 L 114 70', { w: 1.2, opacity: 0.35 });
    return svg('0 0 140 150', b, 'gift-body');
  };
  Art.giftLid = ({ color = C.lav, ribbon = C.rose, seed = 4 } = {}) => {
    const lid = wrect(14, 46, 112, 22, +seed + 5);
    const L = 'M70 46 C 52 18, 30 24, 38 40 C 44 50, 60 48, 70 46 Z';
    const R = 'M70 46 C 88 18, 110 24, 102 40 C 96 50, 80 48, 70 46 Z';
    const b = paint(L, ribbon) + paint(R, ribbon) + paint(lid, color, { solid: true }) +
      paint(wrect(62, 46, 16, 22, +seed + 7, 0.8), ribbon, { dx: 0.8, dy: 1 }) +
      paint(blob(70, 45, 7, 7, 3), ribbon) + shine('M20 52 L 40 52', 2.6);
    return svg('0 0 140 150', b, 'gift-lid');
  };

  /* ------------------------------- the cake ------------------------------- */
  Art.cake = () => {
    const plate = blob(130, 214, 122, 15, 21, 0.03, 12);
    const tierB = wrect(34, 138, 192, 74, 31, 1.4);
    const tierT = wrect(64, 86, 132, 56, 41, 1.4);
    // frosting with drips (bottom tier, cream)
    const fB = 'M30 136 C 60 128, 200 128, 230 136 L 230 146 C 226 154, 220 156, 218 146 C 210 144, 206 162, 198 160 C 192 158, 192 146, 186 146 C 176 146, 176 168, 166 166 C 158 164, 160 148, 150 148 C 142 148, 142 158, 134 158 C 126 158, 126 146, 116 146 C 106 146, 108 170, 96 168 C 86 166, 92 148, 82 148 C 72 148, 74 158, 64 158 C 54 158, 58 146, 48 146 C 40 146, 40 156, 34 154 C 28 152, 30 144, 30 136 Z';
    const fT = 'M60 84 C 90 76, 170 76, 200 84 L 200 94 C 196 102, 188 104, 186 94 C 178 92, 176 108, 168 106 C 160 104, 162 94, 154 94 C 146 94, 146 112, 136 110 C 128 108, 130 94, 122 94 C 114 94, 112 104, 104 104 C 96 104, 98 94, 90 94 C 82 94, 82 108, 74 106 C 66 104, 70 94, 64 94 C 60 94, 60 90, 60 84 Z';
    let sprinkles = ''; const r = rng(77);
    const sc = [C.butterDeep, C.lavDeep, C.sageDeep, C.roseDeep, C.skyDeep];
    for (let i = 0; i < 26; i++) {
      const x = 44 + r() * 172, y = 172 + r() * 34, a = r() * 180;
      sprinkles += `<path d="M${f(x)} ${f(y)} l4 0" transform="rotate(${f(a)} ${f(x)} ${f(y)})" stroke="${sc[i % 5]}" stroke-width="3.2" stroke-linecap="round"/>`;
    }
    let hearts = '';
    [[96, 124], [130, 122], [164, 124]].forEach(([x, y]) => {
      hearts += `<g transform="translate(${x - 9} ${y - 9}) scale(.18)">${paint(HEART_D, C.rose, { dx: 4, dy: 5 })}</g>`;
    });
    // candles
    const xs = [86, 108, 130, 152, 174];
    const cc = [C.pink, C.butter, C.lav, C.sage, C.pink];
    let candles = '';
    xs.forEach((x, i) => {
      const body = wrect(x - 5, 48, 10, 38, 50 + i, 0.6);
      candles +=
        `<g class="candle" data-i="${i}" tabindex="0" role="button">` +
        `<rect x="${x - 14}" y="4" width="28" height="84" fill="transparent"/>` +
        paint(body, cc[i], { dx: 0.6, dy: 0.8 }) +
        ink(`M${x - 5} 58 L${x + 5} 53 M${x - 5} 68 L${x + 5} 63 M${x - 5} 78 L${x + 5} 73`, { w: 1.4, opacity: 0.6 }) +
        ink(`M${x} 48 C ${x - 1} 45, ${x + 1} 43, ${x} 40`, { w: 1.6 }) +
        `<g class="flame-wrap" transform="translate(${x} 36)">` +
          `<circle class="glow" r="18" fill="url(#flameGlow)"/>` +
          `<g class="flame">` +
            paint('M0 -18 C 7 -8, 9 0, 0 5 C -9 0, -7 -8, 0 -18 Z', C.butterDeep, { dx: 0.3, dy: 0.3, w: 1.6 }) +
            `<path d="M0 -9 C 3 -4, 4 0, 0 2 C -4 0, -3 -4, 0 -9 Z" fill="#FFF6D6"/>` +
          `</g>` +
          `<g class="smoke">${ink('M0 2 C -5 -6, 5 -12, 0 -20 C -4 -26, 4 -32, 0 -38', { w: 1.6, opacity: 0.5 })}</g>` +
        `</g></g>`;
    });
    const b =
      paint(plate, C.lav) + ink('M30 216 C 80 224, 180 224, 232 216', { w: 1.2, opacity: 0.4 }) +
      paint(tierB, C.pink) + hatch('M196 140 L226 140 L226 212 L196 212 Z', { opacity: 0.45 }) + sprinkles +
      paint(fB, C.paper, { dx: 1, dy: 1.2 }) +
      paint(tierT, C.butter) + hatch('M172 88 L196 88 L196 140 L172 140 Z', { opacity: 0.45 }) + hearts +
      paint(fT, C.pink, { dx: 1, dy: 1.2 }) +
      paint(blob(130, 80, 9, 7, 60), C.rose) + shine('M126 77 L 128 75', 2.2) +
      candles;
    return svg('0 0 260 236', b, 'cake');
  };

  /* ------------------------------- envelope ------------------------------- */
  Art.envBack = () => svg('0 0 300 200', paint(wrect(4, 4, 292, 192, 61, 1.4), C.lavDeep, { solid: '#D3C9EE' }), 'env-back-art', 'preserveAspectRatio="none"');
  Art.envFront = () => {
    const pocket = 'M4 6 L150 110 L296 6 L296 196 L4 196 Z';
    const b = paint(pocket, C.lav, { solid: '#E9E2F7' }) +
      ink('M4 196 L 128 112 M296 196 L 172 112', { w: 1.4, opacity: 0.55 }) +
      hatch('M220 160 L296 120 L296 196 L210 196 Z', { opacity: 0.25 }) +
      `<g opacity=".7">${ink('M30 176 L 70 176', { w: 1.2, dash: '4 5' })}${ink('M30 184 L 90 184', { w: 1.2, dash: '4 5' })}</g>`;
    return svg('0 0 300 200', b, 'env-front-art', 'preserveAspectRatio="none"');
  };
  Art.envFlap = () => {
    const flap = 'M4 4 L296 4 L150 116 Z';
    const b = paint(flap, C.lav, { solid: '#E9E2F7' }) + hatch('M150 116 L296 4 L230 4 Z', { opacity: 0.25 }) +
      `<g transform="translate(134 92) scale(.32)">${paint(HEART_D, C.rose, { dx: 3, dy: 4 })}${shine('M25 36 C 26 29, 31 25, 37 25', 6)}</g>`;
    return svg('0 0 300 120', b, 'env-flap-art', 'preserveAspectRatio="none"');
  };

  /* bunting garland: a drooping string of little paper flags */
  Art.bunting = ({ n = 13 } = {}) => {
    const W = 1000, cols = [C.pink, C.butter, C.lav, C.sage, C.rose, C.skyDeep];
    const y = (x) => 18 + Math.sin((x / W) * Math.PI) * 46;
    let flags = '';
    for (let i = 0; i < n; i++) {
      const x0 = 30 + (i * (W - 60)) / n, x1 = x0 + (W - 60) / n - 8, xm = (x0 + x1) / 2;
      const d = `M${f(x0)} ${f(y(x0))} L${f(x1)} ${f(y(x1))} L${f(xm + (i % 2 ? 3 : -3))} ${f(y(xm) + 44)} Z`;
      flags += `<g class="flag" style="--i:${i}">${paint(d, cols[i % cols.length], { solid: true })}${i % 3 === 0 ? dot(f(xm), f(y(xm) + 16), 3.2, C.paper) : ''}</g>`;
    }
    const str = 'M0 10 ' + Array.from({ length: 21 }, (_, k) => { const x = (k / 20) * W; return `L${f(x)} ${f(y(x) - 2)}`; }).join(' ');
    return svg(`0 0 ${W} 120`, ink(str, { w: 2 }) + flags, 'bunting-art', 'preserveAspectRatio="none"');
  };

  /* --------------------------- little doodles --------------------------- */
  Art.swirl = () => svg('0 0 100 60', ink('M6 40 C 20 10, 40 10, 42 28 C 44 44, 26 44, 30 30 C 36 12, 64 14, 70 30 C 74 42, 86 40, 94 20', { w: 2 }), 'doodle');
  Art.arrow = () => svg('0 0 120 80', ink('M8 12 C 30 60, 70 70, 106 54', { w: 2 }) + ink('M92 44 L 107 54 L 92 64', { w: 2 }), 'doodle');
  Art.underline = () => svg('0 0 300 24', ink('M6 14 C 60 6, 150 18, 220 10 C 250 7, 276 10, 294 14', { w: 3 }) + ink('M40 19 C 100 14, 180 22, 260 16', { w: 1.6, opacity: 0.6 }), 'doodle underline-art', 'preserveAspectRatio="none"');
  Art.dots = () => svg('0 0 120 20', [10, 34, 58, 82, 106].map((x, i) => dot(x, 10 + (i % 2 ? 2 : -2), 3, [C.rose, C.butterDeep, C.lavDeep, C.sageDeep, C.pinkDeep][i])).join(''), 'doodle');
  Art.cloud = ({ color = C.paper } = {}) => svg('0 0 140 70', paint('M20 56 C 4 56, 4 34, 22 34 C 22 14, 50 10, 58 26 C 66 8, 98 10, 100 30 C 118 26, 134 40, 124 56 Z', color), 'cloud');

  /* ------------------ "photo" scenes for the polaroids ------------------ */
  function scene(bg, inner) {
    return svg('0 0 200 170', `<rect x="0" y="0" width="200" height="170" fill="${bg}" filter="url(#wc)"/>${inner}`, 'scene', 'preserveAspectRatio="xMidYMid slice"');
  }
  Art.sceneDrinks = () => {
    const cup = (x, color, seed) =>
      paint(`M${x} 70 L${x + 46} 70 L${x + 40} 150 L${x + 6} 150 Z`, '#FFFFFF', { opacity: 0.9 }) +
      wash(`M${x + 3} 96 L${x + 43} 96 L${x + 40} 148 L${x + 6} 148 Z`, color) +
      [0, 1, 2, 3, 4].map((i) => dot(x + 12 + (i % 3) * 10, 134 + (i > 2 ? 8 : 0), 4.2, INK)).join('') +
      paint(wrect(x - 4, 62, 54, 10, seed, 1), C.paper) +
      ink(`M${x + 28} 64 L${x + 38} 22`, { w: 5, color: C.roseDeep }) + ink(`M${x + 28} 64 L${x + 38} 22`, { w: 1.4 }) +
      shine(`M${x + 8} 80 L${x + 10} 110`, 3);
    return scene(C.butter,
      cup(34, C.peach, 3) + cup(118, C.lav, 6) +
      `<g transform="translate(86 34) scale(.28)">${paint(HEART_D, C.rose, { dx: 4, dy: 5 })}</g>` +
      `<g transform="translate(98 70) scale(.16)">${paint(HEART_D, C.pink, { dx: 4, dy: 5 })}</g>` +
      ink('M10 158 C 60 152, 140 160, 192 154', { w: 1.4, opacity: 0.5 }));
  };
  Art.sceneNight = () => {
    let stars = ''; const r = rng(17);
    for (let i = 0; i < 9; i++) {
      const x = 14 + r() * 172, y = 10 + r() * 100, s = 5 + r() * 6;
      stars += paint(starPath(x, y, s, s * 0.5, i + 2), C.butter, { dx: 0.4, dy: 0.4, w: 1.4 });
    }
    return scene(C.night,
      `<rect x="0" y="0" width="200" height="170" fill="${C.lavDeep}" opacity=".35"/>` + stars +
      paint('M150 22 C 132 26, 126 52, 140 64 C 152 74, 170 70, 176 58 C 160 62, 144 50, 150 22 Z', C.butter) +
      paint('M0 140 C 40 124, 80 130, 110 140 C 140 128, 170 126, 200 136 L200 170 L0 170 Z', C.sageDeep) +
      paint(blob(64, 146, 9, 6, 4), C.butter, { w: 1.4 }));
  };
  Art.sceneMeadow = () => {
    let fl = ''; const r = rng(23);
    const cols = [C.pink, C.butter, C.lav, C.rose, C.paper];
    for (let i = 0; i < 11; i++) {
      const x = 10 + r() * 180, y = 112 + r() * 46;
      fl += ink(`M${f(x)} ${f(y)} L${f(x)} ${f(y + 16)}`, { w: 1.4, color: C.sageDeep }) +
        paint(blob(x, y, 6, 6, i + 3, 0.18, 7), cols[i % 5], { dx: 0.6, dy: 0.8, w: 1.4 }) + dot(f(x), f(y), 1.6, INK);
    }
    return scene(C.sky,
      `<g transform="translate(14 14) scale(.5)">${Art.cloud().replace(/<\/?svg[^>]*>/g, '')}</g>` +
      `<g transform="translate(120 30) scale(.38)">${Art.cloud().replace(/<\/?svg[^>]*>/g, '')}</g>` +
      paint('M0 106 C 50 96, 120 112, 200 98 L200 170 L0 170 Z', C.sage) + fl +
      `<g transform="translate(104 50) scale(.42) rotate(-12)">${Art.butterfly().replace(/<\/?svg[^>]*>/g, '')}</g>`);
  };
  Art.sceneSea = () => scene(C.peach,
    `<rect x="0" y="0" width="200" height="90" fill="${C.pink}" opacity=".55" filter="url(#wc)"/>` +
    paint(blob(100, 82, 28, 28, 9, 0.04), C.butterDeep) +
    paint('M0 86 C 30 80, 60 90, 100 84 C 140 78, 170 90, 200 84 L200 170 L0 170 Z', C.skyDeep) +
    ink('M20 108 C 30 102, 40 114, 52 106 M110 104 C 122 98, 132 110, 144 102 M60 130 C 72 124, 82 136, 94 128 M140 140 C 152 134, 162 146, 176 138', { w: 1.6, color: '#fff' }) +
    paint('M0 150 C 50 140, 120 156, 200 146 L200 170 L0 170 Z', C.butter) +
    ink('M54 40 C 58 36, 62 36, 66 40 C 70 36, 74 36, 78 40', { w: 1.6 }) + ink('M128 30 C 131 27, 134 27, 137 30 C 140 27, 143 27, 146 30', { w: 1.4 }));

  /* -------- confetti bits (small shapes from the same hand) -------- */
  Art.bit = (kind, color) => {
    if (kind === 'heart') return Art.heart({ color });
    if (kind === 'star') return Art.star({ color, seed: Math.floor(Math.random() * 9) + 1 });
    return Art.sparkle({ color });
  };

  Art.C = C;
  Art.INK = INK;
  Art.blob = blob;
  window.Art = Art;
})();
