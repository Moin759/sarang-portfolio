/* ==========================================================================
   SCRIPT.JS
   Preloader, navigation, scroll reveals, animated counters, expertise rings,
   experience tabs, testimonial slider, gallery lightbox, and the contact form.
========================================================================== */

/* ------------------------------------------------------------------------
   PRELOADER
------------------------------------------------------------------------ */
(function preloader(){
  document.body.style.overflow = 'hidden';
  let progress = 0;
  const fill = document.getElementById('preFill');
  const pct = document.getElementById('prePct');

  const iv = setInterval(() => {
    progress += Math.random() * 16;
    if (progress >= 100) { progress = 100; clearInterval(iv); }
    fill.style.width = progress + '%';
    pct.textContent = Math.floor(progress) + '%';
    if (progress === 100) {
      setTimeout(() => {
        document.getElementById('preloader').classList.add('hide');
        document.body.style.overflow = 'auto';
        if (typeof triggerHeroSequence === 'function') triggerHeroSequence();
        initScrollReveal();
      }, 350);
    }
  }, 100);
})();

/* ------------------------------------------------------------------------
   HEADER SCROLL STATE + SCROLL-TOP BUTTON + ACTIVE NAV LINK
------------------------------------------------------------------------ */
const header = document.getElementById('siteHeader');
const scrollTopBtn = document.getElementById('scrollTop');
const navAnchors = document.querySelectorAll('[data-nav]');
const sections = Array.from(navAnchors).map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);

window.addEventListener('scroll', () => {
  const y = window.scrollY;
  header.classList.toggle('scrolled', y > 30);
  scrollTopBtn.classList.toggle('show', y > 700);

  let current = null;
  sections.forEach(sec => {
    const top = sec.offsetTop - 140;
    if (y >= top) current = sec.id;
  });
  navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
});

/* ------------------------------------------------------------------------
   MOBILE NAV
------------------------------------------------------------------------ */
const burger = document.getElementById('burger');
const navLinks = document.getElementById('navLinks');
burger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  burger.classList.toggle('open');
});
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  navLinks.classList.remove('open');
  burger.classList.remove('open');
}));

/* ------------------------------------------------------------------------
   SCROLL REVEAL — [data-aos] fade-up, mirrors AOS behaviour
------------------------------------------------------------------------ */
function initScrollReveal(){
  const els = document.querySelectorAll('[data-aos]:not(.hero [data-aos])');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
  els.forEach(el => io.observe(el));
}

/* ------------------------------------------------------------------------
   ANIMATED COUNTERS — [data-count] with optional data-suffix / data-decimals
------------------------------------------------------------------------ */
function animateCounter(el){
  const target = parseFloat(el.getAttribute('data-count'));
  const suffix = el.getAttribute('data-suffix') || '';
  const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
  const isCGPA = el.closest('.dash-cell') && target === 347; // MS CGPA special-case: render as 3.47
  const displayTarget = isCGPA ? 3.47 : target;
  const dur = 1600;
  const start = performance.now();

  function step(t){
    const p = Math.min((t - start) / dur, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    const cur = displayTarget * eased;
    el.textContent = (isCGPA ? cur.toFixed(2) : Math.floor(cur).toLocaleString()) + suffix;
    if (p < 1) requestAnimationFrame(step);
    else el.textContent = (isCGPA ? displayTarget.toFixed(2) : displayTarget.toLocaleString()) + suffix;
  }
  requestAnimationFrame(step);
}

const counterIO = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterIO.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });
document.querySelectorAll('[data-count]').forEach(el => counterIO.observe(el));

/* ------------------------------------------------------------------------
   EXPERTISE RINGS — animate stroke-dashoffset on scroll into view
------------------------------------------------------------------------ */
const ringIO = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.querySelectorAll('.ring-fill').forEach(ring => {
      const pct = parseFloat(ring.getAttribute('data-pct')) / 100;
      const circumference = 264; // 2 * PI * r(42)
      ring.style.strokeDashoffset = circumference - circumference * pct;
    });
    ringIO.unobserve(entry.target);
  });
}, { threshold: 0.4 });
document.querySelectorAll('.ring-row').forEach(el => ringIO.observe(el));

/* ------------------------------------------------------------------------
   EXPERIENCE TABS — Teaching Faculty / Industry Experience
------------------------------------------------------------------------ */
const expTabs = document.querySelectorAll('.exp-tab');
const expPanels = document.querySelectorAll('.exp-panel');
expTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    expTabs.forEach(t => t.classList.remove('active'));
    expPanels.forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(tab.dataset.tab).classList.add('active');
  });
});

/* ------------------------------------------------------------------------
   TESTIMONIAL SLIDER — Swiper.js
------------------------------------------------------------------------ */
window.addEventListener('load', () => {
  if (window.Swiper) {
    new Swiper('.testi-swiper', {
      slidesPerView: 1,
      spaceBetween: 24,
      loop: true,
      autoplay: { delay: 5000, disableOnInteraction: false },
      pagination: { el: '.swiper-pagination', clickable: true },
      breakpoints: {
        768: { slidesPerView: 2 },
        1100: { slidesPerView: 3 },
      },
    });
  }
});

/* ------------------------------------------------------------------------
   GALLERY LIGHTBOX — simple modal for masonry placeholders
------------------------------------------------------------------------ */
document.querySelectorAll('.gallery-item').forEach(item => {
  item.addEventListener('click', () => {
    const caption = item.getAttribute('data-caption') || '';
    const overlay = document.createElement('div');
    overlay.className = 'lightbox-overlay';
    overlay.innerHTML = `
      <div class="lightbox-box">
        <i class="fa-solid fa-image"></i>
        <p>${caption}</p>
        <span>Replace this placeholder with your photo in images/gallery/</span>
        <button class="lightbox-close" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>
      </div>`;
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => overlay.classList.add('show'));

    function close(){
      overlay.classList.remove('show');
      document.body.style.overflow = 'auto';
      setTimeout(() => overlay.remove(), 300);
    }
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    overlay.querySelector('.lightbox-close').addEventListener('click', close);
  });
});

/* Lightbox styles injected once, to keep this feature self-contained */
(function injectLightboxStyles(){
  const style = document.createElement('style');
  style.textContent = `
    .lightbox-overlay{position:fixed;inset:0;z-index:9998;background:rgba(7,17,31,.92);
      backdrop-filter:blur(10px);display:flex;align-items:center;justify-content:center;
      opacity:0;transition:opacity .3s ease;}
    .lightbox-overlay.show{opacity:1;}
    .lightbox-box{max-width:420px;width:88%;padding:50px 30px;border-radius:20px;
      background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);
      text-align:center;position:relative;color:#F1F5F9;}
    .lightbox-box i{font-size:34px;color:#3B82F6;margin-bottom:16px;}
    .lightbox-box p{font-family:'Space Grotesk',sans-serif;font-size:17px;color:#F1F5F9;margin-bottom:8px;}
    .lightbox-box span{font-size:12.5px;color:#94A3B8;}
    .lightbox-close{position:absolute;top:16px;right:16px;width:34px;height:34px;border-radius:50%;
      border:1px solid rgba(255,255,255,.15);display:flex;align-items:center;justify-content:center;color:#fff;}
  `;
  document.head.appendChild(style);
})();

/* ------------------------------------------------------------------------
   CONTACT FORM — client-side validation + mailto handoff
------------------------------------------------------------------------ */
const contactForm = document.getElementById('contactForm');
contactForm.addEventListener('submit', function (e) {
  e.preventDefault();

  const name = document.getElementById('cName');
  const email = document.getElementById('cEmail');
  const subject = document.getElementById('cSubject');
  const message = document.getElementById('cMessage');
  const note = document.getElementById('formNote');

  document.getElementById('errName').textContent = '';
  document.getElementById('errEmail').textContent = '';
  document.getElementById('errMessage').textContent = '';

  let valid = true;
  if (!name.value.trim()) { document.getElementById('errName').textContent = 'Please enter your name.'; valid = false; }
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRe.test(email.value.trim())) { document.getElementById('errEmail').textContent = 'Please enter a valid email.'; valid = false; }
  if (!message.value.trim()) { document.getElementById('errMessage').textContent = 'Please add a short message.'; valid = false; }

  if (!valid) {
    note.textContent = 'Please fix the fields marked above.';
    note.style.color = '#F87171';
    return;
  }

  note.textContent = 'Thanks — opening your email client...';
  note.style.color = '#14B8A6';

  const body = encodeURIComponent(`From: ${name.value} (${email.value})\n\n${message.value}`);
  const subj = encodeURIComponent(subject.value || 'Portfolio inquiry');
  setTimeout(() => {
    window.location.href = `mailto:sarangahmed789@gmail.com?subject=${subj}&body=${body}`;
  }, 800);
});

/* ------------------------------------------------------------------------
   SMOOTH ANCHOR SCROLL (fallback for browsers ignoring CSS smooth-scroll)
------------------------------------------------------------------------ */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    if (targetId.length > 1) {
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        window.scrollTo({ top: target.offsetTop - 90, behavior: 'smooth' });
      }
    }
  });
});
