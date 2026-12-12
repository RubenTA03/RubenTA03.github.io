// Filterable case-study cards. Buttons use aria-pressed (toggle buttons),
// and a polite live region announces how many results remain.
import { t } from './i18n.js';

export function init(root) {
  const buttons = [...root.querySelectorAll('[data-filter-value]')];
  const list = document.getElementById(root.dataset.filter);
  const cards = [...list.querySelectorAll('[data-sector]')];
  const status = document.querySelector('[data-filter-status]');
  let active = 'all';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const render = ({ announce = false } = {}) => {
    let shown = 0;
    cards.forEach((card) => {
      const match = active === 'all' || card.dataset.sector === active;
      card.hidden = !match;
      if (match) {
        shown += 1;
        if (announce && !reduceMotion) {
          card.classList.remove('is-entering');
          void card.offsetWidth; // restart the CSS animation
          card.classList.add('is-entering');
        }
      }
    });
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filterValue === active)));
    // status is a role="status" region: screen readers announce the new count.
    status.textContent = t('cases.count', { n: shown, total: cards.length });
  };

  buttons.forEach((btn) =>
    btn.addEventListener('click', () => {
      active = btn.dataset.filterValue;
      render({ announce: true });
    })
  );
  document.addEventListener('langchange', () => render());
  root.hidden = false; // the filter bar is useless without JS, so it ships hidden
  render();
}
