// Homepage scenes:
//  1. scattered dots gather into a connected structure (then gently move
//     out of the pointer's way)
//  2. selected work, rendered from projects-data.js
//  3. three circles slide into overlap as you scroll
(function(){
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const NS = 'http://www.w3.org/2000/svg';

  // ---------------- 1. constellation ----------------
  const svg = document.getElementById('constellation');
  if (svg){
    const C = { red:'#DA3A20', blue:'#1268B3', yellow:'#F5C518', green:'#17A673', pink:'#EE8FC2', mint:'#A8D4BA' };
    const nodes = [
      [100,  0, C.red],   [ 35, 40, C.mint],  [165, 40, C.blue],
      [100, 75, C.yellow],[ 35,115, C.green], [165,115, C.pink],
      [100,150, C.red],   [ 35,190, C.blue],  [165,190, C.mint],
      [100,225, C.yellow],[100,295, C.pink]
    ];
    const edges = [[0,1],[0,2],[0,3],[1,3],[2,3],[1,4],[2,5],[3,4],[3,5],[4,5],[3,6],[4,6],[5,6],[4,7],[5,8],[6,7],[6,8],[7,9],[8,9],[6,9],[9,10]];

    const lines = document.createElementNS(NS, 'g');
    edges.forEach(([a, b]) => {
      const l = document.createElementNS(NS, 'line');
      l.setAttribute('x1', nodes[a][0]); l.setAttribute('y1', nodes[a][1]);
      l.setAttribute('x2', nodes[b][0]); l.setAttribute('y2', nodes[b][1]);
      l.setAttribute('pathLength', '1');
      lines.appendChild(l);
    });
    svg.appendChild(lines);

    const dots = nodes.map(([x, y, fill], i) => {
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'node');
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 10); c.setAttribute('fill', fill);
      g.appendChild(c);
      svg.appendChild(g);
      return { g, x, y, i };
    });

    if (reduce){
      svg.classList.add('drawn');
    } else {
      // start scattered across the hero, like loose ideas
      dots.forEach(d => {
        const ang = Math.random() * Math.PI * 2;
        const dist = 170 + Math.random() * 260;
        d.g.style.transition = 'none';
        d.g.style.transform = `translate(${Math.cos(ang) * dist}px, ${Math.sin(ang) * dist * 0.7}px)`;
      });
      requestAnimationFrame(() => requestAnimationFrame(() => {
        dots.forEach(d => {
          d.g.style.transition = '';
          d.g.style.transitionDelay = (150 + Math.random() * 550) + 'ms';
          d.g.style.transform = 'translate(0px, 0px)';
        });
        setTimeout(() => svg.classList.add('drawn'), 1300);
        setTimeout(() => {
          dots.forEach(d => { d.g.style.transitionDelay = '0ms'; d.g.style.transition = 'transform .7s cubic-bezier(.34,1.4,.64,1)'; });
          if (fine) enableRepel();
        }, 2400);
      }));
    }

    // once settled, dots ease out of the pointer's way (lines stay put,
    // so the structure always reads)
    function enableRepel(){
      const hero = svg.closest('.hero');
      let raf = null, px = -1e4, py = -1e4;
      const apply = () => {
        raf = null;
        const m = svg.getScreenCTM(); if (!m) return;
        const inv = m.inverse();
        const sx = px * inv.a + py * inv.c + inv.e;
        const sy = px * inv.b + py * inv.d + inv.f;
        dots.forEach(d => {
          const dx = d.x - sx, dy = d.y - sy, dist = Math.hypot(dx, dy);
          const R = 46;
          if (dist < R){
            const k = (1 - dist / R) * 18 / (dist || 1);
            d.g.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
          } else d.g.style.transform = 'translate(0px, 0px)';
        });
      };
      hero.addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(apply); });
      hero.addEventListener('pointerleave', () => { px = py = -1e4; if (!raf) raf = requestAnimationFrame(apply); });
    }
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
