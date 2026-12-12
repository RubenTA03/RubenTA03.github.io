// Monthly / annual pricing switch. Prices live in data attributes, so the
// markup stays the single source of truth and the HTML shows monthly prices without JS.
import { t, getLang } from './i18n.js';

const money = (value) =>
  new Intl.NumberFormat(getLang() === 'es' ? 'es-ES' : 'en-IE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0
  }).format(value);

export function init(root) {
  const toggle = root.querySelector('[data-pricing-toggle]');
  const live = root.querySelector('[data-pricing-live]');
  const plans = [...root.querySelectorAll('[data-plan]')];
  let annual = false;

  const render = ({ announce = false } = {}) => {
    toggle.setAttribute('aria-checked', String(annual));
    root.classList.toggle('is-annual', annual);
    plans.forEach((plan) => {
      const monthly = Number(plan.dataset.monthly);
      const yearly = Number(plan.dataset.annual);
      plan.querySelector('[data-price]').textContent = money(annual ? yearly : monthly);
      plan.querySelector('[data-billing]').textContent = annual
        ? t('svc.price.billedA', { total: money(yearly * 12) })
        : t('svc.price.billedM');
    });
    if (announce) live.textContent = t(annual ? 'svc.price.live.annual' : 'svc.price.live.monthly');
  };

  toggle.addEventListener('click', () => {
    annual = !annual;
    render({ announce: true });
  });
  document.addEventListener('langchange', () => render());
  render();
}
