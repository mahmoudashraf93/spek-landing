// Public pages only. Use the page at the time of the action, including client-side navigation.
// The referrer is classified in memory. Never forward it, form values, or URL parameters.
(() => {
  const appId = '6748774580';
  const campaigns = new Map(Object.entries({
    "/translate/english-to-arabic": "seo-english-to-arabic",
    "/translate/arabic-to-chinese": "seo-arabic-to-chinese",
    "/translate/spanish-to-chinese": "seo-spanish-to-chinese",
    "/translate/english-to-chinese": "seo-english-to-chinese",
    "/translate/english-to-european-portuguese": "seo-english-to-european-portuguese",
    "/translate/english-to-spanish": "seo-english-to-spanish",
    "/blog": "seo-blog",
    "/": "seo-home",
    "/translate": "seo-translate",
    "/translate/spanish-to-english": "seo-spanish-to-english",
    "/blog/cairo-ride-pickup-phrases": "seo-cairo-ride-pickup-phrases",
    "/blog/chinese-phrases-for-travel": "seo-chinese-phrases-for-travel",
    "/blog/korean-phrases-for-travel": "seo-korean-phrases-for-travel",
    "/blog/egyptian-arabic-phrases-for-travel": "seo-egyptian-arabic-phrases-for-travel",
    "/blog/spanish-phrases-for-mexico": "seo-spanish-phrases-for-mexico",
    "/blog/portuguese-phrases-for-travel-portugal": "seo-portuguese-phrases-for-travel-portu",
    "/blog/french-phrases-for-travel": "seo-french-phrases-for-travel",
    "/blog/spanish-phrases-for-travel-spain": "seo-spanish-phrases-for-travel-spain",
    "/blog/japanese-phrases-for-travel": "seo-japanese-phrases-for-travel",
    "/blog/italian-phrases-for-travel": "seo-italian-phrases-for-travel",
    "/blog/translate-conversation-iphone": "seo-translate-conversation-iphone",
    "/blog/european-portuguese-translator-iphone": "seo-european-portuguese-translator-ipho",
    "/blog/translate-screenshot-iphone": "seo-translate-screenshot-iphone",
    "/blog/mexican-spanish-translator-iphone": "seo-mexican-spanish-translator-iphone",
    "/blog/egyptian-arabic-translator-iphone": "seo-egyptian-arabic-translator-iphone",
    "/blog/translate-menu-iphone": "seo-translate-menu-iphone"
  }));
  function channel() {
    if (!document.referrer) return 'direct';
    const host = new URL(document.referrer).hostname;
    if (host === location.hostname) return 'internal';
    if (/^(?:www\.)?google\.(?:[a-z]{2,3}\.)?[a-z]{2,3}$/.test(host)) return 'google';
    if (/(^|\.)(chatgpt\.com|chat\.openai\.com)$/.test(host)) return 'chatgpt';
    if (/(^|\.)(perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com)$/.test(host)) return 'otherai';
    if (/(^|\.)reddit\.com$/.test(host)) return 'reddit';
    return 'other';
  }
  function handle(event) {
    const link = event.target.closest?.('a[href]');
    const token = campaigns.get(location.pathname.replace(/\/$/, '') || '/');
    if (!link || !token || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
    const dest = new URL(link.href);
    let kind;
    if (dest.origin === 'https://apps.apple.com' && dest.pathname.endsWith('/id' + appId)) {
      const existing = dest.searchParams.get('ct');
      if (existing && existing !== 'lanlanding' && !existing.startsWith('seo-')) return;
      dest.searchParams.set('pt', '120006398');
      dest.searchParams.set('ct', token);
      dest.searchParams.set('mt', '8');
      if (link.href !== dest.href) link.href = dest.href;
      kind = 'store';
    } else if (dest.origin === location.origin && link.hasAttribute('download') && /\.(pdf|xlsx|docx|csv)$/i.test(dest.pathname)) {
      kind = 'file';
    } else return;
    if (event.type !== 'click' && !(event.type === 'auxclick' && event.button === 1)) return;
    if (event.defaultPrevented || !event.isTrusted) return;
    // A failed count must never interfere with navigation.
    void fetch('/api/visit/' + kind + '/' + token + '/' + channel(), {
      method: 'POST', credentials: 'omit', keepalive: true, referrerPolicy: 'origin'
    }).catch(() => {});
  }
  for (const name of ['pointerdown','contextmenu','click','auxclick']) {
    document.addEventListener(name, handle, { capture: true, passive: true });
  }
})();
