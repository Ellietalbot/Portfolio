// Homepage scenes:
//  1. each line in a loose knot pours into one letter of the sentence and fills it
//  2. selected work, rendered from projects-data.js
//  3. three circles slide into overlap as you scroll
(function(){
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const NS = 'http://www.w3.org/2000/svg';

  // ---------------- 1. the knot fills the sentence ----------------
  // "I like making things make sense", acted out: behind the name sits a
  // loose knot of lines printed like a risograph (red, blue and pink inks
  // that overprint, slightly off-register plates, paper grain), one line per letter.
  // Reading left to right, each line travels to just above its own letter
  // and pours in like filling a glass: a stream falls in, the color level
  // rises with a little wave on top, and the line shrinks as it runs out.
  // When a letter is full it turns from its color to black. Then the real
  // text takes over and the canvas goes.
  // Letter shapes come from js/hero-glyphs.js (Figtree 500).
  // Reduced motion, no JS, or no glyph data: the sentence simply shows.
  const cv = document.getElementById('heroThreads');
  const heroLine = document.getElementById('heroLine');
  const hero = cv ? cv.closest('.hero') : null;
  const G = window.HERO_GLYPHS;
  const settle = () => hero && hero.classList.add('settled');   // "See the work" waits for this
  const ok = cv && cv.getContext && heroLine && G && !reduce &&
             heroLine.textContent.trim() === G.text;
  if (!ok){ settle(); if (cv) cv.hidden = true; }
  else {
    const ctx = cv.getContext('2d');
    const css = getComputedStyle(document.documentElement);
    const v = (name, fb) => (css.getPropertyValue(name) || '').trim() || fb;
    // risograph: three inks from the palette, printed on top of each other
    const PAL = [v('--red', '#CD5B43'), v('--blue', '#4676B3'), v('--pink', '#E29EC3')];
    const MISREG = [[0, 0], [1.4, -1], [-1.1, 1.2]];     // each plate sits a hair off, like a real print
    const rgb = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
    const mix = (a, b, t) => `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * t)).join(',')})`;
    const INK = rgb(v('--ink', '#1D1B1C'));
    const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const rnd = () => Math.random() * 6.283;

    // one line per letter (a letter can be several shapes: the dot of an i,
    // the hole in an e)
    const byGlyph = new Map();
    G.contours.forEach(([g, pts]) => { if (!byGlyph.has(g)) byGlyph.set(g, []); byGlyph.get(g).push(pts); });
    const letters = [...byGlyph.entries()].map(([g, shapes], k) => ({
      g, shapes, col: rgb(PAL[k % PAL.length]), plate: k % PAL.length,
      ph: [rnd(), rnd(), rnd(), rnd()], a0: rnd(), bend: (Math.random() - .5) * 1.4
    }));
    const order = letters.length;

    let W = 0, H = 0, lw = 2.4;
    const LINE_ALPHA = .4;                               // ink strength of the knot's lines (letters fill at full strength)

    // paper grain: a fixed speckle that knocks tiny holes in the ink
    const grain = (() => {
      const g = document.createElement('canvas'); g.width = g.height = 160;
      const gx = g.getContext('2d'), img = gx.createImageData(160, 160);
      for (let i = 0; i < img.data.length; i += 4){ img.data[i + 3] = Math.random() < .5 ? Math.random() * 120 : 0; }
      gx.putImageData(img, 0, 0);
      return ctx.createPattern(g, 'repeat');
    })();
    const cumul = pts => { const l = [0]; for (let i = 1; i < pts.length; i++) l.push(l[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return l; };

    function build(){
      const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      cv.width = Math.round(W * d); cv.height = Math.round(H * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      lw = Math.max(2.8, Math.min(4, W / 360));          // line thickness

      // where the real sentence sits: left edge, baseline, exact width
      const probe = document.createElement('span');
      probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
      heroLine.prepend(probe);
      const pb = probe.getBoundingClientRect();
      probe.remove();
      const range = document.createRange(); range.selectNodeContents(heroLine);
      const tr = range.getBoundingClientRect();
      const sx = tr.width / G.width;
      const ox = tr.left - r.left, oy = pb.top - r.top;

      // the knot fills the whole hero, edge to edge, over the nav and down
      // into the case studies
      const hb = hero.getBoundingClientRect();
      const cx = W / 2, cy = (hb.top - r.top) + hb.height * .5;
      // wide enough to run off both sides; never tall enough to touch the
      // canvas's bottom edge (so no line is ever cut off there)
      const rx = W * .56, ry = Math.min(hb.height * .56, H - cy - lw * 3);

      letters.forEach(l => {
        // the letter: its outline(s) as one fillable shape, and its box
        l.path = new Path2D();
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        l.shapes.forEach(u => {
          for (let i = 0; i < u.length; i += 2){
            const X = ox + u[i] * sx, Y = oy + u[i + 1] * sx;
            i ? l.path.lineTo(X, Y) : l.path.moveTo(X, Y);
            x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
          }
          l.path.closePath();
        });
        l.box = [x0, y0, x1, y1];
        const h = y1 - y0;
        // the spout: just above the letter, where the line starts to pour
        const tx = (x0 + x1) / 2, ty = y0 - Math.max(14, h * 1.1);
        l.spout = [tx, ty];

        // the line: a long loopy stretch in the knot, then a curve that
        // carries its tip to the spout above the letter
        const pts = [];
        for (let i = 0; i <= 220; i++){
          const a = l.a0 + (i / 220) * Math.PI * 2.2, p = l.ph;
          pts.push([
            cx + rx * (.6 * Math.cos(a * 2 + p[0]) + .3 * Math.sin(a * 3 + p[1]) + .1 * Math.cos(a * 7 + p[2])),
            cy + ry * (.6 * Math.sin(a * 2 + p[0]) + .3 * Math.cos(a * 5 + p[2]) + .1 * Math.sin(a * 6 + p[3]))
          ]);
        }
        l.loopEnd = pts.length - 1;
        // it arrives from above, so it bends smoothly into a straight pour
        const e = pts[pts.length - 1], e0 = pts[pts.length - 2];
        const ex = e[0] - e0[0], ey = e[1] - e0[1], el = Math.hypot(ex, ey) || 1;
        const reach = Math.hypot(tx - e[0], ty - e[1]);
        const c1 = [e[0] + ex / el * reach * .4, e[1] + ey / el * reach * .4];   // leaves the knot the way it was heading
        const c2 = [tx + l.bend * 30, ty - Math.max(70, h * 3.2)];               // comes down onto the spout
        for (let i = 1; i <= 80; i++){
          const u = i / 80, m = 1 - u;
          pts.push([m * m * m * e[0] + 3 * m * m * u * c1[0] + 3 * m * u * u * c2[0] + u * u * u * tx,
                    m * m * m * e[1] + 3 * m * m * u * c1[1] + 3 * m * u * u * c2[1] + u * u * u * ty]);
        }
        l.pts = pts; l.len = cumul(pts);
        l.toSpout = l.len[l.len.length - 1];            // path length up to the spout
        l.rope = l.len[l.loopEnd];                       // how much line there is to pour
        l.fall = (y1 - ty) + 6;                          // how far the last drop falls
        l.total = l.toSpout + l.fall;                    // how far the tail travels in all
      });
    }

    function at(l, a){
      if (a >= l.total) return l.pts[l.pts.length - 1];
      let lo = 0, hi = l.len.length - 1;
      while (hi - lo > 1){ const m = (lo + hi) >> 1; if (l.len[m] <= a) lo = m; else hi = m; }
      const f = (a - l.len[lo]) / ((l.len[hi] - l.len[lo]) || 1);
      return [l.pts[lo][0] + (l.pts[hi][0] - l.pts[lo][0]) * f, l.pts[lo][1] + (l.pts[hi][1] - l.pts[lo][1]) * f];
    }

    // prog: 0 = in the knot, 1 = poured in. ink: 0 = its color, 1 = black
    function draw(prog, inkAmt, tm){
      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.globalCompositeOperation = 'multiply';       // inks darken where they overprint
      letters.forEach((l, k) => {
        ctx.save();
        ctx.translate(MISREG[l.plate][0], MISREG[l.plate][1]);
        const s = prog[k] * l.total;                   // where the tail of the line is
        const poured = Math.max(0, Math.min(l.rope, s + l.rope - l.toSpout));
        const fill = poured / l.rope;                  // how full the letter is
        const color = mix(l.col, INK, inkAmt[k]);
        const [x0, y0, x1, y1] = l.box, h = (y1 - y0) + 2;
        const level = y1 + 1 - h * fill;               // the liquid's surface

        // the letter fills like a glass: a level that rises, with a little
        // wave on top that calms down as it gets full
        if (fill > 0){
          const amp = Math.min(h * .09, 3.2) * (1 - fill * .85);
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(x0 - 2, y1 + 3);
          for (let X = x0 - 2; X <= x1 + 2; X += 1.5){
            ctx.lineTo(X, level + Math.sin((X - x0) * .45 + tm * 6.5 + k) * amp);
          }
          ctx.lineTo(x1 + 2, y1 + 3); ctx.closePath(); ctx.clip();
          ctx.fillStyle = color; ctx.fill(l.path, 'evenodd');
          ctx.restore();
        }

        ctx.strokeStyle = mix(l.col, INK, 0); ctx.lineWidth = lw;
        ctx.globalAlpha = LINE_ALPHA;                  // faint, so the text on top stays easy to read

        // the line itself, from its tail up to the spout
        const a0 = Math.min(s, l.toSpout), a1 = Math.min(l.toSpout, s + l.rope);
        if (a1 - a0 > 1){
          const sway = (1 - Math.min(1, prog[k] * 4)) * 5;   // a slow sway while it waits
          ctx.beginPath();
          const n = Math.max(2, Math.ceil((a1 - a0) / 4));
          for (let i = 0; i <= n; i++){
            const q = at(l, a0 + (a1 - a0) * i / n);
            const X = q[0] + Math.sin(tm * .9 + l.ph[0] + i * .02) * sway, Y = q[1] + Math.cos(tm * .8 + l.ph[1] + i * .02) * sway;
            i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y);
          }
          ctx.stroke();
        }

        // the stream: straight down from the spout to the surface. Once the
        // line has run out, its last bit falls in after it.
        if (poured > 0 && fill < 1 || (s > l.toSpout && s < l.total)){
          const top = s > l.toSpout ? l.spout[1] + (s - l.toSpout) : l.spout[1];
          if (level - top > 1){
            ctx.beginPath();
            ctx.moveTo(l.spout[0], top);
            ctx.lineTo(l.spout[0], level);
            ctx.lineWidth = Math.max(2, lw * .8);
            ctx.stroke();
          }
        }
        ctx.globalAlpha = 1;
        ctx.restore();
      });
      // the paper grain shows through all the ink
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = grain; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
    }

    build();
    heroLine.style.opacity = '0';
    const t0 = performance.now();
    const HOLD = 1300, SWEEP = 2700, POUR = 3300, TURN = 550, FILL = 550;   // ms
    const start = l => HOLD + (letters.indexOf(l) / order) * SWEEP;
    const END = HOLD + SWEEP + POUR + TURN;
    let done = false;
    const frame = now => {
      const el = now - t0;
      const prog = letters.map(l => easeInOut(Math.min(1, Math.max(0, (el - start(l)) / POUR))));
      const inkAmt = letters.map(l => Math.min(1, Math.max(0, (el - start(l) - POUR) / TURN)));
      draw(prog, inkAmt, now / 1000);
      if (el >= END && !done){
        done = true;
        // hand over to the real text (it sits exactly where the drawn letters are)
        heroLine.style.transition = `opacity ${FILL}ms ease`; heroLine.style.opacity = '1';
        cv.style.transition = `opacity ${FILL}ms ease`; cv.style.opacity = '0';
        settle();
        setTimeout(() => { cv.hidden = true; heroLine.style.transition = ''; }, FILL + 100);
        return;
      }
      requestAnimationFrame(frame);
    };
    window.addEventListener('resize', () => { if (!done) build(); });
    if (document.fonts) document.fonts.ready.then(() => { if (!done) build(); });
    requestAnimationFrame(frame);
  }

  // ---------------- scroll-linked: venn ----------------
  const venn = document.getElementById('venn');
  const cA = document.getElementById('cA'), cA2 = document.getElementById('cA2');
  const cC = document.getElementById('cC'), cC2 = document.getElementById('cC2');
  function setVenn(t){
    const e = 1 - Math.pow(1 - t, 3);
    const a = lerp(40, 215, e), c = lerp(960, 785, e);
    [cA, cA2].forEach(n => n && n.setAttribute('cx', a));
    [cC, cC2].forEach(n => n && n.setAttribute('cx', c));
  }
  function onScroll(){
    if (!venn) return;
    const vh = window.innerHeight, r = venn.getBoundingClientRect();
    setVenn(clamp((vh * 0.9 - r.top) / (vh * 0.8), 0, 1));
  }
  if (reduce) setVenn(1);
  else {
    let ticking = false;
    window.addEventListener('scroll', () => { if (!ticking){ ticking = true; requestAnimationFrame(() => { ticking = false; onScroll(); }); } }, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
  }

  // ---------------- 2. selected work ----------------
  const list = document.getElementById('features');
  if (list){
    (window.PROJECTS || []).filter(p => p.featured).forEach((p, i) => {
      const live = p.status === 'live';
      const li = document.createElement('li');
      li.className = 'feature';
      const media = live
        ? `<a class="feature-media" href="${p.href}" tabindex="-1" aria-hidden="true" data-iris style="--ix:${i % 2 ? '100%' : '0%'};--iy:100%"><img src="${p.image}" alt="" loading="lazy"></a>`
        : `<div class="feature-media" data-iris style="--ix:${i % 2 ? '100%' : '0%'};--iy:100%"><img src="${p.image}" alt="${p.title} cover" loading="lazy"></div>`;
      li.innerHTML = `
        ${media}
        <div class="feature-text">
          <p class="tracked feature-num" data-reveal>${String(i + 1).padStart(2, '0')} &nbsp;/&nbsp; ${p.kind}</p>
          <h3 class="wide wide-m feature-title" data-reveal style="--d:1"><span class="dot" style="--c:var(--${p.color})" aria-hidden="true"></span><span ${live ? `style="view-transition-name:title-${p.id}"` : ''}>${p.title}</span></h3>
          <p class="feature-desc" data-reveal style="--d:2">${p.desc}</p>
          ${p.role ? `<p class="feature-meta" data-reveal style="--d:3">${p.role}${live && p.when ? ` &middot; ${p.when}` : ''}</p>` : ''}
          <p data-reveal style="--d:4">${live
            ? `<a class="link" href="${p.href}">View case study <span aria-hidden="true">&rarr;</span><span class="sr-only">: ${p.title}</span></a>`
            : '<span class="feature-soon">Case study coming soon</span>'}</p>
        </div>`;
      list.appendChild(li);
    });
  }
})();
