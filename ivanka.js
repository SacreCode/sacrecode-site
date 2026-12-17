import { D, NX, NY, AR } from './dsim-dots.js';
const $ = id => document.getElementById(id), all = (s, r = document) => [...r.querySelectorAll(s)];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const rnd = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
const INK = '#1C1B19', GR = '#6B675F', MAG = '#E8368F', MI = '#C21F72', TAU = Math.PI * 2;

/* 1 · Lens. The opening sentence changes with the reader. ?for=ai or ?for=enterprise in a link presets it. */
const SAY = {
  both: 'I bring Salesforce and AI into regulated companies, startups and education, and I invented a way to <strong>measure</strong> how generic AI output is versus original.',
  ai: 'I build ways to <strong>evaluate</strong> AI output, trained as a psychologist and a semiotician. Δsim is patent pending, and I answered the EU consultation on Article 50.',
  enterprise: 'I lead Salesforce rollouts in <strong>regulated</strong> medtech and pharma, and I help companies choose the AI tools worth adopting.'
};
function lens(k) { if (!SAY[k]) return; $('say').innerHTML = SAY[k]; all('[data-lens]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lens === k)); }
all('[data-lens]').forEach(b => b.addEventListener('click', () => lens(b.dataset.lens)));
lens(new URLSearchParams(location.search).get('for'));

/* 2 · Rising headlines, reveals, progress line */
all('.kw').forEach(el => { el.innerHTML = el.textContent.trim().split(/\s+/).map((w, i) => { const key = w[0] === '_'; return `<span class="w${key ? ' key' : ''}" style="--i:${i}"><span>${key ? w.slice(1) : w}</span></span>`; }).join(' '); });
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: 0.06 });
all('.see').forEach(e => seen.observe(e));
const prog = () => { $('prog').style.transform = `scaleX(${Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))})`; };
addEventListener('scroll', prog, { passive: true }); prog();

/* 3 · Canvases: each one draws only while it is on screen */
function fit(c) {
  const W = c.clientWidth, H = c.clientHeight, d = Math.min(c.id === 'field' ? 1.5 : 2, devicePixelRatio || 1), x = c.getContext('2d');
  if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); }
  x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); return [x, W, H];
}
const live = new Map();
function scene(c, draw) {
  const s = { c, draw, on: false, t0: null }; live.set(c, s);
  new IntersectionObserver(([e]) => { s.on = e.isIntersecting; if (s.on && RM) draw(...fit(c), 20); }, { rootMargin: '80px' }).observe(c);
  new ResizeObserver(() => { if (RM) draw(...fit(c), 20); }).observe(c);
}
function loop(now) { live.forEach(s => { if (s.on) { s.t0 ??= now; s.draw(...fit(s.c), (now - s.t0) / 1000); } }); requestAnimationFrame(loop); }
if (!RM) requestAnimationFrame(loop);

const line = (x, a, b, c, d) => { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); };
function bloom(x, X, Y, R, cols, a) { const g = x.createRadialGradient(X, Y, 0, X, Y, R); const L = cols[2]; [[0, cols[0], 1], [.26, cols[1], .78], [.48, L, .5], [.66, L, .24], [.83, L, .07], [1, L, 0]].forEach(([p, c, k]) => g.addColorStop(p, `rgba(${c},${a * k})`)); x.fillStyle = g; x.fillRect(X - R, Y - R, 2 * R, 2 * R); }
const SUN = ['215,245,90', '255,154,122', '255,106,69'], SEA = ['215,245,90', '47,208,230', '53,80,232'], DUSK = ['47,208,230', '142,92,240', '232,54,143'], IRIS = ['142,92,240', '232,54,143', '255,106,69'];
function label(x, s, X, Y, al = 'left', col = GR) { x.font = '400 12px "IBM Plex Mono",monospace'; try { x.letterSpacing = '1px'; } catch (e) {} x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = col; x.fillText(s, X, Y); }
function node(x, X, Y, r = 3.6, fill = '#fff') { x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = fill; x.fill(); x.strokeStyle = INK; x.lineWidth = .9; x.stroke(); }

/* Opening: a crowd of grey copies around one original in colour */
const CROWD = Array.from({ length: 150 }, (_, i) => { const a = rnd(i, 1) * TAU, r = 1.05 + Math.pow(rnd(i, 2), .7) * 2.5; return [Math.cos(a) * r, (rnd(i, 3) - .5) * 2.5, Math.sin(a) * r, .8 + Math.pow(rnd(i, 4), 3) * 7, rnd(i, 5)]; });
let mx = 0, my = 0, px = 0, py = 0;
addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });

/* Pale washes that drift slowly; the middle stays white */
const WASH = [[.04, .14, .46, '214,232,252', 0], [.97, .1, .42, '252,222,236', 1.7], [.02, .92, .44, '233,224,252', 3.1], [.99, .88, .48, '253,228,214', 4.4], [.68, .02, .3, '238,246,214', 5.6]];
const soft = document.createElement('canvas');
function washes(out, W, H, t, g) {
  const x = soft.getContext('2d'), z = 8; soft.width = Math.ceil(W / z); soft.height = Math.ceil(H / z); x.scale(1 / z, 1 / z);
  const D = Math.max(W, H * 1.1);
  WASH.forEach(([u, v, r, c, ph]) => { const X = u * W + Math.sin(t * .11 + ph) * W * .05 + px * 30, Y = v * H + Math.cos(t * .09 + ph) * H * .06, R = r * D * (1 + .06 * Math.sin(t * .13 + ph)), q = x.createRadialGradient(X, Y, 0, X, Y, R); [[0, .95], [.35, .66], [.65, .26], [1, 0]].forEach(([p, k]) => q.addColorStop(p, `rgba(${c},${k * g})`)); x.fillStyle = q; x.fillRect(0, 0, W, H); });
  out.imageSmoothingQuality = 'high'; out.drawImage(soft, 0, 0, W, H);
}
/* Orbits in real depth: the far half is drawn behind her, the near half in front */
const RINGS = [{ r: 1.2, tx: 1.24, rz: -.16, s: .07, ticks: 1 }, { r: 1.42, tx: 1.34, rz: .2, s: -.06 }];
const BALLS = [[0, .9, .085, '#FFFFFF', '#E3D9FB', '#B9A6EE'], [1, 3.6, .06, '#FFFFFF', '#FBDDE9', '#EBAFC8'], [1, .4, .036, '#FFFFFF', '#D3ECF8', '#9CCDE6']];
const PLATE = Array.from({ length: 5 }, (_, i) => ({ a: rnd(i, 11) * TAU, r: .85 + rnd(i, 12) * .6, y: -1.15 + i / 4 * 1.95, z: .055 + rnd(i, 13) * .085, s: .07 + rnd(i, 14) * .1, c: ['226,217,252', '251,219,233', '253,226,212', '212,234,248', '236,245,212'][i] }));
let G = null;
function measure() { const m = $('me').getBoundingClientRect(), f = $('field').getBoundingClientRect(), n = all('.name span').map(e => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return { s: e.dataset.t, x: r.left - f.left + parseFloat(cs.paddingLeft), y: r.top - f.top, fs: parseFloat(cs.fontSize) }; }); G = { x: m.left - f.left, y: m.top - f.top, w: m.width, h: m.height, n, gap: W9() }; }
function W9() { const l = document.querySelector('.say').getBoundingClientRect(), r = document.querySelector('.proofs').getBoundingClientRect(), m = $('me').getBoundingClientRect(), c = m.left + m.width / 2; return innerWidth > 900 ? Math.max(120, Math.min(c - l.right, r.left - c)) : 1e4; }
function world(W, H, t) {
  const cx = G.x + G.w / 2, cy = G.y + G.h * .6, U = W > 900 ? Math.min(G.w * .5, G.gap * .68) : G.w * .5, yaw = px * .7, cY = Math.cos(yaw), sY = Math.sin(yaw);
  const pr = (X, Y, Z) => { const x1 = X * cY + Z * sY, z1 = -X * sY + Z * cY, k = 4.2 / (4.2 - z1); return [cx + x1 * U * k + px * -26 * z1, cy + (Y + py * .25 * z1) * U * k, z1, k]; };
  const on = (R, a) => { const X = Math.cos(a) * R.r, Y0 = Math.sin(a) * R.r, Y = Y0 * Math.cos(R.tx), Z = Y0 * Math.sin(R.tx), c = Math.cos(R.rz), s = Math.sin(R.rz); return pr(X * c - Y * s, X * s + Y * c, Z); };
  return { cx, cy, U, pr, on };
}
const face = (X, Y, r) => { const d = Math.hypot((X - G.x - G.w * .5) / (G.w * .27 + r), (Y - G.y - G.h * .24) / (G.h * .25 + r)); return sm(.96, 1.22, d) * (Y > G.y + G.h * .22 ? 1 - .9 * sm(.94, 1.12, (Math.abs(X - G.x - G.w / 2) + r * .6) / G.gap) : 1); };
function bodies(x, W, H, t, g, near) {
  const w = world(W, H, t), pick = z => near ? z > 0 : z <= 0;
  RINGS.forEach((R, k) => {
    const n = R.ticks ? 120 : 90; x.strokeStyle = INK; x.lineWidth = .8;
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + t * R.s, p = w.on(R, a), q = w.on(R, a + TAU / n * 1.02); if (!pick(p[2]) || i / n > g) continue;
      x.globalAlpha = near ? .55 * face(p[0], p[1], 4) : .22 * (Math.abs(p[0] - w.cx) > G.gap * .98 ? .35 : 1);
      if (R.ticks) { const o = w.on({ ...R, r: R.r * (i % 10 ? 1.045 : 1.1) }, a), hot = i === 8; x.strokeStyle = hot ? MAG : INK; x.lineWidth = hot ? 2 : .8; line(x, p[0], p[1], o[0], o[1]); }
      else line(x, p[0], p[1], q[0], q[1]);
    }
  });
  x.globalAlpha = 1;
  const things = [];
  BALLS.forEach(([ri, ph, r, c0, c1, c2]) => { const p = w.on(RINGS[ri], ph + t * RINGS[ri].s * 1.5); things.push({ p, d: () => { const R = r * 1.05 * w.U * p[3] * g, al = near ? face(p[0], p[1], R) : .75, gr = x.createRadialGradient(p[0] + R * .25, p[1] + R * .3, R * .1, p[0], p[1], R); gr.addColorStop(0, c0 + 'D0'); gr.addColorStop(.55, c1 + 'B8'); gr.addColorStop(.88, c2 + 'C8'); gr.addColorStop(1, c1 + 'E8'); x.globalAlpha = al; x.fillStyle = gr; x.beginPath(); x.arc(p[0], p[1], R, 0, TAU); x.fill(); const hl = x.createRadialGradient(p[0] - R * .4, p[1] - R * .45, 0, p[0] - R * .4, p[1] - R * .45, R * .55); hl.addColorStop(0, 'rgba(255,255,255,.85)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = hl; x.fill(); } }); });
  PLATE.forEach((b, i) => {
    const a = b.a + t * b.s, Y = b.y + Math.sin(t * .4 + i) * .05, p = w.pr(Math.cos(a) * b.r, Y, Math.sin(a) * b.r);
    things.push({ p, d: () => {
      const ra = t * (.25 + b.s) + i, rb = i * .8 + t * .17, e = b.z, c = Math.cos(ra), s = Math.sin(ra), cb = Math.cos(rb), sb = Math.sin(rb);
      const Q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => { const X = u * e * c, Z = u * e * s, Y2 = v * e * cb - Z * sb, Z2 = v * e * sb + Z * cb; return w.pr(Math.cos(a) * b.r + X, Y + Y2, Math.sin(a) * b.r + Z2); });
      x.globalAlpha = g * (near ? face(p[0], p[1], 10) : .6 * Math.max(.3, face(p[0], p[1], 0))); x.beginPath(); Q.forEach((q, j) => j ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath();
      const gr = x.createLinearGradient(Q[0][0], Q[0][1], Q[2][0], Q[2][1]); gr.addColorStop(0, `rgba(${b.c},.82)`); gr.addColorStop(1, `rgba(${b.c},.28)`); x.fillStyle = gr; x.fill(); x.strokeStyle = 'rgba(28,27,25,.34)'; x.lineWidth = .7; x.stroke();
    } });
  });
  things.filter(o => pick(o.p[2])).sort((a, b) => a.p[2] - b.p[2]).forEach(o => o.d()); x.globalAlpha = 1;
}
scene($('field'), (x, W, H, t) => {
  px += (mx - px) * .05; py += (my - py) * .05; measure();
  const g = sm(0, 2.2, t), cx = G.x + G.w / 2, cy = G.y + G.h * .4;
  washes(x, W, H, t, g);
  const ya = t * .04 + px * .5, c = Math.cos(ya), s = Math.sin(ya), K = Math.min(W * .21, G.w * .6);
  for (const [a, yy, z, r, h] of CROWD) {
    const X3 = a * c - z * s, Z3 = a * s + z * c, p = 4.6 / (4.6 + Z3), X = cx + X3 * K * p, Y = cy + (yy + py * .3) * K * p; if (X < -9 || X > W + 9 || Y < 0) continue;
    const side = W > 900 ? 1 - .8 * sm(1.15, 1.45, Math.abs(X - cx) / K) : .5; x.globalAlpha = Math.min(.4, .12 + .2 * p) * side * g; x.beginPath(); x.arc(X, Y, Math.min(5, r * p * .7), 0, TAU);
    if (h > .7) { x.strokeStyle = GR; x.lineWidth = .8; x.stroke(); } else { x.fillStyle = '#A8A49C'; x.fill(); }
  }
  /* the name's copies: hairline echoes falling back towards the centre */
  x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.lineWidth = .7;
  G.n.forEach(({ s: str, x: X, y: Y, fs }, i) => { for (let k = 3; k > 0; k--) { const q = 1 - k * (.026 + .005 * Math.sin(t * .5 + i)) * g, ox = px * 16 * k; x.save(); x.translate(cx + ox, cy); x.scale(q, q); x.translate(-cx, -cy); x.font = `400 ${fs}px "Instrument Serif",serif`; try { x.letterSpacing = -.022 * fs + 'px'; } catch (e) {} x.strokeStyle = '#8C7BD8'; x.globalAlpha = .34 * (1 - k / 4.4) * g; x.strokeText(str, X, Y + fs * .78); x.restore(); } });
  x.globalAlpha = 1; bodies(x, W, H, t, g, false);
});
scene($('front'), (x, W, H, t) => {
  if (!G) measure(); const g = sm(.3, 2.6, t), off = $('front').getBoundingClientRect().top - $('field').getBoundingClientRect().top; x.save(); x.translate(0, -off);
  x.globalAlpha = 1; bodies(x, W, H, t, g, true); x.restore();
});

/* Panel 01: real dates. SacreCode runs beside the jobs, in colour. */
const JOB = [['Proximity', 2016.17, 2016.67, 0], ['Dzinga', 2017, 2018, 1], ['Interactive Pro', 2018.17, 2019, 2], ['Cognizant, MSD', 2019, 2021.5, 3], ['Consulting', 2021.42, 2023.45, 4], ['Zimmer Biomet', 2023.42, 2027, 5], ['SacreCode', 2020.67, 2027, 6]];
const FIG = {
  threads(x, W, H, t) {
    const X = y => 2 + (y - 2016) / 11 * (W - 4), g = sm(.1, 2, t), st = (H - 44) / 7;
    x.lineWidth = .8; for (let y = 2016; y <= 2027; y++) { x.strokeStyle = INK; x.globalAlpha = .14; line(x, X(y), 8, X(y), H - 22); x.globalAlpha = 1; }
    [2016, 2020, 2024].forEach(y => label(x, y, X(y), H - 9)); label(x, 2027, W, H - 9, 'right');
    JOB.forEach(([n, a, b, k]) => {
      const y = 26 + k * st, me = k === 6, e = a + (b - a) * sm(k * .07, .5 + k * .07, g);
      if (me) { bloom(x, X(2023.9), y - 30, Math.min(104, W * .28), DUSK, .5); const gr = x.createLinearGradient(X(a), 0, X(b), 0); gr.addColorStop(0, '#2FD0E6'); gr.addColorStop(.5, '#8E5CF0'); gr.addColorStop(1, '#E8368F'); x.strokeStyle = gr; x.lineWidth = 3; } else { x.strokeStyle = INK; x.lineWidth = 1.2; }
      line(x, X(a), y, X(e), y); node(x, X(a), y); if (g > .95 && b < 2027) node(x, X(b), y);
      const r = a > 2022; label(x, n, r ? W : X(a) + 1, y - 13, r ? 'right' : 'left', me ? MI : INK);
    });
  },
  /* Panel 02: the work rising above what machines already reproduce */
  peak(x, W, H, t) {
    const g = sm(0, 2.2, t), n = 22, cx = W * .42, w = Math.min(W * .74, 440);
    bloom(x, cx, H * .5, H * .5, IRIS, .62 * g);
    for (let j = 0; j < n; j++) {
      const z = j / (n - 1), y0 = H * .5 + z * H * .42, ww = w * (.62 + .38 * z), q = Math.exp(-Math.pow((z - .46) / .2, 2));
      x.beginPath(); for (let i = 0; i <= 70; i++) { const u = i / 70 - .5, h = Math.exp(-Math.pow(u / .1, 2)) * q * H * .52 * g + Math.sin(u * 22 + j * 1.3 + t * .35) * 2 + Math.sin(u * 47 - j) * 1.2; const X = cx + u * ww, Y = y0 - h; i ? x.lineTo(X, Y) : x.moveTo(X, Y); }
      x.strokeStyle = INK; x.globalAlpha = .28 + .45 * z; x.lineWidth = .8; x.stroke(); x.globalAlpha = 1;
    }
    const rx = W - 8, top = 16, bot = H - 14; x.strokeStyle = INK; x.lineWidth = .9; line(x, rx, top, rx, bot);
    for (let i = 0; i <= 20; i++) line(x, rx - (i % 5 ? 5 : 10), top + (bot - top) * i / 20, rx, top + (bot - top) * i / 20);
    label(x, 'Only you', rx - 16, top + 2, 'right', MI); label(x, 'Anyone', rx - 16, bot - 2, 'right');
    const Y = bot - (bot - top) * .9 * g; x.strokeStyle = MAG; x.lineWidth = 1.8; line(x, rx - 20, Y, rx, Y); node(x, cx, H * .5 + .46 * H * .42 - H * .52 * g, 4, MAG);
  },
  /* Panel 03 */
  globe(x, W, H, t) {
    const R = Math.min(H * .4, W * .21), cx = W / 2, cy = H / 2, a = t * .12; bloom(x, cx, cy, H * .5, SEA, .55);
    const P = (la, lo) => { const c = Math.cos(la), X = c * Math.cos(lo + a), Z = c * Math.sin(lo + a), Y = Math.sin(la); return [cx + X * R, cy - (Y * .94 - Z * .34) * R, Z * .94 + Y * .34]; };
    for (let i = 0; i < 620; i++) { const y = 1 - 2 * (i + .5) / 620, p = P(Math.asin(y), i * 2.39996); x.globalAlpha = p[2] > 0 ? .16 : .75; x.fillStyle = p[2] > 0 ? GR : INK; x.beginPath(); x.arc(p[0], p[1], p[2] > 0 ? .9 : 1.25, 0, TAU); x.fill(); }
    x.globalAlpha = 1;
    [['Employers', -1, -.5], [W < 420 ? 'Schools' : 'Universities', -1, .55], ['Research', 1, -.55], ['Community', 1, .5]].forEach(([s, sx, sy]) => { const X = cx + sx * R * .62, Y = cy + sy * R * 1.05, E = cx + sx * (R + (W < 420 ? 4 : 16)); x.strokeStyle = INK; x.lineWidth = .9; x.setLineDash([2, 4]); line(x, X, Y, E, Y); x.setLineDash([]); node(x, X, Y); label(x, s, E + sx * 5, Y, sx < 0 ? 'right' : 'left', INK); });
  },
  /* Panel 04 */
  plates(x, W, H, t) {
    const g = sm(0, 1.8, t), cx = W * (W < 420 ? .33 : .42), w = Math.min(W * (W < 420 ? .27 : .3), 150), a = .72 + Math.sin(t * .22) * .12;
    ['Psychology', 'Semiotics', 'Systems'].forEach((s, k) => {
      const j = 2 - k, y = H * .5 + (j - 1) * 62 * g, Q = (u, v) => [cx + (u * Math.cos(a) - v * Math.sin(a)) * w, y + (u * Math.sin(a) + v * Math.cos(a)) * w * .3];
      const path = () => { x.beginPath(); [[-.7, -.7], [.7, -.7], [.7, .7], [-.7, .7]].forEach(([u, v], i) => { const p = Q(u, v); i ? x.lineTo(...p) : x.moveTo(...p); }); x.closePath(); };
      path(); x.fillStyle = 'rgba(255,255,255,.78)'; x.fill(); if (j === 0) { x.save(); path(); x.clip(); bloom(x, cx, y, w * 1.15, SUN, .95); x.restore(); }
      x.strokeStyle = INK; x.lineWidth = .9; path(); x.stroke(); x.globalAlpha = .35;
      for (let i = -3; i <= 3; i++) { const p = Q(i * .175, -.7), q = Q(i * .175, .7); line(x, ...p, ...q); if (j === 0) { const m = Q(-.7, i * .175), n = Q(.7, i * .175); line(x, ...m, ...n); } } x.globalAlpha = 1;
      const e = Q(.7, -.7), X = Math.max(e[0], cx + w * .8); x.setLineDash([2, 4]); line(x, e[0], e[1], cx + w * 1.12, e[1]); x.setLineDash([]); node(x, ...e); label(x, s, cx + w * 1.12 + 7, e[1], 'left', INK);
    });
  }
};
all('[data-fig]').forEach(c => scene(c, FIG[c.dataset.fig]));

/* 4 · Δsim: the portrait turns into a copy of a copy */
function dots(x, X0, Y0, P, t, maxY) {
  const al = sm(.02, .12, t); if (al <= 0) return;
  const g = P / NX, sat = 1 - sm(.16, .46, t), ol = sm(.44, .72, t), dr = sm(.58, 1, t) * .8, sc = sm(.55, 1, t) * P * .34; x.lineWidth = .8;
  for (let i = 0; i < NX * NY; i++) {
    const h = D.substr(i * 3, 3); if (h === '...' || rnd(i, 1) < dr) continue;
    let r = parseInt(h[0], 16) * 17, q = parseInt(h[1], 16) * 17, b = parseInt(h[2], 16) * 17; const l = (r * .3 + q * .59 + b * .11) / 255, k = 28 + l * 90;
    r = r * sat + k * (1 - sat); q = q * sat + k * (1 - sat); b = b * sat + k * (1 - sat);
    const an = rnd(i, 2) * TAU, m = sc * rnd(i, 3) * rnd(i, 4), X = X0 + (i % NX + .5) * g + Math.cos(an) * m, Y = Y0 + (Math.floor(i / NX) + .5) * g * (AR * NX / NY) + Math.sin(an) * m; if (Y > maxY) continue;
    const rad = g * (.54 * sat + (1 - sat) * Math.max(.06, .66 * (1 - Math.min(1, Math.max(0, (l - .12) / .72))))), col = `rgba(${r | 0},${q | 0},${b | 0},${al})`;
    x.beginPath(); x.arc(X, Y, rad, 0, TAU); if (rnd(i, 5) < ol) { x.strokeStyle = col; x.stroke(); } else { x.fillStyle = col; x.fill(); }
  }
}
function portrait(x, X, Y, P, t, maxY) { const im = $('me'); if (im.complete && im.naturalWidth) { x.globalAlpha = 1 - sm(.05, .2, t); if (x.globalAlpha > 0) x.drawImage(im, X, Y, P, P * AR); x.globalAlpha = 1; } dots(x, X, Y, P, t, maxY); }
/* Same scale as sacrecode.com: near 1 is only you, near 0 is anyone. Illustrative values. */
const DRIFT = [
  ['0.93', 'Only you', 'I bring Salesforce and AI into regulated companies, startups and education, and I invented a way to measure how generic AI output is versus original.'],
  ['0.71', 'A copy', 'I bring AI into companies and measure the quality of AI output.'],
  ['0.54', 'Still imitable', 'AI leader helping companies scale innovative solutions.'],
  ['0.21', 'Already cloned', 'Results-driven professional passionate about leveraging AI.'],
  ['0.07', 'Anyone could make this', 'Passionate about innovation.']];
let redraw = null;
function dsim() {
  const st = $('strip'), sc = $('scan'), rg = $('rg');
  const strip = () => { const [x, W, H] = fit(st), T = W >= 520 ? [0, .2, .42, .64, .84] : [0, .38, .8], P = Math.min(W / T.length * .96, H / AR * .98); T.forEach((t, i) => portrait(x, W / T.length * (i + .5) - P / 2, H - P * AR, P, t, H)); };
  const scan = () => { const t = rg.value / 1000, [x, W, H] = fit(sc), P = Math.min(W, H / AR), k = t < .12 ? 0 : t < .34 ? 1 : t < .6 ? 2 : t < .84 ? 3 : 4; portrait(x, (W - P) / 2, H - P * AR, P, t, H); $('rn').textContent = DRIFT[k][0]; $('rv').textContent = DRIFT[k][1]; $('rq').textContent = DRIFT[k][2]; rg.setAttribute('aria-valuetext', DRIFT[k][1]); };
  rg.addEventListener('input', scan); redraw = () => { strip(); scan(); }; redraw();
}
addEventListener('resize', () => { if (redraw && $('dos').open) redraw(); });

/* 5 · Dossier */
const WITS = [
  ['Some people leave a mark through the work they deliver. Others leave a mark through the way they make people feel. Ivanka does both. She combines strong technical expertise, analytical thinking, attention to detail, and an exceptional ability to navigate complex business challenges.', 'Ricardo Pinheiro · Business Systems Lead Analyst (6× Salesforce certified), Zimmer Biomet · Dec 2026'],
  ['Ivanna is an intellectual, with the discipline of an enterprise technology leader and the imagination of an inventor. She brings deep Salesforce and digital transformation experience, connecting strategy, AI, customer experience and human behaviour.', 'Wendy Morée · Fractional BizDev Director, Cumulocity · Mentor · Sep 2026'],
  ['Ivanna is an excellent Functional Lead Architect. I was particularly impressed by her ability to handle even the toughest clients effortlessly. Many times, Ivanna would go deep and find answers on her own, without a developer’s support.', 'Cristina Jantic · Direct report at Cognizant · Mar 2021'],
  ['I worked with Ivanna on a couple of client engagements involving Pardot implementations, and found her to be very professional and capable... she displayed a wealth of knowledge and applied this to great effect.', 'Edward Foster · COO, Mint Consulting · Direct manager · Jun 2022'],
  ['Ivanna joined an already established team and instantly made a positive impact. Owning tasks, leading decision making conversations, and demonstrating her extensive understanding of Pardot.', 'Chris Turner · Senior Delivery Manager (SAFe, PRINCE2) · Jun 2022'],
  ['Ivanna created a comprehensive customer journey map, identified relevant contact points and created a communication strategy for customers. The results of this work have been applied for general Dzinga marketing communication strategy.', 'Alex Blinov · Product VP · Jan 2019'],
  ['Her positivity and solution-oriented approach helped to foster a fun and productive working environment... her knowledge and expertise of all things Salesforce Marketing Cloud related proved to be invaluable.', 'Adam Kirschner · Digital Marketing Technology Lead, AARP Services · May 2021'],
  ['Ivanna is a problem-solver at heart that knows everything about Salesforce and Pardot... She is consistently trying to raise the bar and never allows anyone to accept status quo.', 'Matt Bangsund · Head of Brand and Communications, Arden University · Mar 2019'],
  ['Ivanna is exceptional marketer: great sociological and psychological education + already impressive work experience + being always up to date with latest marketing knowledge.', 'Jakub Oleksy · Marketing and Growth Leader · Direct manager · Nov 2017'],
  ['Ivanna is an excellent mentor and a great inspiration. Has a brilliant ability to stay calm and never lose her composure under stress. A great team leader.', 'Alana Maria Carazon · Senior IT Program and Delivery Manager · Oct 2017'],
  ['Ivanna has that rare combination of being both a brilliant marketing strategist and a great executor too. She delivers real business benefits through engaging with employees and leading by example.', 'Michal Magierowski · Team collaborator · Sep 2017']];
const row = (d, h, p = '') => `<div class="row"><span class="lb s mg">${d}</span><h4>${h}</h4>${p && `<p>${p}</p>`}</div>`;
const TAB = {
  dsim: () => `<h2>Δsim measures how hard a work is to <strong>imitate</strong>.</h2>
    <canvas class="strip" id="strip" role="img" aria-label="Five portraits of Ivanka, from full colour to scattered dots"></canvas>
    <div class="ends lb s"><span>Original</span><span>Copy of a copy</span></div>
    <p>AI detectors ask whether a machine made something. Δsim asks whether a machine could have. The idea comes from Baudrillard’s theory of simulacra, the method from embedding geometry, and I designed and built the working engine myself.</p>
    <div class="scrub"><div class="g"><canvas id="scan" aria-hidden="true"></canvas><div aria-live="polite"><div class="n" id="rn"></div><div class="lb s mg" id="rv" style="margin-top:8px"></div><p class="q" id="rq"></p></div></div>
    <input type="range" id="rg" min="0" max="1000" value="0" aria-label="From original to copy of a copy"><div class="ends lb s" style="margin:0"><span>Original</span><span>Drag to copy me</span></div><p class="lb s" style="margin:14px 0 0">Illustrative readings, not live scores</p></div>
    <div class="form">Δsim(W) = 1 − max<sub>k</sub> cos(E(W), E(P<sub>k</sub>))</div>
    <p>W is the work, P are its nearest machine-made neighbours, E turns both into points in meaning space. Near 0, anyone could make it. Near 1, only you.</p>
    <p>The engine runs on Python and FastAPI, with Claude for descriptors, MiniLM and Voyage for embeddings, 26-field provenance logging in Supabase, and repeat-run stability checks.</p>
    <div class="acts" style="margin-top:26px"><a class="btn hot" href="../index.html#navigator">Open the Navigator</a><button type="button" class="btn" data-open="record">See the dated record</button></div>`,
  enterprise: () => `<h2>Enterprise Architecture across the <strong>Globe</strong>.</h2>
    ${row('Jun 2023 – Dec 2026', 'Zimmer Biomet EMEA', 'Senior Business Analyst, Digital Transformation. IT lead for Central Europe and Emerging Markets, and member of the AI Tiger Team. Guided Salesforce Sales and Service rollouts across markets with different law and regulation, and researched AI adoption in operations.')}
    ${row('Jun 2021 – Jun 2023', 'Independent consulting, EMEA', 'Salesforce marketing automation and functional architect for makepositive, flair.hr, Capgemini and Anglo-American University. Built and managed a team of admins and developers across five Salesforce clouds, with ERP integrations.')}
    ${row('Jan 2019 – Jun 2021', 'Cognizant, for MSD', 'Functional lead and architect in the EAS Salesforce practice. Led Marketing Cloud architecture for healthcare professionals in 9 markets and supported the deployment across 60 countries.')}
    ${row('Mar 2018 – Jan 2019', 'Interactive Pro', 'Salesforce administrator and Pardot consultant.')}
    ${row('Jan – Dec 2017', 'Dzinga', 'Head of marketing automation, with a team of 6.')}
    ${row('2016', 'Proximity Prague', 'Digital account manager for P&amp;G in Poland and Hungary.')}
    <div class="acts" style="margin-top:20px"><a class="btn sun" href="cv.html">Read my CV</a></div>`,
  record: () => `<h2>Dated, and open to <strong>checking</strong>.</h2>
    ${row('4–6 Nov 2026', 'University of Bonn', 'Speaker at the Desirable AI conference.')}
    ${row('Aug 2026', 'ISSMAD 2026', 'Peer-reviewed poster accepted. IEEE SPS and Google.')}
    ${row('16 May 2026', 'European Commission, AI Office', 'Response to the consultation on Article 50 transparency guidelines, EU AI Act.')}
    ${row('17 Apr 2026', 'Czech patent application PV 2026-215', 'Filed with ÚPV. EPO priority window open until 17 April 2027.')}
    ${row('2025', 'Semiotic Scarcity: Mapping Cultural Rarity Through the SacreCode Framework', '<a href="https://doi.org/10.5281/zenodo.17189890">Zenodo, 10.5281/zenodo.17189890</a>')}
    ${row('Since 2019', 'Salesforce Prague', 'Marketing Cloud community lead. Salesforce Marketing Champion 2021.')}
    ${row('2013 – 2017', 'Charles University, Prague', 'Master’s degree, Digital Culture and Semiotics.')}
    ${row('2004 – 2009', 'V. I. Vernadsky Taurida National University', 'Master’s degree, Psychology.')}`,
  witnesses: () => `<h2>All eleven <strong>recommendations</strong>.</h2>${WITS.map(([q, a]) => `<div class="row"><p style="font-size:23px;line-height:1.28;margin:0;color:var(--ink)">“${q}”</p><span class="by lb s">${a}</span></div>`).join('')}<p class="lb s" style="margin-top:20px">From LinkedIn, 2017 – 2026</p>`
};
function open(tab) {
  if (!TAB[tab]) return; const d = $('dos'); if (!d.open) { d.showModal(); document.documentElement.style.overflow = 'hidden'; }
  all('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab));
  redraw = null; $('db').innerHTML = TAB[tab](); $('db').scrollTop = 0; if (tab === 'dsim') requestAnimationFrame(dsim);
}
document.addEventListener('click', e => { const b = e.target.closest('[data-open],[data-tab]'); if (b) open(b.dataset.open || b.dataset.tab); });
$('close').onclick = () => $('dos').close();
$('dos').addEventListener('click', e => { if (e.target === $('dos')) $('dos').close(); });
$('dos').addEventListener('close', () => { document.documentElement.style.overflow = ''; redraw = null; });
$('tabs').addEventListener('keydown', e => { const t = all('#tabs button'), i = t.indexOf(document.activeElement), n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -9; if (n > -9) { const b = t[(n + t.length) % t.length]; b.focus(); open(b.dataset.tab); } });
