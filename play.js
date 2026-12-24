// The whale at the foot of a page can be fed: a tap on the water drops one thing to read, and it swims over and swallows it. It grows a little
// with each; after all six kinds it turns once for joy. With a mouse it also follows the pointer. Nothing can be lost, and nothing has to be won.
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), TAU = Math.PI * 2;
// The six things of the home page, in the same lines: web page, book, video, newsletter, highlight, podcast.
const KINDS = ['M3.5 12a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0-17 0M3.5 12h17M12 3.5c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17', 'M12 6.5C9.5 5 6.5 4.8 3.5 5.3v12.500c3-.5 6-.3 8.500 1.200 2.500-1.500 5.500-1.700 8.500-1.200V5.300c-3-.5-6-.3-8.500 1.200zM12 6.500V19',
  'M8 5.500l11 6.500-11 6.500z', 'M6 5.500h12a2.500 2.500 0 0 1 2.500 2.500v8a2.500 2.500 0 0 1-2.500 2.500H6A2.500 2.500 0 0 1 3.500 16V8A2.500 2.500 0 0 1 6 5.500zM4.500 7.500l7.500 5.500 7.500-5.500', 'M14.500 4.500l5 5L11 18H6v-5zM12 7l5 5M4 21.500h16', 'M4 10.500v3M8 7v10M12 4v16M16 8v8M20 10.500v3'];
const INK = ['#24707c', '#24707c', '#e8654a', '#24707c', '#d9960f', '#24707c'];

/** What the button says: at first, after n, all six eaten, and the same three in few words for a narrow page. */
const SAY = {
  zh: ['點水面，餵牠一篇', (n) => `餵了 ${n} 篇，再來一篇`, '六種都吃到了！', '餵牠一篇', (n) => `餵了 ${n} 篇`, '全吃到了！'],
  'zh-CN': ['点水面，喂它一篇', (n) => `喂了 ${n} 篇，再来一篇`, '六种都吃到了！', '喂它一篇', (n) => `喂了 ${n} 篇`, '全吃到了！'],
  en: ['Tap the water to feed it', (n) => `${n} eaten. One more?`, 'It has tried all six!', 'Feed it', (n) => `${n} eaten`, 'All six!'],
  ja: ['水面をタップして、一本あげる', (n) => `${n} 本食べた。もう一本？`, '6 種類、全部食べた！', '一本あげる', (n) => `${n} 本食べた`, '全部食べた！'],
  ko: ['물을 눌러 글을 먹여 주세요', (n) => `${n}개 먹었어요. 하나 더?`, '여섯 가지를 다 먹었어요!', '먹이 주기', (n) => `${n}개 먹었어요`, '다 먹었어요!'],
}, words = SAY[document.documentElement.lang] ?? SAY.zh;

/** The game in `host`, the box that holds the sea. step(): where the whale is now, given where it rests: [x, y, length, heading, bend]. */
export function playIn(host) {
  const top = document.createElement('canvas'), g = top.getContext('2d'), feed = document.createElement('button'), icons = KINDS.map((d) => new Path2D(d));
  top.className = 'sea'; top.setAttribute('aria-hidden', 'true'); host.querySelector('canvas').after(top);
  feed.type = 'button'; feed.className = 'feed'; feed.textContent = words[0]; host.append(feed); host.classList.add('fed');
  let w = 0, h = 0, size = 48, last = 0, now = 0, whale = null, pointer = null, eaten = 0, dropped = 0, grown = 0, joy = 0, shown = '', news = 0; const food = [], bubbles = [], rings = [];

  const drop = (x, y) => { if (!w || food.length > 7) return; food.push({ x: clamp(x, size, w - size), y: clamp(y, size, h - size), kind: dropped++ % 6, born: now, gone: 0, lean: (dropped % 3 - 1) * .12 }); rings.push({ x, y, born: now }); };
  const puff = (x, y, n) => { for (let i = 0; i < n; i++) bubbles.push({ x: x + (Math.random() - .5) * size, y: y + (Math.random() - .5) * size * .6, r: 1.500 + Math.random() * 4.500, born: now + i * .03, life: 1 + Math.random() * 1.200, drift: (Math.random() - .5) * 26 }); };
  // On a narrow page the words are fewer: the button stands beside the download badge.
  const say = () => { const tiny = w < 340, few = w < 600; feed.textContent = now < news ? words[tiny ? 5 : 2] : eaten ? words[few ? 4 : 1](eaten) : words[tiny ? 3 : 0]; };
  const point = (e) => { const r = host.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  host.addEventListener('click', (e) => { if (!e.target.closest('a,button')) drop(...point(e)); });
  feed.addEventListener('click', () => { const a = Math.random() * TAU; drop(w * (.55 + Math.cos(a) * .3), h * (.4 + Math.sin(a) * .25)); });
  host.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') pointer = e.target.closest('a,button') ? null : point(e); }); host.addEventListener('pointerleave', () => { pointer = null; });
  // The first one falls in by itself once the water is well in view, so that everybody sees what happens.
  new IntersectionObserver(([e], watch) => { if (!e.isIntersecting) return; watch.disconnect(); setTimeout(() => { if (!dropped) drop(w * .5, h * .3); }, 900); }, { threshold: .6 }).observe(host);

  function swim(dt, rest) {
    const [hx, hy, len, hh] = rest; whale ??= { x: hx, y: hy, a: hh, v: 0, spin: 0, bend: rest[4] }; const L = len * (1 + grown), meal = food.find((f) => !f.gone), to = meal ? [meal.x, meal.y] : pointer ?? [hx, hy];
    const dx = to[0] - whale.x, dy = to[1] - whale.y, far = Math.hypot(dx, dy), near = meal ? 0 : pointer ? L * .4 : L * .05, going = far > near;
    // Heading 0 is to the left, a quarter turn is up (sea.js).
    const off = going ? wrap(Math.atan2(-dy, -dx) - whale.a) : pointer ? 0 : wrap(hh - whale.a), ahead = Math.max(.12, Math.cos(off));
    const pace = joy > 0 ? L * .35 : going ? (meal ? Math.max(260, L * 1.050) : Math.min(L * .6, (far - near) * 1.300)) * ahead : 0, spin = joy > 0 ? TAU / 1.700 : clamp(off * 2.600, -2.400, 2.400) * (going || Math.abs(off) > .04 ? 1 : 0) * (meal ? 1 : .6);
    joy = Math.max(0, joy - dt); whale.v += (pace - whale.v) * clamp(dt * 2.600); whale.spin += (spin - whale.spin) * clamp(dt * 5); whale.a += whale.spin * dt; whale.x += -Math.cos(whale.a) * whale.v * dt; whale.y += -Math.sin(whale.a) * whale.v * dt;
    const calm = clamp(1 - whale.v / (L * .3)) * clamp(1 - Math.abs(whale.spin)); whale.bend += (clamp(-whale.spin * .55, -1.100, 1.100) + rest[4] * calm - whale.bend) * clamp(dt * 3); const mouth = L * .43;
    // What reaches the head is swallowed; what lies beside the whale for long is let in from further back, so that it never circles.
    const fx = -Math.cos(whale.a), fy = -Math.sin(whale.a); for (const f of food) { if (f.gone) { const pull = clamp(dt * 14); f.x += (whale.x + fx * mouth - f.x) * pull; f.y += (whale.y + fy * mouth - f.y) * pull; } if (f.gone || now - f.born < .35) continue; const px = f.x - whale.x, py = f.y - whale.y, along = px * fx + py * fy, side = Math.abs(px * fy - py * fx);
      if (along > L * (now - f.born > 5 ? 0 : .27) && along < L * .5 + size * .4 && side < L * .07 + size * .4) { f.gone = now; eaten++; puff(f.x, f.y, 9); if (eaten % 6 === 0) { joy = 1.700; news = now + 3.500; puff(whale.x, whale.y, 40); } } }
    grown += (Math.min(eaten, 12) * .015 - grown) * clamp(dt * 1.500); return [whale.x, whale.y, L, whale.a, whale.bend];
  }

  function paint() {
    const ratio = Math.min(2, devicePixelRatio || 1), W = Math.round(w * ratio), H = Math.round(h * ratio); if (top.width !== W || top.height !== H) { top.width = W; top.height = H; } g.setTransform(ratio, 0, 0, ratio, 0, 0); g.clearRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round';
    for (const r of rings) for (const late of [0, .22]) { const t = (now - r.born - late) / 1.300; if (t <= 0 || t >= 1) continue; g.globalAlpha = (1 - t) ** 2 * .55; g.strokeStyle = '#d8f6f2'; g.lineWidth = 1.500; g.beginPath(); g.arc(r.x, r.y, 8 + t * 62, 0, TAU); g.stroke(); }
    for (const b of bubbles) { const t = (now - b.born) / b.life; if (t <= 0 || t >= 1) continue; g.globalAlpha = Math.sin(t * Math.PI) * .7; g.strokeStyle = '#d8f6f2'; g.lineWidth = 1.200; g.beginPath(); g.arc(b.x + b.drift * t, b.y - 70 * t, b.r * (.7 + t * .5), 0, TAU); g.stroke(); }
    for (const f of food) { const age = now - f.born, back = Math.min(1, age / .4), pop = f.gone ? 1 - clamp((now - f.gone) / .22) : 1 - (1 - back) ** 3; if (pop <= 0) continue;
      g.save(); g.globalAlpha = pop; g.translate(f.x, f.y + Math.sin(age * 1.700) * 4); g.rotate(f.lean + Math.sin(age * 1.200) * .06); g.scale(pop, pop); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(-size / 2, -size / 2, size, size, size * .27); g.fill();
      const k = size * .52 / 24; g.scale(k, k); g.translate(-12, -12); g.lineWidth = 1.800; g.strokeStyle = g.fillStyle = INK[f.kind]; if (f.kind === 2) g.fill(icons[2]); g.stroke(icons[f.kind]); g.restore(); }
    g.globalAlpha = 1;
  }

  return (time, width, height, rest) => {
    const dt = clamp(time - (last || time), 0, .05); last = time; now += dt; if (w && w !== width) whale = null; w = width; h = height; size = w < 760 ? 44 : 52; const pose = swim(dt, rest);
    for (const [list, done] of [[food, (f) => f.gone && now - f.gone > .3], [bubbles, (b) => now - b.born > b.life], [rings, (r) => now - r.born > 1.600]]) for (let i = list.length; i--;) if (done(list[i])) list.splice(i, 1);
    paint(); const state = `${eaten} ${now < news} ${w}`; if (state !== shown) { shown = state; say(); } return pose;
  };
}
