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
export const placed = () => { cases.forEach((c) => c.hidden || turn(c, $('.n.on', c)?.dataset.n ?? 1)); quizzes.forEach((q) => q.hidden || pull(q, $('.n.on', q)?.dataset.n ?? 1)); line(); light(); };
books.forEach((b, i) => b.addEventListener('click', () => {
  press(books, i); cases.forEach((c, n) => { c.hidden = n !== i; c.classList.remove('quick'); }); const c = cases[i]; c.classList.add('wait'); turn(c, 1); void c.offsetWidth; c.classList.remove('wait');
}));
cases.forEach((c) => $$('.n', c).forEach((b) => b.addEventListener('click', () => { c.classList.add('quick'); turn(c, b.dataset.n); })));

// Where the things that are not asked sink to.
const DEEP = [[4, 93], [15, 99], [26, 92], [37, 99], [48, 93], [59, 99], [70, 92], [81, 99], [92, 93], [99, 99]];
const tags = $('#tags'), kinds = $$('.kinds button'), things = $$('.tide li'), quizzes = $$('.quiz'); tags.classList.add('live');
/** Follows number `n` of the answer: the thing it comes from lights up, and the answer's last line is that thing's own words. */
function pull(q, n) { $$('.n,.quote p', q).forEach((e) => e.classList.toggle('on', e.dataset.n === String(n))); things.forEach((e) => e.classList.toggle('on', e.classList.contains('up') && e.dataset.n === String(n))); }
// On a phone a label takes two lines: Chinese breaks after its "and", never inside a word.
$$('.tide i').forEach((e) => { const at = e.textContent.search(/[與与]/) + 1; if (at) { e.style.wordBreak = 'keep-all'; e.firstChild.splitText(at); e.insertBefore(document.createElement('wbr'), e.lastChild); } });
/** The light stands on the upper edge of the answer. */
const light = () => { const q = quizzes.find((e) => !e.hidden); $('.stage').style.setProperty('--a', `${q.offsetTop}px`); };
/** The asked things stand side by side, from the left edge of the answer to its right edge; two stand as close as three do. */
const line = () => { const up = things.filter((e) => e.classList.contains('up')), all = $('.stage').clientWidth, w = up.map((e) => e.offsetWidth / all * 100), gap = up.length > 2 ? (100 - w.reduce((a, b) => a + b, 0)) / (up.length - 1) : 5; let x = 0; up.forEach((e, i) => { e.style.setProperty('--x', x + w[i] / 2); x += w[i] + gap; }); };
let began = Infinity;
/** What the AI's light is doing: seconds since it began, and when it starts to read. */
export const gather = () => ({ orb: $('.orb', tags), up: things.filter((e) => e.classList.contains('up')), since: (performance.now() - began) / 1000, from: tags.classList.contains('quick') ? 1.3 : 2.9 });
function rise(t) {
  press(kinds, t); const up = things.filter((e) => e.dataset.t === String(t)); let d = 0;
  things.forEach((e) => { const on = up.includes(e), [x, y] = on ? [0, 0] : DEEP[d++]; e.classList.toggle('up', on); e.style.setProperty('--x', x); e.style.setProperty('--y', y); if (on) e.style.setProperty('--r', '0deg'); });
  quizzes.forEach((q, i) => { q.hidden = i !== t; }); pull(quizzes[t], 1); line(); light();
}
kinds.forEach((b, i) => b.addEventListener('click', () => { if (b.getAttribute('aria-pressed') === 'true') return; tags.classList.add('quick'); began = performance.now(); rise(i); }));
quizzes.forEach((q) => $$('.n', q).forEach((b) => b.addEventListener('click', () => pull(q, b.dataset.n))));
/** The comparison's screen: the question is written letter by letter. */
function asked() {
  const q = $('.query span'), text = q.textContent;
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  q.replaceChildren(...[...text].map((t, n, all) => { const e = document.createElement('em'); e.textContent = t; e.style.setProperty('--n', n / all.length); return e; })); setTimeout(() => { q.textContent = text; }, 1200);
}
// A number of its answer shows the line it stands on, and lights the source that line is from.
const trio = $('.trio'), cues = $$('.cue', trio), proof = $$('.quoted', trio), given = $$('.given li', trio);
const follow = (n) => { [...cues, ...proof].forEach((e) => e.classList.toggle('on', e.dataset.n === n)); cues.forEach((e) => e.setAttribute('aria-pressed', String(e.dataset.n === n)));
  const from = $('.quoted.on .origin', trio).href, s = ['github.com', 'arxiv.org', 'youtube.com'].findIndex((h) => from.includes(h)); given.forEach((e, i) => e.classList.toggle('on', i === s)); };
cues.forEach((e) => e.addEventListener('click', () => follow(e.dataset.n))); follow('1');
/** Screen `i` was reached (`on`) or left. */
const names = $$('.slide').map((s) => s.id);
export function scene(i, on) { const name = names[i]; if (name === 'agent' && on) asked(); if (name === 'ask' && on) placed(); if (name === 'tags') { tags.classList.remove('quick'); began = on ? performance.now() : Infinity; rise(0); } }
