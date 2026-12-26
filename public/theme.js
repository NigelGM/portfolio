// Set the theme before the page paints, so it never flashes. Dark unless the visitor has switched.
{
  let theme
  try { theme = localStorage.getItem('theme') } catch {}
  document.documentElement.dataset.theme = theme === 'light' ? 'light' : 'dark'
}
