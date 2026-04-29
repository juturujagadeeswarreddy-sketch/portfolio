/* ============================================================
   JAGADEESWAR REDDY — PORTFOLIO SCRIPT
   Handles: Cursor · Loader · Particles · Navbar · Mobile Menu
            Scroll Reveal · Skill Bars · Intersection Observer
   ============================================================ */

'use strict';

/* ─────────────────────────────────────────────
   1. CUSTOM CURSOR
───────────────────────────────────────────── */
(function initCursor() {
  const cursor = document.getElementById('cursor');
  const ring   = document.getElementById('cursor-ring');
  if (!cursor || !ring) return;

  let mx = 0, my = 0;
  let rx = 0, ry = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top  = my + 'px';
  });

  // Trailing ring with lerp
  function animateRing() {
    rx += (mx - rx) * 0.13;
    ry += (my - ry) * 0.13;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animateRing);
  }
  animateRing();

  // Hide cursor when leaving window
  document.addEventListener('mouseleave', () => {
    cursor.style.opacity = '0';
    ring.style.opacity   = '0';
  });
  document.addEventListener('mouseenter', () => {
    cursor.style.opacity = '1';
    ring.style.opacity   = '1';
  });
})();


/* ─────────────────────────────────────────────
   2. LOADING SCREEN
───────────────────────────────────────────── */
(function initLoader() {
  const loader = document.getElementById('loader');
  if (!loader) return;

  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('hidden');
    }, 2000);
  });

  // Fallback: hide after 3s regardless
  setTimeout(() => {
    loader.classList.add('hidden');
  }, 3000);
})();


/* ─────────────────────────────────────────────
   3. PARTICLE CANVAS
───────────────────────────────────────────── */
(function initParticles() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, particles = [];

  const COLORS = [
    '99,102,241',   // indigo
    '236,72,153',   // pink
    '6,182,212',    // cyan
    '245,158,11'    // amber
  ];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function Particle() {
    this.reset();
  }
  Particle.prototype.reset = function () {
    this.x     = Math.random() * W;
    this.y     = Math.random() * H;
    this.vx    = (Math.random() - 0.5) * 0.4;
    this.vy    = (Math.random() - 0.5) * 0.4;
    this.r     = Math.random() * 2 + 1;
    this.alpha = Math.random() * 0.5 + 0.1;
    this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
  };

  function init() {
    particles = [];
    for (let i = 0; i < 100; i++) particles.push(new Particle());
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Update & draw dots
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = W;
      if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H;
      if (p.y > H) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color},${p.alpha})`;
      ctx.fill();
    });

    // Draw connecting lines
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx   = particles[i].x - particles[j].x;
        const dy   = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 130) {
          const op = (1 - dist / 130) * 0.12;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(99,102,241,${op})`;
          ctx.lineWidth   = 0.8;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(draw);
  }

  resize();
  init();
  draw();

  window.addEventListener('resize', () => { resize(); init(); });
})();


/* ─────────────────────────────────────────────
   4. NAVBAR — Scroll shrink + active link
───────────────────────────────────────────── */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const links = document.querySelectorAll('.nav-links a');

  function onScroll() {
    // Shrink navbar on scroll
    navbar.classList.toggle('scrolled', window.scrollY > 50);

    // Highlight active section link
    links.forEach(a => {
      const href = a.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      const sec = document.querySelector(href);
      if (!sec) return;
      const { top, height } = sec.getBoundingClientRect();
      const active = top <= 90 && top + height > 0;
      a.classList.toggle('active', active);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load
})();


/* ─────────────────────────────────────────────
   5. MOBILE HAMBURGER MENU
───────────────────────────────────────────── */
(function initMobileMenu() {
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  if (!hamburger || !mobileMenu) return;

  hamburger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    // Prevent body scroll when menu is open
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close on backdrop click
  mobileMenu.addEventListener('click', e => {
    if (e.target === mobileMenu) closeMobile();
  });
})();

function closeMobile() {
  const menu = document.getElementById('mobile-menu');
  const ham  = document.getElementById('hamburger');
  if (menu) menu.classList.remove('open');
  if (ham)  ham.classList.remove('open');
  document.body.style.overflow = '';
}


/* ─────────────────────────────────────────────
   6. SCROLL REVEAL + SKILL BARS
      Uses IntersectionObserver for performance
───────────────────────────────────────────── */
(function initScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal, .reveal-left');
  if (!revealEls.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      // Reveal the element
      entry.target.classList.add('visible');

      // Animate skill bars inside this element (if any)
      entry.target.querySelectorAll('.skill-bar').forEach(bar => {
        const target = bar.dataset.width;
        if (target) bar.style.width = target + '%';
      });

      // Unobserve after reveal (one-shot)
      observer.unobserve(entry.target);
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -40px 0px'
  });

  revealEls.forEach(el => observer.observe(el));
})();


/* ─────────────────────────────────────────────
   7. STAGGERED REVEAL for grids
      Adds a small delay per child so cards
      cascade in one by one
───────────────────────────────────────────── */
(function initStagger() {
  const grids = document.querySelectorAll(
    '.projects-grid, .edu-grid, .contact-grid, .tech-chips'
  );

  grids.forEach(grid => {
    Array.from(grid.children).forEach((child, i) => {
      child.style.transitionDelay = (i * 80) + 'ms';
    });
  });
})();


/* ─────────────────────────────────────────────
   8. SMOOTH SCROLL for anchor links
───────────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    closeMobile();
    const offset = 80; // navbar height
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});


/* ─────────────────────────────────────────────
   9. FLOATING CARD — subtle mouse parallax
───────────────────────────────────────────── */
(function initCardParallax() {
  const card = document.querySelector('.float-card');
  if (!card) return;

  const heroRight = document.querySelector('.hero-right');
  if (!heroRight) return;

  heroRight.addEventListener('mousemove', e => {
    const rect  = heroRight.getBoundingClientRect();
    const cx    = rect.left + rect.width  / 2;
    const cy    = rect.top  + rect.height / 2;
    const dx    = (e.clientX - cx) / (rect.width  / 2);
    const dy    = (e.clientY - cy) / (rect.height / 2);
    const rotX  = (-dy * 10).toFixed(2);
    const rotY  = ( dx * 10).toFixed(2);
    card.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-8px)`;
    card.style.transition = 'transform 0.1s ease-out';
  });

  heroRight.addEventListener('mouseleave', () => {
    card.style.transform  = '';
    card.style.transition = 'transform 0.6s ease-out';
  });
})();


/* ─────────────────────────────────────────────
   10. RIPPLE EFFECT on buttons
───────────────────────────────────────────── */
document.querySelectorAll('.btn-primary, .btn-outline').forEach(btn => {
  btn.addEventListener('click', function (e) {
    const rect   = this.getBoundingClientRect();
    const ripple = document.createElement('span');
    const size   = Math.max(rect.width, rect.height);
    ripple.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      left: ${e.clientX - rect.left - size / 2}px;
      top:  ${e.clientY - rect.top  - size / 2}px;
      background: rgba(255,255,255,0.2);
      border-radius: 50%;
      transform: scale(0);
      animation: ripplePop 0.6s linear;
      pointer-events: none;
    `;
    this.style.position   = 'relative';
    this.style.overflow   = 'hidden';
    this.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  });
});

// Inject ripple keyframe once
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `
  @keyframes ripplePop {
    to { transform: scale(2.5); opacity: 0; }
  }
`;
document.head.appendChild(rippleStyle);


/* ─────────────────────────────────────────────
   11. TYPED SUBTITLE EFFECT (Hero section)
───────────────────────────────────────────── */
(function initTyped() {
  const el = document.querySelector('.hero-subtitle');
  if (!el) return;

  const phrases = [
    'Software Tester / QA Engineer',
    'Selenium Automation Specialist',
    'Python & API Testing Expert',
    'Bug Hunter & Quality Guardian'
  ];

  let phraseIdx = 0;
  let charIdx   = 0;
  let deleting  = false;
  let paused    = false;

  function tick() {
    const current = phrases[phraseIdx];

    if (!deleting) {
      el.textContent = current.slice(0, ++charIdx);
      if (charIdx === current.length) {
        paused = true;
        setTimeout(() => { paused = false; deleting = true; }, 2000);
      }
    } else {
      el.textContent = current.slice(0, --charIdx);
      if (charIdx === 0) {
        deleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
      }
    }

    if (!paused) {
      setTimeout(tick, deleting ? 45 : 90);
    } else {
      // Already scheduled above
    }
  }

  // Start after loader fades
  setTimeout(tick, 2200);
})();