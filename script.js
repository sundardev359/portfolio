/* =========================================================================
   SUNDAR PORTFOLIO — script.js
   Vanilla JS only. Organized by feature, each self-contained.
   ========================================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------------------------------------------------------------------
     1. LOADING SCREEN
     Hides the loader once the page (and fonts) are ready.
  --------------------------------------------------------------------- */
  const loader = document.getElementById('loader');
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('loaded'), 600);
  });

  /* ---------------------------------------------------------------------
     2. FOOTER YEAR
  --------------------------------------------------------------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------------------------------------------------------------------
     3. SCROLL PROGRESS BAR
  --------------------------------------------------------------------- */
  const progressBar = document.getElementById('scroll-progress');
  function updateScrollProgress() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = progress + '%';
  }

  /* ---------------------------------------------------------------------
     4. NAVBAR — blur on scroll + active link highlighting
  --------------------------------------------------------------------- */
  const navbar = document.getElementById('navbar');
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('[data-nav]');
  const scrollTopBtn = document.getElementById('scrollTopBtn');

  function updateNavOnScroll() {
    // Toggle blurred / solid navbar background after slight scroll
    navbar.classList.toggle('scrolled', window.scrollY > 40);

    // Show / hide scroll-to-top button
    scrollTopBtn.classList.toggle('show', window.scrollY > 500);

    // Highlight the nav link whose section is currently in view
    let currentId = sections[0]?.id;
    const offset = 120;
    sections.forEach((section) => {
      if (window.scrollY + offset >= section.offsetTop) {
        currentId = section.id;
      }
    });
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
    });
  }

  // Single scroll listener drives progress bar + navbar state (perf friendly)
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        updateScrollProgress();
        updateNavOnScroll();
        ticking = false;
      });
      ticking = true;
    }
  });
  updateScrollProgress();
  updateNavOnScroll();

  /* ---------------------------------------------------------------------
     5. SMOOTH SCROLL for in-page anchor links (with sticky nav offset)
  --------------------------------------------------------------------- */
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const navHeight = document.getElementById('navbar').offsetHeight;
      const top = target.getBoundingClientRect().top + window.scrollY - (navHeight - 8);
      window.scrollTo({ top, behavior: 'smooth' });

      // Close mobile menu if a link inside it was clicked
      closeMobileMenu();
    });
  });

  /* ---------------------------------------------------------------------
     6. MOBILE HAMBURGER MENU
  --------------------------------------------------------------------- */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  function openMobileMenu() {
    hamburger.classList.add('open');
    mobileMenu.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    mobileMenu.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeMobileMenu() {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  hamburger.addEventListener('click', () => {
    mobileMenu.classList.contains('open') ? closeMobileMenu() : openMobileMenu();
  });

  /* ---------------------------------------------------------------------
     7. ANIMATED TYPING EFFECT (hero subtitle)
  --------------------------------------------------------------------- */
  const typedEl = document.getElementById('typed');
  const phrases = [
    'Frontend Developer',
    'Backend Developer',
    'Creative Problem Solver'
  ];
  let phraseIndex = 0, charIndex = 0, isDeleting = false;

  function typeLoop() {
    const current = phrases[phraseIndex];
    if (!isDeleting) {
      charIndex++;
      typedEl.textContent = current.slice(0, charIndex);
      if (charIndex === current.length) {
        isDeleting = true;
        setTimeout(typeLoop, 1400); // pause at full word
        return;
      }
    } else {
      charIndex--;
      typedEl.textContent = current.slice(0, charIndex);
      if (charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
      }
    }
    setTimeout(typeLoop, isDeleting ? 45 : 90);
  }
  typeLoop();

  /* ---------------------------------------------------------------------
     8. SCROLL REVEAL (IntersectionObserver) — fade up / left / right / zoom
     Also triggers counters and skill-ring animation when visible.
  --------------------------------------------------------------------- */
  const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .reveal-zoom');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
  revealEls.forEach((el) => revealObserver.observe(el));

  // Reveal hero content immediately (it's above the fold on load)
  document.querySelectorAll('.hero .reveal-up, .hero .reveal-zoom').forEach((el) => {
    revealObserver.unobserve(el);
    setTimeout(() => el.classList.add('in-view'), 150);
  });

  /* ---------------------------------------------------------------------
     9. ANIMATED COUNTERS (About achievement cards)
  --------------------------------------------------------------------- */
  const counters = document.querySelectorAll('.achievement-number');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.getAttribute('data-count'), 10);
      let current = 0;
      const duration = 1200;
      const stepTime = Math.max(Math.floor(duration / target), 16);
      const timer = setInterval(() => {
        current++;
        el.textContent = current;
        if (current >= target) {
          el.textContent = target;
          clearInterval(timer);
        }
      }, stepTime);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach((c) => counterObserver.observe(c));

  /* ---------------------------------------------------------------------
     11. PROJECT CARD TILT EFFECT (3D pointer-follow tilt)
  --------------------------------------------------------------------- */
  const tiltCards = document.querySelectorAll('.tilt');
  tiltCards.forEach((card) => {
    const maxTilt = 8; // degrees

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -maxTilt;
      const rotateY = ((x - centerX) / centerX) * maxTilt;
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(900px) rotateX(0) rotateY(0) translateY(0)';
    });
  });

  /* ---------------------------------------------------------------------
     12. MOUSE PARALLAX on hero visual (subtle depth effect)
  --------------------------------------------------------------------- */
  const heroVisual = document.querySelector('.hero-visual');
  const hero = document.querySelector('.hero');
  if (hero && heroVisual && window.matchMedia('(hover: hover)').matches) {
    hero.addEventListener('mousemove', (e) => {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX / innerWidth - 0.5) * 20;
      const y = (e.clientY / innerHeight - 0.5) * 20;
      heroVisual.style.transform = `translate(${x}px, ${y}px)`;
    });
    hero.addEventListener('mouseleave', () => {
      heroVisual.style.transform = 'translate(0, 0)';
    });
  }

  /* ---------------------------------------------------------------------
     13. CURSOR GLOW — follows the pointer on desktop
  --------------------------------------------------------------------- */
  const cursorGlow = document.getElementById('cursor-glow');
  if (window.matchMedia('(hover: hover)').matches) {
    window.addEventListener('mousemove', (e) => {
      cursorGlow.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
    });
  }

  /* ---------------------------------------------------------------------
     14. RIPPLE EFFECT on buttons
  --------------------------------------------------------------------- */
  document.querySelectorAll('.ripple').forEach((btn) => {
    btn.addEventListener('click', function (e) {
      const rect = this.getBoundingClientRect();
      const circle = document.createElement('span');
      const size = Math.max(rect.width, rect.height);
      circle.className = 'ripple-circle';
      circle.style.width = circle.style.height = size + 'px';
      circle.style.left = (e.clientX - rect.left - size / 2) + 'px';
      circle.style.top = (e.clientY - rect.top - size / 2) + 'px';
      this.appendChild(circle);
      setTimeout(() => circle.remove(), 650);
    });
  });

  /* ---------------------------------------------------------------------
     15. SCROLL TO TOP BUTTON
  --------------------------------------------------------------------- */
  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------------------------------------------------------------------
     16. CONTACT FORM — client-side validation + simulated submit
  --------------------------------------------------------------------- */
  const form = document.getElementById('contactForm');
  const successMsg = document.getElementById('formSuccess');

  function setError(field, message) {
    const errorEl = form.querySelector(`[data-error-for="${field}"]`);
    const inputEl = form.querySelector(`#${field}`);
    if (errorEl) errorEl.textContent = message;
    if (inputEl) inputEl.classList.toggle('invalid', Boolean(message));
  }

  function validateForm() {
    let valid = true;
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name) { setError('name', 'Please enter your name.'); valid = false; }
    else setError('name', '');

    if (!email) { setError('email', 'Please enter your email.'); valid = false; }
    else if (!emailPattern.test(email)) { setError('email', 'Please enter a valid email.'); valid = false; }
    else setError('email', '');

    if (!message) { setError('message', 'Please write a short message.'); valid = false; }
    else setError('message', '');

    return valid;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const submitBtn = form.querySelector('.form-submit .btn-text');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Sending...';

    // Simulated network delay — replace with a real API call when ready
    setTimeout(() => {
      submitBtn.textContent = originalText;
      successMsg.classList.add('show');
      form.reset();
      setTimeout(() => successMsg.classList.remove('show'), 4000);
    }, 900);
  });

});
