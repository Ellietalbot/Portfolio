// Case study page:
//  - chapter rail: dots fill as you pass each chapter, click to jump
//    (a thin progress bar takes over on narrower screens)
//  - research numbers count up when they come into view
//  - before/after toggles (videos or images), cover video controls
//  - journey tabs with a mood line that draws across the stages
//  - the closing "surprise"
(function(){
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------- chapter rail + progress ----------
  const rail = document.getElementById('rail');
  const links = rail ? Array.from(rail.querySelectorAll('a')) : [];
  const chapters = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const fill = document.getElementById('railFill');
  const nights = Array.from(document.querySelectorAll('.scene-night'));
  // nav.js already adds the bar on case-study pages; reuse it rather than stacking two
  let bar = document.querySelector('.read-progress');
  if (!bar){
    bar = document.createElement('div');
    bar.className = 'read-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
  }

  function update(){
    const vh = window.innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    bar.style.setProperty('--p', max > 0 ? clamp(window.scrollY / max, 0, 1) : 0);
    if (!rail) return;
    let current = 0;
    chapters.forEach((c, i) => { if (c.getBoundingClientRect().top < vh * 0.4) current = i; });
    links.forEach((a, i) => {
      a.classList.toggle('current', i === current);
      a.classList.toggle('passed', i < current);
      if (i === current) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    // the coloured line grows down to the current dot
    if (fill && links.length > 1){
      const first = links[0].getBoundingClientRect(), last = links[links.length - 1].getBoundingClientRect();
      const cur = links[current].getBoundingClientRect();
      fill.parentElement.style.setProperty('--p', (cur.top - first.top) / (last.top - first.top || 1));
    }
    // switch to light-on-dark while the rail floats over a night scene
    const mid = rail.getBoundingClientRect().top + rail.offsetHeight / 2;
    rail.classList.toggle('on-night', nights.some(n => { const r = n.getBoundingClientRect(); return r.top < mid && r.bottom > mid; }));
  }
  let ticking = false;
  window.addEventListener('scroll', () => { if (!ticking){ ticking = true; requestAnimationFrame(() => { ticking = false; update(); }); } }, { passive: true });
  window.addEventListener('resize', update);
  update();

  // each rail dot takes the ribbon's color at its spot on the line
  const STOPS = ['#E29EC3','#CD5B43','#EDCB59','#B8D5BF','#60AC83','#4676B3'];   // the palette, no purple
  const ribbonAt = (t) => {
    const x = clamp(t, 0, 1) * (STOPS.length - 1), i = Math.min(Math.floor(x), STOPS.length - 2), f = x - i;
    const a = STOPS[i].match(/\w\w/g).map(h => parseInt(h, 16)), b = STOPS[i + 1].match(/\w\w/g).map(h => parseInt(h, 16));
    return 'rgb(' + a.map((v, j) => Math.round(v + (b[j] - v) * f)).join(',') + ')';
  };
  links.forEach((a, i) => a.style.setProperty('--c', ribbonAt(i / Math.max(1, links.length - 1))));

  // ---------- signature: writes itself out when it scrolls into view ----------
  const sig = document.querySelector('.sig-wrap');
  if (sig){
    if (reduce || !('IntersectionObserver' in window)) sig.classList.add('is-in');
    else {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ sig.classList.add('is-in'); io.disconnect(); } }), { threshold: 0.6 });
      io.observe(sig);
    }
  }

  // ---------- count-ups ----------
  const counts = Array.from(document.querySelectorAll('.count[data-to]'));
  if (!reduce && 'IntersectionObserver' in window){
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      const el = e.target, to = +el.dataset.to, t0 = performance.now(), dur = 1400;
      const tick = (now) => {
        const t = clamp((now - t0) / dur, 0, 1), eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(to * eased);
        if (t < 1) requestAnimationFrame(tick);
      };
      el.textContent = '0';
      requestAnimationFrame(tick);
    }), { threshold: 0.6 });
    counts.forEach(c => io.observe(c));
  }

  // ---------- before / after toggles (videos or images) ----------
  document.querySelectorAll('.compare').forEach(compare => {
    const btns = Array.from(compare.querySelectorAll('[data-show]'));
    const items = { before: compare.querySelector('.v-before'), after: compare.querySelector('.v-after') };
    const playBtn = compare.querySelector('.compare-play');
    const isVideo = items.before.tagName === 'VIDEO';
    let view = compare.dataset.view || 'before', userPaused = reduce, inView = false;
    const sync = () => {
      Object.entries(items).forEach(([k, el]) => {
        el.setAttribute('aria-hidden', String(k !== view));
        if (isVideo){ if (k === view && inView && !userPaused) el.play().catch(() => {}); else el.pause(); }
      });
      if (playBtn){
        playBtn.textContent = userPaused ? 'Play video' : 'Pause video';
        playBtn.setAttribute('aria-pressed', String(userPaused));
      }
    };
    btns.forEach(b => b.addEventListener('click', () => {
      view = b.dataset.show;
      compare.dataset.view = view;
      btns.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      if (isVideo) items[view].currentTime = 0;
      sync();
    }));
    if (playBtn) playBtn.addEventListener('click', () => { userPaused = !userPaused; sync(); });
    if (isVideo && 'IntersectionObserver' in window){
      new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); }, { threshold: 0.35 }).observe(compare);
    }
    sync();
  });

  // ---------- cover videos: play while visible, with a pause button ----------
  document.querySelectorAll('.cover-video').forEach(box => {
    const v = box.querySelector('video'), btn = box.querySelector('.video-toggle');
    let userPaused = reduce, inView = false;
    const sync = () => {
      if (inView && !userPaused) v.play().catch(() => {}); else v.pause();
      btn.textContent = userPaused ? 'Play video' : 'Pause video';
      btn.setAttribute('aria-pressed', String(userPaused));
    };
    btn.addEventListener('click', () => { userPaused = !userPaused; sync(); });
    // watch the figure, not the box: the box starts clipped by its iris reveal
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); }, { threshold: 0.25 }).observe(box.parentElement);
    sync();
  });

  // ---------- journey tabs + mood line ----------
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  // the line is drawn in real pixels (no stretched viewBox), so the
  // animated stroke always reaches the last dot
  const drawJourney = (panel, instant) => {
    if (!panel || panel.hidden) return;
    const moods = (panel.dataset.moods || '').split(',').map(Number);
    const svg = panel.querySelector('.mood-line');
    const path = svg && svg.querySelector('path');
    if (!path || !moods.length) return;
    const w = panel.clientWidth, h = 140;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    // x at the centre of each stage column, y from mood (4 = high, 1 = low)
    const pts = moods.map((m, i) => [w * (0.1 + i * 0.2), 130 - (m - 1) * 38]);
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++){
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], mx = (x0 + x1) / 2;
      d += ` C${mx} ${y0}, ${mx} ${y1}, ${x1} ${y1}`;
    }
    path.setAttribute('d', d);
    panel.querySelectorAll('.mood-dot').forEach(n => n.remove());
    const low = Math.min(...moods);
    pts.forEach(([x, y], i) => {
      const dot = document.createElement('span');
      dot.className = 'mood-dot' + (moods[i] === low ? ' low' : '');
      dot.style.left = x + 'px';
      dot.style.top = y + 'px';
      dot.style.transitionDelay = (reduce || instant) ? '0s' : (0.25 + i * 0.22) + 's';
      dot.setAttribute('aria-hidden', 'true');
      panel.appendChild(dot);
    });
    if (instant){ panel.classList.add('drawn', 'instant'); return; }
    panel.classList.remove('drawn', 'instant');
    void panel.offsetWidth;
    panel.classList.add('drawn');
  };
  // keep the line matched to the layout when the window is resized
  let rz;
  window.addEventListener('resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => document.querySelectorAll('.journey.drawn:not([hidden])').forEach(p => drawJourney(p, true)), 120);
  });
  if (tabs.length){
    const select = (tab, focus) => {
      tabs.forEach(t => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
      drawJourney(document.getElementById(tab.getAttribute('aria-controls')));
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft'){
          e.preventDefault();
          select(tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length], true);
        }
      });
    });
    // first draw when the journey scrolls into view
    const first = document.querySelector('.journey:not([hidden])');
    if (first){
      if ('IntersectionObserver' in window && !reduce){
        const io = new IntersectionObserver(([e]) => { if (e.isIntersecting){ drawJourney(first); io.disconnect(); } }, { threshold: 0.4 });
        io.observe(first);
      } else drawJourney(first);
    }
  }

  // ---------- closing surprise: the cursor becomes a fruit or flower ----------
  const surprise = document.getElementById('csSurprise');
  if (surprise){
    const emoji = ['🍉','🍊','🍋','🍓','🍇','🍍','🍒','🍑','🍎','🍌','🌸','🌷','🌻','🌼','🌺','🪷'];
    surprise.addEventListener('click', () => {
      const pick = emoji[Math.floor(Math.random() * emoji.length)];
      const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='36' height='36'><text x='1' y='28' font-size='28'>${pick}</text></svg>`;
      document.body.style.cursor = `url("data:image/svg+xml,${encodeURIComponent(svg)}") 16 16, auto`;
    });
  }
})();
