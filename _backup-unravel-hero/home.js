// Homepage scenes:
//  1. a loose knot behind the name unravels, each line winding off the page
//  2. selected work, rendered from projects-data.js
//  3. three circles slide into overlap as you scroll
(function(){
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const NS = 'http://www.w3.org/2000/svg';

  // ---------------- 1. the knot unravels ----------------
  // "I like making things make sense": behind the name sits a big, loose
  // knot of flat lines in the palette colors. One at a time, each line is
  // pulled out by one end and winds its own loopy way off the page, its
  // loops sliding through as it goes. The sentence comes into focus as the
  // knot empties, and the hero is left clean. Plays once.
  // Reduced motion or no JS: no knot at all.
  const cv = document.getElementById('heroThreads');
  const heroLine = document.getElementById('heroLine');
  const hero = cv ? cv.closest('.hero') : null;
  // "See the work" waits until the knot is gone
  const settle = () => hero && hero.classList.add('settled');
  if (!cv || !cv.getContext || reduce) settle();
  if (cv && cv.getContext && !reduce){
    const ctx = cv.getContext('2d');
    const css = getComputedStyle(document.documentElement);
    const v = (name, fb) => (css.getPropertyValue(name) || '').trim() || fb;
    const COLORS = [v('--pink', '#E29EC3'), v('--blue', '#4676B3'), v('--yellow', '#EDCB59'),
                    v('--green', '#60AC83'), v('--red', '#CD5B43'), v('--mint', '#B8D5BF')];
    // the general direction each line wanders off in (0 = right, 90 = down)
    const EXIT_DEG = [205, 330, 115, 15, 250, 70];
    const easeIn = t => t * t;
    const rnd = () => Math.random() * 6.283;
    const ph = COLORS.map(() => [rnd(), rnd(), rnd(), rnd(), rnd()]);

    let W = 0, H = 0, sw = 8, threads = [];
    function build(){
      const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      cv.width = Math.round(W * d); cv.height = Math.round(H * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      sw = Math.max(5, Math.min(9, W / 170));
      // the knot sits behind the text block, big and loose
      const tb = document.querySelector('.hero-text').getBoundingClientRect();
      const cx = tb.left - r.left + tb.width / 2, cy = tb.top - r.top + tb.height / 2;
      const rx = Math.min(W * .42, 520), ry = Math.min(H * .34, 250);
      const away = Math.hypot(W, H) * 1.5;
      threads = COLORS.map((c, k) => {
        const p = ph[k], pts = [];
        // inside the knot: big sweeping loops, a few small curls on top
        for (let i = 0; i <= 600; i++){
          const a = (i / 600) * Math.PI * 2;
          pts.push([
            cx + rx * (.62 * Math.cos(a * 2 + p[0]) + .28 * Math.sin(a * 3 + p[1]) + .1 * Math.cos(a * 9 + p[3])),
            cy + ry * (.62 * Math.sin(a * 2 + p[0]) + .28 * Math.cos(a * 5 + p[2]) + .1 * Math.sin(a * 8 + p[4]))
          ]);
        }
        const L = pathLength(pts);
        // past the pulled end: one winding path off the page. It leaves in the
        // direction the knot's last loop was heading, then drifts toward its
        // exit with slow sways and an occasional curl.
        const e1 = pts[pts.length - 1], e0 = pts[pts.length - 2];
        let hd = Math.atan2(e1[1] - e0[1], e1[0] - e0[0]);
        const target = EXIT_DEG[k] * Math.PI / 180, STEP = 4, out = [e1];
        let x = e1[0], y = e1[1];
        for (let dist = 0; dist < away; dist += STEP){
          let diff = Math.atan2(Math.sin(target - hd), Math.cos(target - hd));
          hd += diff * .018 + Math.sin(dist / 85 + p[1]) * .05 + Math.sin(dist / 37 + p[2]) * .02;
          x += Math.cos(hd) * STEP; y += Math.sin(hd) * STEP;
          out.push([x, y]);
        }
        return { c, pts, len: cumulative(pts), L, out, step: STEP, away };
      });
    }
    function cumulative(pts){
      const len = [0];
      for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      return len;
    }
    function pathLength(pts){ const l = cumulative(pts); return l[l.length - 1]; }

    // a point on the rope, a = distance along it
    function at(t, a){
      if (a >= t.L){
        const f = (a - t.L) / t.step, i = Math.min(t.out.length - 2, Math.floor(f)), g = Math.min(1, f - i);
        return [t.out[i][0] + (t.out[i + 1][0] - t.out[i][0]) * g, t.out[i][1] + (t.out[i + 1][1] - t.out[i][1]) * g];
      }
      let lo = 0, hi = t.len.length - 1;
      while (hi - lo > 1){ const m = (lo + hi) >> 1; if (t.len[m] <= a) lo = m; else hi = m; }
      const f = (a - t.len[lo]) / ((t.len[hi] - t.len[lo]) || 1);
      return [t.pts[lo][0] + (t.pts[hi][0] - t.pts[lo][0]) * f, t.pts[lo][1] + (t.pts[hi][1] - t.pts[lo][1]) * f];
    }

    // pulled[k]: how far line k has slid out (0 = still in the knot)
    function draw(pulled){
      ctx.clearRect(0, 0, W, H);
      let inKnot = 0;
      threads.forEach((t, k) => {
        const s = pulled[k];
        if (s >= t.L + t.away) return;
        inKnot += Math.max(0, 1 - s / t.L);
        ctx.beginPath();
        ctx.strokeStyle = t.c; ctx.lineWidth = sw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        const M = Math.min(1000, Math.ceil(t.L / 4));   // a point every ~4px keeps curves smooth
        for (let i = 0; i <= M; i++){
          const q = at(t, (i / M) * t.L + s);
          i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]);
        }
        ctx.stroke();
      });
      if (heroLine){
        const f = Math.min(1, inKnot / threads.length * 1.2);
        heroLine.style.filter = f > .01 ? `blur(${(f * 5).toFixed(2)}px)` : '';
        heroLine.style.opacity = (1 - f * .7).toFixed(3);
      }
    }

    build();
    const t0 = performance.now();
    const HOLD = 1100, STAGGER = 320, PULL = 2400;
    const END = HOLD + STAGGER * (COLORS.length - 1) + PULL;
    const frame = now => {
      const e = now - t0;
      draw(threads.map((t, k) => {
        const x = Math.min(1, Math.max(0, (e - HOLD - k * STAGGER) / PULL));
        return easeIn(x) * (t.L + t.away);         // slow to start, then away it goes
      }));
      if (e > END - 500) settle();
      if (e < END) requestAnimationFrame(frame);
      else {
        ctx.clearRect(0, 0, W, H); cv.hidden = true;
        if (heroLine){ heroLine.style.filter = ''; heroLine.style.opacity = ''; }
      }
    };
    window.addEventListener('resize', build);
    if (document.fonts) document.fonts.ready.then(build);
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
