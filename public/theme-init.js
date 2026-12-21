// Runs before the app paints, so a pinned theme never flashes the wrong scheme.
// Auto stores nothing: the CSS follows prefers-color-scheme on its own.
(function () {
  try {
    var theme = localStorage.getItem('repuscan:theme');

    if (theme !== 'light' && theme !== 'dark') return;

    document.documentElement.setAttribute('data-theme', theme);

    var meta = document.querySelector('meta[name="color-scheme"]');

    if (meta) meta.setAttribute('content', theme);
  } catch {
    // Blocked storage: the app still follows the system scheme.
  }
})();
