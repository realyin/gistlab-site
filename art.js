// The same sea on the other pages: <canvas class="sea" data-water="day|night" data-whale="x,y,length,heading,bend">, places as shares of the
// canvas (length as a share of its width); data-small has the whale for a narrow page. data-calm softens the light on the water where a list lies on it.
import { seaOn } from './sea.js?v=7926d0788b';
import { playIn } from './play.js?v=7926d0788b';
const WATER = { day: [[240, 250, 246], [158, 225, 220], [70, 166, 180]], glass: [[150, 221, 214], [98, 192, 197], [52, 148, 166]], night: [[6, 66, 80], [4, 40, 58], [2, 18, 32]] };
const still = matchMedia('(prefers-reduced-motion:reduce)');
// The bar lies on the water without an edge, and gets its own ground once the page has moved under it.
const bar = document.querySelector('.top'), over = () => bar.classList.toggle('over', scrollY > 12); addEventListener('scroll', over, { passive: true }); over();
for (const canvas of document.querySelectorAll('canvas.sea')) {
  let sea = null, play = null, seen = false, running = false; const { water, whale, small = whale } = canvas.dataset, [a, b, c] = WATER[water], night = +(water === 'night'), calm = 'calm' in canvas.dataset;
  const frame = (ms) => {
    const w = canvas.clientWidth, h = canvas.clientHeight, t = still.matches ? 6 : ms / 1000; running = seen && !still.matches; if (!w) return; const [x, y, length, heading, turn] = (w < 760 ? small : whale).split(',').map(Number), at = (rest) => play && !still.matches ? play(t, w, h, rest) : rest;
    sea.draw({ w, h, ratio: Math.min(1, Math.sqrt(9e5 / (w * h))), time: t, a, b, c, night, shine: calm ? .24 : .38, depth: .16, whale: at([(x + Math.sin(t * .13) * .012) * w, (y + Math.cos(t * .17) * .02) * h, length * w, heading + Math.sin(t * .11) * .06, turn + Math.sin(t * .19) * .15]) });
    if (running) requestAnimationFrame(frame);
  };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen) return; try { if (!sea && (sea = seaOn(canvas)) && !still.matches && canvas.closest('.end')) play = playIn(canvas.closest('.end')); } catch (error) { console.error(error); } if (sea && !running) requestAnimationFrame(frame); }, { rootMargin: '100px' }).observe(canvas);
  addEventListener('resize', () => { if (sea && !running) requestAnimationFrame(frame); });
}

/** One sheet of water behind several windows: it is cut to their round corners, so no edge of it shows between them. */
for (const sight of document.querySelectorAll('.sight')) {
  const canvas = sight.querySelector('canvas'), wins = [...sight.querySelectorAll('.win')];
  const cut = () => {
    const o = canvas.getBoundingClientRect();
    canvas.style.clipPath = `path("${wins.map((w) => { const b = w.getBoundingClientRect(), r = parseFloat(getComputedStyle(w).borderTopLeftRadius), x = b.left - o.left, y = b.top - o.top;
      return `M${x + r} ${y}h${b.width - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${b.height - 2 * r - 1}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - b.width}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r + 1 - b.height}a${r} ${r} 0 0 1 ${r} ${-r}z`; }).join('')}")`;
    sight.dataset.cut = '';
  };
  new ResizeObserver(cut).observe(sight); cut();
}
