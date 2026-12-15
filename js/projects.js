// Work page: renders the cards from projects-data.js and filters them by
// status. Filter changes glide with the View Transitions API where
// supported.
(function(){
  const projects = window.PROJECTS || [];
  const cards = document.getElementById('cards');
  const status = document.getElementById('filterStatus');
  const buttons = Array.from(document.querySelectorAll('.filter-btn'));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  projects.forEach((p, i) => {
    const live = p.status === 'live';
    const li = document.createElement('li');
    li.className = 'card';
    li.dataset.status = p.status;
    li.style.viewTransitionName = `card-${p.id}`;
    li.style.viewTransitionClass = 'card';
    const tag = live ? 'a' : 'div';
    li.innerHTML = `
      <${tag} class="card-link" ${live ? `href="${p.href}"` : ''}>
        <div class="card-media" data-iris style="--ix:${i % 2 ? '100%' : '0%'};--iy:100%"><img src="${p.image}" alt="${live ? '' : p.title + ' cover'}" loading="lazy"></div>
        <p class="tracked card-top" data-reveal><span>${String(i + 1).padStart(2, '0')}</span><span>${live ? (p.when || '') : 'In progress'}</span></p>
        <h2 class="wide wide-m card-title" data-reveal style="--d:1"><span class="dot" style="--c:var(--${p.color})" aria-hidden="true"></span><span ${live ? `style="view-transition-name:title-${p.id}"` : ''}>${p.title}</span></h2>
        <p class="card-desc" data-reveal style="--d:2">${p.desc}</p>
        <p data-reveal style="--d:3">${live ? '<span class="card-cta">View case study <span aria-hidden="true">&rarr;</span></span>' : '<span class="card-soon">Case study coming soon</span>'}</p>
      </${tag}>`;
    cards.appendChild(li);
  });

  // ---------- pebbles: one soft shape per project, in its color ----------
  // They overlap like risograph ink and slowly change shape. Filtering
  // shrinks the pebbles of projects that are hidden.
  const holder = document.querySelector('.pebbles');
  let pebbles = [];
  if (holder && projects.length){
    const NS = 'http://www.w3.org/2000/svg', n = projects.length;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '-150 -100 300 200');
    svg.setAttribute('focusable', 'false');
    // a loose cluster: golden-angle spiral, squashed into a wide oval
    const seeds = projects.map((p, i) => {
      const ang = i * 2.39996 + 0.6, rad = 33 * Math.sqrt(i + 0.6);
      return {
        x: Math.cos(ang) * rad * 1.75, y: Math.sin(ang) * rad * 0.95,
        R: 38 - i * 1.6,
        w: [0, 1, 2].map(k => ({ a: [0.07, 0.05, 0.03][k], ph: i * 1.7 + k * 2.1, sp: 0.00018 + 0.00007 * ((i + k) % 3) }))
      };
    });
    seeds.forEach((sd, i) => {
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('class', 'pebble');
      path.style.setProperty('--i', i);
      path.style.fill = `var(--${projects[i].color})`;
      svg.appendChild(path);
      pebbles.push(path);
    });
    holder.appendChild(svg);

    // smooth closed shape through 10 wobbling points (Catmull-Rom → Bézier)
    const shape = (sd, t) => {
      const P = [], N = 10;
      for (let j = 0; j < N; j++){
        const th = j / N * Math.PI * 2;
        let r = 1;
        sd.w.forEach((w, k) => { r += w.a * Math.sin((k + 2) * th + w.ph + t * w.sp * (k + 2)); });
        P.push([sd.x + Math.cos(th) * sd.R * r, sd.y + Math.sin(th) * sd.R * r]);
      }
      let d = `M${P[0][0].toFixed(1)},${P[0][1].toFixed(1)}`;
      for (let j = 0; j < N; j++){
        const p0 = P[(j - 1 + N) % N], p1 = P[j], p2 = P[(j + 1) % N], p3 = P[(j + 2) % N];
        d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
      }
      return d + 'Z';
    };
    const draw = (t) => seeds.forEach((sd, i) => pebbles[i].setAttribute('d', shape(sd, t)));
    draw(0);
    if (!reduce){
      let visible = true, raf = 0;
      const loop = (t) => { draw(t); raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0; };
      const wake = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop); };
      if ('IntersectionObserver' in window) new IntersectionObserver(es => { visible = es[0].isIntersecting; wake(); }).observe(holder);
      document.addEventListener('visibilitychange', wake);
      wake();
    }
  }

  const count = (f) => f === 'all' ? projects.length : projects.filter(p => p.status === f).length;
  buttons.forEach(b => b.querySelector('.count').textContent = count(b.dataset.filter));

  function apply(filter){
    cards.querySelectorAll('.card').forEach(c => { c.hidden = !(filter === 'all' || c.dataset.status === filter); });
    pebbles.forEach((el, i) => el.classList.toggle('is-out', !(filter === 'all' || projects[i].status === filter)));
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
    const n = count(filter);
    status.textContent = `Showing ${n} project${n === 1 ? '' : 's'}`;
  }
  buttons.forEach(b => b.addEventListener('click', () => {
    const f = b.dataset.filter;
    if (document.startViewTransition && !reduce) document.startViewTransition(() => apply(f));
    else apply(f);
  }));
})();
