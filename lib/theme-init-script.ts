export const themeInitScript = `(() => {
  const root = document.documentElement;
  let preference = 'system';
  try {
    const saved = localStorage.getItem('annie-theme');
    if (saved === 'light' || saved === 'dark' || saved === 'system') preference = saved;
  } catch {}
  const isDark = preference === 'dark' || (preference === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  root.classList.toggle('dark', isDark);
  root.dataset.theme = isDark ? 'dark' : 'light';
  root.dataset.themePreference = preference;
  root.style.colorScheme = isDark ? 'dark' : 'light';
  root.style.backgroundColor = isDark ? '#24231f' : '#f3f0e9';
  root.style.color = isDark ? '#eee9df' : '#292722';
})();`;
