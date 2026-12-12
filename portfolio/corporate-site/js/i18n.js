// Tiny i18n runtime: no library, just a dictionary and three data attributes.
//   data-i18n="key"            -> element.textContent
//   data-i18n-html="key"       -> element.innerHTML (only for trusted, static strings)
//   data-i18n-attr="attr:key;attr2:key2" -> attributes (aria-label, content, placeholder…)
import { dict } from './i18n-dict.js';

const STORAGE_KEY = 'faroluz-lang';
export const LANGS = ['en', 'es'];

let current = 'en';

export function getLang() {
  return current;
}

/** Translate a key, replacing {placeholders}. Falls back to English, then to the key. */
export function t(key, vars = {}) {
  const raw = dict[current]?.[key] ?? dict.en[key] ?? key;
  return raw.replace(/\{(\w+)\}/g, (_, name) => (name in vars ? String(vars[name]) : `{${name}}`));
}

function readStoredLang() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (LANGS.includes(saved)) return saved;
  } catch { /* storage blocked: fall through */ }
  return (navigator.language || 'en').toLowerCase().startsWith('es') ? 'es' : 'en';
}

export function applyTranslations(root = document) {
  root.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  root.querySelectorAll('[data-i18n-html]').forEach((el) => {
    el.innerHTML = t(el.dataset.i18nHtml);
  });
  root.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.dataset.i18nAttr.split(';').forEach((pair) => {
      const [attr, key] = pair.split(':').map((s) => s.trim());
      if (attr && key) el.setAttribute(attr, t(key));
    });
  });
}

export function setLang(lang, { persist = true } = {}) {
  current = LANGS.includes(lang) ? lang : 'en';
  document.documentElement.lang = current;
  applyTranslations();
  // The switch button is labelled in the *other* language, so mark it up correctly.
  document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
    btn.setAttribute('lang', current === 'en' ? 'es' : 'en');
  });
  if (persist) {
    try { localStorage.setItem(STORAGE_KEY, current); } catch { /* ignore */ }
  }
  document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: current } }));
}

export function initI18n() {
  const lang = readStoredLang();
  // The HTML ships in English; only rewrite the DOM if another language is needed.
  if (lang !== 'en') setLang(lang, { persist: false });
  else document.querySelectorAll('[data-lang-toggle]').forEach((b) => b.setAttribute('lang', 'es'));
  document.documentElement.classList.remove('i18n-pending');

  document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => setLang(current === 'en' ? 'es' : 'en'));
  });
}
