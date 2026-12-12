// Demo version of api.js, written into the static export by `export-demo`.
// It answers from data/snapshot.json, a file with what the real Java API answered when the export was made.
// Reads work; anything that would change data is refused with a clear message. The asset list is the one place
// where the browser repeats work the server does (filter, sort, page), because a snapshot cannot hold every query.
import { t } from './i18n.js';

/** Filled when the snapshot loads; app.js shows it in the banner. */
export const demo = { generatedAt: null };

export class ApiError extends Error {
  constructor(status, body) {
    super((body && body.error) || t('app.requestFailed', { status }));
    this.status = status;
    this.fields = (body && body.fields) || {};
  }
}

let snapshot = null;

async function load() {
  if (!snapshot) {
    let response;
    try { response = await fetch('data/snapshot.json'); } catch (e) { throw new ApiError(0, { error: t('app.offline') }); }
    if (!response.ok) throw new ApiError(response.status, null);
    snapshot = await response.json();
    demo.generatedAt = snapshot.generatedAt;
    rebase(snapshot);
  }
  return snapshot;
}

const DAY = 86400000;
const DATE_KEYS = new Set(['purchaseDate', 'warrantyEnd', 'assignedOn', 'returnedOn', 'date']);
const isoDay = (d) => d.toISOString().slice(0, 10);
const shiftDay = (s, days) => isoDay(new Date(Date.parse(s.slice(0, 10) + 'T00:00:00Z') + days * DAY));

/**
 * The snapshot has fixed dates, so on a later day every warranty would look expired. On load, every date is moved by
 * the number of days between the day the snapshot was made and today, and the figures that depend on today (days left,
 * warranties ending soon or expired) are worked out again with the same rules as ReportService. The demo data is
 * fictional, so the dates are illustrative; the banner says so.
 */
function rebase(snap) {
  const base = snap.today || String(snap.generatedAt).slice(0, 10);
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const days = Math.round((Date.parse(todayStr + 'T00:00:00Z') - Date.parse(base + 'T00:00:00Z')) / DAY);
  if (days === 0) return;
  const walk = (node) => {
    if (Array.isArray(node)) { node.forEach(walk); return; }
    if (!node || typeof node !== 'object') return;
    for (const [k, v] of Object.entries(node)) {
      if (typeof v === 'string' && DATE_KEYS.has(k) && /^\d{4}-\d\d-\d\d$/.test(v)) node[k] = shiftDay(v, days);
      else if (typeof v === 'string' && k === 'timestamp') node[k] = new Date(Date.parse(v) + days * DAY).toISOString();
      else walk(v);
    }
  };
  walk(snap.responses);
  snap.csv = snap.csv.replace(/\b\d{4}-\d\d-\d\d\b/g, (d) => shiftDay(d, days));
  const active = snap.responses['/api/assets'].filter((a) => a.status !== 'RETIRED' && a.warrantyEnd);
  const left = (a) => Math.round((Date.parse(a.warrantyEnd + 'T00:00:00Z') - Date.parse(todayStr + 'T00:00:00Z')) / DAY);
  const summary = snap.responses['/api/reports/summary'];
  summary.warrantiesExpiringSoon = active.filter((a) => left(a) >= 0 && left(a) <= summary.soonDays).length;
  summary.warrantiesExpired = active.filter((a) => left(a) < 0).length;
  const key = Object.keys(snap.responses).find((p) => p.startsWith('/api/reports/warranties'));
  const window = snap.responses[key].days;
  snap.responses[key].items = active.filter((a) => left(a) >= 0 && left(a) <= window)
    .sort((x, y) => (x.warrantyEnd < y.warrantyEnd ? -1 : x.warrantyEnd > y.warrantyEnd ? 1 : x.tag < y.tag ? -1 : 1))
    .map((a) => ({ ...structuredClone(a), daysLeft: left(a) }));
}

const STATUS_ORDER = ['IN_STOCK', 'ASSIGNED', 'IN_REPAIR', 'RETIRED'];
const lower = (v) => String(v ?? '').toLowerCase();
const SORT_KEYS = {
  tag: (a) => a.tag,
  type: (a) => lower(a.typeLabel),
  brand: (a) => lower(a.brand),
  model: (a) => lower(a.model),
  status: (a) => STATUS_ORDER.indexOf(a.status),
  location: (a) => lower(a.location),
  purchaseDate: (a) => a.purchaseDate,
  warrantyEnd: (a) => a.warrantyEnd,
  cost: (a) => Number(a.cost),
};

/** Same rules as AssetService.filterAndSort: every word must match, empty values last, ties broken by tag. */
function filterAssets(all, params) {
  const words = lower(params.get('q')).trim().split(/\s+/).filter(Boolean);
  const type = params.get('type');
  const status = params.get('status');
  const location = lower(params.get('location'));
  const key = SORT_KEYS[params.get('sort') || 'tag'] || SORT_KEYS.tag;
  const sign = params.get('dir') === 'desc' ? -1 : 1;
  const empty = (v) => v === null || v === undefined || v === '';
  return all
    .filter((a) => (!type || a.type === type) && (!status || a.status === status) && (!location || lower(a.location) === location))
    .filter((a) => {
      const haystack = lower([a.tag, a.typeLabel, a.brand, a.model, a.serial, a.location, a.statusLabel, a.notes,
        a.assignee ? a.assignee.name : ''].join(' '));
      return words.every((w) => haystack.includes(w));
    })
    .sort((a, b) => {
      const x = key(a);
      const y = key(b);
      if (empty(x) !== empty(y)) return empty(x) ? 1 : -1;
      if (x !== y && !empty(x)) return (x < y ? -1 : 1) * sign;
      return a.tag < b.tag ? -1 : a.tag > b.tag ? 1 : 0;
    });
}

async function get(path) {
  const { responses } = await load();
  const [route, qs] = path.split('?');
  if (route === '/api/assets') {
    const params = new URLSearchParams(qs || '');
    const found = filterAssets(responses['/api/assets'], params);
    const size = Math.max(1, Number(params.get('size')) || 20);
    const totalPages = Math.max(1, Math.ceil(found.length / size));
    const page = Math.min(Math.max(1, Number(params.get('page')) || 1), totalPages);
    return { items: found.slice((page - 1) * size, page * size), page, size, totalItems: found.length, totalPages };
  }
  const body = responses[path] ?? responses[decodeURIComponent(route)];
  if (body === undefined) throw new ApiError(404, { error: `Not found: ${route}` });
  return structuredClone(body);
}

const readOnly = async () => { throw new ApiError(403, { error: t('demo.readonly') }); };

export const api = { get, post: readOnly, put: readOnly, del: readOnly, postCsv: readOnly };

/** Builds "?a=1&b=2" from an object, skipping empty values. */
export function query(params) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') q.set(k, v);
  }
  const s = q.toString();
  return s ? `?${s}` : '';
}

/** The CSV export: the lines the server wrote, kept only for the assets that pass the current filters. */
export async function getText(path) {
  const { responses, csv } = await load();
  const lines = csv.split(/\r?\n/).filter(Boolean);
  const byTag = new Map(lines.slice(1).map((line) => [line.split(',')[0], line]));
  const found = filterAssets(responses['/api/assets'], new URLSearchParams(path.split('?')[1] || ''));
  return [lines[0], ...found.map((a) => byTag.get(a.tag)).filter(Boolean)].join('\r\n') + '\r\n';
}
