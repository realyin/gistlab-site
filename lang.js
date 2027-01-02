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

// Where a download leads (the owner, 2026-12-24 and 2027-01-01). On a Mac it opens the App Store app at ReadWhale, without the store's web page in between; an iPad calls itself a Mac but has touch.
// Android has no App Store and no ReadWhale, and says so; on Windows, Linux and Chrome OS a code takes the link to an iPhone. The link itself stays an ordinary address: copied, or opened in a new tab, it still works, and so it does without this script.
const agent = navigator.userAgent ?? '', android = /Android/.test(agent), other = android || /Windows|Linux|CrOS/.test(agent), mac = /^Mac/.test(navigator.platform) && !(navigator.maxTouchPoints > 1), scan = document.querySelector('.scan');
if (mac || other && scan?.showModal) {
  if (android) { scan.classList.add('android'); for (const e of scan.querySelectorAll('[data-android]')) e.textContent = e.dataset.android; }
  // The keys that turn the home page's screens are not for the page behind; a click beside the window closes it.
  // The class tells count.js that a click opens this window and does not go to the store.
  if (other) { scan.classList.add('instead'); scan.addEventListener('keydown', (e) => e.stopPropagation()); scan.addEventListener('click', (e) => { if (e.target === scan) scan.close(); }); }
  addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href^="https://apps.apple.com/"][href*="/id6832546756"]');
    if (!a || e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || other && scan.contains(a)) return;
    e.preventDefault(); if (mac) location.href = a.href.replace(/^https/, 'macappstore'); else scan.showModal();
  });
}
