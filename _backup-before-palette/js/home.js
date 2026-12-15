// Homepage scenes:
//  1. a knot of flat lines unravels, each line leaving the page its own way
//  2. selected work, rendered from projects-data.js
//  3. three circles slide into overlap as you scroll
(function(){
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const NS = 'http://www.w3.org/2000/svg';

  // ---------------- 1. the knot unravels ----------------
  // "I like making things make sense": under the name sits a knot of flat,
  // solid lines in the site's colors. One at a time, each line is pulled
  // out of the knot by one end, its loops sliding through and straightening,
  // and it leaves the page in its own direction. The sentence comes into
  // focus as the knot empties, and the hero is left clean. Plays once.
  // Flat on purpose: solid colors, square ends, no transparency.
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
    // base.css colors
    const COLORS = [v('--pink', '#EE8FC2'), v('--blue', '#1268B3'), v('--yellow', '#F5C518'),
                    v('--green', '#17A673'), v('--red', '#DA3A20'), v('--violet', '#8C7BD0')];
    // where each line leaves: mostly sideways and down, so none cross the name
    const EXIT_DEG = [174, 6, 138, 38, 158, 66];   // canvas angles: 0 = right, 90 = down
    const easeIn = t => t * t;

    let W = 0, H = 0, sw = 7, threads = [];
    const ph = COLORS.map(() => [Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28, Math.random() * 6.28]);

    // one line's loops inside the knot, as points plus running length
    function build(){
      const r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      cv.width = Math.round(W * d); cv.height = Math.round(H * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      sw = Math.max(4.5, Math.min(8, W / 190));
      const hr = heroLine ? heroLine.getBoundingClientRect() : null;
      const cy = hr ? Math.min(H - 140, hr.bottom - r.top + 72) : H * .75, cx = W / 2;
      const rx = Math.min(W * .36, 230), ry = Math.min(58, H * .075);     // a wide, flat knot
      threads = COLORS.map((c, k) => {
        const p = ph[k], pts = [];
        for (let i = 0; i <= 220; i++){
          const a = (i / 220) * Math.PI * 2;
          pts.push([
            cx + rx * (.55 * Math.cos(a * 3 + p[0]) + .3 * Math.sin(a * 7 + p[1]) + .15 * Math.cos(a * 11 + p[3])),
            cy + ry * (.55 * Math.sin(a * 3 + p[0]) + .3 * Math.cos(a * 5 + p[2]) + .15 * Math.sin(a * 9 + p[1]))
          ]);
        }
        const len = [0];
        for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        const ang = EXIT_DEG[k] * Math.PI / 180;
        return { c, pts, len, L: len[len.length - 1], dir: [Math.cos(ang), Math.sin(ang)], away: Math.hypot(W, H) + 40 };
      });
    }

    // a point on the rope: inside the knot it follows the loops; past the
    // pulled end it runs straight out toward the edge of the page
    function at(t, a){
      if (a >= t.L){
        const e = t.pts[t.pts.length - 1], over = a - t.L;
        return [e[0] + t.dir[0] * over, e[1] + t.dir[1] * over];
      }
      let lo = 0, hi = t.len.length - 1;
      while (hi - lo > 1){ const m = (lo + hi) >> 1; if (t.len[m] <= a) lo = m; else hi = m; }
      const f = (a - t.len[lo]) / ((t.len[hi] - t.len[lo]) || 1);
      return [t.pts[lo][0] + (t.pts[hi][0] - t.pts[lo][0]) * f, t.pts[lo][1] + (t.pts[hi][1] - t.pts[lo][1]) * f];
    }

    // pulled[k]: how far line k has slid out (0 = still knotted)
    function draw(pulled){
      ctx.clearRect(0, 0, W, H);
      let inKnot = 0;
      threads.forEach((t, k) => {
        const s = pulled[k];
        if (s >= t.L + t.away) return;            // this one is gone
        inKnot += Math.max(0, 1 - s / t.L);
        ctx.beginPath();
        ctx.strokeStyle = t.c; ctx.lineWidth = sw; ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
        const M = 180;
        for (let i = 0; i <= M; i++){
          const q = at(t, (i / M) * t.L + s);
          i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]);
        }
        ctx.stroke();
      });
      if (heroLine){                               // the sentence sharpens as the knot empties
        const f = Math.min(1, inKnot / threads.length * 1.2);
        heroLine.style.filter = f > .01 ? `blur(${(f * 5).toFixed(2)}px)` : '';
        heroLine.style.opacity = (1 - f * .7).toFixed(3);
      }
    }

    build();
    const t0 = performance.now();
    const HOLD = 900, STAGGER = 260, PULL = 1900;      // each line takes PULL ms to leave
    const END = HOLD + STAGGER * (COLORS.length - 1) + PULL;
    const frame = now => {
      const e = now - t0;
      draw(threads.map((t, k) => {
        const x = Math.min(1, Math.max(0, (e - HOLD - k * STAGGER) / PULL));
        return easeIn(x) * (t.L + t.away);         // slow to start, then whips away
      }));
      if (e < END) requestAnimationFrame(frame);
      else {
        ctx.clearRect(0, 0, W, H); cv.hidden = true;
        if (heroLine){ heroLine.style.filter = ''; heroLine.style.opacity = ''; }
      }
      if (e > END - 500) settle();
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
