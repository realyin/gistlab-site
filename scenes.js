// What can be pressed on the home page: which saved thing is asked, which number of its answer is followed, which tag is up.
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const press = (all, i) => all.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));

const cases = $$('.case'), books = $$('.shelf button');
/** Turns the open page to the line with this number, which then lies a third of the way down. */
function turn(c, n) {
  const page = $('.page', c), roll = $('.roll', c), mark = $(`mark[data-n="${n}"]`, c); $$('.n,.roll mark i', c).forEach((b) => b.classList.toggle('on', (b.dataset.n ?? b.textContent) === String(n))); c.classList.add('read');
  if (c.classList.contains('lib')) return; let y = 0; for (let e = mark; e && e !== roll; e = e.offsetParent) y += e.offsetTop;
  const narrow = getComputedStyle(c).position === 'relative', by = Math.max(0, Math.min(y - page.clientHeight * (narrow ? .3 : .36), roll.scrollHeight - page.clientHeight));
  roll.style.setProperty('--y', `${-by}px`); c.classList.toggle('deep', by > 60);
}
export const placed = () => cases.forEach((c) => c.hidden || turn(c, $('.n.on', c)?.dataset.n ?? 1));
books.forEach((b, i) => b.addEventListener('click', () => {
  press(books, i); $('#ask h2').firstChild.data = i === 3 ? '打開文庫，' : '打開一篇，'; cases.forEach((c, n) => { c.hidden = n !== i; c.classList.remove('quick'); }); const c = cases[i]; c.classList.add('wait'); turn(c, 1); void c.offsetWidth; c.classList.remove('wait');
}));
cases.forEach((c) => $$('.n', c).forEach((b) => b.addEventListener('click', () => { c.classList.add('quick'); turn(c, b.dataset.n); })));

// Where things float, in shares of the tide: x, y, tilt, by how many come up; and where the others sink to.
const UP = { 2: [[27, 50, -4], [75, 48, 3]], 4: [[27, 25, -4], [74, 24, 3], [25, 74, 3], [74, 75, -3]] }, DEEP = { 2: [[50, 9], [4, 11], [97, 10], [51, 92], [4, 90], [97, 90], [27, 8], [74, 93], [28, 93]], 4: [[99, 9], [2, 50], [99, 50], [50, 8], [50, 93], [98, 92], [2, 92]] };
const tags = $('#tags'), kinds = $$('.kinds button'), things = $$('.tide li'); let round = 0; tags.classList.add('live');
function rise(t) {
  press(kinds, t); const up = things.filter((e) => e.dataset.t.split(' ').includes(String(t))), n = up.length; let u = 0, d = 0;
  things.forEach((e) => { const on = up.includes(e), [x, y, r] = on ? UP[n][u++] : DEEP[n][d++]; e.classList.toggle('up', on); e.style.setProperty('--x', x); e.style.setProperty('--y', y); if (on) e.style.setProperty('--r', `${r}deg`); e.style.setProperty('--s', n === 2 ? 1.15 : 1); });
}
const stop = () => clearTimeout(round);
kinds.forEach((b, i) => b.addEventListener('click', () => { stop(); tags.classList.add('quick'); rise(i); }));
/** Screen `i` was reached (`on`) or left. The tags take one round by themselves, until one is pressed. */
export function scene(i, on, still) {
  if (i === 1 && on) placed(); if (i !== 2) return; stop(); tags.classList.remove('quick'); rise(0); if (!on || still) return;
  let t = 0; const next = () => { tags.classList.add('quick'); rise(++t % kinds.length); if (t < kinds.length) round = setTimeout(next, 4000); }; round = setTimeout(next, 7600);
}
