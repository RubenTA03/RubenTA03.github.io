// Asset detail page: facts, assignment history, maintenance log and the actions allowed for the current status.
import { api } from './api.js';
import { h, fmtMoney, fmtDate, statusBadge, emptyState, confirmDialog, toast } from './ui.js';
import { typeLabel } from './meta.js';
import { t } from './i18n.js';
import { openAssetForm, openAssignForm, openReturnForm, openStatusForm, openMaintenanceForm } from './forms.js';

function table(caption, headers, rows, numLast = false) {
  return h('div', { class: 'table-wrap' }, h('table', null,
    h('caption', null, caption),
    h('thead', null, h('tr', null, headers.map((label, i) => h('th', { scope: 'col', class: numLast && i === headers.length - 1 ? 'num' : null }, label)))),
    h('tbody', null, rows)));
}

export async function renderAssetDetail(container, { parts }) {
  const tag = parts[1];
  const asset = await api.get(`/api/assets/${encodeURIComponent(tag)}`);
  const reload = () => { location.hash = location.hash.split('?')[0] + '?r=' + Date.now(); };
  const retired = asset.status === 'RETIRED';
  document.title = `${asset.tag} - ${t('app.title')}`;

  async function remove() {
    const ok = await confirmDialog(t('detail.deleteTitle', { tag: asset.tag }), t('detail.deleteText'), t('common.delete'));
    if (!ok) return;
    try {
      await api.del(`/api/assets/${asset.tag}`);
      toast(t('detail.deleted', { tag: asset.tag }));
      location.hash = '#/assets';
    } catch (e) { toast(e.message, 'error'); }
  }

  const actions = [];
  if (!retired) {
    if (asset.status === 'ASSIGNED') actions.push(h('button', { type: 'button', class: 'btn btn-primary', onclick: () => openReturnForm(asset, reload) }, t('detail.return')));
    if (asset.status === 'IN_STOCK') actions.push(h('button', { type: 'button', class: 'btn btn-primary', onclick: () => openAssignForm(asset, reload) }, t('detail.assign')));
    actions.push(h('button', { type: 'button', class: 'btn', onclick: () => openAssetForm(asset, reload) }, t('common.edit')));
    if (asset.status !== 'ASSIGNED') actions.push(h('button', { type: 'button', class: 'btn', onclick: () => openStatusForm(asset, reload) }, t('detail.changeStatus')));
    actions.push(h('button', { type: 'button', class: 'btn', onclick: () => openMaintenanceForm(asset, reload) }, t('detail.logMaintenance')));
  }
  actions.push(h('button', { type: 'button', class: 'btn btn-danger', onclick: remove }, t('common.delete')));

  const facts = [
    [t('f.type'), typeLabel(asset.type)], [t('f.brand'), asset.brand], [t('f.model'), asset.model],
    [t('f.serial'), h('span', { class: 'mono' }, asset.serial)], [t('f.location'), asset.location],
    [t('f.purchased'), fmtDate(asset.purchaseDate)], [t('f.warrantyEnds'), fmtDate(asset.warrantyEnd)],
    [t('f.cost'), fmtMoney(asset.cost)],
    [t('f.assignedTo'), asset.assignee ? h('a', { href: `#/employees/${asset.assignee.id}` }, asset.assignee.name) : '—'],
    [t('f.notes'), asset.notes || '—'],
  ];

  container.append(
    h('p', { class: 'breadcrumb' }, h('a', { href: '#/assets' }, t('detail.back'))),
    h('div', { class: 'page-header' },
      h('h1', null, h('span', { class: 'mono' }, asset.tag), ' ', statusBadge(asset.status, asset.statusLabel)),
      h('div', { class: 'actions' }, actions)),
    retired ? h('p', { class: 'notice' }, t('detail.retired')) : '',
    h('section', { class: 'card', 'aria-labelledby': 'facts-h' },
      h('h2', { id: 'facts-h' }, `${asset.brand} ${asset.model}`),
      h('dl', { class: 'dl' }, facts.flatMap(([k, v]) => [h('dt', null, k), h('dd', null, v)]))),
    h('section', { class: 'section', 'aria-labelledby': 'hist-h' },
      h('h2', { id: 'hist-h' }, t('detail.history')),
      asset.assignments.length === 0 ? emptyState(t('detail.neverAssigned')) :
        table(t('common.newestFirst'), [t('f.employee'), t('f.assigned'), t('f.returned'), t('f.note')],
          [...asset.assignments].reverse().map((a) => h('tr', null,
            h('td', null, h('a', { href: `#/employees/${a.employeeId}` }, a.employeeName)),
            h('td', null, fmtDate(a.assignedOn)),
            h('td', null, a.returnedOn ? fmtDate(a.returnedOn) : h('span', { class: 'badge badge-assigned' }, t('common.current'))),
            h('td', null, a.note || '—'))))),
    h('section', { class: 'section', 'aria-labelledby': 'maint-h' },
      h('h2', { id: 'maint-h' }, t('detail.maintenance')),
      asset.maintenance.length === 0 ? emptyState(t('detail.noMaintenance')) :
        table(t('common.newestFirst'), [t('f.date'), t('f.description'), t('f.cost')],
          [...asset.maintenance].reverse().map((m) => h('tr', null,
            h('td', null, fmtDate(m.date)), h('td', null, m.description), h('td', { class: 'num' }, fmtMoney(m.cost)))), true)));
}
