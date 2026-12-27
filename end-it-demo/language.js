// Both pages build their dynamic labels at startup. Reload in the selected locale.
(() => {
  const key = 'bb.lang';
  const url = new URL(location.href);
  const lang = url.searchParams.get('lang') || (() => {
    try { return localStorage.getItem(key); } catch { return null; }
  })();
  const ha = lang === 'ha';
  document.documentElement.lang = ha ? 'ha' : 'en';
  const search = document.getElementById('fFind');
  if (ha && search) {
    search.placeholder = 'Nemo wuri, misali Tsafe';
    search.setAttribute('aria-label', 'Nemo ƙaramar hukuma');
    document.getElementById('bWA').title = 'Nuna duk Yammacin Afirka';
    document.getElementById('bNG').title = 'Nuna Najeriya';
  }
  if (ha && document.querySelector('.eyebrow')) {
    const labels = ['Taswira', 'Labarai', 'Kai rahoto'];
    document.querySelectorAll('#mnav a').forEach((a, i) => {
      if (labels[i] && a.lastChild?.nodeType === Node.TEXT_NODE) a.lastChild.textContent = labels[i];
    });
  }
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
    // Story cards are also created after page load and when filters change.
    const selector = 'a[href^="stories.html"],a[href^="index.html"]';
    const syncLink = a => {
      const link = new URL(a.href);
      link.searchParams.set('lang', document.documentElement.lang);
      a.setAttribute('href', link.pathname.split('/').pop() + link.search + link.hash);
    };
    document.querySelectorAll(selector).forEach(syncLink);
    new MutationObserver(records => {
      for (const record of records) for (const node of record.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        if (node.matches(selector)) syncLink(node);
        node.querySelectorAll(selector).forEach(syncLink);
      }
    }).observe(document.body, {childList: true, subtree: true});
  }
  // A different page may have changed the preference while this page was cached.
  addEventListener('pageshow', e => {
    if (!e.persisted || url.searchParams.has('lang')) return;
    try {
      if ((localStorage.getItem(key) || 'en') !== document.documentElement.lang) location.reload();
    } catch {}
  });
})();
