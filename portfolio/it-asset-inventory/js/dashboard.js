// Dashboard: key numbers, where the equipment is, what it is worth, warranties to watch and the latest changes.
import { api } from './api.js';
import { h, fmtMoney, fmtDate, fmtDateTime, emptyState, statusBadge, countUp } from './ui.js';
import { demo } from './api.js';
import { typeLabel, statusLabel } from './meta.js';
import { t, enumLabel, auditDetails, lang } from './i18n.js';

/** `raw` is the number behind the figure and `format` writes it as text; the figure counts up when the page opens. */
function kpi(label, raw, format, note, tone) {
  return h('div', { class: `card kpi${tone ? ` kpi-${tone}` : ''}` },
    h('div', { class: 'kpi-label' }, label),
    countUp(h('div', { class: 'kpi-value' }), raw, format),
    note ? h('div', { class: 'kpi-note' }, note) : null);
}

/** Sets a width in %. Done through the CSSOM because the CSP blocks inline style attributes. */
function sized(node, part, whole) {
  node.style.width = `${whole > 0 ? Math.max(1.5, (part / whole) * 100) : 0}%`;
  return node;
}

/** One bar split by status, plus a legend with the numbers, so colour is never the only signal. */
function statusSplit(byStatus) {
  const entries = Object.entries(byStatus).filter(([, n]) => n > 0);
  const total = entries.reduce((sum, [, n]) => sum + n, 0);
  if (total === 0) return emptyState(t('common.noData'));
  return h('div', null,
    h('div', { class: 'split', role: 'img', 'aria-label': t('dash.statusChart') },
      entries.map(([key, n]) => sized(h('span', { class: `split-part seg-${key.toLowerCase()}` }), n, total))),
    h('ul', { class: 'legend' }, entries.map(([key, n]) => h('li', null,
      h('span', { class: `dot seg-${key.toLowerCase()}`, 'aria-hidden': 'true' }),
      h('a', { href: `#/assets?status=${key}` }, statusLabel(key)),
      h('strong', null, n),
      h('span', { class: 'muted' }, `${Math.round((n / total) * 100)} %`)))));
}

/** Horizontal bars; the number is always printed, the bar only helps to compare. */
function bars(counts, labelFor, linkFor, extraFor) {
  const entries = Object.entries(counts).filter(([, n]) => n > 0);
  if (entries.length === 0) return emptyState(t('common.noData'));
  const max = Math.max(...entries.map(([, n]) => n));
  return h('ul', { class: `bars${extraFor ? ' bars-wide' : ''}` }, entries.map(([key, n]) => h('li', { class: 'bar-row' },
    h('a', { href: linkFor(key) }, labelFor(key)),
    h('div', { class: 'bar-track', 'aria-hidden': 'true' }, sized(h('div', { class: 'bar-fill' }), n, max)),
    h('span', { class: 'bar-count' }, n),
    extraFor ? h('span', { class: 'bar-extra' }, extraFor(key)) : null)));
}

function activity(entries) {
  if (entries.length === 0) return emptyState(t('common.noData'));
  return h('ol', { class: 'activity' }, entries.map((e) => h('li', null,
    h('span', { class: `chip chip-${String(e.action).toLowerCase()}` }, enumLabel('action', e.action)),
    h('div', { class: 'activity-body' },
      h('a', { class: 'mono', href: e.entityType === 'Employee' ? `#/employees/${e.entityId}` : `#/assets/${e.entityId}` }, e.entityId),
      ' ', h('span', { lang: auditDetails(e.details) === e.details ? 'en' : lang() }, auditDetails(e.details) || ''),
      h('div', { class: 'muted small' }, fmtDateTime(e.timestamp))))));
}

function daysBadge(days) {
  const tone = days <= 30 ? 'in_repair' : 'in_stock';
  return h('span', { class: `badge badge-${tone}` }, t('dash.days', { n: days }));
}

const GUIDE_KEY = 'guide-hidden';

/** "What is this and what can I try": only in the static demo. It can be hidden (remembered) and brought back. */
function guideCard(slot, showButton) {
  const link = (text, href, label) => {
    const [before, after] = text.split('{link}');
    return h('li', null, before, h('a', { href }, label), after);
  };
  const hide = () => {
    localStorage.setItem(GUIDE_KEY, '1');
    slot.replaceChildren();
    showButton.hidden = false;
    showButton.focus();
  };
  return h('section', { class: 'card guide', 'aria-labelledby': 'guide-h' },
    h('h2', { id: 'guide-h' }, t('guide.title')),
    h('p', null, t('guide.what')),
    h('ul', { class: 'guide-steps' },
      link(t('guide.step1'), '#/assets', t('guide.step1Link')),
      h('li', null, t('guide.step2')),
      link(t('guide.step3'), '#/audit', t('guide.step3Link')),
      h('li', null, t('guide.step4'))),
    h('button', { type: 'button', class: 'btn btn-small', onclick: hide }, t('guide.hide')));
}

export async function renderDashboard(container) {
  const [summary, warranties, audit] = await Promise.all([
    api.get('/api/reports/summary'),
    api.get('/api/reports/warranties?days=60'),
    api.get('/api/audit?limit=100'),
  ]);
  const byStatus = summary.byStatus || {};
  const valueByType = summary.valueByType || null;

  const isDemo = Boolean(demo && demo.generatedAt);
  const guideSlot = h('div', { class: 'guide-slot' });
  const showButton = h('button', { type: 'button', class: 'btn', hidden: true, onclick: () => {
    localStorage.removeItem(GUIDE_KEY);
    showButton.hidden = true;
    guideSlot.replaceChildren(guideCard(guideSlot, showButton));
  } }, t('guide.show'));
  if (isDemo) {
    if (localStorage.getItem(GUIDE_KEY) === '1') showButton.hidden = false;
    else guideSlot.append(guideCard(guideSlot, showButton));
  }

  container.append(
    h('div', { class: 'page-header' },
      h('div', null,
        h('h1', null, t('dash.title')),
        h('p', { class: 'muted lead' }, t('dash.subtitle', { assets: summary.totalAssets, employees: summary.employees }))),
      h('div', { class: 'actions' }, isDemo ? showButton : null, h('a', { class: 'btn btn-primary', href: '#/assets' }, t('dash.browse')))),
    guideSlot,
    h('div', { class: 'grid grid-kpi' },
      kpi(t('dash.value'), summary.inventoryValue, fmtMoney, t('dash.valueNote')),
      kpi(t('dash.assets'), summary.totalAssets, String,
        t('dash.assetsNote', { assigned: byStatus.ASSIGNED || 0, stock: byStatus.IN_STOCK || 0 })),
      kpi(t('dash.warranty'), summary.warrantiesExpiringSoon, String,
        t('dash.warrantyNote', { days: summary.soonDays, expired: summary.warrantiesExpired }),
        summary.warrantiesExpiringSoon > 0 ? 'warn' : null),
      kpi(t('dash.maintenance'), summary.maintenanceSpend, fmtMoney,
        t('dash.maintenanceNote', { repair: byStatus.IN_REPAIR || 0 }))),
    h('div', { class: 'grid grid-2' },
      h('section', { class: 'card', 'aria-labelledby': 'status-h' },
        h('h2', { id: 'status-h' }, t('dash.byStatus')),
        statusSplit(byStatus),
        summary.byLocation ? h('h3', null, t('dash.byLocation')) : null,
        summary.byLocation ? bars(summary.byLocation, (k) => k, (k) => `#/assets?location=${encodeURIComponent(k)}`) : null),
      h('section', { class: 'card', 'aria-labelledby': 'type-h' },
        h('div', { class: 'card-head' },
          h('h2', { id: 'type-h' }, t('dash.byType')),
          valueByType ? h('span', { class: 'muted small' }, `${t('dash.colCount')} · ${t('dash.colValue')}`) : null),
        bars(summary.byType, typeLabel, (k) => `#/assets?type=${k}`, valueByType ? (k) => fmtMoney(valueByType[k] ?? 0) : null))),
    h('div', { class: 'grid grid-2 section' },
      h('section', { class: 'card', 'aria-labelledby': 'warranty-h' },
        h('h2', { id: 'warranty-h' }, t('dash.warrantyTable', { days: warranties.days })),
        warranties.items.length === 0 ? emptyState(t('dash.warrantyEmpty')) :
          h('div', { class: 'table-wrap table-flat' }, h('table', null,
            h('thead', null, h('tr', null,
              [t('f.asset'), t('f.status'), t('f.warrantyEnds'), t('f.daysLeft')].map((label, i) => h('th', { scope: 'col', class: i === 3 ? 'num' : null }, label)))),
            h('tbody', null, warranties.items.map((w) => h('tr', null,
              h('td', null, h('a', { href: `#/assets/${w.tag}`, class: 'mono' }, w.tag), h('div', { class: 'small' }, `${w.brand} ${w.model}`)),
              h('td', null, statusBadge(w.status, w.statusLabel)),
              h('td', null, fmtDate(w.warrantyEnd)),
              h('td', { class: 'num' }, daysBadge(w.daysLeft)))))))),
      h('section', { class: 'card', 'aria-labelledby': 'activity-h' },
        h('h2', { id: 'activity-h' }, t('dash.activity')),
        activity(audit.slice(0, 6)),
        h('p', { class: 'card-foot' }, h('a', { href: '#/audit' }, t('dash.activityAll'))))));
}
