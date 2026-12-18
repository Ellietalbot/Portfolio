// Homepage scenes:
//  1. a risograph knot whose lines draw the letters of the name
//  2. selected work, rendered from projects-data.js
//  3. three circles slide into overlap as you scroll
(function(){
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const NS = 'http://www.w3.org/2000/svg';

  // ---------------- 1. the knot fills the name ----------------
  // "I like making things make sense", acted out: a loose knot of lines,
  // printed like a risograph (red, blue and pink inks that overprint,
  // slightly off-register plates, paper grain), covers the hero, one line
  // per letter of ELLIE TALBOT, woven into one loose loopy tangle, each line
  // several times longer than its letter needs. Reading left to right, each line travels to its
  // letter and draws it the way a hand would (E: across the top, down,
  // along the bottom, then the middle arm), the line as wide as the
  // letter's strokes so it fills the shape; while it draws, the rest of the
  // line holds, then snaps down into the letter like a spring. Then the letter turns black and
  // the real name takes over,
  // the sentence and "See the work" fade in, and the knot is gone.
  // Letter shapes come from js/hero-glyphs.js (Archivo 700, 125% wide).
  // Reduced motion, no JS, or no glyph data: everything simply shows.
  const cv = document.getElementById('heroThreads');
  const heroLine = document.getElementById('heroLine');
  const hero = cv ? cv.closest('.hero') : null;
  const nameRows = Array.from(document.querySelectorAll('.hero-name > span'));
  const G = window.HERO_NAME_GLYPHS;
  const settle = () => hero && hero.classList.add('settled');   // "See the work" waits for this
  const ok = cv && cv.getContext && G && !reduce && nameRows.length === G.length &&
             nameRows.every((el, i) => el.textContent.trim().toUpperCase() === G[i].text);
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
    const LONG = 7;                                      // each line is this many times longer than its letter needs
    const STEM = .173;                                   // the name's stroke width, in em
    const PER = 1;                                       // lines pouring into each letter (one per letter)
    const LINE_ALPHA = .4;                               // ink strength of the knot's lines (letters fill at full strength)

    // how each letter is drawn: a centerline in em (baseline y = 0, up is
    // negative), in the order a hand would draw it. The pen is as wide as
    // the letter's strokes, so following this path fills the letter.
    // Measured from Archivo 700 at 125% width: stems .173em, bars ~.133em,
    // bar centers at y -.621 (top), -.349 (middle), -.067 (bottom).
    const TOP = -.621, MID = -.349, BOT = -.067, HS = .0865;
    const SE = (cx, cy, ax, ay, a0, a1, out, n = 3) => {        // a squarish curve (superellipse)
      const steps = Math.ceil(Math.abs(a1 - a0) / 0.06);
      for (let i = 0; i <= steps; i++){
        const a = a0 + (a1 - a0) * i / steps, c = Math.cos(a), sn = Math.sin(a);
        out.push([cx + ax * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), cy + ay * Math.sign(sn) * Math.pow(Math.abs(sn), 2 / n)]);
      }
      return out;
    };
    const D = Math.PI / 180;
    function penPath(ch, x0, x1){
      const mx = (x0 + x1) / 2, st = x0 + HS;
      switch (ch){
        case 'E': return [[x1, TOP], [st, TOP], [st, BOT], [x1, BOT], [st, BOT], [st, MID], [x1 - .02, MID]];
        case 'L': return [[st, -.687], [st, BOT], [x1, BOT]];
        case 'I': return [[mx, -.687], [mx, 0]];
        case 'T': return [[x0, TOP], [x1, TOP], [mx, TOP], [mx, 0]];
        case 'A': {
          const bl = [x0 + .11, 0], ap = [mx, -.66], br = [x1 - .11, 0], cb = -.19;
          const on = (p, q) => { const t = (cb - p[1]) / (q[1] - p[1]); return [p[0] + (q[0] - p[0]) * t, cb]; };
          return [bl, ap, br, on(br, ap), on(bl, ap)];
        }
        case 'B': {
          const pts = [[st, -.687], [st, 0], [st, TOP]];
          const ur = x1 - .11, lr = x1 - .089;                       // where the bowls' right sides run
          const ua = (MID - TOP) / 2, la = (BOT - MID) / 2;
          pts.push([ur - ua, TOP]); SE(ur - ua, (TOP + MID) / 2, ua, ua, -90 * D, 90 * D, pts); pts.push([st, MID]);
          pts.push([lr - la, MID]); SE(lr - la, (MID + BOT) / 2, la, la, -90 * D, 90 * D, pts); pts.push([st, BOT]);
          return pts;
        }
        case 'O': return SE(mx, -.3435, .357, .287, -90 * D, -450 * D, []);
      }
      return [[mx, -.687], [mx, 0]];
    }

    // the letters, in reading order; each gets PER lines
    const letters = [];
    G.forEach((row, r) => {
      const byGlyph = new Map();
      row.contours.forEach(([g, pts]) => { if (!byGlyph.has(g)) byGlyph.set(g, []); byGlyph.get(g).push(pts); });
      [...byGlyph.entries()].forEach(([g, shapes]) => letters.push({ row: r, ch: row.text[g], shapes, lines: [] }));
    });
    let n = 0;
    letters.forEach(L => { for (let j = 0; j < PER; j++, n++){
      const plate = n % PAL.length;
      L.lines.push({ j, plate, col: rgb(PAL[plate]), ph: [rnd(), rnd(), rnd(), rnd()], a0: rnd(), bend: (Math.random() - .5) * 1.4 });
    }});
    letters.forEach((L, k) => { L.col = L.lines[k % PER].col; L.plate = L.lines[k % PER].plate; });

    // paper grain: a fixed speckle that knocks tiny holes in the ink
    const grain = (() => {
      const g = document.createElement('canvas'); g.width = g.height = 160;
      const gx = g.getContext('2d'), img = gx.createImageData(160, 160);
      for (let i = 0; i < img.data.length; i += 4){ img.data[i + 3] = Math.random() < .5 ? Math.random() * 120 : 0; }
      gx.putImageData(img, 0, 0);
      return ctx.createPattern(g, 'repeat');
    })();

    let W = 0, H = 0, lw = 3;
    const cumul = pts => { const l = [0]; for (let i = 1; i < pts.length; i++) l.push(l[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return l; };

    function build(){
      const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      cv.width = Math.round(W * d); cv.height = Math.round(H * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);

      // where each line of the real name sits: left edge, baseline, width
      const place = nameRows.map((el, i) => {
        const probe = document.createElement('span');
        probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
        el.prepend(probe);
        const pb = probe.getBoundingClientRect();
        probe.remove();
        const range = document.createRange(); range.selectNodeContents(el);
        const tr = range.getBoundingClientRect();
        return { ox: tr.left - r.left, oy: pb.top - r.top, sx: tr.width / G[i].width };
      });
      // every line is as thick as the letters' own strokes (Archivo's stem
      // is 0.173em at this weight and width), so it reads as a strand of the name
      lw = STEM * place[0].sx;

      // the knot fills the whole hero, edge to edge, over the nav and down
      // into the case studies; never tall enough to touch the canvas's
      // bottom edge (so no line is ever cut off there)
      const hb = hero.getBoundingClientRect();
      const cx = W / 2, cy = (hb.top - r.top) + hb.height * .5;
      const rx = W * .56, ry = Math.min(hb.height * .56, H - cy - lw * 3);

      // first, every letter's pen path in pixels (and their average length)
      letters.forEach(L => {
        const P = place[L.row], ex = [Infinity, -Infinity];
        L.shapes.forEach(u => { for (let i = 0; i < u.length; i += 2){ ex[0] = Math.min(ex[0], u[i]); ex[1] = Math.max(ex[1], u[i]); } });
        L.pen = [];
        penPath(L.ch, ex[0], ex[1]).forEach((q, i) => {
          const X = P.ox + q[0] * P.sx, Y = P.oy + q[1] * P.sx;
          if (i){
            const [px, py] = L.pen[L.pen.length - 1], d = Math.hypot(X - px, Y - py), n = Math.max(1, Math.ceil(d / 3));
            for (let j = 1; j <= n; j++) L.pen.push([px + (X - px) * j / n, py + (Y - py) * j / n]);
          } else L.pen.push([X, Y]);
        });
        L.penLen = cumul(L.pen)[L.pen.length - 1];
      });
      const avgPen = letters.reduce((t, L) => t + L.penLen, 0) / letters.length;

      letters.forEach(L => {
        const P = place[L.row];
        L.path = new Path2D();
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        L.shapes.forEach(u => {
          for (let i = 0; i < u.length; i += 2){
            const X = P.ox + u[i] * P.sx, Y = P.oy + u[i + 1] * P.sx;
            i ? L.path.lineTo(X, Y) : L.path.moveTo(X, Y);
            x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
          }
          L.path.closePath();
        });
        L.box = [x0, y0, x1, y1];
        const pen = L.pen;
        const penLen = L.penLen;
        L.lines.forEach(l => {
          // its part of the tangle: a loose loopy line, LONG times as long
          // as the letter needs (short letters borrow a little from the
          // average so every line has some length), that wanders across the
          // whole hero curling as it goes, so all the lines weave together
          const p = l.ph, want = LONG * (penLen * .6 + avgPen * .4);
          // the curls always turn faster than the line wanders, so every bend
          // stays a round loop (never a sharp point)
          const curl = Math.max(28, Math.min(120, rx * .21));
          const pts = [];
          let a = l.a0, run = 0;
          while (run < want || pts.length < 2){
            const q = [cx + rx * (.38 * Math.cos(a * .33 + p[0]) + .16 * Math.sin(a * .71 + p[1])) + curl * Math.cos(a * 2.1 + p[2]),
                       cy + ry * (.38 * Math.sin(a * .29 + p[3]) + .16 * Math.cos(a * .63 + p[0])) + curl * Math.sin(a * 2.1 + p[2])];
            if (pts.length) run += Math.hypot(q[0] - pts[pts.length - 1][0], q[1] - pts[pts.length - 1][1]);
            pts.push(q); a += .012;
          }
          const loopEnd = pts.length - 1;
          // it arrives already heading the way the letter's first stroke goes
          const e = pts[pts.length - 1], e0 = pts[pts.length - 2], s0 = pen[0], s1 = pen[Math.min(pen.length - 1, 4)];
          const ex2 = e[0] - e0[0], ey2 = e[1] - e0[1], el = Math.hypot(ex2, ey2) || 1;
          const dx = s1[0] - s0[0], dy = s1[1] - s0[1], dl = Math.hypot(dx, dy) || 1;
          const reach = Math.hypot(s0[0] - e[0], s0[1] - e[1]);
          const c1 = [e[0] + ex2 / el * reach * .4, e[1] + ey2 / el * reach * .4];
          const c2 = [s0[0] - dx / dl * Math.max(80, reach * .4), s0[1] - dy / dl * Math.max(80, reach * .4)];
          for (let i = 1; i <= 80; i++){
            const u = i / 80, m = 1 - u;
            pts.push([m * m * m * e[0] + 3 * m * m * u * c1[0] + 3 * m * u * u * c2[0] + u * u * u * s0[0],
                      m * m * m * e[1] + 3 * m * m * u * c1[1] + 3 * m * u * u * c2[1] + u * u * u * s0[1]]);
          }
          const startAt = pts.length - 1;
          for (let i = 1; i < pen.length; i++) pts.push(pen[i]);
          l.pts = pts; l.len = cumul(pts);
          l.rope = l.len[loopEnd];                       // how much line there is
          l.inAt = l.len[startAt];                       // where the letter begins along the path
          l.end = l.len[l.len.length - 1];               // where the letter is finished
        });
      });
    }

    function at(l, a){
      if (a >= l.end) return l.pts[l.pts.length - 1];
      let lo = 0, hi = l.len.length - 1;
      while (hi - lo > 1){ const m = (lo + hi) >> 1; if (l.len[m] <= a) lo = m; else hi = m; }
      const f = (a - l.len[lo]) / ((l.len[hi] - l.len[lo]) || 1);
      return [l.pts[lo][0] + (l.pts[hi][0] - l.pts[lo][0]) * f, l.pts[lo][1] + (l.pts[hi][1] - l.pts[lo][1]) * f];
    }

    // how far the line has moved at time t (0..1): it travels to its letter
    // (easing in as it arrives), then draws the letter at a steady pen pace;
    // its tail slides in just as the last stroke finishes. Then it turns black.
    const BEATS = [.38, .52, .10];      // travel, draw (while the rest compresses in), turn black
    const smooth = u => u * u * (3 - 2 * u);
    // how much of the letter is drawn at time t (0..1)
    const drawnAt = t => t < BEATS[0] ? 0 : t < BEATS[0] + BEATS[1] ? smooth((t - BEATS[0]) / BEATS[1]) : 1;
    function pace(l, t){
      const travel = l.inAt - l.rope, write = l.end - l.inAt;
      if (t < BEATS[0]) return travel * easeInOut(t / BEATS[0]);
      return travel + write * drawnAt(t);
    }
    // the rest of the line shrinks exactly as fast as the letter fills: when
    // the letter is 30% drawn the line is at 70%, and the letter is only
    // finished when the last of the line has gone in
    const sizeAt = t => 1 - drawnAt(t);
    const inkAt = t => Math.max(0, Math.min(1, (t - BEATS[0] - BEATS[1]) / BEATS[2]));

    // a run of the path, as a stroked polyline
    function run(l, a0, a1, sway, tm, toward, k = 1){
      ctx.beginPath();
      const n = Math.max(2, Math.ceil((a1 - a0) / 3));
      for (let i = 0; i <= n; i++){
        let q = at(l, a0 + (a1 - a0) * i / n);
        if (toward) q = [toward[0] + (q[0] - toward[0]) * k, toward[1] + (q[1] - toward[1]) * k];   // squeezed toward the letter
        const X = q[0] + Math.sin(tm * .9 + l.ph[0] + i * .02) * sway * k, Y = q[1] + Math.cos(tm * .8 + l.ph[1] + i * .02) * sway * k;
        i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y);
      }
      ctx.stroke();
    }

    // prog[i][j]: line j of letter i, 0 = in the knot, 1 = all drawn in
    function draw(prog, tm){
      ctx.clearRect(0, 0, W, H);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.globalCompositeOperation = 'multiply';       // inks darken where they overprint
      letters.forEach((L, k) => {
        L.lines.forEach((l, j) => {
          const s = pace(l, prog[k][j]);                  // where the tail of the line is
          const tip = Math.min(l.end, s + l.rope);        // where its tip is
          const ink = inkAt(prog[k][j]);                  // once drawn, the letter turns black
          ctx.save();
          // off-register like a print, sliding into perfect register as it turns black
          ctx.translate(MISREG[l.plate][0] * (1 - ink), MISREG[l.plate][1] * (1 - ink));

          // the line, up to where it enters the letter. While the letter is
          // being drawn, this part shrinks into the entry point (it compresses
          // into the letter rather than being pulled through)
          const b = Math.min(tip, l.inAt), size = sizeAt(prog[k][j]);
          if (b - s > 1 && size > .004){
            ctx.strokeStyle = mix(l.col, INK, 0); ctx.lineWidth = lw; ctx.globalAlpha = LINE_ALPHA;
            run(l, s, b, (1 - Math.min(1, prog[k][j] * 4)) * 4 + 4 * (1 - size) * size, tm, at(l, l.inAt), size);
          }

          // inside the letter: everything the tip has drawn stays, full ink,
          // trimmed to the letter's exact shape
          if (tip > l.inAt){
            ctx.save();
            ctx.clip(L.path, 'nonzero');
            ctx.globalAlpha = 1;
            ctx.strokeStyle = mix(l.col, INK, ink); ctx.lineWidth = lw * 1.35;
            run(l, l.inAt, tip, 0, tm);
            if (ink > 0){                                 // and any sliver the pen missed fills in
              ctx.globalAlpha = ink; ctx.fillStyle = mix(l.col, INK, ink); ctx.fill(L.path, 'nonzero');
            }
            ctx.restore();
          }
          ctx.restore();
        });
      });
      // the paper grain shows through all the ink
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = grain; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
    }

    // the real name waits underneath (and doesn't do its own letter-spacing
    // entrance, so it can be measured); the sentence comes in at the end
    nameRows.forEach(el => { el.classList.remove('gather'); el.style.opacity = '0'; });
    if (heroLine) heroLine.style.opacity = '0';
    build();
    const t0 = performance.now();
    const HOLD = 600, SWEEP = 1500, DRAW = 2100, LAG = 90, FILL = 400;   // ms (was 1300 / 3000 / 4200 / 180 / 550)
    const count = letters.length;
    const start = k => HOLD + (k / count) * SWEEP;
    const END = HOLD + SWEEP + DRAW + LAG * (PER - 1);
    let done = false;
    const frame = now => {
      const el = now - t0;
      const prog = letters.map((L, k) => L.lines.map((l, j) => Math.min(1, Math.max(0, (el - start(k) - j * LAG) / DRAW))));
      draw(prog, now / 1000);
      if (el >= END && !done){
        done = true;
        // hand over to the real name. It sits exactly over the drawn letters
        // (above the canvas), so it fades in on top of them while they stay
        // solid underneath: the name never dips to grey, the grain just
        // sharpens away. Then the canvas goes.
        nameRows.forEach(n => { n.style.transition = `opacity ${FILL}ms ease`; n.style.opacity = '1'; });
        if (heroLine){ heroLine.style.transition = `opacity ${FILL * 2}ms ease ${FILL}ms`; heroLine.style.opacity = '1'; }
        settle();
        setTimeout(() => { cv.hidden = true; }, FILL + 120);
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
  const iconA = document.getElementById('iconA'), iconC = document.getElementById('iconC');
  const ICON_OFF = 0;    // icons sit at the centre of their circles
  function setVenn(t){
    const e = 1 - Math.pow(1 - t, 3);
    const a = lerp(40, 215, e), c = lerp(960, 785, e);
    [cA, cA2].forEach(n => n && n.setAttribute('cx', a));
    [cC, cC2].forEach(n => n && n.setAttribute('cx', c));
    if (iconA) iconA.setAttribute('transform', `translate(${a - ICON_OFF} 270) scale(1.4)`);
    if (iconC) iconC.setAttribute('transform', `translate(${c + ICON_OFF} 270) scale(1.4)`);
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
          ${p.stats ? `<ul class="feature-stats" data-reveal style="--d:3">${p.stats.map(([n, l]) => `<li><b>${n}</b> ${l}</li>`).join('')}</ul>` : ''}
          <p data-reveal style="--d:4">${live
            ? `<a class="link" href="${p.href}">View case study <span aria-hidden="true">&rarr;</span><span class="sr-only">: ${p.title}</span></a>`
            : '<span class="feature-soon">Case study coming soon</span>'}</p>
        </div>`;
      list.appendChild(li);
    });
  }
})();
