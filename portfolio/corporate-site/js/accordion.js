// Accordion built on the disclosure pattern: each question is a <button>
// inside a heading, with aria-expanded + aria-controls. Panels stay open
// if JavaScript fails (they are only collapsed once this script runs).
export function init(root) {
  const buttons = [...root.querySelectorAll('[data-accordion-trigger]')];

  const setOpen = (btn, open) => {
    btn.setAttribute('aria-expanded', String(open));
    const panel = document.getElementById(btn.getAttribute('aria-controls'));
    panel.classList.toggle('is-open', open);
    // `inert` keeps links inside a collapsed panel out of the tab order.
    panel.inert = !open;
  };

  buttons.forEach((btn, i) => {
    setOpen(btn, btn.getAttribute('aria-expanded') === 'true');
    btn.addEventListener('click', () => setOpen(btn, btn.getAttribute('aria-expanded') !== 'true'));
    // Optional APG keyboard support: move between headers with arrows.
    btn.addEventListener('keydown', (e) => {
      const map = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: buttons.length - 1 };
      if (!(e.key in map)) return;
      e.preventDefault();
      const next = (map[e.key] + buttons.length) % buttons.length;
      buttons[next].focus();
    });
  });
  root.classList.add('is-enhanced');
}
