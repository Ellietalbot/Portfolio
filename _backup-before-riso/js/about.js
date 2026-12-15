// About page: the photo story (auto-advancing, with pause + previous/next)
// and the toolkit explorer.
(function(){
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DURATION = 4500;
  const slides = [
    { photo: 'images/about-lake.jpg',      pos: '35% 50%', caption: 'Traveling, searching for inspiration all around the world', alt: 'Ellie smiling in a rain hood in front of a mountain lake' },
    { photo: 'images/about-campus.jpg',    pos: '50% 50%', caption: 'Doing a cognitive walkthrough on campus', alt: 'Ellie outside the Hyrum Manwaring Center' },
    { photo: 'images/about-waterfall.jpg', pos: '80% 50%', caption: 'Loving waterfall hikes with my favorite people', alt: 'Ellie and a friend in front of a tall waterfall' },
    { photo: 'images/about-painting.jpg',  pos: '50% 50%', caption: "Painting when I'm not designing", alt: 'An oil painting of a golden field and trees, painted by Ellie' }
  ];
  slides.forEach(s => { const i = new Image(); i.src = s.photo; });

  const photo = document.getElementById('storyPhoto');
  const caption = document.getElementById('storyCaption');
  const progress = document.getElementById('storyProgress');
  const pauseBtn = document.getElementById('storyPause');
  if (photo){
    progress.innerHTML = slides.map(() => '<span class="seg"><span class="fill"></span></span>').join('');
    const fills = progress.querySelectorAll('.fill');
    let index = 0, timer = null, paused = reduce;   // reduced motion: never auto-advance

    const show = (i) => {
      index = (i + slides.length) % slides.length;
      const s = slides[index];
      photo.classList.add('swap');
      setTimeout(() => {
        photo.src = s.photo; photo.alt = s.alt; photo.style.objectPosition = s.pos;
        photo.classList.remove('swap');
      }, reduce ? 0 : 220);
      caption.textContent = s.caption;
      fills.forEach((f, k) => {
        f.style.transition = 'none';
        f.style.width = k < index ? '100%' : '0%';
      });
      void progress.offsetWidth;
      if (paused){ fills[index].style.width = '100%'; }
      else { fills[index].style.transition = `width ${DURATION}ms linear`; fills[index].style.width = '100%'; }
      schedule();
    };
    const schedule = () => { clearTimeout(timer); if (!paused) timer = setTimeout(() => show(index + 1), DURATION); };

    document.getElementById('zoneRight').addEventListener('click', () => show(index + 1));
    document.getElementById('zoneLeft').addEventListener('click', () => show(index - 1));
    pauseBtn.addEventListener('click', () => {
      paused = !paused;
      pauseBtn.setAttribute('aria-pressed', String(paused));
      pauseBtn.textContent = paused ? 'Play' : 'Pause';
      show(index);
    });
    if (reduce){ pauseBtn.setAttribute('aria-pressed', 'true'); pauseBtn.textContent = 'Play'; }
    show(0);
  }

  // ---------- toolkit explorer ----------
  const tools = Array.from(document.querySelectorAll('.tool'));
  const panel = document.querySelector('.tool-panel');
  if (panel){
    const shape = document.getElementById('toolShape');
    const SHAPES = [
      { r: '50%', bg: 'var(--red)', t: 'none' },
      { r: '0', bg: 'var(--yellow)', t: 'rotate(20deg)' },
      { r: '999px 999px 0 0', bg: 'var(--blue)', t: 'rotate(-30deg)' },
      { r: '50% 0 50% 50%', bg: 'var(--pink)', t: 'rotate(45deg)' },
      { r: '0 50% 50% 50%', bg: 'var(--green)', t: 'rotate(-10deg)' }
    ];
    tools.forEach((btn, i) => btn.addEventListener('click', () => {
      tools.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      document.getElementById('toolLogo').src = btn.querySelector('img').src;
      document.getElementById('toolName').textContent = btn.dataset.name;
      document.getElementById('toolDesc').textContent = btn.dataset.desc;
      document.getElementById('toolGroup').textContent = btn.dataset.group;
      const s = SHAPES[i % SHAPES.length];
      shape.style.borderRadius = s.r; shape.style.background = s.bg; shape.style.transform = s.t;
      panel.classList.remove('changing'); void panel.offsetWidth; panel.classList.add('changing');
    }));
  }

  // ---------- belief band: slow drifting spectrum lines ----------
  const waves = document.getElementById('waves');
  if (waves){
    const paths = Array.from(waves.querySelectorAll('path'));
    const draw = (t) => {
      paths.forEach((p, i) => {
        const y0 = 30 + i * 30, amp = 14 + (i % 3) * 4, ph = t + i * 0.45;
        let d = '';
        for (let x = 0; x <= 1200; x += 40){
          const y = y0 + Math.sin(x / 1200 * Math.PI * 2 + ph) * amp;
          d += (x ? ' L' : 'M') + x + ' ' + y.toFixed(1);
        }
        p.setAttribute('d', d);
      });
    };
    draw(0);
    if (!reduce && 'IntersectionObserver' in window){
      let raf = null, start = performance.now();
      const loop = (now) => { draw((now - start) / 2600); raf = requestAnimationFrame(loop); };
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !raf) raf = requestAnimationFrame(loop);
        else if (!e.isIntersecting && raf){ cancelAnimationFrame(raf); raf = null; }
      }).observe(waves);
    }
  }

  // ---------- how I work: the ribbon draws as you scroll, nodes sit on it ----------
  const track = document.getElementById('processTrack');
  if (track){
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const steps = Array.from(track.querySelectorAll('.step'));
    const ribbonPath = document.getElementById('ribbonPath');
    const placeNodes = () => {
      if (!ribbonPath || window.innerWidth <= 860) return;
      const m = ribbonPath.getScreenCTM(); if (!m) return;
      const total = ribbonPath.getTotalLength(), samples = [];
      for (let k = 0; k <= 200; k++){
        const pt = ribbonPath.getPointAtLength(total * k / 200);
        samples.push({ x: pt.x * m.a + pt.y * m.c + m.e, y: pt.x * m.b + pt.y * m.d + m.f });
      }
      steps.forEach(st => {
        const sr = st.getBoundingClientRect();
        const want = sr.left + Math.min(110, sr.width * 0.3);
        let best = samples[0];
        samples.forEach(p => { if (Math.abs(p.x - want) < Math.abs(best.x - want)) best = p; });
        const node = st.querySelector('.node');
        node.style.setProperty('--nx', (best.x - sr.left) + 'px');
        node.style.setProperty('--ny', (best.y - sr.top) + 'px');
      });
    };
    placeNodes();
    window.addEventListener('resize', placeNodes);
    if (document.fonts) document.fonts.ready.then(placeNodes);

    if (reduce){ track.style.setProperty('--draw', 1); steps.forEach(s => s.classList.add('on')); }
    else {
      const draw = () => {
        const r = track.getBoundingClientRect(), vh = window.innerHeight;
        const p = clamp((vh * 0.85 - r.top) / (vh * 0.55), 0, 1);
        track.style.setProperty('--draw', p.toFixed(3));
        steps.forEach((s, i) => { if (p > 0.12 + i * 0.36) s.classList.add('on'); });
      };
      let ticking = false;
      window.addEventListener('scroll', () => { if (!ticking){ ticking = true; requestAnimationFrame(() => { ticking = false; draw(); }); } }, { passive: true });
      window.addEventListener('resize', draw);
      draw();
    }
  }
})();
