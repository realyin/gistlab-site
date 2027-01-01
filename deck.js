// The home page's screens, seven, or six in English. main scrolls sideways; `at` (from 0) says where it is, and the water, the whale under it and the threads follow from it.
import { seaOn } from './sea.js?v=be1b18f0e3';
import { placed, scene as staged, gather } from './scenes.js?v=be1b18f0e3';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const main = $('main'), slides = $$('.slide'), tabs = $$('.dock nav a'), END = slides.length - 1, krill = $('#krill'), ctx = krill.getContext('2d');
const still = matchMedia('(prefers-reduced-motion:reduce)'), small = matchMedia('(max-width:760px) and (min-height:481px),(max-aspect-ratio:1/1)');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t), view = (e) => e.getBoundingClientRect(), box = (e) => { const o = view(main), r = view(e); return { left: r.left - o.left, top: r.top - o.top, width: r.width, height: r.height, right: r.right - o.left, bottom: r.bottom - o.top }; };
const mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
/** A scene that fails leaves the water and the lines running. */
const scene = (i, on) => { try { staged(i, on); } catch (e) { console.error(e); } };
let W = 0, H = 0, ratio = 1, at = 0, sea = null, born = 0, last = 0, slow = 0, fine = 1;
const go = (i) => main.scrollTo({ left: clamp(i, 0, END) * main.clientWidth, behavior: still.matches ? 'auto' : 'smooth' });

// The water of each screen: its light, middle and deep colour, how strong the light is, how far down the whale swims. Quiet: the thing in front is what is looked at.
const WATER = [{ c: [[228, 242, 243], [180, 221, 228], [98, 177, 195]], shine: .1, depth: .66 }, { c: [[226, 241, 243], [173, 216, 226], [91, 171, 192]], shine: .1, depth: .6 },
  { c: [[228, 242, 242], [178, 220, 226], [95, 175, 190]], shine: .1, depth: .6 }, { c: [[224, 239, 243], [168, 211, 224], [84, 163, 187]], shine: .1, depth: .55 }, { c: [[224, 240, 243], [166, 212, 223], [84, 165, 187]], shine: .1, depth: .5 }, { c: [[224, 240, 243], [166, 212, 223], [84, 165, 187]], shine: .1, depth: .5 }, { c: [[226, 241, 243], [172, 215, 225], [90, 170, 190]], shine: .1, depth: .5 }];
/** Where the whale is on each screen: its middle, its length, its heading (0: to the left, a quarter turn: up), how much it bends. It shows whole on the first screen only. */
const poses = () => small.matches ? [[W * .5, H * 1.8, H * .5, .1, .3], [-W, H, H * .55, 2.6, -.4], [W * 2, H, H * .6, 1.9, .5], [-W, H, H * .55, 2.6, -.4], [W * .5, H * 1.6, H * .5, .4, -.5], [W * .5, H * 1.6, H * .5, .4, -.5], [W * .5, H * 1.6, H * .5, .4, -.5]]
  : [[W * .2, H * .77, Math.min(W * .27, H * .46), 2.85, .3], [-W * .4, H * .92, W * .5, .3, -.5], [W * 1.4, H * .95, W * .5, .3, .45], [-W * .4, H * .92, W * .5, .3, -.5], [W * .5, H * 1.3, W * .4, .12, -.3], [W * .5, H * .925, W * .4, .12, -.3], [W * .5, H * 1.3, W * .4, .12, -.3]];

const line = ([a, b, c, d], alpha) => { ctx.setTransform(ratio, 0, 0, ratio, 0, 0); ctx.globalAlpha = alpha; ctx.strokeStyle = sea ? '#fff' : '#0b7391'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(...a); ctx.bezierCurveTo(...b, ...c, ...d); ctx.stroke(); };
const curve = ([a, b, c, d], u) => { const v = 1 - u, on = (k) => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]; return [on(0), on(1)]; };
const dot = ([x, y], alpha, glow, core) => { ctx.setTransform(ratio, 0, 0, ratio, 0, 0); for (const [r, o, f] of [[9, .3, glow], [3.4, 1, core]]) { ctx.globalAlpha = alpha * o; ctx.fillStyle = f; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } };
/** The first screen: a thread from each thing down into the app; light runs along them. On a phone the upper three pass through the lower three. */
const things = $$('.src .obj');
function threads(time) {
  const shown = clamp(1 - at * 2) * (still.matches ? 1 : ease(clamp((time - born) / .7))); if (shown <= 0) return;
  const p = box($('#collect .phone')), X = p.left + p.width / 2, Y = p.top - 6, all = things.map((e) => { const r = box(e); return { x: r.left + r.width / 2, y: r.top + r.height / 2, b: r.bottom - 8 }; });
  all.forEach(({ x, y, b }, i) => {
    const low = small.matches && i < 3 && all[i + 3], path = low ? [[x, y], [x, y], [low.x, low.y], [low.x, low.y]] : [[x, b], [x, lerp(b, Y, .8)], [X, lerp(b, Y, .2)], [X, Y]];
    line(path, shown * .85); dot(curve(path, (time * .45 + i * .37) % 1), shown * .9, '#fff', '#fff');
  });
}
/** The third screen: the AI's light takes in light from the things that are asked. */
const bead = (path, u, alpha) => dot(curve(path, u), alpha, '#ffe48f', '#fffbe6');
function gathers(time) {
  const shown = clamp(1 - Math.abs(at - 2) * 2); if (shown <= 0) return; const { orb, up, since: t, from } = gather(), o = box(orb), X = o.left + o.width / 2, Y = o.top + o.height / 2, held = still.matches;
  const grown = held ? 1 : ease(clamp((t - from) / .7)); if (grown > 0) up.forEach((el, i) => {
    const r = box($('.obj', el)), x = r.left + r.width / 2, y = r.bottom, path = [[x, y], [x, lerp(y, Y, .75)], [X, lerp(y, Y, .15)], [X, Y]]; line(path, shown * grown);
    { const u = held ? .5 : (time * .3 + i * .31) % 1; if (u < grown) bead(path, u, shown * grown * Math.min(1, u * 6, (1 - u) * 6)); }
  });
}
/** Each screen after the first plays a short scene once it is reached, then stays; `since` says when it began. */
const since = slides.map(() => 0), play = () => slides.forEach((s, i) => { if (!i || still.matches) { s.classList.remove('wait'); if (i && !since[i]) scene(i, since[i] = 1); return; } const off = Math.abs(at - i); if (off > .95) { if (!s.classList.contains('wait')) scene(i, false); s.classList.add('wait'); } else if (off < .4 && (s.classList.contains('wait') || !since[i])) { s.classList.add('wait'); scene(i, true); since[i] = 1; const start = () => { if (Math.abs(at - i) < .95) s.classList.remove('wait'); }; requestAnimationFrame(() => requestAnimationFrame(start)); setTimeout(start, 500); } });
function frame(ms) {
  if (!born) document.body.classList.toggle('sea', !!sea); const time = still.matches ? 6 : ms / 1000; if (!born) born = time;
  // A device that cannot keep up gets coarser water, not a stuttering page.
  slow = ms - last > 26 ? slow + 1 : 0; last = ms; if (slow > 24) { fine = Math.max(.45, fine * .75); slow = 0; }
  const i = Math.min(END - 1, Math.floor(at)), t = ease(at - i), P = poses(), p = mix(P[i], P[i + 1], t), a = WATER[i], b = WATER[i + 1];
  p[0] += Math.sin(time * .13) * W * .018; p[1] += Math.cos(time * .17) * H * .02; p[3] += Math.sin(time * .11) * .06; p[4] += Math.sin(time * .19) * .15;
  const c = a.c.map((x, n) => mix(x, b.c[n], t)), n = (k) => lerp(a[k], b[k], t); sea?.draw({ w: W, h: H, ratio: fine * Math.min(1, Math.sqrt(1.1e6 / (W * H))), time, a: c[0], b: c[1], c: c[2], whale: p, depth: n('depth'), shine: n('shine') });
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, krill.width, krill.height); threads(time); gathers(time); if (!still.matches) requestAnimationFrame(frame);
}
function moved() {
  at = clamp(main.scrollLeft / main.clientWidth, 0, END); const now = Math.round(at);
  document.body.classList.toggle('last', now === END); tabs.forEach((a, n) => n === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); play(); if (still.matches) frame(0);
}
function sized() { W = main.clientWidth; H = main.clientHeight; ratio = clamp(devicePixelRatio || 1, 1, 2); krill.width = W * ratio; krill.height = H * ratio; placed(); moved(); }

main.addEventListener('scroll', moved, { passive: true });
tabs.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); go(i); history.replaceState(null, '', a.hash); })); $('.top .dl').addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); go(END); history.replaceState(null, '', '#get'); }); $('.next').addEventListener('click', () => go(Math.round(at) + 1));
addEventListener('keydown', (e) => { const d = { ArrowRight: 1, PageDown: 1, ArrowDown: 1, ArrowLeft: -1, PageUp: -1, ArrowUp: -1 }[e.key]; if (d && !e.metaKey && !e.altKey && !e.ctrlKey) { e.preventDefault(); go(Math.round(at) + d); } });
// A mouse wheel only turns one way: one notch, one screen. A trackpad already scrolls sideways by itself.
let rest = 0; main.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return; e.preventDefault(); const now = Date.now(); if (now < rest || Math.abs(e.deltaY) < 8) { if (now < rest) rest = Math.max(rest, now + 120); return; } rest = now + 700; go(Math.round(at) + Math.sign(e.deltaY)); }, { passive: false });

const first = Math.max(0, slides.findIndex((s) => `#${s.id}` === location.hash)); if (first) main.scrollLeft = first * main.clientWidth;
sized(); addEventListener('resize', () => { const i = Math.round(at); sized(); main.scrollLeft = i * main.clientWidth; }); still.addEventListener('change', () => requestAnimationFrame(frame));
// The page shows first, then the sea starts, and the last screen's pictures come after all else.
requestAnimationFrame(() => setTimeout(() => { try { sea = seaOn($('#sea')); } catch (e) { console.error(e); } requestAnimationFrame(frame); }));
addEventListener('load', () => $$('img[loading]').forEach((e) => { e.loading = 'eager'; }));
