// What can be pressed on the home page: which saved thing is asked, which tag is asked, which number of an answer is followed.
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const press = (all, i) => all.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));

const cases = $$('.case'), books = $$('.shelf button');
/** Turns the open page to the line with this number, which then lies a third of the way down. */
function turn(c, n) {
  const page = $('.page', c), roll = $('.roll', c), mark = $(`mark[data-n="${n}"]`, c); $$('.n,.roll mark i', c).forEach((b) => b.classList.toggle('on', (b.dataset.n ?? b.textContent) === String(n))); c.classList.add('read');
  let y = 0; for (let e = mark; e && e !== roll; e = e.offsetParent) y += e.offsetTop;
  const narrow = getComputedStyle(c).position === 'relative', by = Math.max(0, Math.min(y - page.clientHeight * (narrow ? .3 : .36), roll.scrollHeight - page.clientHeight));
  roll.style.setProperty('--y', `${-by}px`); c.classList.toggle('deep', by > 60);
}
export const placed = () => { cases.forEach((c) => c.hidden || turn(c, $('.n.on', c)?.dataset.n ?? 1)); quizzes.forEach((q) => q.hidden || pull(q, $('.n.on', q)?.dataset.n ?? 1)); };
books.forEach((b, i) => b.addEventListener('click', () => {
  press(books, i); cases.forEach((c, n) => { c.hidden = n !== i; c.classList.remove('quick'); }); const c = cases[i]; c.classList.add('wait'); turn(c, 1); void c.offsetWidth; c.classList.remove('wait');
}));
cases.forEach((c) => $$('.n', c).forEach((b) => b.addEventListener('click', () => { c.classList.add('quick'); turn(c, b.dataset.n); })));

// Where the things of a tag line up, by how many they are: x, tilt; and where the others sink to.
const ROW = { 2: [[30, -3], [70, 3]], 3: [[17, -3], [50, 2], [83, 3]] }, DEEP = [[4, 93], [15, 99], [26, 92], [37, 99], [48, 93], [59, 99], [70, 92], [81, 99], [92, 93], [99, 99]];
const tags = $('#tags'), kinds = $$('.kinds button'), things = $$('.tide li'), quizzes = $$('.quiz'); tags.classList.add('live');
/** Follows number `n` of the answer: the thing it comes from lifts, and its line is pulled out under it. */
function pull(q, n) {
  $$('.n,.line p', q).forEach((e) => e.classList.toggle('on', e.dataset.n === String(n))); things.forEach((e) => e.classList.toggle('on', e.classList.contains('up') && e.dataset.n === String(n)));
  // The slip keeps inside the stage; its tip stays under the thing.
  $$('.line p', q).forEach((p) => { const w = q.clientWidth, at = Number(p.style.getPropertyValue('--at')) / 100 * w, x = Math.max(0, Math.min(at - p.offsetWidth / 2, w - p.offsetWidth)); p.style.left = `${x}px`; p.style.setProperty('--tip', `${Math.max(18, Math.min(at - x, p.offsetWidth - 18))}px`); });
}
function rise(t) {
  press(kinds, t); const up = things.filter((e) => e.dataset.t === String(t)); let u = 0, d = 0;
  things.forEach((e) => { const on = up.includes(e), [x, y, r] = on ? [ROW[up.length][u][0], 16, ROW[up.length][u++][1]] : DEEP[d++]; e.classList.toggle('up', on); e.style.setProperty('--x', x); e.style.setProperty('--y', y); if (on) e.style.setProperty('--r', `${r}deg`); });
  quizzes.forEach((q, i) => { q.hidden = i !== t; }); pull(quizzes[t], 1);
}
kinds.forEach((b, i) => b.addEventListener('click', () => { tags.classList.add('quick'); rise(i); }));
quizzes.forEach((q) => $$('.n', q).forEach((b) => b.addEventListener('click', () => pull(q, b.dataset.n))));
/** Screen `i` was reached (`on`) or left. */
export function scene(i, on) { if (i === 1 && on) placed(); if (i === 2) { tags.classList.remove('quick'); rise(0); } }
