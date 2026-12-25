// Runs before the app's own code loads, so the start screen already has the saved theme (see src/utils/theme.ts)
(function () {
  var theme = localStorage.getItem('luminamd_theme_v1') || 'light';
  var systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  var dark = theme === 'dark' || (theme === 'system' && systemDark);
  document.documentElement.classList.add(theme === 'sepia' ? 'theme-sepia' : dark ? 'dark' : 'light');
})();
