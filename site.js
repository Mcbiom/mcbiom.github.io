// ------------------------------------------------------------------
// AMAZON ASSOCIATES: once you're accepted, put your tracking ID between
// the quotes (it looks like yourname-21). Every Amazon pick on the site
// then uses it, and the notices Amazon requires switch on.
const AMAZON_TAG = 'littlekickers-21';
// ------------------------------------------------------------------
{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), span = (p, a, b) => clamp((p - a) / (b - a));
  const ease = t => 1 - Math.pow(1 - t, 3), smooth = t => t * t * (3 - 2 * t);

  if (AMAZON_TAG) {
    $$('a[data-pick]').forEach(a => { const u = new URL(a.href); u.searchParams.set('tag', AMAZON_TAG); a.href = u; const row = document.createElement('span'), ad = document.createElement('span'); row.className = 'buy'; ad.className = 'ad'; ad.textContent = 'Ad'; a.replaceWith(row); row.append(a, ad); a.rel = 'sponsored noopener'; });
    // pictures that link to the same place as a labelled button beside them
    $$('a[data-tag]').forEach(a => { const u = new URL(a.href); u.searchParams.set('tag', AMAZON_TAG); a.href = u; a.rel = 'sponsored noopener'; });
    $$('[data-disclosure]').forEach(e => e.hidden = false);
  }
  const rail = $('.rail');
  if (rail) $$('[data-go]').forEach(b => b.onclick = () => rail.scrollBy({ left: +b.dataset.go * 320, behavior: still ? 'auto' : 'smooth' }));

  // how far a pinned section has been scrolled through, 0 to 1
  const through = el => { const r = el.getBoundingClientRect(); return clamp((60 - r.top) / Math.max(1, r.height - innerHeight + 60)); };
  const jobs = [];

  // ---- the island: the view tilts down, near things move most, the bike comes past
  const hero = $('#hero');
  if (hero) {
    const pin = hero.querySelector('.pin'), sc = $('#scene'), L = [...sc.children], copy = hero.querySelector('.copy');
    const depth = [0, 10, 24, 46, 74, 74, 110];
    jobs.push(() => {
      const p = still ? 0 : through(hero), vw = pin.clientWidth, vh = pin.clientHeight - $('.wall').offsetHeight, w = Math.max(vw, vh * 1.18 * 4 / 3), h = w * .75;
      sc.style.width = w + 'px'; sc.style.height = h + 'px';
      const x = -(w - vw) * (vw < vh ? .86 - .5 * smooth(span(p, .35, 1)) : .5), t = smooth(span(p, 0, .8));
      // on narrow screens the island starts lower, leaving clear sky behind the words
      const drop = (1 - t) * Math.max(0, vw < vh ? copy.offsetTop + copy.offsetHeight + 24 - w * .038 : 0);
      sc.style.transform = `translate3d(${x}px,${-(h - vh) * t}px,0)`;
      L.forEach((im, i) => { const k = w / 1200; let dx = 0, dy = (1 - t) * depth[i] * k; if (i === 5) { dx = (-1050 + 2100 * span(p, .3, 1)) * k; dy -= dx * .125; } im.style.transform = `translate3d(${dx}px,${dy + (i ? drop : 0)}px,0)`; });
      copy.style.transform = `translate3d(0,${-p * 1.5 * vh}px,0)`;
    });
  }

  // ---- the page colours itself in
  const col = $('#colour');
  if (col) {
    const top = $('#coloured'), pen = $('#pencil'), box = top.parentElement;
    jobs.push(() => {
      const p = still ? 1 : span(through(col), .05, .88), w = box.clientWidth, h = box.clientHeight, a = p * 1.12;
      const wob = Math.sin(p * 70), x = a * w, lean = .12 * w;
      top.style.clipPath = `polygon(0 0,${x}px 0,${x - lean}px 100%,0 100%)`;
      const y = h * (.5 + .42 * wob);
      pen.style.opacity = p > .97 || p < .005 ? 0 : 1;
      pen.style.transform = `translate3d(${x - lean * y / h}px,${y}px,0) translateY(-100%)`;
    });
  }

  // ---- pieces fly in and join up
  const jig = $('#jigsaw');
  if (jig) {
    const cv = jig.querySelector('canvas'), cx = cv.getContext('2d'), C = 6, R = 4, im = new Image();
    let S = [], W, H, D, B, last = '';
    let s = 7; const rnd = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const edge = () => { const f = rnd() < .5 ? 1 : -1, t = .1, j = () => (rnd() - .5) * .07, a = j(), b = j(), c = j(), d = j(), e = j(); return [[0, 0], [.2, a], [.5 + b + d, -t + c], [.5 - t + b, t + c], [.5 - 2 * t + b - d, 3 * t + c], [.5 + 2 * t + b - d, 3 * t + c], [.5 + t + b, t + c], [.5 + b + d, -t + c], [.8, e], [1, 0]].map(([x, y]) => [x, y * f]); };
    const hz = Array.from({ length: R + 1 }, (_, y) => Array.from({ length: C }, () => y && y < R ? edge() : 0)), vt = Array.from({ length: R }, () => Array.from({ length: C + 1 }, (_, x) => x && x < C ? edge() : 0));
    const from = Array.from({ length: C * R }, (_, i) => { const a = rnd() * 6.283; return { a, r: .75 + rnd() * .5, spin: (rnd() - .5) * 5, at: rnd() * .5 }; });
    const shape = i => {
      const x = i % C, y = i / C | 0, w = B.pw, h = B.ph, p = new Path2D(); p.moveTo(0, 0);
      const run = (e, m, back, end) => { if (!e) return p.lineTo(...end); const q = (back ? [...e].reverse() : e).map(m); for (let k = 1; k < 10; k += 3) p.bezierCurveTo(...q[k], ...q[k + 1], ...q[k + 2]); };
      run(hz[y][x], ([a, b]) => [a * w, b * h], 0, [w, 0]); run(vt[y][x + 1], ([a, b]) => [w + b * w, a * h], 0, [w, h]); run(hz[y + 1][x], ([a, b]) => [a * w, h + b * h], 1, [0, h]); run(vt[y][x], ([a, b]) => [b * w, a * h], 1, [0, 0]);
      p.closePath(); return p;
    };
    const size = () => {
      W = cv.clientWidth; H = cv.clientHeight; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D;
      const t = 14, b = H - 14, w = Math.min(W - 28, (b - t) * 4 / 3), h = w * .75;
      B = { t, b, x: (W - w) / 2, y: t + (b - t - h) / 2, w, h, pw: w / C, ph: h / R };
      S = from.map((_, i) => {
        const p = shape(i), c = document.createElement('canvas'), m = B.pw * .34; c.width = (B.pw + 2 * m) * D; c.height = (B.ph + 2 * m) * D;
        const g = c.getContext('2d'); g.scale(D, D); g.translate(m, m); g.save(); g.clip(p); g.drawImage(im, -(i % C) * B.pw, -(i / C | 0) * B.ph, B.w, B.h);
        g.lineWidth = 2.5; g.strokeStyle = 'rgba(20,8,26,.45)'; g.translate(-.7, -.7); g.stroke(p); g.strokeStyle = 'rgba(255,255,255,.5)'; g.translate(1.4, 1.4); g.stroke(p); g.restore(); g.lineWidth = .7; g.strokeStyle = 'rgba(20,8,26,.6)'; g.stroke(p); return { c, m };
      }); last = '';
    };
    im.onload = () => { size(); new ResizeObserver(() => { size(); tick(); }).observe(cv); tick(); };
    jobs.push(() => {
      if (!B) return; const r = jig.getBoundingClientRect(); if (!still && (r.top > innerHeight || r.bottom < 0)) return;
      // starts as the section slides up, so the table is never empty
      const p = still ? 1 : clamp((innerHeight - r.top) / (innerHeight * .95)), k = p.toFixed(4); if (k === last) return; last = k;
      cx.setTransform(D, 0, 0, D, 0, 0); cx.clearRect(0, 0, W, H); cx.fillStyle = '#38203f'; cx.beginPath(); cx.roundRect(B.x - 6, B.y - 6, B.w + 12, B.h + 12, 8); cx.fill();
      const order = from.map((f, i) => [i, smooth(span(p, .2 + f.at * .7, .52 + f.at * .7))]).sort((a, b) => b[1] - a[1]);
      for (const [i, t] of order) {
        const f = from[i], q = S[i], hx = B.x + (i % C + .5) * B.pw, hy = B.y + ((i / C | 0) + .5) * B.ph, u = 1 - t;
        cx.save(); const lo = B.t + B.ph * .8, hi = B.b - B.ph * .5, sy = lo + (hi - lo) * (.5 + Math.sin(f.a) * .5);
        cx.translate(hx + (W / 2 + Math.cos(f.a) * f.r * W * .52 - hx) * u, hy + (sy - hy) * u); cx.rotate(f.spin * u); cx.scale(1 + u * .35, 1 + u * .35);
        cx.drawImage(q.c, -B.pw / 2 - q.m, -B.ph / 2 - q.m, B.pw + 2 * q.m, B.ph + 2 * q.m); cx.restore();
      }
    });
    im.src = 'img/island.webp';
  }

  // ---- the budget fills itself in
  const sheet = $('.sheet');
  if (sheet) {
    const rows = [...sheet.querySelectorAll('[data-n]')], left = sheet.querySelector('.left b'), money = n => '£' + Math.round(n).toLocaleString('en-GB');
    jobs.push(() => {
      const r = sheet.getBoundingClientRect(), p = still ? 1 : span((innerHeight - r.top) / innerHeight, .1, .62); let sum = 0, inn = 0;
      rows.forEach((e, i) => { const t = ease(span(p, i * .11, i * .11 + .3)), n = +e.dataset.n * t; if (i) sum += n; else inn = n; e.querySelector('b').style.transform = `scaleX(${t})`; e.lastElementChild.textContent = money(n); });
      left.textContent = money(Math.max(0, inn - sum));
    });
  }

  let q = false; const tick = () => { q = false; jobs.forEach(j => j()); }, ask = () => { if (!q) { q = true; requestAnimationFrame(tick); } };
  if (jobs.length) { addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('load', ask); tick(); }
}
