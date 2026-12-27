// Both pages build their dynamic labels at startup. Reload in the selected locale.
(() => {
  const key = 'bb.lang';
  const url = new URL(location.href);
  const lang = url.searchParams.get('lang') || (() => {
    try { return localStorage.getItem(key); } catch { return null; }
  })();
  const ha = lang === 'ha';
  document.documentElement.lang = ha ? 'ha' : 'en';
  const button = document.getElementById('bLang');
  const next = ha ? 'en' : 'ha';
  button.textContent = ha ? 'English' : 'Hausa';
  button.lang = next;
  button.title = ha ? 'Switch to English' : 'Sauya zuwa Hausa';
  button.onclick = () => {
    try {
      localStorage.setItem(key, next);
      url.searchParams.delete('lang');
    } catch {
      url.searchParams.set('lang', next);
    }
    location.replace(url.href);
  };
  if (url.searchParams.has('lang')) {
    document.querySelectorAll('a[href^="stories.html"],a[href^="index.html"]').forEach(a => {
      const link = new URL(a.href);
      link.searchParams.set('lang', document.documentElement.lang);
      a.href = link.href;
    });
  }
  // A different page may have changed the preference while this page was cached.
  addEventListener('pageshow', e => {
    if (!e.persisted || url.searchParams.has('lang')) return;
    try {
      if ((localStorage.getItem(key) || 'en') !== document.documentElement.lang) location.reload();
    } catch {}
  });
})();
