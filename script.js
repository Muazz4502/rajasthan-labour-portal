/* =========================================================
   Rajasthan Labour Portal — interactivity
   ========================================================= */
(function () {
  'use strict';
  const root = document.documentElement;

  /* ---------- Bilingual toggle (Hindi-first, per PRD 7.1) ---------- */
  const langHi = document.getElementById('lang-hi');
  const langEn = document.getElementById('lang-en');
  function setLang(lang) {
    root.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang);
    langHi.classList.toggle('active', lang === 'hi');
    langEn.classList.toggle('active', lang === 'en');
    langHi.setAttribute('aria-pressed', lang === 'hi' ? 'true' : 'false');
    langEn.setAttribute('aria-pressed', lang === 'en' ? 'true' : 'false');
    try { localStorage.setItem('rj-lang', lang); } catch (e) {}
  }
  langHi.addEventListener('click', () => setLang('hi'));
  langEn.addEventListener('click', () => setLang('en'));
  try { setLang(localStorage.getItem('rj-lang') || 'hi'); } catch (e) { setLang('hi'); }

  /* ---------- Accessibility: font scaling A- / A / A+ (11.2) ---------- */
  const MIN = 14, MAX = 20, DEFAULT = 16;
  let size = DEFAULT;
  try { size = parseInt(localStorage.getItem('rj-font'), 10) || DEFAULT; } catch (e) {}
  function applyFont() {
    size = Math.max(MIN, Math.min(MAX, size));
    root.style.setProperty('--base-font', size + 'px');
    try { localStorage.setItem('rj-font', size); } catch (e) {}
  }
  applyFont();
  document.getElementById('font-inc').addEventListener('click', () => { size += 2; applyFont(); });
  document.getElementById('font-dec').addEventListener('click', () => { size -= 2; applyFont(); });
  document.getElementById('font-reset').addEventListener('click', () => { size = DEFAULT; applyFont(); });

  /* ---------- Accessibility widget toggles (UX4G) ---------- */
  // Generic body-class toggle with persistence + aria-pressed sync
  function bindToggle(btnId, bodyClass, storeKey) {
    const btn = document.getElementById(btnId);
    if (!btn) return;
    let on = false;
    try { on = localStorage.getItem(storeKey) === '1'; } catch (e) {}
    function apply() {
      document.body.classList.toggle(bodyClass, on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      try { localStorage.setItem(storeKey, on ? '1' : '0'); } catch (e) {}
    }
    apply();
    btn.addEventListener('click', () => { on = !on; apply(); });
  }
  bindToggle('contrast-toggle', 'high-contrast', 'rj-contrast');
  bindToggle('dyslexia-toggle', 'dyslexia', 'rj-dyslexia');
  bindToggle('links-toggle', 'highlight-links', 'rj-links');

  /* ---------- Mobile menu + accordion mega-menus ---------- */
  const nav = document.getElementById('main-nav');
  const menuToggle = document.getElementById('menu-toggle');
  menuToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  nav.querySelectorAll('li > a').forEach(a => {
    if (a.parentElement.querySelector('.mega')) {
      a.addEventListener('click', (e) => {
        if (window.matchMedia('(max-width: 880px)').matches) {
          e.preventDefault();
          a.parentElement.classList.toggle('open');
        }
      });
    }
  });

  /* ---------- Hero carousel (Zone 1) ---------- */
  const slides = Array.from(document.querySelectorAll('.hero-slide'));
  const dotsWrap = document.getElementById('hero-dots');
  let current = 0, timer;
  slides.forEach((_, i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', 'Slide ' + (i + 1));
    if (i === 0) b.classList.add('active');
    b.addEventListener('click', () => { go(i); reset(); });
    dotsWrap.appendChild(b);
  });
  const dots = Array.from(dotsWrap.children);
  function go(i) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (i + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }
  function reset() { clearInterval(timer); timer = setInterval(() => go(current + 1), 6000); }
  reset();

  /* ---------- Animated stat counters (Zone 2, "Data as Trust") ---------- */
  function formatNum(n) {
    // Indian-style abbreviations for large numbers
    if (n >= 10000000) return (n / 10000000).toFixed(2).replace(/\.00$/, '') + ' Cr';
    if (n >= 100000) return (n / 100000).toFixed(2).replace(/\.00$/, '') + ' L';
    if (n >= 1000) return (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
    return Math.round(n).toString();
  }
  function animateCounter(el) {
    const target = parseFloat(el.dataset.target);
    const dur = 1800, start = performance.now();
    function step(now) {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3); // ease-out cubic
      el.textContent = formatNum(target * eased);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = formatNum(target) + '+';
    }
    requestAnimationFrame(step);
  }
  const counters = document.querySelectorAll('.stat-card .num');
  const cObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => { if (e.isIntersecting) { animateCounter(e.target); obs.unobserve(e.target); } });
  }, { threshold: 0.4 });
  counters.forEach(c => cObserver.observe(c));

  /* ---------- Tabs (Zone 4) ---------- */
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
    });
  });

  /* ---------- Data snapshot bars animate in (Zone 7) ---------- */
  const bars = document.querySelectorAll('.bar-fill');
  const bObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.style.height = (e.target.dataset.h || 50) + '%';
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });
  bars.forEach(b => { b.style.height = '0%'; bObserver.observe(b); });

  /* ---------- District filter — re-randomise bars deterministically ---------- */
  const select = document.getElementById('district-select');
  if (select) {
    select.addEventListener('change', () => {
      document.querySelectorAll('.bar-col').forEach((col, i) => {
        const seed = (select.selectedIndex + 1) * (i + 2);
        const val = 350 + ((seed * 137) % 600);
        const h = Math.round((val / 950) * 100);
        col.querySelector('.bar-val').textContent = val;
        col.querySelector('.bar-fill').style.height = h + '%';
      });
    });
  }
})();
