// The English home page's fourth screen: a transcript lit as the app lights it (Spoken.swift): the paragraph dims, the sentence being
// said is at full strength, the word being said is green; with captions timed by the phrase, as YouTube's are, the whole phrase.
// There is no sound; a paragraph's time starts from there, the button holds it, and the two names above change the example.
const box = document.querySelector('.listen'), still = matchMedia('(prefers-reduced-motion:reduce)'), picks = [...document.querySelectorAll('.pick button')], hold = box.querySelector('.hold');
/** About as long as a person takes to say it, with a breath at the end of a sentence. */
const length = (t) => 130 + t.length * 38 + (/[.!?…]$/.test(t) ? 420 : /[,—]$/.test(t) ? 160 : 0);
const panes = [...box.querySelectorAll('.pane')].map((pane) => {
  const units = [], timed = !!pane.querySelector('[data-t]');
  if (!timed) pane.querySelectorAll('.s').forEach((s) => { s.innerHTML = s.textContent.split(/(\s+)/).map((t) => t.trim() ? `<i>${t}</i>` : t).join(''); });
  pane.querySelectorAll('.line').forEach((p) => p.querySelectorAll('i').forEach((i) => { const t = +i.dataset.t, last = units.at(-1); if (timed && last?.t === t) last.i.push(i); else units.push({ i: [i], t, p, s: i.closest('.s') }); }));
  units.forEach((u, n) => { u.ms = timed ? ((units[n + 1]?.t ?? u.t + 1.2) - u.t) * 1000 : length(u.i[0].textContent); });
  return { pane, units, at: 0, run: pane.querySelector('.track i'), clock: pane.querySelector('.clock') };
});
let on = panes[0], timer = 0, playing = !still.matches, seen = false;
const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const show = () => {
  const now = on.units[on.at], lit = (e, yes) => e.classList.toggle('lit', yes);
  on.pane.querySelectorAll('.line').forEach((p) => lit(p, p === now.p)); on.pane.querySelectorAll('.s').forEach((s) => lit(s, s === now.s)); on.units.forEach((u) => u.i.forEach((i) => lit(i, u === now && (playing || still.matches))));
  if (on.run) on.run.style.width = `${8 + on.at / on.units.length * 10}%`; if (on.clock) on.clock.textContent = clock(now.t);
};
const step = () => { clearTimeout(timer); show(); if (playing && seen) timer = setTimeout(() => { on.at = (on.at + 1) % on.units.length; step(); }, on.units[on.at].ms); };
const set = (yes) => { playing = yes; hold.setAttribute('aria-pressed', String(!yes)); step(); };
hold.addEventListener('click', () => set(!playing));
panes.forEach((p) => p.pane.querySelectorAll('.line').forEach((l) => l.querySelector('button').addEventListener('click', () => { p.at = p.units.findIndex((u) => u.p === l); set(true); })));
picks.forEach((b, n) => b.addEventListener('click', () => { on = panes[n]; panes.forEach((p) => p.pane.classList.toggle('away', p !== on)); picks.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); box.classList.toggle('sound', n === 1); on.at = 0; set(!still.matches); }));
new IntersectionObserver(([e]) => { seen = e.isIntersecting; step(); }, { threshold: .5 }).observe(box);
set(playing);
