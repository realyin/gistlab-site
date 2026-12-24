// The same sea on the other pages: <canvas class="sea" data-water="day|green|night" data-whale="x,y,length,heading,bend">, places as shares of the
// canvas (length as a share of its width); data-small has the whale for a narrow page. data-calm softens the light on the water where a list lies on it.
import { seaOn } from './sea.js?v=676ad18dbb';
const WATER = { day: [[232, 248, 243], [136, 216, 212], [40, 144, 160]], blue: [[220, 244, 246], [112, 198, 216], [24, 112, 156]], green: [[240, 247, 226], [142, 212, 188], [28, 132, 130]], night: [[6, 66, 80], [4, 40, 58], [2, 18, 32]] };
const still = matchMedia('(prefers-reduced-motion:reduce)');
for (const canvas of document.querySelectorAll('canvas.sea')) {
  let sea = null, seen = false, running = false; const { water, whale, small = whale } = canvas.dataset, [a, b, c] = WATER[water], night = +(water === 'night'), calm = 'calm' in canvas.dataset;
  const frame = (ms) => {
    const w = canvas.clientWidth, h = canvas.clientHeight, t = still.matches ? 6 : ms / 1000; running = seen && !still.matches; if (!w) return; const [x, y, length, heading, turn] = (w < 760 ? small : whale).split(',').map(Number);
    sea.draw({ w, h, ratio: Math.min(1, Math.sqrt(9e5 / (w * h))), time: t, a, b, c, night, shine: calm ? .3 : night ? .55 : .75, depth: .16, whale: [(x + Math.sin(t * .13) * .012) * w, (y + Math.cos(t * .17) * .02) * h, length * w, heading + Math.sin(t * .11) * .06, turn + Math.sin(t * .19) * .15] });
    if (running) requestAnimationFrame(frame);
  };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen) return; try { sea ??= seaOn(canvas); } catch (error) { console.error(error); } if (sea && !running) requestAnimationFrame(frame); }, { rootMargin: '100px' }).observe(canvas);
  addEventListener('resize', () => { if (sea && !running) requestAnimationFrame(frame); });
}
