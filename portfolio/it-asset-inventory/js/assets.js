// Asset list: search, filters, sortable columns, paging, CSV import/export. State lives in the URL hash.
import { api, getText, query } from './api.js';
import { h, clear, fmtMoney, fmtDate, statusBadge, pageHeader, emptyState, toast, download, openDialog, field } from './ui.js';
import { meta, typeOptions, statusOptions, typeLabel } from './meta.js';
import { openAssetForm } from './forms.js';
import { t } from './i18n.js';

const COLUMNS = [
  { key: 'tag', label: 'f.tag' },
  { key: 'type', label: 'f.type' },
  { key: 'brand', label: 'f.brandModel' },
  { key: 'status', label: 'f.status' },
  { key: 'assignee', label: 'f.assignedTo', nosort: true },
  { key: 'location', label: 'f.location' },
  { key: 'warrantyEnd', label: 'f.warrantyEnds' },
  { key: 'cost', label: 'f.cost', num: true },
];

const FILTER_KEYS = ['q', 'type', 'status', 'location', 'sort', 'dir', 'page'];

// "/" jumps to the search box (as on many sites), unless the person is already typing somewhere.
document.addEventListener('keydown', (e) => {
  if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = (e.target.tagName || '').toLowerCase();
  if (['input', 'textarea', 'select'].includes(tag) || e.target.isContentEditable) return;
  const box = document.getElementById('flt-q');
  if (!box || document.getElementById('dialog').open) return;
  e.preventDefault();
  box.focus();
  box.select();
});

export async function renderAssets(container, { query: q }) {
  const state = Object.fromEntries(FILTER_KEYS.map((k) => [k, q.get(k) || '']));
  state.sort = state.sort || 'tag';
  state.dir = state.dir || 'asc';
  state.page = state.page || '1';

  const apiParams = () => ({ q: state.q, type: state.type, status: state.status, location: state.location,
    sort: state.sort, dir: state.dir, page: state.page, size: 15 });

  /** Rewrites the hash so the filters survive reloads and can be bookmarked; the router re-renders. */
  const go = (changes, { inPlace = false, focus = null } = {}) => {
    Object.assign(state, changes);
    const params = {};
    for (const k of FILTER_KEYS) {
      if (state[k] && !(k === 'sort' && state[k] === 'tag') && !(k === 'dir' && state[k] === 'asc') && !(k === 'page' && state[k] === '1')) params[k] = state[k];
    }
    const next = `#/assets${query(params)}`;
    // inPlace: the URL is updated without a new history entry and only the table is redrawn, so typing,
    // sorting and paging keep the keyboard focus where it is instead of sending it back to the top of the page.
    if (inPlace) {
      if (location.hash !== next) history.replaceState(null, '', next);
      refresh(focus);
    } else if (location.hash === next) refresh(); else location.hash = next;
  };

  const search = h('input', { type: 'search', id: 'flt-q', value: state.q, placeholder: t('assets.searchHint') });
  const select = (id, label, options, value) => {
    const el = h('select', { id }, [h('option', { value: '' }, t('common.all')), ...options.map((o) => h('option', { value: o.value, selected: o.value === value }, o.label))]);
    return { el, wrapper: h('div', { class: 'field' }, h('label', { for: id }, label), el) };
  };
  const type = select('flt-type', t('f.type'), typeOptions(), state.type);
  const status = select('flt-status', t('f.status'), statusOptions(), state.status);
  const locationSel = select('flt-loc', t('f.location'), meta.locations.map((l) => ({ value: l, label: l })), state.location);

  const applyFilters = () => go({ q: search.value.trim(), type: type.el.value, status: status.el.value, location: locationSel.el.value, page: '1' }, { inPlace: true });
  const clearFilters = () => {
    search.value = ''; type.el.value = ''; status.el.value = ''; locationSel.el.value = '';
    go({ q: '', type: '', status: '', location: '', page: '1' }, { inPlace: true });
    search.focus();
  };
  let typing = null;
  search.addEventListener('input', () => { clearTimeout(typing); typing = setTimeout(applyFilters, 250); });
  search.addEventListener('keydown', (e) => { if (e.key === 'Escape' && search.value) { e.preventDefault(); search.value = ''; applyFilters(); } });
  const filterForm = h('form', { class: 'filters', role: 'search', 'aria-label': t('assets.filterLabel'), onsubmit: (e) => { e.preventDefault(); applyFilters(); } },
    h('div', { class: 'field' }, h('label', { for: 'flt-q' }, t('assets.search')), search),
    type.wrapper, status.wrapper, locationSel.wrapper,
    h('div', { class: 'actions' },
      h('button', { type: 'submit', class: 'btn btn-primary' }, t('assets.apply')),
      h('button', { type: 'button', class: 'btn', onclick: clearFilters }, t('assets.clear'))));
  for (const el of [type.el, status.el, locationSel.el]) el.addEventListener('change', applyFilters);

  const results = h('div', { 'aria-live': 'polite' });

  async function exportCsv() {
    try {
      const text = await getText(`/api/export/assets.csv${query({ q: state.q, type: state.type, status: state.status, location: state.location, sort: state.sort, dir: state.dir })}`);
      download('assets.csv', text);
      toast(t('assets.exported'));
    } catch (e) { toast(e.message, 'error'); }
  }

  function importCsv() {
    const fileInput = h('input', { type: 'file', accept: '.csv,text/csv', id: 'csv-file' });
    const report = h('div', { 'aria-live': 'polite' });
    const importButton = h('button', { type: 'button', class: 'btn btn-primary' }, t('assets.importDo'));
    const close = openDialog(t('assets.importTitle'), h('div', null,
      h('p', { class: 'muted' }, t('assets.importHelp')),
      h('div', { class: 'field' }, h('label', { for: 'csv-file' }, t('assets.importFile')), fileInput),
      report,
      h('div', { class: 'dialog-actions' },
        h('button', { type: 'button', class: 'btn', onclick: () => { close(); refresh(); } }, t('common.close')), importButton)));
    importButton.addEventListener('click', async () => {
      clear(report);
      if (!fileInput.files.length) { report.append(h('p', { class: 'form-error' }, t('assets.importChoose'))); return; }
      importButton.disabled = true;
      try {
        const text = await fileInput.files[0].text();
        const result = await api.postCsv('/api/import/assets', text);
        // Element.append(null) would print the text "null", so the error list is only added when there is one.
        report.append(h('p', null, t('assets.importResult', { imported: result.imported, failed: result.failed })));
        if (result.errors.length) {
          report.append(h('ul', { class: 'import-errors' }, result.errors.map((er) => h('li', null, t('assets.importLine', { row: er.row, message: er.message })))));
        }
        if (result.imported) toast(t('assets.importToast', { n: result.imported }));
      } catch (e) {
        report.append(h('p', { class: 'form-error' }, e.fields && e.fields.file ? e.fields.file : e.message));
      } finally { importButton.disabled = false; }
    });
  }

  function sortHeader(col) {
    const sortKey = col.key;
    const th = h('th', { scope: 'col', class: col.num ? 'num' : null });
    if (col.nosort) { th.append(t(col.label)); return th; }
    const active = state.sort === sortKey;
    th.setAttribute('aria-sort', active ? (state.dir === 'asc' ? 'ascending' : 'descending') : 'none');
    th.append(h('button', { type: 'button', 'data-key': sortKey, onclick: () => go({ sort: sortKey, dir: active && state.dir === 'asc' ? 'desc' : 'asc', page: '1' }, { inPlace: true, focus: `th button[data-key="${sortKey}"]` }) }, t(col.label)));
    return th;
  }

  let latest = 0;
  async function refresh(focus = null) {
    const mine = ++latest;
    let data;
    try { data = await api.get(`/api/assets${query(apiParams())}`); } catch (e) {
      if (mine !== latest) return;
      clear(results); results.append(h('p', { class: 'form-error', role: 'alert' }, e.message)); return;
    }
    if (mine !== latest) return; // a newer search is already on its way
    clear(results);
    if (data.items.length === 0) {
      results.append(h('div', { class: 'card empty-card' }, emptyState(t('assets.none')),
        h('button', { type: 'button', class: 'btn', onclick: clearFilters }, t('assets.clear'))));
      return;
    }
    const first = (data.page - 1) * data.size + 1;
    results.append(
      h('div', { class: 'table-wrap' }, h('table', null,
        h('caption', null, t('assets.showing', { first, last: first + data.items.length - 1, total: data.totalItems })),
        h('thead', null, h('tr', null, COLUMNS.map(sortHeader))),
        h('tbody', null, data.items.map((a) => h('tr', null,
          h('td', null, h('a', { class: 'mono', href: `#/assets/${a.tag}` }, a.tag)),
          h('td', null, typeLabel(a.type)),
          h('td', null, h('strong', null, a.brand), ' ', a.model),
          h('td', null, statusBadge(a.status, a.statusLabel)),
          h('td', null, a.assignee ? h('a', { href: `#/employees/${a.assignee.id}` }, a.assignee.name) : '—'),
          h('td', null, a.location),
          h('td', null, fmtDate(a.warrantyEnd)),
          h('td', { class: 'num' }, fmtMoney(a.cost))))))),
      h('nav', { class: 'paging', 'aria-label': t('assets.pagination') },
        h('span', { class: 'muted' }, t('assets.page', { page: data.page, pages: data.totalPages })),
        h('div', { class: 'actions' },
          h('button', { type: 'button', class: 'btn', 'data-page': 'prev', disabled: data.page <= 1, onclick: () => go({ page: String(data.page - 1) }, { inPlace: true, focus: '[data-page="prev"]:not(:disabled), [data-page="next"]' }) }, t('assets.prev')),
          h('button', { type: 'button', class: 'btn', 'data-page': 'next', disabled: data.page >= data.totalPages, onclick: () => go({ page: String(data.page + 1) }, { inPlace: true, focus: '[data-page="next"]:not(:disabled), [data-page="prev"]' }) }, t('assets.next')))));
    if (focus) { const el = results.querySelector(focus); if (el) el.focus({ preventScroll: true }); }
  }

  container.append(
    pageHeader(t('assets.title'),
      h('button', { type: 'button', class: 'btn', onclick: importCsv }, t('assets.import')),
      h('button', { type: 'button', class: 'btn', onclick: exportCsv }, t('assets.export')),
      h('button', { type: 'button', class: 'btn btn-primary', onclick: () => openAssetForm(null, (a) => { location.hash = `#/assets/${a.tag}`; }) }, t('assets.add'))),
    filterForm, results);
  await refresh();
}
