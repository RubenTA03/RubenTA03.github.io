// Entry point: language and theme toggles, hash router and top-level error handling.
import { clear, h, toast, fmtDate, skeleton } from './ui.js';
import { demo } from './api.js';
import { t, lang, setLang } from './i18n.js';
import { loadMeta } from './meta.js';
import { renderDashboard } from './dashboard.js';
import { renderAssets } from './assets.js';
import { renderAssetDetail } from './detail.js';
import { renderEmployees, renderEmployeeDetail } from './employees.js';
import { renderAudit } from './audit.js';

// ---- language and theme --------------------------------------------------
const root = document.documentElement;
const themeToggle = document.getElementById('theme-toggle');
const langToggle = document.getElementById('lang-toggle');

function applyTheme(theme) {
  root.dataset.theme = theme;
  themeToggle.textContent = t(theme === 'dark' ? 'app.themeLight' : 'app.themeDark');
  themeToggle.setAttribute('aria-label', t('app.themeLabel'));
  themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
}

/** Texts that live in index.html (navigation, footer) plus the two toggles and the demo banner. */
function applyLang() {
  root.lang = lang();
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.getElementById('nav').setAttribute('aria-label', t('nav.label'));
  langToggle.textContent = t('app.lang');
  langToggle.setAttribute('aria-label', t('app.langLabel'));
  langToggle.lang = lang() === 'es' ? 'en' : 'es';
  applyTheme(root.dataset.theme);
  showDemoBanner();
}

function showDemoBanner() {
  const banner = document.getElementById('demo-banner');
  if (!demo || !demo.generatedAt) return;
  banner.replaceChildren(h('strong', { class: 'demo-badge' }, t('demo.badge')), ' ', t('demo.banner', { date: fmtDate(demo.generatedAt) }));
  banner.hidden = false;
}

root.dataset.theme = localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
applyLang();
themeToggle.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', next);
  applyTheme(next);
});
langToggle.addEventListener('click', () => {
  setLang(lang() === 'es' ? 'en' : 'es');
  applyLang();
  route(); // every screen is built from t(), so drawing it again is all a language change needs
});

// ---- router --------------------------------------------------------------
const main = document.getElementById('main');

/** "#/assets/LAP-0001?x=1" -> { parts: ['assets','LAP-0001'], query: URLSearchParams } */
function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [path, qs] = raw.split('?');
  return { parts: path.split('/').filter(Boolean).map(decodeURIComponent), query: new URLSearchParams(qs || '') };
}

const routes = [
  { match: (p) => p.length === 0, name: 'dashboard', title: 'dash.title', run: renderDashboard },
  { match: (p) => p[0] === 'assets' && p.length === 1, name: 'assets', title: 'assets.title', run: renderAssets },
  { match: (p) => p[0] === 'assets' && p.length === 2, name: 'assets', title: 'f.asset', run: renderAssetDetail },
  { match: (p) => p[0] === 'employees' && p.length === 1, name: 'employees', title: 'emp.title', run: renderEmployees },
  { match: (p) => p[0] === 'employees' && p.length === 2, name: 'employees', title: 'f.employee', run: renderEmployeeDetail },
  { match: (p) => p[0] === 'audit' && p.length === 1, name: 'audit', title: 'audit.title', run: renderAudit },
];

let renderToken = 0;

async function route() {
  const { parts, query } = parseHash();
  const found = routes.find((r) => r.match(parts));
  const token = ++renderToken;
  document.querySelectorAll('[data-route]').forEach((a) => {
    if (found && a.dataset.route === found.name) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  clear(main);
  if (!found) {
    main.append(h('section', { class: 'card error-panel' }, h('h1', null, t('app.notFound')),
      h('p', null, h('a', { href: '#/' }, t('app.back')))));
    document.title = `${t('app.notFoundShort')} - ${t('app.title')}`;
    return;
  }
  document.title = `${t(found.title)} - ${t('app.title')}`;
  main.append(skeleton());
  try {
    await loadMeta();
    showDemoBanner();
    const container = h('div', null);
    await found.run(container, { parts, query });
    if (token !== renderToken) return; // user navigated away while loading
    clear(main);
    main.append(container);
    if (!location.hash.includes('keepfocus')) main.focus({ preventScroll: true });
  } catch (e) {
    if (token !== renderToken) return;
    clear(main);
    main.append(h('section', { class: 'card error-panel', role: 'alert' },
      h('h1', null, e.status === 404 ? t('app.notFoundShort') : t('app.error')),
      h('p', null, e.message),
      h('p', null, h('a', { href: '#/' }, t('app.back')))));
  }
}

window.addEventListener('hashchange', () => {
  // A dialog opened on one page must not stay on top of another (the back button can change the route behind it).
  const dialog = document.getElementById('dialog');
  if (dialog && dialog.open) dialog.close();
  route();
});
window.addEventListener('unhandledrejection', (e) => toast(e.reason && e.reason.message ? e.reason.message : t('app.unexpected'), 'error'));
route();
