/* ==========================================================================
   ANIMATIONS.JS
   GSAP hero sequence, Typed.js role rotator, particle field, custom cursor,
   magnetic buttons, and Vanilla-Tilt card interactions.
========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  initCustomCursor();
  initMagneticButtons();
  initTiltCards();
  initParticleField();
  // Typed.js and the hero GSAP sequence fire once the preloader finishes
  // (see triggerHeroSequence(), called from script.js on preloader hide).
});

/* ------------------------------------------------------------------------
   CUSTOM CURSOR — dot + trailing ring, with hover state on interactive els
------------------------------------------------------------------------ */
function initCustomCursor(){
  const dot = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (!dot || !ring || window.matchMedia('(max-width:900px)').matches) return;

  let mx = 0, my = 0, rx = 0, ry = 0;

  window.addEventListener('mousemove', (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.left = mx + 'px';
    dot.style.top = my + 'px';
  });

  function ringLoop(){
    rx += (mx - rx) * 0.16;
    ry += (my - ry) * 0.16;
    ring.style.left = rx + 'px';
    ring.style.top = ry + 'px';
    requestAnimationFrame(ringLoop);
  }
  ringLoop();

  const hoverables = 'a, button, .glass-card, .tag-cloud span, .course-card, .exp-tab';
  document.querySelectorAll(hoverables).forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('hovered'));
    el.addEventListener('mouseleave', () => ring.classList.remove('hovered'));
  });
}

/* ------------------------------------------------------------------------
   MAGNETIC BUTTONS — subtle pull toward the cursor
------------------------------------------------------------------------ */
function initMagneticButtons(){
  if (window.matchMedia('(max-width:900px)').matches) return;
  document.querySelectorAll('.magnetic').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      if (window.gsap) {
        gsap.to(btn, { x: x * 0.28, y: y * 0.5, duration: 0.4, ease: 'power2.out' });
      } else {
        btn.style.transform = `translate(${x*0.2}px, ${y*0.3}px)`;
      }
    });
    btn.addEventListener('mouseleave', () => {
      if (window.gsap) gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1,0.4)' });
      else btn.style.transform = '';
    });
  });
}

/* ------------------------------------------------------------------------
   VANILLA TILT — 3D hover on cards
------------------------------------------------------------------------ */
function initTiltCards(){
  if (window.VanillaTilt && !window.matchMedia('(max-width:900px)').matches) {
    VanillaTilt.init(document.querySelectorAll('.tilt-card'), {
      max: 6,
      speed: 400,
      glare: true,
      'max-glare': 0.12,
      scale: 1.02,
    });
  }
}

/* ------------------------------------------------------------------------
   PARTICLE FIELD — lightweight canvas particles drifting behind the hero
------------------------------------------------------------------------ */
function initParticleField(){
  const canvas = document.getElementById('particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, particles;

  const COLORS = ['rgba(59,130,246,', 'rgba(20,184,166,', 'rgba(124,58,237,'];

  function resize(){
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  function makeParticles(){
    const count = window.innerWidth < 720 ? 26 : 55;
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.6 + 0.6,
      vx: (Math.random() - 0.5) * 0.15,
      vy: (Math.random() - 0.5) * 0.15,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      alpha: Math.random() * 0.4 + 0.15,
    }));
  }

  function tick(){
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color + p.alpha + ')';
      ctx.fill();
    });
    requestAnimationFrame(tick);
  }

  resize();
  makeParticles();
  tick();
  window.addEventListener('resize', () => { resize(); makeParticles(); });
}

/* ------------------------------------------------------------------------
   HERO SEQUENCE — line reveal + GSAP fade for eyebrow/typed/tagline/CTA
   Called once by script.js after the preloader hides.
------------------------------------------------------------------------ */
function triggerHeroSequence(){
  // Name lines slide up into place
  if (window.gsap) {
    gsap.set('.reveal-line', { yPercent: 120, opacity: 0 });
    gsap.to('.reveal-line', {
      yPercent: 0, opacity: 1, duration: 1.1, stagger: 0.12, ease: 'power4.out',
    });
    gsap.utils.toArray('.hero [data-aos]').forEach((el, i) => {
      gsap.fromTo(el, { y: 30, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.9, delay: 0.5 + i * 0.08, ease: 'power3.out',
        onComplete: () => el.classList.add('in'),
      });
    });
  } else {
    document.querySelectorAll('.hero [data-aos]').forEach(el => el.classList.add('in'));
  }

  // Typed.js rotating role text
  if (window.Typed) {
    new Typed('#typedRole', {
      strings: [
        'Lecturer', 'Software Engineer', 'Android Developer',
        'Researcher', 'Full Stack Developer', 'Technology Mentor',
      ],
      typeSpeed: 55,
      backSpeed: 30,
      backDelay: 1400,
      loop: true,
    });
  }
}

/* ------------------------------------------------------------------------
   SCROLLTRIGGER — parallax drift for hero background shapes
------------------------------------------------------------------------ */
window.addEventListener('load', () => {
  if (window.gsap && window.ScrollTrigger) {
    gsap.to('.shape-1', { y: 120, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
    gsap.to('.shape-2', { y: -80, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
    gsap.to('.shape-3', { y: 60, scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 } });
  }
});
