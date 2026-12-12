// Audit log: the most recent changes made through the API, newest first.
import { api } from './api.js';
import { h, pageHeader, emptyState, fmtDateTime } from './ui.js';
import { t, enumLabel, auditDetails, lang } from './i18n.js';

// Untranslated details stay English, so they are marked as such for screen readers.
const auditLang = (d) => (auditDetails(d) === d ? 'en' : lang());

export async function renderAudit(container) {
  const entries = await api.get('/api/audit?limit=100');
  const link = (e) => (e.entityType === 'Asset' ? h('a', { class: 'mono', href: `#/assets/${e.entityId}` }, e.entityId)
    : e.entityType === 'Employee' ? h('a', { class: 'mono', href: `#/employees/${e.entityId}` }, e.entityId)
      : h('span', { class: 'mono' }, e.entityId));
  container.append(
    pageHeader(t('audit.title')),
    entries.length === 0 ? h('div', { class: 'card' }, emptyState(t('audit.none'))) :
      h('div', { class: 'table-wrap' }, h('table', null,
        h('caption', null, t('audit.caption', { n: entries.length })),
        h('thead', null, h('tr', null, [t('audit.when'), t('audit.action'), t('audit.entity'), t('audit.details')].map((label) => h('th', { scope: 'col' }, label)))),
        h('tbody', null, entries.map((e) => h('tr', null,
          h('td', { class: 'nowrap' }, fmtDateTime(e.timestamp)),
          h('td', null, h('span', { class: `chip chip-${String(e.action).toLowerCase()}` }, enumLabel('action', e.action))),
          h('td', null, `${enumLabel('entity', e.entityType)} `, link(e)),
          h('td', { lang: auditLang(e.details) }, auditDetails(e.details) || '—')))))));
}
