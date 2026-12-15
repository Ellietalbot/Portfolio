// Shared by every page: mobile menu, scroll reveals, footer shapes,
// and the reading-progress bar on case studies.
(function(){
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- logo: the ribbon draws itself on load, and again on hover ----------
  const mark = document.querySelector('.brand-mark');
  if (mark){
    const draw = () => { mark.classList.remove('play'); void mark.getBoundingClientRect(); mark.classList.add('play'); };
    if (reduce) mark.classList.add('play');
    else {
      setTimeout(draw, 150);
      const brand = mark.closest('.brand');
      let last = 0;
      brand.addEventListener('mouseenter', () => { const now = Date.now(); if (now - last > 1000){ last = now; draw(); } });
    }
  }

  // ---------- mobile menu ----------
  const btn = document.getElementById('navToggle');
  const menu = document.getElementById('mobileMenu');
  if (btn && menu){
    const close = (focusBtn) => {
      menu.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      btn.querySelector('.nav-toggle-label').textContent = 'Menu';
      if (focusBtn) btn.focus();
    };
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const opening = menu.hidden;
      menu.hidden = !opening;
      btn.setAttribute('aria-expanded', String(opening));
      btn.querySelector('.nav-toggle-label').textContent = opening ? 'Close' : 'Menu';
      if (opening) menu.querySelector('a')?.focus();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) close(true); });
    document.addEventListener('click', (e) => { if (!menu.hidden && !menu.contains(e.target)) close(false); });
    window.addEventListener('resize', () => { if (window.innerWidth > 720 && !menu.hidden) close(false); });
  }

  // ---------- scroll reveals (+ iris images, footer shapes) ----------
  // An iris image starts fully clipped, which some browsers count as
  // "not visible", so we watch its parent and open the image from there.
  const targets = Array.from(document.querySelectorAll('[data-reveal], .site-footer'));
  const irises = Array.from(document.querySelectorAll('[data-iris]'));
  if (reduce || !('IntersectionObserver' in window)){
    targets.concat(irises).forEach(t => t.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const t = e.target.__iris || e.target;
        t.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    targets.forEach(t => io.observe(t));
    irises.forEach(img => {
      const watch = img.parentElement;
      watch.__iris = img;
      io.observe(watch);
    });
  }

  // ---------- reading progress (case study pages only) ----------
  if (document.querySelector('.cs-hero')){
    const bar = document.createElement('div');
    bar.className = 'read-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    let ticking = false;
    const update = () => {
      ticking = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.setProperty('--p', max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    window.addEventListener('scroll', () => { if (!ticking){ ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }
})();
