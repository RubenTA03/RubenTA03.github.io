// Small UI helpers: a DOM builder (never uses innerHTML, so data cannot inject markup),
// formatting, toasts, dialogs and form fields with inline errors.
import { t, locale, enumLabel } from './i18n.js';

/** h('div', {class: 'x', onclick: fn}, 'text', childNode) -> element. Text is always inserted as text. */
export function h(tag, attrs, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === false || value === null || value === undefined) continue;
    if (key.startsWith('on') && typeof value === 'function') node.addEventListener(key.slice(2), value);
    else if (key === 'class') node.className = value;
    else if (key === 'value') node.value = value;
    else if (value === true) node.setAttribute(key, '');
    else node.setAttribute(key, String(value));
  }
  append(node, children);
  return node;
}

function append(node, children) {
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
}

export function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

/** Amounts are euros (the API says so in its summary); the number format follows the interface language. */
export const fmtMoney = (v) => (v === null || v === undefined || v === '' ? '—'
  : new Intl.NumberFormat(locale(), { style: 'currency', currency: 'EUR', useGrouping: 'always' }).format(Number(v)));

/** "2026-12-20" -> "20 Dec 2026" / "20 dic 2026". Parsed by hand so the time zone can never move the day. */
export function fmtDate(d) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || '');
  if (!m) return d || '—';
  return new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])));
}

/** An instant of the audit log -> local date and time. */
export function fmtDateTime(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso || '—');
  return new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(d);
}

/** Status pill; the label text is always present so colour is never the only signal. */
export function statusBadge(status, label) {
  return h('span', { class: `badge badge-${String(status).toLowerCase()}` }, enumLabel('status', status, label));
}

export function toast(message, kind = 'ok') {
  const box = document.getElementById('toasts');
  const item = h('div', { class: `toast toast-${kind}` }, message);
  box.append(item);
  setTimeout(() => item.remove(), kind === 'error' ? 8000 : 4000);
}

/** Today as yyyy-mm-dd in local time (default for date inputs). */
export function today() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// ---- dialogs -------------------------------------------------------------

let lastFocus = null;

/** Opens the shared <dialog> with a title and body; returns a function that closes it. */
export function openDialog(title, body) {
  const dialog = document.getElementById('dialog');
  lastFocus = document.activeElement;
  clear(dialog);
  dialog.append(h('h2', { id: 'dialog-title' }, title), body);
  if (!dialog.open) dialog.showModal();
  const close = () => { if (dialog.open) dialog.close(); };
  dialog.onclose = () => { if (lastFocus && lastFocus.focus) lastFocus.focus(); };
  return close;
}

export function confirmDialog(title, message, confirmLabel = t('common.confirm')) {
  return new Promise((resolve) => {
    let answered = false;
    const done = (v) => { answered = true; close(); resolve(v); };
    const body = h('div', null,
      h('p', null, message),
      h('div', { class: 'dialog-actions' },
        h('button', { type: 'button', class: 'btn', onclick: () => done(false) }, t('common.cancel')),
        h('button', { type: 'button', class: 'btn btn-danger', onclick: () => done(true) }, confirmLabel)));
    const close = openDialog(title, body);
    document.getElementById('dialog').addEventListener('close', () => { if (!answered) resolve(false); }, { once: true });
  });
}

// ---- forms ---------------------------------------------------------------

let fieldCounter = 0;

/**
 * A labelled field. `spec`: {name, label, type, value, options, required, hint, rows}.
 * Returns the wrapper; the input has name=spec.name and an error slot used by showFieldErrors().
 */
export function field(spec) {
  const id = `f${++fieldCounter}`;
  const errorId = `${id}-err`;
  const common = {
    id, name: spec.name, required: spec.required, 'aria-describedby': errorId,
    autocomplete: 'off',
  };
  let control;
  if (spec.type === 'select') {
    control = h('select', common, spec.options.map((o) =>
      h('option', { value: o.value, selected: o.value === spec.value }, o.label)));
  } else if (spec.type === 'textarea') {
    control = h('textarea', { ...common, rows: spec.rows || 3 });
    control.value = spec.value || '';
  } else {
    control = h('input', {
      ...common, type: spec.type || 'text', value: spec.value ?? '',
      step: spec.step, min: spec.min, max: spec.max, inputmode: spec.inputmode, placeholder: spec.placeholder,
    });
  }
  return h('div', { class: 'field' },
    h('label', { for: id }, spec.label, spec.required ? h('span', { class: 'req', 'aria-hidden': 'true' }, ' *') : null),
    control,
    spec.hint ? h('small', { class: 'hint' }, spec.hint) : null,
    h('p', { class: 'field-error', id: errorId }));
}

/** Shows `fields` ({name: message}) under the matching inputs and returns messages that had no input. */
export function showFieldErrors(form, fields) {
  for (const el of form.querySelectorAll('.field')) {
    el.querySelector('.field-error').textContent = '';
    const input = el.querySelector('input,select,textarea');
    input.removeAttribute('aria-invalid');
  }
  const loose = [];
  let first = null;
  for (const [name, message] of Object.entries(fields || {})) {
    const input = form.elements[name];
    if (!input) { loose.push(`${name}: ${message}`); continue; }
    const wrapper = input.closest('.field');
    wrapper.querySelector('.field-error').textContent = message;
    input.setAttribute('aria-invalid', 'true');
    if (!first) first = input;
  }
  if (first) first.focus();
  return loose;
}

/** Reads every named control of a form into a plain object of strings. */
export function formValues(form) {
  const out = {};
  for (const el of form.elements) {
    if (el.name) out[el.name] = el.value.trim();
  }
  return out;
}

/**
 * Standard form dialog: builds fields, wires submit, shows server-side field errors inline.
 * `submit(values)` should return a promise; on success the dialog closes and `onDone(result)` runs.
 */
export function formDialog({ title, fields, submitLabel, submit, onDone, intro }) {
  const errorBox = h('p', { class: 'form-error', role: 'alert' });
  const submitButton = h('button', { type: 'submit', class: 'btn btn-primary' }, submitLabel || t('common.save'));
  const form = h('form', { novalidate: true, class: 'form' },
    intro ? h('p', { class: 'muted' }, intro) : null,
    fields.map(field), errorBox,
    h('div', { class: 'dialog-actions' },
      h('button', { type: 'button', class: 'btn', onclick: () => close() }, t('common.cancel')),
      submitButton));
  const close = openDialog(title, form);
  const firstInput = form.querySelector('input,select,textarea');
  if (firstInput) firstInput.focus();
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorBox.textContent = '';
    submitButton.disabled = true;
    try {
      const result = await submit(formValues(form));
      close();
      if (onDone) onDone(result);
    } catch (e) {
      const loose = showFieldErrors(form, e.fields);
      if (loose.length || !Object.keys(e.fields || {}).length) errorBox.textContent = [e.message, ...loose].join(' ');
    } finally {
      submitButton.disabled = false;
    }
  });
  return close;
}

// ---- misc ----------------------------------------------------------------

export function pageHeader(title, ...actions) {
  return h('div', { class: 'page-header' }, h('h1', null, title), actions.length ? h('div', { class: 'actions' }, actions) : null);
}

export function emptyState(text) {
  return h('p', { class: 'empty' }, text);
}

/** Placeholder blocks shown while a page loads; the live region tells screen readers the same thing as the text did. */
export function skeleton() {
  return h('div', { class: 'loading', role: 'status' },
    h('span', { class: 'sr-only' }, t('app.loading')),
    h('div', { class: 'skeleton sk-title', 'aria-hidden': 'true' }),
    h('div', { class: 'skeleton-grid', 'aria-hidden': 'true' },
      [1, 2, 3, 4].map(() => h('div', { class: 'skeleton sk-card' }))),
    h('div', { class: 'skeleton sk-block', 'aria-hidden': 'true' }));
}

/**
 * Counts a figure up from 0 once, so the dashboard numbers "arrive". `format` turns the running value into text; the
 * final text is always the exact one, and with reduced motion (or no animation support) it is written at once.
 */
export function countUp(node, target, format = String, ms = 700) {
  const end = Number(target);
  node.textContent = format(end);
  if (!Number.isFinite(end) || end === 0 || matchMedia('(prefers-reduced-motion: reduce)').matches || !window.requestAnimationFrame) return node;
  node.textContent = format(0);
  const start = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - start) / ms);
    const eased = 1 - (1 - p) ** 3;
    node.textContent = format(p < 1 ? (Number.isInteger(end) ? Math.round(end * eased) : end * eased) : end);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  return node;
}

/** Downloads text as a file (used for the CSV export so the server's attachment header is not needed). */
export function download(filename, text, mime = 'text/csv') {
  const url = URL.createObjectURL(new Blob([text], { type: `${mime};charset=utf-8` }));
  const a = h('a', { href: url, download: filename });
  document.body.append(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
