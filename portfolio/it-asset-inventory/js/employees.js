// Employees: list with asset counts, and a detail page with current assets and assignment history.
import { api } from './api.js';
import { h, fmtMoney, fmtDate, statusBadge, pageHeader, emptyState, confirmDialog, toast } from './ui.js';
import { openEmployeeForm } from './forms.js';
import { t } from './i18n.js';

export async function renderEmployees(container) {
  const employees = await api.get('/api/employees');
  const reload = () => { location.hash = `#/employees?r=${Date.now()}`; };
  container.append(
    pageHeader(t('emp.title'), h('button', { type: 'button', class: 'btn btn-primary', onclick: () => openEmployeeForm(null, reload) }, t('emp.add'))),
    employees.length === 0 ? h('div', { class: 'card' }, emptyState(t('emp.none'))) :
      h('div', { class: 'table-wrap' }, h('table', null,
        h('caption', null, t('emp.count', { n: employees.length })),
        h('thead', null, h('tr', null, [t('f.id'), t('f.name'), t('f.department'), t('f.email'), t('f.assetsHeld')].map((label, i) => h('th', { scope: 'col', class: i === 4 ? 'num' : null }, label)))),
        h('tbody', null, employees.map((e) => h('tr', null,
          h('td', { class: 'mono' }, e.id),
          h('td', null, h('a', { href: `#/employees/${e.id}` }, e.name)),
          h('td', null, e.department), h('td', null, e.email),
          h('td', { class: 'num' }, e.assetCount)))))));
}

export async function renderEmployeeDetail(container, { parts }) {
  const employee = await api.get(`/api/employees/${encodeURIComponent(parts[1])}`);
  const reload = () => { location.hash = `#/employees/${employee.id}?r=${Date.now()}`; };
  document.title = `${employee.name} - ${t('app.title')}`;

  async function remove() {
    const ok = await confirmDialog(t('emp.deleteTitle', { name: employee.name }), t('emp.deleteText'), t('common.delete'));
    if (!ok) return;
    try { await api.del(`/api/employees/${employee.id}`); toast(t('emp.deleted')); location.hash = '#/employees'; }
    catch (e) { toast(e.message, 'error'); }
  }

  container.append(
    h('p', { class: 'breadcrumb' }, h('a', { href: '#/employees' }, t('emp.back'))),
    pageHeader(employee.name,
      h('button', { type: 'button', class: 'btn', onclick: () => openEmployeeForm(employee, reload) }, t('common.edit')),
      h('button', { type: 'button', class: 'btn btn-danger', onclick: remove }, t('common.delete'))),
    h('section', { class: 'card' },
      h('dl', { class: 'dl' },
        h('dt', null, t('f.id')), h('dd', { class: 'mono' }, employee.id),
        h('dt', null, t('f.department')), h('dd', null, employee.department),
        h('dt', null, t('f.email')), h('dd', null, employee.email))),
    h('section', { class: 'section', 'aria-labelledby': 'cur-h' },
      h('h2', { id: 'cur-h' }, t('emp.current')),
      employee.assets.length === 0 ? emptyState(t('emp.nothing')) :
        h('div', { class: 'table-wrap' }, h('table', null,
          h('thead', null, h('tr', null, [t('f.tag'), t('f.asset'), t('f.status'), t('f.cost')].map((label, i) => h('th', { scope: 'col', class: i === 3 ? 'num' : null }, label)))),
          h('tbody', null, employee.assets.map((a) => h('tr', null,
            h('td', null, h('a', { class: 'mono', href: `#/assets/${a.tag}` }, a.tag)),
            h('td', null, `${a.brand} ${a.model}`),
            h('td', null, statusBadge(a.status, a.statusLabel)),
            h('td', { class: 'num' }, fmtMoney(a.cost)))))))),
    h('section', { class: 'section', 'aria-labelledby': 'eh-h' },
      h('h2', { id: 'eh-h' }, t('emp.history')),
      employee.history.length === 0 ? emptyState(t('emp.noHistory')) :
        h('div', { class: 'table-wrap' }, h('table', null,
          h('thead', null, h('tr', null, [t('f.asset'), t('f.assigned'), t('f.returned'), t('f.note')].map((label) => h('th', { scope: 'col' }, label)))),
          h('tbody', null, [...employee.history].reverse().map((a) => h('tr', null,
            h('td', null, h('a', { href: `#/assets/${a.assetTag}` }, a.assetLabel)),
            h('td', null, fmtDate(a.assignedOn)),
            h('td', null, a.returnedOn ? fmtDate(a.returnedOn) : h('span', { class: 'badge badge-assigned' }, t('common.current'))),
            h('td', null, a.note || '—'))))))));
}
