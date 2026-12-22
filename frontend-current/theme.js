(() => {
  const root = document.documentElement;
  const key = 'apartment-site-theme';
  const apply = (light) => {
    root.dataset.theme = light ? 'light' : 'dark';
    for (const control of document.querySelectorAll('.theme-toggle')) control.setAttribute('aria-checked', String(light));
  };
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  if (saved === 'light') apply(true);
  window.addEventListener('storage', (event) => {
    if (event.key === key || event.key === null) apply(event.newValue === 'light');
  });
  document.addEventListener('DOMContentLoaded', () => {
    const control = document.querySelector('.theme-toggle');
    if (!control) return;
    apply(root.dataset.theme === 'light');
    control.hidden = false;
    control.addEventListener('click', () => {
      const light = root.dataset.theme !== 'light';
      apply(light);
      try { localStorage.setItem(key, root.dataset.theme); } catch {}
    });
  });
})();
