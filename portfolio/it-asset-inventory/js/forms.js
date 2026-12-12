// Dialog forms for assets: create/edit, assign, return, change status, add maintenance.
import { api } from './api.js';
import { formDialog, today, toast } from './ui.js';
import { loadMeta, meta, typeOptions, statusLabel } from './meta.js';
import { t } from './i18n.js';

const money = (v) => (v === null || v === undefined ? '' : String(v));

/** Create (asset = null) or edit an asset. The type is fixed once created because the tag prefix depends on it. */
export function openAssetForm(asset, onDone) {
  const editing = asset !== null;
  const fields = [];
  if (!editing) fields.push({ name: 'type', label: t('f.type'), type: 'select', options: typeOptions(), required: true, value: 'LAPTOP' });
  fields.push(
    { name: 'brand', label: t('f.brand'), required: true, value: asset?.brand },
    { name: 'model', label: t('f.model'), required: true, value: asset?.model },
    { name: 'serial', label: t('f.serial'), required: true, value: asset?.serial, hint: t('form.serialHint') },
    { name: 'location', label: t('f.location'), required: true, value: asset?.location },
    { name: 'purchaseDate', label: t('form.purchaseDate'), type: 'date', required: true, value: asset?.purchaseDate || today() },
    { name: 'warrantyEnd', label: t('f.warrantyEnds'), type: 'date', value: asset?.warrantyEnd || '', hint: t('form.warrantyHint') },
    { name: 'cost', label: t('form.cost'), type: 'text', inputmode: 'decimal', required: true, value: money(asset?.cost), hint: t('form.costHint') },
    { name: 'notes', label: t('f.notes'), type: 'textarea', value: asset?.notes || '' });
  formDialog({
    title: editing ? t('form.editAsset', { tag: asset.tag }) : t('form.addAsset'),
    fields, submitLabel: editing ? t('common.saveChanges') : t('form.createAsset'),
    submit: (v) => (editing
      ? api.put(`/api/assets/${asset.tag}`, { ...v, type: asset.type })
      : api.post('/api/assets', v)),
    onDone: (saved) => { toast(t(editing ? 'form.updated' : 'form.created', { tag: saved.tag })); loadMeta(true); onDone(saved); },
  });
}

export async function openAssignForm(asset, onDone) {
  const employees = await api.get('/api/employees');
  formDialog({
    title: t('form.assignTitle', { tag: asset.tag }),
    intro: `${asset.brand} ${asset.model} (${asset.serial})`,
    fields: [
      { name: 'employeeId', label: t('f.employee'), type: 'select', required: true,
        options: [{ value: '', label: t('form.chooseEmployee') }, ...employees.map((e) => ({ value: e.id, label: `${e.name} - ${e.department}` }))] },
      { name: 'date', label: t('form.assignedOn'), type: 'date', required: true, value: today() },
      { name: 'note', label: t('f.note'), type: 'textarea', rows: 2 },
    ],
    submitLabel: t('detail.assign'),
    submit: (v) => api.post(`/api/assets/${asset.tag}/assign`, v),
    onDone: () => { toast(t('form.assigned', { tag: asset.tag })); onDone(); },
  });
}

export function openReturnForm(asset, onDone) {
  formDialog({
    title: t('form.returnTitle', { tag: asset.tag }),
    intro: t('form.returnIntro', { name: asset.assignee ? asset.assignee.name : t('form.anEmployee') }),
    fields: [
      { name: 'date', label: t('form.returnedOn'), type: 'date', required: true, value: today() },
      { name: 'nextStatus', label: t('form.statusAfter'), type: 'select', required: true, value: 'IN_STOCK',
        options: [{ value: 'IN_STOCK', label: statusLabel('IN_STOCK') }, { value: 'IN_REPAIR', label: statusLabel('IN_REPAIR') }, { value: 'RETIRED', label: t('form.retiredFinal') }] },
      { name: 'note', label: t('f.note'), type: 'textarea', rows: 2 },
    ],
    submitLabel: t('form.recordReturn'),
    submit: (v) => api.post(`/api/assets/${asset.tag}/return`, v),
    onDone: () => { toast(t('form.returned', { tag: asset.tag })); onDone(); },
  });
}

export function openStatusForm(asset, onDone) {
  const allowed = meta.statuses.filter((s) => s.value !== 'ASSIGNED' && s.value !== asset.status)
    .map((s) => ({ value: s.value, label: statusLabel(s.value) }));
  formDialog({
    title: t('form.statusTitle', { tag: asset.tag }),
    intro: t('form.statusIntro'),
    fields: [{ name: 'status', label: t('form.newStatus'), type: 'select', required: true, options: allowed }],
    submitLabel: t('detail.changeStatus'),
    submit: (v) => api.post(`/api/assets/${asset.tag}/status`, v),
    onDone: () => { toast(t('form.statusChanged', { tag: asset.tag })); onDone(); },
  });
}

export function openMaintenanceForm(asset, onDone) {
  formDialog({
    title: t('form.maintTitle', { tag: asset.tag }),
    fields: [
      { name: 'date', label: t('f.date'), type: 'date', required: true, value: today() },
      { name: 'description', label: t('form.whatDone'), type: 'textarea', required: true, rows: 3 },
      { name: 'cost', label: t('form.cost'), inputmode: 'decimal', value: '0', hint: t('form.maintCostHint') },
    ],
    submitLabel: t('form.addRecord'),
    submit: (v) => api.post(`/api/assets/${asset.tag}/maintenance`, v),
    onDone: () => { toast(t('form.maintAdded')); onDone(); },
  });
}

export function openEmployeeForm(employee, onDone) {
  const editing = employee !== null;
  formDialog({
    title: editing ? t('form.editEmployee', { name: employee.name }) : t('form.addEmployee'),
    fields: [
      { name: 'name', label: t('form.fullName'), required: true, value: employee?.name },
      { name: 'department', label: t('f.department'), required: true, value: employee?.department },
      { name: 'email', label: t('f.email'), type: 'email', required: true, value: employee?.email },
    ],
    submitLabel: editing ? t('common.saveChanges') : t('form.createEmployee'),
    submit: (v) => (editing ? api.put(`/api/employees/${employee.id}`, v) : api.post('/api/employees', v)),
    onDone: (saved) => { toast(editing ? t('form.employeeUpdated') : t('form.employeeAdded', { name: saved.name })); onDone(saved); },
  });
}
