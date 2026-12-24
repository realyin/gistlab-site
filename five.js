// The features page: choosing one of the five things shows its picture. Without this script the first one stays.
const buttons = [...document.querySelectorAll('.five button')], pics = [...document.querySelectorAll('.pic')];
const show = (n) => { buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n))); pics.forEach((p, i) => p.classList.toggle('chosen', i === n)); };
buttons.forEach((b, i) => { b.addEventListener('click', () => show(i)); b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(i); }); });
// A list of ways in: the names stand together and only the chosen one says how. Without this script every line is there to read.
for (const list of document.querySelectorAll('.ways')) {
  list.classList.add('picks');
  const names = [...list.querySelectorAll('dt')];
  for (const dt of names) dt.firstChild.addEventListener('click', () => { for (const d of names) { const on = d === dt; d.firstChild.setAttribute('aria-pressed', String(on)); d.classList.toggle('now', on); d.nextElementSibling.classList.toggle('now', on); } });
}
// An address that names one of them opens its details.
const arrive = () => { const d = document.getElementById(location.hash.slice(1)); if (d?.tagName === 'DETAILS') { d.open = true; d.scrollIntoView(); } };
addEventListener('hashchange', arrive); arrive();
// Readers in the second place see their own prices first.
const hk = document.getElementById('hk'); if (hk && navigator.language.toUpperCase().endsWith(`-${hk.dataset.region}`)) hk.checked = true;
