// On every page: the language switch, and the way to the App Store on a Mac. When the page is not in the visitor's language and there is one that is, the globe says so in that language.
const box = document.querySelector('.tongue'), all = [...box?.querySelectorAll('a') ?? []];
/** 'zh-HK' reads Traditional, 'zh-SG' Simplified; of the others only the first part counts. */
const tag = (l) => /^zh/i.test(l) ? /hant|tw|hk|mo/i.test(l) && !/hans/i.test(l) ? 'zh-Hant-TW' : 'zh-CN' : l.slice(0, 2).toLowerCase();
if (box) {
  const here = document.documentElement.lang, mine = (navigator.languages ?? [navigator.language]).map(tag), best = mine.find((l) => all.some((a) => a.lang === l));
  if (best && best !== here && !mine.slice(0, 1).includes(here)) { const a = all.find((x) => x.lang === best), link = a.cloneNode(true); link.className = 'mine'; box.before(link); }
  addEventListener('click', (e) => { if (!box.contains(e.target)) box.open = false; });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && box.open) { box.open = false; box.firstElementChild.focus(); } });
}

// On a Mac, 下載 opens the App Store app at ReadWhale, without the store's web page in between (the owner, 2026-12-24). The link itself stays an ordinary address: copied to a phone it still works. An iPad calls itself a Mac but has touch.
if (/^Mac/.test(navigator.platform) && !(navigator.maxTouchPoints > 1)) addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href^="https://apps.apple.com/"][href*="/id6832546756"]');
  if (a && !e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) { e.preventDefault(); location.href = a.href.replace(/^https/, 'macappstore'); }
});
