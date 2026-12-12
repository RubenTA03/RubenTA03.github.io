// Lookup lists (asset types, statuses, locations) fetched once and refreshed after changes.
import { api } from './api.js';
import { enumLabel } from './i18n.js';

export const meta = { types: [], statuses: [], locations: [] };

export async function loadMeta(force = false) {
  if (force || meta.types.length === 0) Object.assign(meta, await api.get('/api/meta'));
  return meta;
}

export const typeLabel = (value) => enumLabel('type', value, (meta.types.find((x) => x.value === value) || {}).label);
export const statusLabel = (value) => enumLabel('status', value, (meta.statuses.find((x) => x.value === value) || {}).label);
export const typeOptions = () => meta.types.map((x) => ({ value: x.value, label: typeLabel(x.value) }));
export const statusOptions = () => meta.statuses.map((x) => ({ value: x.value, label: statusLabel(x.value) }));
