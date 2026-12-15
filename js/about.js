// About page: the timeline line that
// fills as you scroll, the belief circles, "how I work" steps lighting
// up, the tool explainers, and the off-the-clock photo strip.
(function(){
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // one scroll/resize loop for everything that follows the scroll position
  const onScroll = [];
  let ticking = false;
  const run = () => { ticking = false; onScroll.forEach(fn => fn()); };
  const request = () => { if (!ticking){ ticking = true; requestAnimationFrame(run); } };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);

  // ---------- 3. timeline: the line fills as you scroll and lights each moment ----------
  const timeline = document.getElementById('timeline');
  if (timeline){
    const moments = Array.from(timeline.querySelectorAll('.moment'));
    // each color on the line changes halfway between two dots
    const stops = () => {
      const r = timeline.getBoundingClientRect(), h = r.height - 20;
      const ys = moments.map(m => m.querySelector('.moment-dot').getBoundingClientRect().top + 11 - r.top - 10);
      for (let i = 1; i < ys.length; i++){
        timeline.style.setProperty('--y' + i, (((ys[i - 1] + ys[i]) / 2) / h * 100).toFixed(2) + '%');
      }
    };
    stops();
    window.addEventListener('resize', stops);
    if (document.fonts) document.fonts.ready.then(stops);
    timeline.addEventListener('toggle', stops, true);   // a "details" opening changes the heights
    if (reduce){ timeline.style.setProperty('--draw', 1); moments.forEach(m => m.classList.add('lit')); }
    else {
      const mark = () => window.innerHeight * 0.62;       // the "reading line"
      onScroll.push(() => {
        const r = timeline.getBoundingClientRect();
        timeline.style.setProperty('--draw', clamp((mark() - r.top) / r.height, 0, 1).toFixed(4));
        moments.forEach(m => m.classList.toggle('lit', m.querySelector('.moment-dot').getBoundingClientRect().top < mark()));
      });
    }
  }

  // ---------- 4. belief: mom and dad slide together into "me" as you scroll ----------
  const origin = document.getElementById('origin');
  if (origin && !reduce){
    onScroll.push(() => {
      const r = origin.getBoundingClientRect(), vh = window.innerHeight;
      const p = clamp((vh * 0.95 - r.top) / (vh * 0.5), 0, 1);
      origin.style.setProperty('--join', (1 - Math.pow(1 - p, 3)).toFixed(3));
    });
  }

  // ---------- 5. how I work: each step lights up as it reaches the middle ----------
  const msteps = Array.from(document.querySelectorAll('.mstep'));
  if (msteps.length){
    if (reduce) msteps.forEach(s => s.classList.add('on'));
    else onScroll.push(() => {
      const line = window.innerHeight * 0.7;
      msteps.forEach(s => { if (s.getBoundingClientRect().top < line) s.classList.add('on'); });
    });
  }

  // ---------- 6. tools: pick one to read how I use it (one open per group) ----------
  // Each card (.lang) or the "also" row has its own description line.
  document.querySelectorAll('.lang, .also').forEach(group => {
    const tools = Array.from(group.querySelectorAll('.tool'));
    const desc = group.querySelector('.tool-desc');
    tools.forEach(btn => btn.addEventListener('click', () => {
      const wasOn = btn.getAttribute('aria-pressed') === 'true';
      tools.forEach(b => b.setAttribute('aria-pressed', 'false'));
      if (wasOn){ desc.textContent = ''; return; }
      btn.setAttribute('aria-pressed', 'true');
      desc.textContent = `${btn.textContent.trim()}: ${btn.dataset.desc}`;
      desc.classList.remove('changing'); void desc.offsetWidth; desc.classList.add('changing');
    }));
  });

  // ---------- 7. off the clock: arrow buttons scroll the strip ----------
  const strip = document.getElementById('strip');
  if (strip){
    const prev = document.getElementById('stripPrev'), nxt = document.getElementById('stripNext');
    const by = (dir) => {
      const snap = strip.querySelector('.snap');
      const amount = snap ? snap.getBoundingClientRect().width + 32 : strip.clientWidth * 0.8;
      strip.scrollBy({ left: dir * amount, behavior: reduce ? 'auto' : 'smooth' });
    };
    prev.addEventListener('click', () => by(-1));
    nxt.addEventListener('click', () => by(1));
    const update = () => {
      prev.disabled = strip.scrollLeft < 4;
      nxt.disabled = strip.scrollLeft > strip.scrollWidth - strip.clientWidth - 4;
    };
    strip.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('load', update);
    update();
  }

  run();
})();
