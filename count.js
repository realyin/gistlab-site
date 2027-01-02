// The site's own anonymous counts (docs/site-count-2027-01.md): how many visits open the site, try a demo, see the prices, follow a link to the App Store. No cookie, no id; the server adds up numbers by day.
// An ordinary script, not a module, so that it can read where to send from its own tag: <script src="count.js?v=217a4fea61" defer data-to="https://…/v1/site-counts">. Without data-to it does nothing.
(() => {
  /** utm_source → the campaign's name in App Store Connect, once the owner has confirmed it there. Everything else stays ct=website. */
  const CT = {};
  /** The lists are the server's (src/sitecounts.ts); what is not on them is never sent as it is. */
  const CHANNELS = ['appstore', 'bilibili', 'douyin', 'email', 'facebook', 'hackernews', 'instagram', 'jike', 'linkedin', 'producthunt', 'reddit', 'sspai', 'threads', 'v2ex', 'wechat', 'weibo', 'x', 'xiaohongshu', 'youtube', 'zhihu'];
  const PAGES = ['features', 'pricing', 'compare', 'support', 'privacy', 'terms', 'refunds'], PLACES = ['top', 'scan', 'hero', 'agent', 'get', 'features', 'pricing', 'compare'];
  const FROM = { search: ['bing.com', 'duckduckgo.com', 'baidu.com', 'search.yahoo.com', 'search.yahoo.co.jp', 'search.naver.com', 'ecosia.org', 'yandex.com', 'yandex.ru', 'sogou.com', 'so.com', 'search.brave.com', 'kagi.com'],
    social: ['x.com', 'twitter.com', 't.co', 'facebook.com', 'instagram.com', 'threads.net', 'threads.com', 'linkedin.com', 'lnkd.in', 'reddit.com', 'bsky.app', 'youtube.com', 'news.ycombinator.com', 'producthunt.com', 'weibo.com', 'weibo.cn', 'zhihu.com', 'xiaohongshu.com', 'v2ex.com', 'okjike.com', 'bilibili.com'],
    ai: ['chatgpt.com', 'perplexity.ai', 'claude.ai', 'gemini.google.com', 'copilot.microsoft.com'] };
  const to = document.currentScript?.dataset.to, here = location, nav = navigator, KEY = 'rw-count';
  if (!to || nav.globalPrivacyControl || nav.doNotTrack === '1' || window.doNotTrack === '1' || nav.webdriver || /bot|crawl|spider|headless/i.test(nav.userAgent)) return;
  // The server is on https and a copy being looked at on this computer is not, so the copy sends it nothing; to try the counts out, data-to names a server on http too.
  if (new URL(to).protocol !== here.protocol) return;

  const asked = new URLSearchParams(here.search), test = asked.get('rw-test');
  const page = (([first]) => first ? PAGES.includes(first) ? first : 'other' : 'home')(here.pathname.replace(/^\/(en|zh-tw|zh-cn|ja|ko)(?=\/|$)/, '').split('/').filter((p) => p && p !== 'index.html'));
  const lang = { 'zh-Hant-TW': 'zh-tw', 'zh-CN': 'zh-cn', ja: 'ja', ko: 'ko' }[document.documentElement.lang] ?? 'en';
  const device = /iPhone|iPod/.test(nav.userAgent) ? 'iPhone' : /^Mac/.test(nav.platform) && !(nav.maxTouchPoints > 1) ? 'Mac' : 'other';
  const source = () => {
    const utm = asked.get('utm_source')?.toLowerCase(); if (utm) return CHANNELS.includes(utm) ? utm : 'utm-other';
    if (!document.referrer) return 'direct';
    const from = new URL(document.referrer).hostname; if (from === here.hostname) return 'site';
    return Object.keys(FROM).find((k) => FROM[k].some((d) => from === d || from.endsWith('.' + d))) ?? (/^(www\.)?google\.[a-z.]+$/.test(from) ? 'search' : 'web');
  };
  /** This visit, for as long as the tab is open: where it came from, the language it came in, whether it is our own test, and the steps it has taken. */
  let visit;
  const keep = () => sessionStorage.setItem(KEY, JSON.stringify(visit));
  const send = (body) => {
    try { if (nav.sendBeacon(to, body)) return; } catch { /* then the other way */ }
    try { fetch(to, { method: 'POST', body, keepalive: true, mode: 'no-cors', credentials: 'omit' }).catch(() => {}); } catch { /* a count less */ }
  };
  const count = (event, place) => {
    const step = place ? `${event}:${place}` : event; if (visit.did.includes(step)) return;
    const seen = Object.entries({ demo: 'demo_engaged', pricing: 'pricing_view', click: 'appstore_click' }).filter(([, e]) => visit.did.some((d) => d.split(':')[0] === e)).map(([s]) => s);
    visit.did.push(step); keep();
    send(JSON.stringify({ event, page, lang: visit.lang, device, source: visit.source, ...(place && { place }), seen, test: visit.test }));
  };
  const start = () => {
    visit = JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
    if (!visit || test !== null && (test === '1') !== visit.test) visit = { source: source(), test: test === '1', did: [] };
    keep();
    // The site's English pages send a Chinese reader on to the Chinese ones (scripts/static-pages.ts, `chinese`): the visit begins there, with the source from here.
    if (lang === 'en' && !/^\/en\//.test(here.pathname) && ['home', 'features', 'pricing', 'compare'].includes(page) && /^zh/i.test((nav.languages || [])[0] || nav.language) && !document.referrer.startsWith(here.origin + '/')) return;
    visit.lang ??= lang; count('landing_view'); if (page === 'pricing') count('pricing_view');
    // On the way down, before lang.js takes a Mac's click to the App Store app.
    const store = (e) => { const a = e.target.closest?.('a[href*="id6832546756"]'); if (!a) return;
      // Here lang.js opens the window with the code, and nobody has gone to the store yet; the link inside the window, and a click for a new tab, do go there.
      const scan = document.querySelector('.scan.instead'); if (scan && !scan.contains(a) && !(e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return;
      if (Object.hasOwn(CT, visit.source)) a.href = a.href.replace(/([?&]ct=)[^&]*/, `$1${CT[visit.source]}`);
      count('appstore_click', PLACES.includes(a.dataset.place) ? a.dataset.place : 'other'); };
    // Whatever goes wrong here, the click goes on.
    const safely = (f) => (e) => { try { f(e); } catch { /* a count less */ } };
    addEventListener('click', safely(store), true); addEventListener('auxclick', safely((e) => { if (e.button === 1) store(e); }), true);
    for (const type of ['click', 'input', 'change']) addEventListener(type, safely((e) => { if (e.isTrusted && e.target.closest?.('[data-demo]')) count('demo_engaged'); }), true);
  };
  // Without storage every page would be a new visit, so nothing is counted.
  const begin = () => { try { start(); } catch { /* nothing */ } };
  if (document.prerendering) addEventListener('prerenderingchange', begin, { once: true }); else begin();
})();
