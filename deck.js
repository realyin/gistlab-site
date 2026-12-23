// The home page's four screens. main scrolls sideways; `at` (0 to 3) says where it is, and the water, the whale under it and the words that swim follow from it.
import { seaOn, onWhale } from './sea.js?v=b0b0b58a14';
import { placed, scene as staged, gather } from './scenes.js?v=b0b0b58a14';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const main = $('main'), slides = $$('.slide'), tabs = $$('.dock nav a'), krill = $('#krill'), ctx = krill.getContext('2d'), root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion:reduce)'), small = matchMedia('(max-width:760px) and (min-height:481px),(max-aspect-ratio:1/1)');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t), box = (e) => e.getBoundingClientRect();
const mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
/** A scene that fails leaves the water and the lines running. */
const scene = (i, on) => { try { staged(i, on); } catch (e) { console.error(e); } };
let W = 0, H = 0, ratio = 1, at = 0, sea = null, born = 0, last = 0, slow = 0, fine = 1;
const go = (i) => main.scrollTo({ left: clamp(i, 0, 3) * main.clientWidth, behavior: still.matches ? 'auto' : 'smooth' });

// The water of each screen: its light, middle and deep colour, how strong the light is, how far down the whale swims.
const WATER = [{ c: [[228, 247, 240], [128, 214, 210], [26, 134, 152]], shine: .8, depth: .14, night: 0 }, { c: [[214, 243, 245], [104, 194, 214], [18, 104, 150]], shine: .75, depth: .2, night: 0 },
  { c: [[240, 247, 222], [138, 210, 182], [20, 126, 122]], shine: .8, depth: .2, night: 0 }, { c: [[6, 66, 80], [4, 40, 58], [2, 18, 32]], shine: .55, depth: .22, night: 1 }];
/** Where the whale is on each screen: its middle, its length, its heading (0: to the left, a quarter turn: up), how much it bends. */
const poses = () => small.matches ? [[W * .5, H * .66, H * .62, 1.25, .5], [W * .55, H * .82, H * .55, 2.6, -.4], [W * .78, H * .6, H * .6, 1.9, .5], [W * .5, H * .7, H * .6, 1.2, -.5]]
  : [[W * .58, H * .56, Math.min(W * .62, H * 1.02), 1.12, .55], [W * .24, H * .7, Math.min(W * .56, H * .95), 2.72, -.5], [W * .64, H * .84, Math.min(W * .6, H), 2.98, .45], [W * .66, H * .5, Math.min(W * .62, H * 1.05), 2.3, -.55]];

// The words that swim: each source's own line of text, letter by letter, into the app.
const glyphs = new Map(), glyph = (ch, light) => { const key = ch + light; if (!glyphs.has(key)) { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 48; g.font = `${/[ -~]/.test(ch) ? '34px Charter,"Iowan Old Style",Georgia' : '700 32px "RW Song","Songti TC"'},serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = light ? '#fff' : '#06313a'; g.fillText(ch, 24, 25); glyphs.set(key, c); } return glyphs.get(key); };
const spaced = (text) => { ctx.font = '34px Charter,Georgia,serif'; let x = 0; const letters = [...text].map((ch) => { const w = /[ -~]/.test(ch) ? ctx.measureText(ch).width / 34 + .02 : 1.04; x += w; return [ch, x - w / 2]; }); return { letters, length: x }; };
const lines = $$('.src').map((el, i) => ({ el: $('.obj', el), ...spaced(el.dataset.text), pace: .85 + (i * 7 % 5) * .09 }));
const put = (ch, x, y, size, angle, alpha, light) => { const c = Math.cos(angle) * ratio, s = Math.sin(angle) * ratio, k = size * 1.4; ctx.setTransform(c, s, -s, c, x * ratio, y * ratio); ctx.globalAlpha = alpha; ctx.drawImage(glyph(ch, light), -k / 2, -k / 2, k, k); };
const line = ([a, b, c, d], alpha) => { ctx.setTransform(ratio, 0, 0, ratio, 0, 0); ctx.globalAlpha = alpha; ctx.strokeStyle = sea ? '#fff' : '#2f8f96'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(...a); ctx.bezierCurveTo(...b, ...c, ...d); ctx.stroke(); };
/** Letters swim along a curve from its first point to its last, as far as `grown`. */
function swim([a, b, c, e], { letters, length }, { size, from, grown, alpha, pose }) {
  const total = Math.hypot(e[0] - a[0], (e[1] - a[1]) * 1.08) / size; for (let turn = Math.floor((from - total) / length) - 1; turn * length < total; turn++) for (const [ch, o] of letters) {
    const d = from + o + turn * length; if (d < 0 || d > total || ch === ' ') continue; const u = d / total; if (u > grown) continue; const v = 1 - u, B = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u];
    const x = B[0] * a[0] + B[1] * b[0] + B[2] * c[0] + B[3] * e[0], y = B[0] * a[1] + B[1] * b[1] + B[2] * c[1] + B[3] * e[1], tx = v * v * (b[0] - a[0]) + 2 * v * u * (c[0] - b[0]) + u * u * (e[0] - c[0]), ty = v * v * (b[1] - a[1]) + 2 * v * u * (c[1] - b[1]) + u * u * (e[1] - c[1]);
    put(ch, x, y - 9, size, Math.atan2(ty, tx), alpha * clamp(v * 10), sea && onWhale(x, y - 9, pose) ? 1 : 0);
  }
}
function streams(pose, time) {
  const shown = clamp(1 - at * 2); if (shown <= 0) return; const p = box($('#collect .phone')), down = small.matches, size = down ? Math.max(10, H * .0145) : clamp(H * .02, 12, 17), grown = still.matches ? 1 : ease(clamp((time - born) / 2.6));
  lines.forEach((words, i) => {
    const r = box(words.el), x0 = r.left + r.width / 2, y0 = r.top + r.height / 2, x3 = down ? lerp(p.left, p.right, .2 + .6 * (i % 4) / 3) : p.left + 14, y3 = down ? p.top + 14 : lerp(p.top, p.bottom, .16 + .68 * (Math.floor(i / 4) * 4 + 3 - i % 4) / 11), sway = Math.sin(time * .5 + i) * 7;
    const path = [[x0, y0], down ? [x0 + sway, lerp(y0, y3, .6)] : [lerp(x0, x3, .45), y0 + sway], down ? [x3, lerp(y0, y3, .6)] : [lerp(x0, x3, .6), y3 + sway], [x3, y3]]; line(path, shown * .8 * grown);
    // Four sources speak at a time, so that each line can be read.
    const speaks = still.matches ? (i % 3 ? 0 : 1) : ease(clamp(Math.sin((time - born) * .42 + 1.2 - (i % 3) * 2.094) * 2.4)); if (speaks) swim(path, words, { size, from: time * words.pace * 2.1, grown, alpha: shown * speaks, pose });
  });
}
/** The third screen: the AI's light first touches every saved thing, then takes in light from the ones that are asked. */
const bead = ([a, b, c, d], u, alpha) => { const v = 1 - u, on = (k) => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k], x = on(0), y = on(1); ctx.setTransform(ratio, 0, 0, ratio, 0, 0); for (const [r, o, f] of [[9, .3, '#ffe48f'], [3.4, 1, '#fffbe6']]) { ctx.globalAlpha = alpha * o; ctx.fillStyle = f; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } };
function gathers(pose, time) {
  const shown = clamp(1 - Math.abs(at - 2) * 2); if (shown <= 0) return; const { orb, all, up, since: t, from } = gather(), o = box(orb), X = o.left + o.width / 2, Y = o.top + o.height / 2, held = still.matches;
  const mid = (el) => { const r = box($('.obj', el)); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const touch = held ? 0 : ease(clamp((t - .5) / .5)) * (1 - clamp((from - .7 - t) < 0 ? (t - from + .7) / .4 : 0)); if (touch > 0) for (const el of all) { const [x, y] = mid(el); line([[X, Y], [lerp(X, x, .4), Y], [x, lerp(Y, y, .6)], [x, y]], shown * touch * .9); }
  const grown = held ? 1 : ease(clamp((t - from) / 1.1)); if (grown > 0) up.forEach((el, i) => {
    const r = box($('.obj', el)), x = r.left + r.width / 2, y = r.bottom - 8, sway = held ? 0 : Math.sin(time * .5 + i * 2) * 5, turn = y + Math.min(H * .09, (Y - y) * .5), path = [[x, y], [x, turn + sway], [X, y + H * .012 + sway], [X, Y]]; line(path, shown * grown * .9);
    { const u = held ? .5 : (time * .3 + i * .31) % 1; if (u < grown) bead(path, u, shown * grown * Math.min(1, u * 6, (1 - u) * 6)); }
  });
}
/** Each screen after the first plays a short scene once it is reached, then stays; `since` says when it began. */
const since = [0, 0, 0, 0], play = () => slides.forEach((s, i) => { if (!i || still.matches) { s.classList.remove('wait'); if (i && !since[i]) scene(i, since[i] = 1); return; } const off = Math.abs(at - i); if (off > .95) { if (!s.classList.contains('wait')) scene(i, false); s.classList.add('wait'); } else if (off < .4 && (s.classList.contains('wait') || !since[i])) { s.classList.add('wait'); scene(i, true); since[i] = 1; const start = () => { if (Math.abs(at - i) < .95) s.classList.remove('wait'); }; requestAnimationFrame(() => requestAnimationFrame(start)); setTimeout(start, 500); } });
function frame(ms) {
  if (!born) document.body.classList.toggle('sea', !!sea); const time = still.matches ? 6 : ms / 1000; if (!born) born = time;
  // A device that cannot keep up gets coarser water, not a stuttering page.
  slow = ms - last > 26 ? slow + 1 : 0; last = ms; if (slow > 24) { fine = Math.max(.45, fine * .75); slow = 0; }
  const i = Math.min(2, Math.floor(at)), t = ease(at - i), P = poses(), p = mix(P[i], P[i + 1], t), a = WATER[i], b = WATER[i + 1];
  p[0] += Math.sin(time * .13) * W * .018; p[1] += Math.cos(time * .17) * H * .02; p[3] += Math.sin(time * .11) * .06; p[4] += Math.sin(time * .19) * .15;
  const c = a.c.map((x, n) => mix(x, b.c[n], t)), n = (k) => lerp(a[k], b[k], t); sea?.draw({ w: W, h: H, ratio: fine * Math.min(1, Math.sqrt(1.1e6 / (W * H))), time, a: c[0], b: c[1], c: c[2], whale: p, depth: n('depth'), shine: n('shine'), night: n('night') });
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, krill.width, krill.height); streams(p, time); gathers(p, time); if (!still.matches) requestAnimationFrame(frame);
}
function moved() {
  at = clamp(main.scrollLeft / main.clientWidth, 0, 3); const now = Math.round(at); document.body.classList.toggle('under', at > 2.5);
  tabs.forEach((a, n) => n === now ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); play(); if (still.matches) frame(0);
}
function sized() { W = innerWidth; H = innerHeight; ratio = clamp(devicePixelRatio || 1, 1, 2); krill.width = W * ratio; krill.height = H * ratio; placed(); moved(); }

main.addEventListener('scroll', moved, { passive: true });
tabs.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); go(i); history.replaceState(null, '', a.hash); })); $('.next').addEventListener('click', () => go(Math.round(at) + 1));
addEventListener('keydown', (e) => { const d = { ArrowRight: 1, PageDown: 1, ArrowDown: 1, ArrowLeft: -1, PageUp: -1, ArrowUp: -1 }[e.key]; if (d && !e.metaKey && !e.altKey && !e.ctrlKey) { e.preventDefault(); go(Math.round(at) + d); } });
if (!still.matches) addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; root.style.setProperty('--px', (e.clientX / W * 2 - 1).toFixed(2)); root.style.setProperty('--py', (e.clientY / H * 2 - 1).toFixed(2)); }, { passive: true });
// A mouse wheel only turns one way: one notch, one screen. A trackpad already scrolls sideways by itself.
let rest = 0; main.addEventListener('wheel', (e) => { if (Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return; e.preventDefault(); const now = Date.now(); if (now < rest || Math.abs(e.deltaY) < 8) { if (now < rest) rest = Math.max(rest, now + 120); return; } rest = now + 700; go(Math.round(at) + Math.sign(e.deltaY)); }, { passive: false });

const first = Math.max(0, slides.findIndex((s) => `#${s.id}` === location.hash)); if (first) main.scrollLeft = first * main.clientWidth;
sized(); addEventListener('resize', () => { const i = Math.round(at); sized(); main.scrollLeft = i * main.clientWidth; }); still.addEventListener('change', () => requestAnimationFrame(frame));
document.fonts.load('700 40px "RW Song"', '散').finally(() => { glyphs.clear(); try { sea = seaOn($('#sea')); } catch (e) { console.error(e); } requestAnimationFrame(frame); });
