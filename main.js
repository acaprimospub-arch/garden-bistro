/* ============================================================
   GARDEN BISTRO — main.js v2
   GSAP 3 + ScrollTrigger
   UI/UX Pro Max guidelines applied:
   - prefers-reduced-motion respected
   - transform/opacity only (GPU)
   - 150-300ms micro-interactions
   - cursor-pointer on all clickable elements
   ============================================================ */

'use strict';

gsap.registerPlugin(ScrollTrigger);

/* ============================================================
   UTILS
   ============================================================ */
const qs  = (s, ctx = document) => ctx.querySelector(s);
const qsa = (s, ctx = document) => [...ctx.querySelectorAll(s)];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ============================================================
   1. NAV — floating pill + scroll state + burger
   ============================================================ */
function initNav() {
  const nav    = qs('#nav');
  const burger = qs('#navBurger');
  const mobile = qs('#navMobile');
  const mLinks = qsa('.mobile-link');
  let open = false;

  /* Pill scrolled state */
  ScrollTrigger.create({
    start: 'top -60',
    onEnter:     () => nav.classList.add('scrolled'),
    onLeaveBack: () => nav.classList.remove('scrolled'),
  });

  /* Nav entrance */
  if (!reducedMotion) {
    gsap.from(nav, { yPercent: -120, duration: 0.9, ease: 'power2.out', delay: 0.3 });
  }

  /* Burger toggle */
  function toggleMenu(force) {
    open = force !== undefined ? force : !open;
    burger.classList.toggle('is-open', open);
    mobile.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open);
    mobile.setAttribute('aria-hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  }

  burger.addEventListener('click', () => toggleMenu());
  mLinks.forEach(l => l.addEventListener('click', () => toggleMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open) toggleMenu(false); });
}

/* ============================================================
   2. HERO — slideshow Ken Burns + cinematic entrance
   ============================================================ */
function initHero() {
  const slides  = qsa('.hero-slide');
  let current   = 0;
  let kenTween  = null;

  function startKenBurns(slide) {
    if (kenTween) kenTween.kill();
    gsap.set(slide, { scale: 1, transformOrigin: 'center center' });
    if (!reducedMotion) {
      kenTween = gsap.to(slide, { scale: 1.08, duration: 8, ease: 'none' });
    }
  }

  function goToSlide() {
    const prev = slides[current];
    current = (current + 1) % slides.length;
    const next = slides[current];
    next.classList.add('is-active');
    startKenBurns(next);
    gsap.to(prev, {
      opacity: 0, duration: 1.6, ease: 'power1.inOut',
      onComplete: () => prev.classList.remove('is-active'),
    });
  }

  startKenBurns(slides[0]);
  const slideTimer = setInterval(goToSlide, 5800);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) clearInterval(slideTimer);
  });

  /* Cinematic entrance */
  if (!reducedMotion) {
    const tl = gsap.timeline({ delay: 0.5, defaults: { ease: 'power3.out' } });
    tl.to('.hero-location', { opacity: 1, y: 0, duration: 0.9 }, 0)
      .fromTo('.word-1',  { opacity: 0, y: 70 }, { opacity: 1, y: 0, duration: 1.2 }, 0.2)
      .fromTo('.word-2',  { opacity: 0, y: 70 }, { opacity: 1, y: 0, duration: 1.2 }, 0.45)
      .to('.hero-tagline', { opacity: 1, y: 0, duration: 0.9 }, 0.75)
      .to('.hero-cta',     { opacity: 1, y: 0, duration: 0.8 }, 0.95)
      .to('.hero-indicator', { opacity: 1, duration: 0.7 }, 1.2);

    gsap.set(['.hero-location', '.hero-tagline', '.hero-cta', '.hero-indicator'],
      { opacity: 0, y: 30 });
  } else {
    /* Instant show for reduced motion */
    gsap.set(['.hero-location', '.word-1', '.word-2', '.hero-tagline', '.hero-cta', '.hero-indicator'],
      { opacity: 1, y: 0 });
  }
}

/* ============================================================
   3. SCROLL REVEAL — generic factory
   ============================================================ */
function reveal(targets, opts = {}) {
  if (reducedMotion) return;
  const defaults = {
    opacity: 0, y: 45, duration: 0.9, stagger: 0.1, ease: 'power2.out',
    start: 'top 82%', markers: false,
  };
  const cfg = { ...defaults, ...opts };
  const els = typeof targets === 'string' ? qsa(targets) : (Array.isArray(targets) ? targets : [targets]);
  els.forEach((el, i) => {
    gsap.fromTo(el,
      { opacity: 0, y: cfg.y },
      {
        opacity: 1, y: 0,
        duration: cfg.duration,
        delay: i * cfg.stagger,
        ease: cfg.ease,
        scrollTrigger: { trigger: el, start: cfg.start },
      }
    );
  });
}

/* ============================================================
   3b. CARTES — 3 boutons
   ============================================================ */
function initCartes() {
  if (reducedMotion) return;
  reveal([qs('.cartes-header')], { y: 30, stagger: 0, start: 'top 82%' });
  qsa('.carte-card').forEach((card, i) => {
    gsap.fromTo(card,
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out',
        delay: i * 0.12,
        scrollTrigger: { trigger: '.cartes-grid', start: 'top 84%' },
      }
    );
  });
}

/* ============================================================
   4. HISTOIRE
   ============================================================ */
function initHistoire() {
  if (reducedMotion) return;

  /* Parallax texte fond */
  gsap.to('.histoire-bg-text', {
    yPercent: -20,
    ease: 'none',
    scrollTrigger: { trigger: '.histoire', scrub: 1.5 },
  });

  /* Label row */
  reveal([qs('.histoire-label-row .eyebrow')], { y: 20, stagger: 0, start: 'top 85%' });
  gsap.fromTo('.histoire-label-rule',
    { scaleX: 0, transformOrigin: 'left center' },
    { scaleX: 1, duration: 1.2, ease: 'power3.out',
      scrollTrigger: { trigger: '.histoire-label-row', start: 'top 85%' } }
  );

  /* Photo principale */
  gsap.fromTo('.histoire-photo-main',
    { opacity: 0, y: 60 },
    { opacity: 1, y: 0, duration: 1.1, ease: 'power2.out',
      scrollTrigger: { trigger: '.histoire-visual', start: 'top 82%' } }
  );

  /* Photo accent avec délai */
  gsap.fromTo('.histoire-photo-accent',
    { opacity: 0, y: 40, x: 20 },
    { opacity: 1, y: 0, x: 0, duration: 1, ease: 'power2.out', delay: 0.25,
      scrollTrigger: { trigger: '.histoire-visual', start: 'top 82%' } }
  );

  /* Texte éditorial stagger */
  const editoEls = [
    qs('.histoire-pullquote'),
    qs('.histoire-founder'),
    qs('.histoire-gold-rule'),
  ];
  editoEls.forEach((el, i) => {
    if (!el) return;
    gsap.fromTo(el,
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.9, ease: 'power2.out', delay: i * 0.14,
        scrollTrigger: { trigger: '.histoire-editorial', start: 'top 80%' } }
    );
  });

  reveal(qsa('.section-body', qs('.histoire-editorial')), { stagger: 0.1, start: 'top 78%' });

  /* Stats en slide */
  qsa('.histoire-stat').forEach((s, i) => {
    gsap.fromTo(s,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out', delay: i * 0.12,
        scrollTrigger: { trigger: '.histoire-stats', start: 'top 88%' } }
    );
  });
}

/* ============================================================
   5. MARQUEE — carrousel infini
   ============================================================ */
function initMarquee() {
  /* Entrance: header + tracks fade in */
  reveal([qs('.marquee-section-header')], { y: 30, stagger: 0, start: 'top 85%' });

  if (reducedMotion) return;

  qsa('.marquee-track').forEach((track, i) => {
    gsap.fromTo(track,
      { opacity: 0 },
      { opacity: 1, duration: 1, ease: 'power2.out',
        delay: i * 0.15,
        scrollTrigger: { trigger: '.marquee-stage', start: 'top 88%' },
      }
    );
  });
}

/* ============================================================
   6. CUISINE — parallax + stagger
   ============================================================ */
function initCuisine() {
  if (reducedMotion) return;

  /* Parallax on image B */
  gsap.to('#cuisineParallax', {
    yPercent: -22,
    ease: 'none',
    scrollTrigger: {
      trigger: '.cuisine',
      start: 'top bottom',
      end: 'bottom top',
      scrub: 2,
    },
  });

  /* Photos entrance */
  qsa('.cuisine-img').forEach((img, i) => {
    gsap.fromTo(img,
      { opacity: 0, y: 40 + i * 15 },
      { opacity: 1, y: 0, duration: 1, ease: 'power2.out',
        scrollTrigger: { trigger: '.cuisine-stack', start: 'top 82%' },
        delay: i * 0.15,
      }
    );
  });

  /* Content */
  reveal(qsa('.cuisine-content > *'), { stagger: 0.1, start: 'top 80%' });

  /* Menu rows */
  qsa('.menu-row').forEach((row, i) => {
    gsap.fromTo(row,
      { opacity: 0, x: 20 },
      { opacity: 1, x: 0, duration: 0.6, ease: 'power2.out',
        delay: i * 0.06,
        scrollTrigger: { trigger: '.menu-list', start: 'top 80%' },
      }
    );
  });
}

/* ============================================================
   7. BAR
   ============================================================ */
function initBar() {
  if (reducedMotion) return;

  reveal(qsa('.bar-content > *'), { stagger: 0.1, start: 'top 80%' });

  qsa('.cocktail-item').forEach((c, i) => {
    gsap.fromTo(c,
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out',
        delay: i * 0.1,
        scrollTrigger: { trigger: '.cocktails-grid', start: 'top 82%' },
      }
    );
  });

  /* Photos */
  reveal([qs('.bar-photo--main')], { y: 50, start: 'top 82%' });
  reveal(qsa('.bar-photo--sm'), { stagger: 0.15, y: 35, start: 'top 82%' });
}

/* ============================================================
   8. ÉVÉNEMENTS — parallax bg + cards
   ============================================================ */
function initEvenements() {
  if (reducedMotion) return;

  gsap.to('#evenementsBg', {
    yPercent: 25,
    ease: 'none',
    scrollTrigger: {
      trigger: '.evenements',
      start: 'top bottom',
      end: 'bottom top',
      scrub: true,
    },
  });

  reveal(qsa('.evenements-header > *'), { stagger: 0.12, start: 'top 80%' });

  qsa('.event-card').forEach((card, i) => {
    gsap.fromTo(card,
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, duration: 0.85, ease: 'power2.out',
        delay: i * 0.15,
        scrollTrigger: { trigger: '.event-cards', start: 'top 82%' },
      }
    );
  });
}

/* ============================================================
   9. AVIS — score counter
   ============================================================ */
function initAvis() {
  reveal(qsa('.avis-header > *'), { stagger: 0.12, start: 'top 82%' });
  reveal([qs('.avis-score-wrap')], { y: 30, start: 'top 84%' });
  reveal([qs('.reviews-wrap')], { y: 40, start: 'top 84%' });

  /* Animated counter */
  const scoreEl = qs('#scoreNum');
  if (!scoreEl) return;

  if (reducedMotion) { scoreEl.textContent = '4.6'; return; }

  const obj = { v: 0 };
  gsap.to(obj, {
    v: 4.6,
    duration: 2,
    ease: 'power2.out',
    onUpdate: () => { scoreEl.textContent = obj.v.toFixed(1); },
    scrollTrigger: { trigger: '.avis-score-wrap', start: 'top 84%', once: true },
  });
}

/* ============================================================
   10. RÉSERVATION
   ============================================================ */
function initReservation() {
  if (reducedMotion) return;
  reveal(qsa('.reservation-info > *'), { stagger: 0.1, start: 'top 80%' });
  reveal([qs('.res-widget')], { y: 40, start: 'top 82%' });
}

/* ============================================================
   11. FOOTER
   ============================================================ */
function initFooter() {
  if (reducedMotion) return;
  reveal(qsa('.footer-grid > *'), { stagger: 0.1, y: 35, start: 'top 88%' });
}

/* ============================================================
   12. SMOOTH SCROLL
   ============================================================ */
function initSmoothScroll() {
  const NAV_H = 90; /* pill nav approx height */
  qsa('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - NAV_H;
      window.scrollTo({ top, behavior: reducedMotion ? 'instant' : 'smooth' });
    });
  });
}

/* ============================================================
   13. CURSOR — clickable elements get pointer
   (UI/UX Pro Max rule: cursor-pointer on all interactive els)
   ============================================================ */
function initCursors() {
  const selectors = 'a, button, .badge, .bento-item, .cocktail-item, .menu-row, .event-card, .footer-gallery img';
  qsa(selectors).forEach(el => {
    if (!el.style.cursor) el.style.cursor = 'pointer';
  });
}

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initHero();
  initCartes();
  initHistoire();
  initMarquee();
  initEvenements();
  initAvis();
  initReservation();
  initFooter();
  initSmoothScroll();
  initCursors();

  /* Refresh after images fully loaded */
  window.addEventListener('load', () => ScrollTrigger.refresh());
});
