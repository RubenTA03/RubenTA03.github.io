// Accessible tabs (WAI-ARIA APG "tabs with automatic activation").
// Without JS every panel is visible and the tab list is hidden by CSS.
export function init(root) {
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));

  const select = (index, { focus = false } = {}) => {
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1; // roving tabindex: only the active tab is in the Tab order
      panels[i].hidden = !active;
    });
    if (focus) tabs[index].focus();
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', (e) => {
      const last = tabs.length - 1;
      const keys = {
        ArrowRight: i === last ? 0 : i + 1,
        ArrowLeft: i === 0 ? last : i - 1,
        Home: 0,
        End: last
      };
      if (e.key in keys) {
        e.preventDefault();
        select(keys[e.key], { focus: true });
      }
    });
  });

  root.classList.add('is-enhanced');
  select(Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true')));
}
