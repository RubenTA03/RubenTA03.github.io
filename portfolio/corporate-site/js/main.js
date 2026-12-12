// Entry point shared by every page. Page-specific widgets are loaded on demand
// with dynamic import(), so the home page never downloads the form validator.
import { initI18n, getLang } from './i18n.js';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Theme toggle ---------- */
function initTheme() {
  const root = document.documentElement;
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : systemDark.matches);
  const buttons = document.querySelectorAll('[data-theme-toggle]');
  const sync = () => buttons.forEach((b) => b.setAttribute('aria-pressed', String(isDark())));

  buttons.forEach((btn) =>
    btn.addEventListener('click', () => {
      root.dataset.theme = isDark() ? 'light' : 'dark';
      try { localStorage.setItem('faroluz-theme', root.dataset.theme); } catch { /* ignore */ }
      sync();
    })
  );
  // Follow the OS while the user has not chosen manually.
  systemDark.addEventListener('change', sync);
  sync();
}

/* ---------- Mobile navigation (disclosure pattern) ---------- */
function initNav() {
  const toggle = document.querySelector('[data-nav-toggle]');
  const panel = document.getElementById(toggle?.getAttribute('aria-controls') || '');
  if (!toggle || !panel) return;

  const setOpen = (open, { focusToggle = false } = {}) => {
    toggle.setAttribute('aria-expanded', String(open));
    panel.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
    if (!open && focusToggle) toggle.focus();
  };

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  panel.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false, { focusToggle: true });
    }
  });
  // Close when focus or a click leaves the header (keyboard users tabbing past the menu).
  const header = toggle.closest('header');
  document.addEventListener('focusin', (e) => {
    if (toggle.getAttribute('aria-expanded') === 'true' && !header.contains(e.target)) setOpen(false);
  });
  document.addEventListener('click', (e) => {
    if (toggle.getAttribute('aria-expanded') === 'true' && !header.contains(e.target)) setOpen(false);
  });
  // If the viewport grows past the breakpoint, reset the state.
  window.matchMedia('(min-width: 60em)').addEventListener('change', (mq) => { if (mq.matches) setOpen(false); });
}

/* ---------- Header shadow once the page scrolls ---------- */
function initHeaderState() {
  const header = document.querySelector('.site-header');
  const sentinel = document.querySelector('[data-scroll-sentinel]');
  if (!header || !sentinel || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(([entry]) => header.classList.toggle('is-scrolled', !entry.isIntersecting)).observe(sentinel);
}

/* ---------- Scroll reveal ---------- */
function initReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;
  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
  items.forEach((el) => io.observe(el));
}

/* ---------- Animated counters ---------- */
function formatNumber(value, decimals) {
  return new Intl.NumberFormat(getLang() === 'es' ? 'es-ES' : 'en-GB', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value);
}

function initCounters() {
  const counters = [...document.querySelectorAll('[data-count]')];
  if (!counters.length) return;
  const render = (el, value) => { el.textContent = formatNumber(value, Number(el.dataset.decimals || 0)); };
  const finish = (el) => { el.dataset.done = 'true'; render(el, Number(el.dataset.count)); };

  // Re-format finished counters when the language changes (99.95 vs 99,95).
  // Counters not reached yet are re-rendered at 0; a running animation overwrites it next frame.
  document.addEventListener('langchange', () =>
    counters.forEach((c) => (c.dataset.done ? finish(c) : render(c, 0))));

  if (reduceMotion.matches || !('IntersectionObserver' in window)) {
    counters.forEach(finish);
    return;
  }
  counters.forEach((el) => render(el, 0)); // start from zero, count up when visible
  const animate = (el) => {
    const target = Number(el.dataset.count);
    const duration = 1400;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3); // ease-out cubic
      render(el, target * eased);
      if (p < 1) requestAnimationFrame(step);
      else finish(el);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { animate(entry.target); io.unobserve(entry.target); }
    });
  }, { threshold: 0.6 });
  counters.forEach((el) => io.observe(el));
}

/* ---------- Boot ---------- */
initI18n();
initTheme();
initNav();
initHeaderState();
initReveal();
initCounters();

const lazy = [
  ['[data-tabs]', () => import('./tabs.js')],
  ['[data-accordion]', () => import('./accordion.js')],
  ['[data-pricing]', () => import('./pricing.js')],
  ['[data-filter]', () => import('./filters.js')],
  ['[data-validate]', () => import('./form.js')]
];
lazy.forEach(([selector, load]) => {
  const nodes = document.querySelectorAll(selector);
  if (nodes.length) load().then((mod) => nodes.forEach((node) => mod.init(node)));
});
