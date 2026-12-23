// The home page's four screens. main scrolls sideways; `at` (0 to 3) says where it is, and the water, the whale under it and the words that swim follow from it.
import { seaOn, onWhale } from './sea.js';
import { placed, scene } from './scenes.js';
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const main = $('main'), slides = $$('.slide'), tabs = $$('.dock nav a'), krill = $('#krill'), ctx = krill.getContext('2d'), root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion:reduce)'), small = matchMedia('(max-width:760px) and (min-height:481px),(max-aspect-ratio:1/1)');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t), box = (e) => e.getBoundingClientRect();
const mix = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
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
const lines = $$('.src').map((el, i) => { ctx.font = '34px Charter,Georgia,serif'; let x = 0; const letters = [...el.dataset.text].map((ch) => { const w = /[ -~]/.test(ch) ? ctx.measureText(ch).width / 34 + .02 : 1.04; x += w; return [ch, x - w / 2]; }); return { el: $('.obj', el), letters, length: x, pace: .85 + (i * 7 % 5) * .09 }; });
const put = (ch, x, y, size, angle, alpha, light) => { const c = Math.cos(angle) * ratio, s = Math.sin(angle) * ratio, k = size * 1.4; ctx.setTransform(c, s, -s, c, x * ratio, y * ratio); ctx.globalAlpha = alpha; ctx.drawImage(glyph(ch, light), -k / 2, -k / 2, k, k); };
function streams(pose, time) {
  const shown = clamp(1 - at * 2); if (shown <= 0) return; const p = box($('#collect .phone')), down = small.matches, size = down ? Math.max(10, H * .0145) : clamp(H * .02, 12, 17), grown = still.matches ? 1 : ease(clamp((time - born) / 2.6));
  lines.forEach(({ el, letters, length, pace }, i) => {
    const r = box(el), x0 = r.left + r.width / 2, y0 = r.top + r.height / 2, x3 = down ? lerp(p.left, p.right, .2 + .6 * (i % 4) / 3) : p.left + 14, y3 = down ? p.top + 14 : lerp(p.top, p.bottom, .16 + .68 * (Math.floor(i / 4) * 4 + 3 - i % 4) / 11), sway = Math.sin(time * .5 + i) * 7;
    const c1 = down ? [x0 + sway, lerp(y0, y3, .6)] : [lerp(x0, x3, .45), y0 + sway], c2 = down ? [x3, lerp(y0, y3, .6)] : [lerp(x0, x3, .6), y3 + sway];
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0); ctx.globalAlpha = shown * .8 * grown; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(...c1, ...c2, x3, y3); ctx.stroke();
    // Four sources speak at a time, so that each line can be read.
    const speaks = still.matches ? (i % 3 ? 0 : 1) : ease(clamp(Math.sin((time - born) * .42 + 1.2 - (i % 3) * 2.094) * 2.4)); if (!speaks) return;
    const L = Math.hypot(x3 - x0, (y3 - y0) * 1.08), from = time * pace * 2.1, total = L / size; for (let turn = Math.floor((from - total) / length) - 1; turn * length < total; turn++) for (const [ch, o] of letters) {
      const d = from + o + turn * length; if (d < 0 || d > total || ch === ' ') continue; const u = d / total; if (u > grown) continue; const v = 1 - u, B = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u];
      const x = B[0] * x0 + B[1] * c1[0] + B[2] * c2[0] + B[3] * x3, y = B[0] * y0 + B[1] * c1[1] + B[2] * c2[1] + B[3] * y3, tx = v * v * (c1[0] - x0) + 2 * v * u * (c2[0] - c1[0]) + u * u * (x3 - c2[0]), ty = v * v * (c1[1] - y0) + 2 * v * u * (c2[1] - c1[1]) + u * u * (y3 - c2[1]);
      put(ch, x, y - 9, size, Math.atan2(ty, tx), shown * speaks * clamp(v * 10), onWhale(x, y - 9, pose) ? 1 : 0);
    } });
}
/** Each screen after the first plays a short scene once it is reached, then stays; `since` says when it began. */
const since = [0, 0, 0, 0], play = () => slides.forEach((s, i) => { if (!i || still.matches) { s.classList.remove('wait'); if (i && !since[i]) scene(i, since[i] = 1, true); return; } const off = Math.abs(at - i); if (off > .95) { if (!s.classList.contains('wait')) scene(i, false); s.classList.add('wait'); } else if (off < .4 && (s.classList.contains('wait') || !since[i])) { s.classList.add('wait'); scene(i, true); since[i] = 1; requestAnimationFrame(() => requestAnimationFrame(() => { if (Math.abs(at - i) < .95) s.classList.remove('wait'); })); } });
function frame(ms) {
  if (!sea) return; const time = still.matches ? 6 : ms / 1000; if (!born) born = time;
  // A device that cannot keep up gets coarser water, not a stuttering page.
  slow = ms - last > 26 ? slow + 1 : 0; last = ms; if (slow > 24) { fine = Math.max(.45, fine * .75); slow = 0; }
  const i = Math.min(2, Math.floor(at)), t = ease(at - i), P = poses(), p = mix(P[i], P[i + 1], t), a = WATER[i], b = WATER[i + 1];
  p[0] += Math.sin(time * .13) * W * .018; p[1] += Math.cos(time * .17) * H * .02; p[3] += Math.sin(time * .11) * .06; p[4] += Math.sin(time * .19) * .15;
  const c = a.c.map((x, n) => mix(x, b.c[n], t)), n = (k) => lerp(a[k], b[k], t); sea.draw({ w: W, h: H, ratio: fine * Math.min(1, Math.sqrt(1.1e6 / (W * H))), time, a: c[0], b: c[1], c: c[2], whale: p, depth: n('depth'), shine: n('shine'), night: n('night') });
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, krill.width, krill.height); streams(p, time); if (!still.matches) requestAnimationFrame(frame);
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
document.fonts.load('700 40px "RW Song"', '散').finally(() => { glyphs.clear(); try { sea = seaOn($('#sea')); if (sea) document.body.classList.add('sea'); } catch (e) { console.error(e); } requestAnimationFrame(frame); });
