
// Toggle menu mobile
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
if (navToggle) {
  navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', navLinks.classList.contains('open'));
  });
}
// Tutup menu saat memilih link (mobile)
navLinks?.querySelectorAll('a').forEach(a => { a.addEventListener('click', () => navLinks.classList.remove('open')); });

// Sticky header dengan shadow saat scroll
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  const scrolled = window.scrollY > 8;
  header.style.boxShadow = scrolled ? '0 8px 24px rgba(2,6,23,0.08)' : 'none';
});

// ==== Slider sederhana untuk hero (fade + auto, prev/next, dots, swipe) ====
(function () {
  const slider = document.getElementById('heroSlider');
  if (!slider) return;
  const slides = Array.from(slider.querySelectorAll('.slider__slide'));
  const dots = Array.from(slider.querySelectorAll('.slider__dot'));
  const btnPrev = slider.querySelector('.slider__btn--prev');
  const btnNext = slider.querySelector('.slider__btn--next');
  let index = 0;
  let timerId = null;
  const INTERVAL = 4000; // ms auto-slide

  function show(i) {
    index = (i + slides.length) % slides.length;
    slides.forEach((s, idx) => s.classList.toggle('is-active', idx === index));
    dots.forEach((d, idx) => d.classList.toggle('is-active', idx === index));
  }
  function next() { show(index + 1); }
  function prev() { show(index - 1); }
  function start() { stop(); timerId = setInterval(next, INTERVAL); }
  function stop() { if (timerId) { clearInterval(timerId); timerId = null; } }

  btnPrev?.addEventListener('click', () => { prev(); start(); });
  btnNext?.addEventListener('click', () => { next(); start(); });
  dots.forEach(d => d.addEventListener('click', () => { const target = Number(d.dataset.slide || 0); show(target); start(); }));

  slider.addEventListener('mouseenter', stop);
  slider.addEventListener('mouseleave', start);

  // Swipe (mobile)
  let startX = 0, isDragging = false;
  slider.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; isDragging = true; stop(); }, { passive: true });
  slider.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    const dx = e.touches[0].clientX - startX;
    if (Math.abs(dx) > 50) { isDragging = false; dx < 0 ? next() : prev(); }
  }, { passive: true });
  slider.addEventListener('touchend', () => { isDragging = false; start(); });

  // Init
  show(0);
  start();
})();

// ===== Scroll reveal (IntersectionObserver) =====
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return; // hormati preferensi pengguna

  const targets = document.querySelectorAll('[data-reveal], .reveal');
  if (!targets.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const el = entry.target;
      if (entry.isIntersecting) {
        el.classList.add('is-visible');

        // Stagger untuk item dalam grid
        const parent = el.parentElement;
        const inGrid = parent && (parent.classList.contains('grid-3') || parent.classList.contains('grid-2'));
        if (inGrid && !el.dataset.staggered) {
          const siblings = Array.from(parent.children).filter((c) => c.matches('[data-reveal], .reveal'));
          siblings.forEach((sib, idx) => {
            const delay = Math.min(idx * 80, 480); // 80ms per item
            sib.style.transitionDelay = `${delay}ms`;
            sib.dataset.staggered = 'true';
          });
        }
        io.unobserve(el);
      }
    });
  }, { root: null, threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  targets.forEach((el) => io.observe(el));
})();
