// Pure validation rules for the contact form (no DOM): easy to unit-test.
// Each rule receives plain values and returns null (valid) or an i18n key.

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE = /^\+?[0-9 ]{6,20}$/;
export const MESSAGE_MIN = 20;
export const MESSAGE_MAX = 1000;

export const rules = {
  name: (v) => (String(v ?? '').trim().length >= 2 ? null : 'contact.err.name'),
  email: (v) => (EMAIL.test(String(v ?? '').trim()) ? null : 'contact.err.email'),
  phone: (v) => {
    const s = String(v ?? '').trim();
    return !s || PHONE.test(s) ? null : 'contact.err.phone';
  },
  size: (v) => (v ? null : 'contact.err.size'),
  topic: (v) => (v ? null : 'contact.err.topic'),
  message: (v) => {
    const len = String(v ?? '').trim().length;
    if (len < MESSAGE_MIN) return 'contact.err.message.short';
    if (len > MESSAGE_MAX) return 'contact.err.message.long';
    return null;
  },
  consent: (v) => (v ? null : 'contact.err.consent')
};

/** Validate a whole values object; returns { field: i18nKey } for the invalid fields only. */
export function validateAll(values) {
  const errors = {};
  for (const name of Object.keys(rules)) {
    const key = rules[name](values[name]);
    if (key) errors[name] = key;
  }
  return errors;
}
