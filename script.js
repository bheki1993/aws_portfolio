/**
 * ============================================================
 * BHEKUMUZI SODINGA — PORTFOLIO SCRIPTS
 * Features:
 *  - Sticky nav with scroll-activated background
 *  - Mobile hamburger menu toggle
 *  - Active nav link highlighting on scroll
 *  - Intersection Observer fade-in animations
 *  - Staggered animation delays for grid items
 *  - Smooth back-to-top button
 *  - Dynamic footer copyright year
 *  - Skill tag hover ripple effect
 * ============================================================
 */

(function () {
  'use strict';

  /* ──────────────────────────────────────────────
   * UTILITY: query selectors
   * ────────────────────────────────────────────── */
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => document.querySelectorAll(selector);


  /* ──────────────────────────────────────────────
   * NAV: sticky background on scroll
   * ────────────────────────────────────────────── */
  const navbar = $('#navbar');

  function handleNavScroll() {
    // Add .scrolled class after user scrolls past 40px
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll(); // Run on load in case page is refreshed mid-scroll


  /* ──────────────────────────────────────────────
   * NAV: mobile hamburger menu toggle
   * ────────────────────────────────────────────── */
  const hamburger = $('#hamburger');
  const navLinks  = $('#navLinks');

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
      // Prevent body scroll when menu is open
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close menu when a nav link is clicked (mobile UX)
    navLinks.querySelectorAll('.nav__link').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close menu on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) {
        navLinks.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }


  /* ──────────────────────────────────────────────
   * NAV: active link highlighting on scroll
   * Uses IntersectionObserver to track sections
   * ────────────────────────────────────────────── */
  const sections   = $$('section[id]');
  const navLinkEls = $$('.nav__link[href^="#"]');

  function setActiveLink(id) {
    navLinkEls.forEach(link => {
      const href = link.getAttribute('href');
      if (href === `#${id}`) {
        link.style.color = 'var(--accent)';
      } else {
        link.style.color = '';
      }
    });
  }

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        setActiveLink(entry.target.id);
      }
    });
  }, {
    rootMargin: '-30% 0px -60% 0px', // triggers when section is roughly in the middle viewport
    threshold: 0
  });

  sections.forEach(section => sectionObserver.observe(section));


  /* ──────────────────────────────────────────────
   * SCROLL ANIMATIONS
   * Fade-in elements as they enter the viewport
   * ────────────────────────────────────────────── */
  const animatedEls = $$('[data-animate]');

  // Apply staggered delays for sibling elements within grids
  function applyStaggerDelays() {
    const grids = $$('.skills__grid, .projects__grid, .contact__cards, .about__cards');
    grids.forEach(grid => {
      const children = grid.querySelectorAll('[data-animate]');
      children.forEach((child, index) => {
        // Check if data-delay is already set, otherwise use index
        if (!child.dataset.delay) {
          child.style.transitionDelay = `${index * 100}ms`;
        }
      });
    });
  }
  applyStaggerDelays();

  const animObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = entry.target.dataset.delay || 0;
        setTimeout(() => {
          entry.target.classList.add('is-visible');
        }, parseInt(delay));
        animObserver.unobserve(entry.target); // Only animate once
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  animatedEls.forEach(el => animObserver.observe(el));


  /* ──────────────────────────────────────────────
   * BACK TO TOP BUTTON
   * ────────────────────────────────────────────── */
  const backTopBtn = $('#backTop');

  if (backTopBtn) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 500) {
        backTopBtn.classList.add('visible');
      } else {
        backTopBtn.classList.remove('visible');
      }
    }, { passive: true });

    backTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }


  /* ──────────────────────────────────────────────
   * FOOTER: dynamic copyright year
   * ────────────────────────────────────────────── */
  const yearEl = $('#year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }


  /* ──────────────────────────────────────────────
   * SKILL TAGS: ripple effect on click
   * ────────────────────────────────────────────── */
  function createRipple(e) {
    const btn = e.currentTarget;
    const existing = btn.querySelector('.ripple');
    if (existing) existing.remove();

    const ripple = document.createElement('span');
    const rect   = btn.getBoundingClientRect();
    const size   = Math.max(rect.width, rect.height);

    ripple.className = 'ripple';
    ripple.style.cssText = `
      position: absolute;
      border-radius: 50%;
      background: rgba(255,255,255,0.35);
      width: ${size}px;
      height: ${size}px;
      left: ${e.clientX - rect.left - size / 2}px;
      top: ${e.clientY - rect.top - size / 2}px;
      transform: scale(0);
      animation: rippleAnim 0.5s ease-out forwards;
      pointer-events: none;
    `;

    // Inject keyframes once
    if (!document.getElementById('ripple-style')) {
      const style = document.createElement('style');
      style.id = 'ripple-style';
      style.textContent = `
        @keyframes rippleAnim {
          to { transform: scale(2.5); opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }

    btn.style.position = 'relative';
    btn.style.overflow = 'hidden';
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  }

  $$('.btn--primary, .btn--outline').forEach(btn => {
    btn.addEventListener('click', createRipple);
  });


  /* ──────────────────────────────────────────────
   * HERO: typewriter effect for the title line
   * ────────────────────────────────────────────── */
  const titleLine = $('.hero__title-line');

  if (titleLine) {
    const phrases = [
      'AWS Cloud & Data Professional',
      'Cloud Infrastructure Engineer',
      'Serverless Architecture Builder',
      'Data Pipeline Developer'
    ];

    let phraseIndex  = 0;
    let charIndex    = 0;
    let isDeleting   = false;
    let isPausing    = false;

    function typeWriter() {
      const currentPhrase = phrases[phraseIndex];

      if (isPausing) return;

      if (!isDeleting) {
        // Typing
        titleLine.textContent = currentPhrase.substring(0, charIndex + 1);
        charIndex++;
        if (charIndex === currentPhrase.length) {
          // Pause before deleting
          isPausing = true;
          setTimeout(() => {
            isPausing = false;
            isDeleting = true;
            typeWriter();
          }, 2200);
          return;
        }
        setTimeout(typeWriter, 60);
      } else {
        // Deleting
        titleLine.textContent = currentPhrase.substring(0, charIndex - 1);
        charIndex--;
        if (charIndex === 0) {
          isDeleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          setTimeout(typeWriter, 400);
          return;
        }
        setTimeout(typeWriter, 35);
      }
    }

    // Start typewriter after a short delay (lets animations settle)
    setTimeout(typeWriter, 1200);
  }


  /* ──────────────────────────────────────────────
   * SMOOTH SCROLL: for anchor links not covered
   * by native CSS scroll-behavior (fallback)
   * ────────────────────────────────────────────── */
  $$('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = $(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });


  /* ──────────────────────────────────────────────
   * PERFORMANCE: preload images in images folder
   * ────────────────────────────────────────────── */
  function preloadImage(src) {
    const img = new Image();
    img.src = src;
  }
  preloadImage('images/profile.jpg');


  /* ──────────────────────────────────────────────
   * ACCESSIBILITY: focus trap for mobile menu
   * ────────────────────────────────────────────── */
  document.addEventListener('focusin', (e) => {
    if (
      navLinks &&
      navLinks.classList.contains('open') &&
      !navLinks.contains(e.target) &&
      e.target !== hamburger
    ) {
      hamburger.focus();
    }
  });

})();
