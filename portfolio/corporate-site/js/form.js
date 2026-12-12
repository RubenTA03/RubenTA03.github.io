// Client-side validation for the contact form, with a simulated submit.
// Accessibility decisions:
//  - novalidate on <form>: we replace the browser bubbles with messages that
//    are translated, persistent and linked to each field via aria-describedby.
//  - On submit, an error summary receives focus and links to every bad field.
//  - Fields are validated on blur (not while typing) unless they already show an
//    error, so the user is not scolded mid-word.
import { t } from './i18n.js';

import { rules as pureRules } from './validation.js';

// Adapters: read the value out of the DOM and delegate to the pure rules.
const valueOf = {
  topic: (_, form) => form.querySelector('input[name="topic"]:checked')?.value ?? '',
  consent: (f) => f.checked
};
const rules = Object.fromEntries(Object.keys(pureRules).map((name) => [
  name,
  (f, form) => pureRules[name](valueOf[name] ? valueOf[name](f, form) : f.value)
]));

export function init(form) {
  const summary = form.querySelector('[data-error-summary]');
  const summaryTitle = summary.querySelector('[data-error-summary-title]');
  const summaryList = summary.querySelector('ul');
  const submit = form.querySelector('[type="submit"]');
  const submitLabel = submit.querySelector('[data-i18n]');
  const success = document.querySelector('[data-form-success]');
  const message = form.elements.message;
  const counter = form.querySelector('[data-counter]');
  const errors = new Map(); // field name -> i18n key
  let sentName = '';

  // The element that carries aria-invalid / aria-describedby for each rule.
  const target = (name) => (name === 'topic' ? form.querySelector('fieldset[data-group="topic"]') : form.elements[name]);
  const errorEl = (name) => document.getElementById(`f-${name}-error`);

  function show(name, key) {
    const el = target(name);
    const err = errorEl(name);
    const ids = new Set((el.getAttribute('aria-describedby') || '').split(' ').filter(Boolean));
    if (key) {
      errors.set(name, key);
      err.textContent = t(key);
      err.hidden = false;
      ids.add(err.id);
      if (name === 'topic') form.querySelectorAll('input[name="topic"]').forEach((r) => r.setAttribute('aria-invalid', 'true'));
      else el.setAttribute('aria-invalid', 'true');
    } else {
      errors.delete(name);
      err.textContent = '';
      err.hidden = true;
      ids.delete(err.id);
      if (name === 'topic') form.querySelectorAll('input[name="topic"]').forEach((r) => r.removeAttribute('aria-invalid'));
      else el.removeAttribute('aria-invalid');
    }
    if (ids.size) el.setAttribute('aria-describedby', [...ids].join(' '));
    else el.removeAttribute('aria-describedby');
  }

  const validate = (name) => {
    const key = rules[name](form.elements[name], form);
    show(name, key);
    return !key;
  };

  function renderSummary() {
    summaryList.replaceChildren();
    if (!errors.size) { summary.hidden = true; return; }
    summaryTitle.textContent = errors.size === 1
      ? t('contact.err.summary.one')
      : t('contact.err.summary.many', { n: errors.size });
    errors.forEach((key, name) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      const focusId = name === 'topic' ? form.querySelector('input[name="topic"]').id : `f-${name}`;
      a.href = `#${focusId}`;
      a.textContent = t(key);
      a.addEventListener('click', (e) => { e.preventDefault(); document.getElementById(focusId).focus(); });
      li.append(a);
      summaryList.append(li);
    });
    summary.hidden = false;
  }

  // Blur: validate once the user leaves a field they have typed in.
  Object.keys(rules).forEach((name) => {
    const field = form.elements[name];
    const nodes = field instanceof RadioNodeList ? [...field] : [field];
    nodes.forEach((node) => {
      node.addEventListener('blur', () => {
        if (name === 'topic' || node.type === 'checkbox') return; // validated on change
        if (node.value.trim() || errors.has(name)) validate(name);
      });
      node.addEventListener(node.type === 'radio' || node.type === 'checkbox' || node.tagName === 'SELECT' ? 'change' : 'input', () => {
        if (errors.has(name) || node.type === 'radio' || node.tagName === 'SELECT') validate(name);
        if (!summary.hidden) renderSummary();
      });
    });
  });

  // Character counter (described by the textarea, not a live region: no noise on every key).
  const updateCounter = () => { counter.textContent = t('contact.f.counter', { n: message.value.length }); };
  message.addEventListener('input', updateCounter);
  updateCounter();

  // Pre-select the topic when coming from a pricing card (contact.html?plan=care).
  if (new URLSearchParams(location.search).has('plan')) {
    const planRadio = form.querySelector('input[name="topic"][value="plan"]');
    if (planRadio) planRadio.checked = true;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (form.dataset.busy) return;
    const ok = Object.keys(rules).map(validate).every(Boolean);
    renderSummary();
    if (!ok) {
      summary.focus();
      return;
    }
    // Simulated request: nothing leaves the browser.
    form.dataset.busy = 'true';
    submit.setAttribute('aria-disabled', 'true');
    submitLabel.dataset.i18n = 'contact.f.sending';
    submitLabel.textContent = t('contact.f.sending');
    setTimeout(() => {
      sentName = form.elements.name.value.trim().split(/\s+/)[0];
      renderSuccess();
      form.hidden = true;
      success.hidden = false;
      success.querySelector('h2').focus();
      form.reset();
      delete form.dataset.busy;
      submit.removeAttribute('aria-disabled');
      submitLabel.dataset.i18n = 'contact.f.submit';
      submitLabel.textContent = t('contact.f.submit');
      updateCounter();
    }, 1200);
  });

  function renderSuccess() {
    // textContent (never innerHTML) because the name comes from the user.
    success.querySelector('[data-success-text]').textContent = t('contact.ok.text', { name: sentName });
  }

  success.querySelector('[data-form-again]').addEventListener('click', () => {
    success.hidden = true;
    form.hidden = false;
    form.elements.name.focus();
  });

  // Keep visible errors, summary and counter in the current language.
  document.addEventListener('langchange', () => {
    errors.forEach((key, name) => show(name, key));
    if (!summary.hidden) renderSummary();
    updateCounter();
    if (!success.hidden) renderSuccess();
  });
}
