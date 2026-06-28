/* ═══════════════════════════════════════════════
   W.S. Tungsten Korea — main.js
   Lenis smooth scroll + GSAP + page transitions
═══════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  /* ─── Lenis smooth scroll ─────────────────── */
  const lenis = new Lenis({
    duration: 1.4,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // Connect Lenis to GSAP ScrollTrigger
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => { lenis.raf(time * 1000); });
  gsap.ticker.lagSmoothing(0);

  /* ─── Page transition overlay ─────────────── */
  const overlay = document.querySelector('.page-overlay');

  // Reveal this page (overlay exit)
  if (overlay) {
    gsap.set(overlay, { scaleY: 1, transformOrigin: 'top' });
    gsap.to(overlay, {
      scaleY: 0,
      duration: 0.85,
      ease: 'power4.inOut',
      delay: 0.05,
      onComplete: () => { overlay.style.pointerEvents = 'none'; }
    });
  }

  // Leave to another page (overlay enter)
  document.querySelectorAll('a[data-nav]').forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      const currentPage = window.location.pathname.split('/').pop() || 'index.html';
      if (href === currentPage) return;

      e.preventDefault();
      if (overlay) overlay.style.pointerEvents = 'all';

      gsap.set(overlay, { transformOrigin: 'bottom' });
      gsap.to(overlay, {
        scaleY: 1,
        duration: 0.65,
        ease: 'power4.inOut',
        onComplete: () => { window.location.href = href; }
      });
    });
  });

  /* ─── Navigation ──────────────────────────── */
  const nav = document.getElementById('mainNav');

  window.addEventListener('scroll', () => {
    if (!nav) return;
    nav.classList.toggle('nav--scrolled', window.scrollY > 60);
  }, { passive: true });

  // Active link
  const currentFile = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__links a[data-nav]').forEach(a => {
    if (a.getAttribute('href') === currentFile) a.classList.add('active');
  });

  /* ─── Mobile menu ─────────────────────────── */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      const open = mobileMenu.classList.toggle('open');
      hamburger.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
      lenis[open ? 'stop' : 'start']();
    });

    mobileMenu.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        hamburger.classList.remove('open');
        document.body.style.overflow = '';
        lenis.start();
      });
    });
  }

  /* ─── Language selector ───────────────────── */
  const langSelector = document.querySelector('.lang-selector');
  if (langSelector) {
    const langBtn = langSelector.querySelector('.lang-btn');
    langBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      langSelector.classList.toggle('open');
    });

    document.addEventListener('click', () => langSelector.classList.remove('open'));

    langSelector.querySelectorAll('.lang-dropdown a').forEach(a => {
      a.addEventListener('click', (e) => {
        e.stopPropagation();
        langSelector.querySelectorAll('a').forEach(x => x.classList.remove('lang-active'));
        a.classList.add('lang-active');
        langBtn.querySelector('.lang-text').textContent = a.dataset.code;
        langSelector.classList.remove('open');
      });
    });
  }

  /* ─── Custom cursor disabled — system cursor in use ─── */

  /* ─── Scroll reveal (data-reveal elements) ── */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (revealEls.length) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach(el => revealObserver.observe(el));
  }

  /* ─── GSAP Text line reveals ──────────────── */
  gsap.registerPlugin(ScrollTrigger);

  // Hero title lines (immediate, no scroll trigger)
  const heroLines = document.querySelectorAll('.hero__title .reveal-inner');
  if (heroLines.length) {
    gsap.from(heroLines, {
      y: '105%',
      duration: 1.1,
      stagger: 0.08,
      ease: 'power4.out',
      delay: 0.5,
    });
  }

  // Hero subtext fade in after title lines
  const heroSub = document.querySelector('.hero__sub');
  if (heroSub) {
    gsap.from(heroSub, {
      opacity: 0, y: 16,
      duration: 0.9,
      ease: 'power3.out',
      delay: 1.1,
    });
  }

  // Page banner title (inner pages)
  const bannerLines = document.querySelectorAll('.page-banner__title .reveal-inner');
  if (bannerLines.length) {
    gsap.from(bannerLines, {
      y: '110%',
      duration: 1.0,
      stagger: 0.07,
      ease: 'power4.out',
      delay: 0.7,
    });
    const bannerSub = document.querySelector('.page-banner__sub');
    if (bannerSub) {
      gsap.from(bannerSub, { opacity: 0, y: 14, duration: 0.8, delay: 1.05, ease: 'power3.out' });
    }
  }

  // Section headlines on scroll
  document.querySelectorAll('.scroll-title .reveal-inner').forEach(el => {
    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      onEnter: () => gsap.to(el, { y: '0%', duration: 1.0, ease: 'power4.out' }),
    });
    gsap.set(el, { y: '110%' });
  });

  /* ─── Element chart — stagger cells in ───── */
  const chartCells = document.querySelectorAll('.element-chart__cell');
  if (chartCells.length) {
    // Explicitly hide first so there's no flash/conflict with data-reveal CSS
    gsap.set(chartCells, { opacity: 0, y: 24 });

    ScrollTrigger.create({
      trigger: '.element-chart__grid',
      start: 'top 82%',
      once: true,
      onEnter: () => {
        gsap.to(chartCells, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.09,
          ease: 'power3.out',
        });
      }
    });
  }

  /* ─── Brand photo — clip-path expand reveal ─ */
  const brandPhoto = document.querySelector('.brand-photo');
  if (brandPhoto) {
    const brandInner = brandPhoto.querySelector('.brand-photo__inner');
    gsap.set(brandPhoto, { clipPath: 'inset(5% 4%)' });
    gsap.set(brandInner, { scale: 1.06 });

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: brandPhoto,
        start: 'top 82%',
        once: true,
      }
    });
    tl.to(brandPhoto,  { clipPath: 'inset(0% 0%)', duration: 1.4, ease: 'power3.out' }, 0)
      .to(brandInner,  { scale: 1,                 duration: 1.4, ease: 'power3.out' }, 0);
  }

  /* ─── Commitment pillars → preview image on hover ─ */
  const pillars  = gsap.utils.toArray('.pillar');
  const previews = gsap.utils.toArray('.commit-preview__img');
  if (pillars.length && previews.length) {
    const showPreview = (i) =>
      previews.forEach((img, n) => img.classList.toggle('is-active', n === i));
    pillars.forEach((p, i) => p.addEventListener('pointerenter', () => showPreview(i)));
  }

  /* ─── Business competitiveness — images wipe in left→right ─ */
  const bizImgs = gsap.utils.toArray('.biz-comp__img');
  if (bizImgs.length) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    bizImgs.forEach((img) => {
      if (reduceMotion) return;
      gsap.set(img, { clipPath: 'inset(0 100% 0 0)' });
      gsap.to(img, {
        clipPath: 'inset(0 0% 0 0)',
        duration: 1.1,
        ease: 'power3.out',
        scrollTrigger: { trigger: img, start: 'top 85%', once: true },
      });
    });
  }

  /* ─── Production process — icon rail, hover-driven only ─ */
  const processFlow  = document.querySelector('.process-flow');
  const processCards = gsap.utils.toArray('.process-card');
  const processIcons = gsap.utils.toArray('.process-icon');
  if (processFlow && processCards.length) {
    // Dotted connector line: active icon → that card's description
    const SVGNS = 'http://www.w3.org/2000/svg';
    const connector = document.createElementNS(SVGNS, 'svg');
    connector.classList.add('process-connector');
    connector.setAttribute('aria-hidden', 'true');
    const cLine = document.createElementNS(SVGNS, 'line');
    connector.appendChild(cLine);
    processFlow.appendChild(connector);

    const drawConnector = (i) => {
      const icon = processIcons[i];
      const card = processCards[i];
      if (!icon || !card) return;
      const flow = processFlow.getBoundingClientRect();
      const ir = icon.getBoundingClientRect();
      const cr = card.getBoundingClientRect();
      const isLeft = card.classList.contains('process-card--left');
      const y = ir.top + ir.height / 2 - flow.top;       // straight: icon's vertical center
      const x1 = (isLeft ? ir.left : ir.right) - flow.left;
      const x2 = (isLeft ? cr.right : cr.left) - flow.left;  // stop at card's near edge
      cLine.setAttribute('x1', x1);
      cLine.setAttribute('y1', y);
      cLine.setAttribute('x2', x2);
      cLine.setAttribute('y2', y);
      connector.classList.add('is-visible');
    };

    const setActive = (i) => {
      processCards.forEach((c, n) => c.classList.toggle('is-active', n === i));
      processIcons.forEach((c, n) => c.classList.toggle('is-active', n === i));
      drawConnector(i);
    };
    const clearActive = () => {
      processCards.forEach(c => c.classList.remove('is-active'));
      processIcons.forEach(c => c.classList.remove('is-active'));
      connector.classList.remove('is-visible');
    };

    // Hover (or focus) a card → highlight it and its matching icon
    processCards.forEach((card, i) => {
      card.addEventListener('pointerenter', () => setActive(i));
      card.addEventListener('focus',        () => setActive(i));
      card.addEventListener('blur',         clearActive);
    });
    // Hover a center icon → highlight its matching card too
    processIcons.forEach((icon, i) => {
      icon.addEventListener('pointerenter', () => setActive(i));
    });
    processFlow.addEventListener('pointerleave', clearActive);

    // Staggered entrance only
    gsap.set(processCards, { opacity: 0, y: 28 });
    ScrollTrigger.create({
      trigger: '.process-flow',
      start: 'top 78%',
      once: true,
      onEnter: () => {
        gsap.to(processCards, {
          opacity: 0.42,
          y: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
          onComplete: () => { gsap.set(processCards, { clearProps: 'opacity,transform' }); }
        });
      }
    });
  }

  /* ─── Stats counter ───────────────────────── */
  document.querySelectorAll('.stat-num[data-count], .hero__stat-val[data-count]').forEach(el => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';

    ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.to({ val: 0 }, {
          val: target,
          duration: 1.8,
          ease: 'power2.out',
          onUpdate() {
            const v = this.targets()[0].val;
            el.textContent = prefix + (Number.isInteger(target) ? Math.round(v) : v.toFixed(1)) + suffix;
          }
        });
      }
    });
  });

  /* ─── Parallax (CSS background-attachment:fixed
         already handles it, but add GSAP for
         elements that can't use fixed) ──────── */
  document.querySelectorAll('.parallax-js').forEach(el => {
    ScrollTrigger.create({
      trigger: el,
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => {
        gsap.set(el, { y: self.progress * -80 });
      }
    });
  });

  /* ─── Rock float animation ───────────────── */
  const rock = document.querySelector('.hero__rock');
  if (rock) {
    // Fade + scale in on load
    gsap.from(rock, {
      opacity: 0,
      scale: 0.88,
      duration: 1.6,
      ease: 'power3.out',
      delay: 0.5,
    });
    // Continuous float loop
    gsap.to(rock, {
      y: -22,
      duration: 5.5,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
    });
    // Very subtle slow rotation
    gsap.to(rock, {
      rotation: 2,
      duration: 8,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
      delay: 0.5,
    });
  }

  /* ─── Contact form ─────────────────────────  */
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const btn = form.querySelector('.form-submit .btn-primary');
      btn.textContent = 'Inquiry Sent';
      btn.style.background = '#4a7c59';
      btn.style.borderColor = '#4a7c59';
      btn.disabled = true;
    });
  }

});
