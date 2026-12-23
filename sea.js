// The sea seen from above, with a whale passing under the surface. Everything is drawn live: the whale as a shape on a small canvas
// (it bends, its fins row, its tail beats), then a shader lays water, light and depth over it.
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const curve = (keys) => (t) => { let i = 1; while (i < keys.length - 1 && keys[i][0] < t) i++; const p = (k) => keys[clamp(k, 0, keys.length - 1)], [a, b] = [p(i - 1), p(i)], h = b[0] - a[0], u = clamp((t - a[0]) / h);
  const m = (k) => { const l = p(k - 1), r = p(k + 1); return (r[1] - l[1]) / (r[0] - l[0] || 1) * h; }, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * m(i - 1) + (3 * u2 - 2 * u3) * b[1] + (u3 - u2) * m(i); };
// Half the body's width from the snout (0) to the root of the tail (1), as shares of its length.
const half = curve([[0, .012], [.015, .03], [.05, .05], [.11, .067], [.19, .083], [.28, .095], [.37, .097], [.47, .087], [.58, .067], [.7, .044], [.81, .026], [.91, .0145], [1, .012]]);

const TW = 1024, TH = 640, LEN = 720, X0 = 120;
function paintWhale(g, time, turn) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, TW, TH); g.translate(X0, TH / 2);
  const beat = time * 1.15, spine = (s) => { const k = Math.max(0, s - .25); return [s * LEN, LEN * (turn * (s - .3) ** 2 * .5 + Math.sin(s * 3 - time * .55) * .012 * k * 3)]; };
  const at = (s, off) => { const [x, y] = spine(s), [x2, y2] = spine(s + .004), a = Math.atan2(y2 - y, x2 - x); return [x - Math.sin(a) * off, y + Math.cos(a) * off, a]; };
  const smooth = (pts) => { g.beginPath(); const n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; g.moveTo(...mid(pts[n - 1], pts[0])); for (let i = 0; i < n; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], ...mid(pts[i], pts[(i + 1) % n])); g.closePath(); };
  // Fins: a third of the body long, pale, with a scalloped front edge.
  for (const side of [1, -1]) {
    const [rx, ry, ra] = at(.3, side * LEN * .07), row = Math.sin(time * .5 + (side > 0 ? 0 : .5)), sweep = .98 + row * .13, pts = [], N = 22, L = LEN * .31;
    const rib = (u) => { const a = sweep - u * .28 + u * u * .42, x = Math.sin(a) * L * u, y = Math.cos(a) * L * u, w = LEN * .036 * (1 - .5 * u) * Math.sqrt(clamp(1.02 - u ** 6)) * (u < .12 ? .8 + u * 1.7 : 1); return [x, y, a, w]; };
    for (let i = 0; i <= N; i++) { const u = i / N, [x, y, a, w] = rib(u), bump = 1 + .1 * Math.sin(u * 40) * (u > .1 ? 1 : 0); pts.push([x - Math.cos(a) * w * bump * .8, y + Math.sin(a) * w * bump * .8]); }
    for (let i = N; i >= 0; i--) { const [x, y, a, w] = rib(i / N); pts.push([x + Math.cos(a) * w, y - Math.sin(a) * w]); }
    g.save(); g.translate(rx, ry); g.rotate(ra); g.scale(1, side); smooth(pts); const f = g.createLinearGradient(0, 0, Math.sin(sweep) * L, Math.cos(sweep) * L); f.addColorStop(0, '#3d6670'); f.addColorStop(.3, '#8fb9bd'); f.addColorStop(1, '#d9efee'); g.fillStyle = f; g.fill(); g.restore();
  }
  // The tail: it beats up and down, so from above it grows shorter and longer, and catches the light.
  { const [x, y, a] = at(.985, 0), lift = Math.sin(beat), S = LEN * .165, C = LEN * (.105 + lift * .022); g.save(); g.translate(x, y); g.rotate(a);
    const wing = [[-.35, .02], [-.05, .055], [.08, .12], [.22, .42], [.5, .78], [.92, 1.02], [1.02, 1], [1, .86], [.93, .62], [.98, .36], [.93, .12], [.76, 0]], pts = [...wing.map(([p, q]) => [p * C, q * S]), ...wing.slice(0, -1).reverse().map(([p, q]) => [p * C, -q * S])];
    smooth(pts); const f = g.createLinearGradient(-.1 * C, 0, C, 0); f.addColorStop(0, '#1b414c'); f.addColorStop(1, lift > 0 ? '#2b5560' : '#234a55'); g.fillStyle = f; g.fill(); g.restore(); }
  // The body, in layers from its edge to its back, so that it is round.
  const N = 60, K = 9; for (let k = 0; k < K; k++) {
    const t = k / (K - 1), w = 1 - t * .86, lean = -t * .16, pts = [], from = t * .05, to = 1 - t * .06;
    for (let i = 0; i <= N; i++) { const s = lerp(from, to, i / N), [x, y] = at(s, LEN * half(s) * (w + lean)); pts.push([x, y]); }
    for (let i = N; i >= 0; i--) { const s = lerp(from, to, i / N), [x, y] = at(s, -LEN * half(s) * (w - lean)); pts.push([x, y]); }
    smooth(pts); g.fillStyle = `rgb(${lerp(46, 13, Math.min(1, t * 1.7)) + (t > .75 ? (t - .75) * 70 : 0)},${lerp(92, 41, Math.min(1, t * 1.7)) + (t > .75 ? (t - .75) * 90 : 0)},${lerp(104, 52, Math.min(1, t * 1.7)) + (t > .75 ? (t - .75) * 90 : 0)})`; g.fill();
  }
  // The splashguard and blowholes, knobs on the head, the small fin far back.
  g.lineCap = 'round'; g.strokeStyle = 'rgba(120,165,172,.5)'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 12; i++) g.lineTo(...at(.02 + i * .012, 0).slice(0, 2)); g.stroke();
  g.strokeStyle = 'rgba(4,18,24,.9)'; g.lineWidth = 3.4; for (const e of [1, -1]) { g.beginPath(); g.moveTo(...at(.172, e * 3).slice(0, 2)); g.lineTo(...at(.194, e * 7).slice(0, 2)); g.stroke(); }
  g.fillStyle = 'rgba(130,175,180,.55)'; for (const e of [1, -1]) for (let i = 0; i < 9; i++) { const s = .025 + i * .017, [x, y] = at(s, e * LEN * half(s) * (.62 + (i % 2) * .16)); g.beginPath(); g.arc(x, y, 2.3, 0, 7); g.fill(); }
  { const pts = [at(.645, 0), at(.668, -5), at(.7, -3), at(.708, 0), at(.7, 3), at(.668, 5)]; smooth(pts); g.fillStyle = '#4c7a83'; g.fill(); }
}

const VS = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0,1);}`;
const FS = `#version 300 es
precision highp float;uniform vec2 size;uniform float time,scale,depth,shine,night;uniform vec4 pose;uniform vec3 A,B,C;uniform vec2 sun;uniform sampler2D whale;out vec4 o;
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i).x,h2(i+vec2(1,0)).x,f.x),mix(h2(i+vec2(0,1)).x,h2(i+vec2(1,1)).x,f.x),f.y);}
// Light gathered by waves: the thin bright seams between moving cells.
float net(vec2 p,float t){vec2 n=floor(p),f=fract(p);float a=8.,b=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),c=h2(n+g);c=.5+.42*sin(t+6.2831*c);float d=length(g+c-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
void main(){vec2 f=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y),u=f/size;vec2 q=f/scale;
vec2 w=vec2(noise(q*2.2+time*.13),noise(q*2.2+7.-time*.11))-.5;vec2 w2=vec2(noise(q*6.+time*.3),noise(q*6.+9.-time*.27))-.5;
float n1=net(q*4.6+w*2.4+w2*.6+time*.03,time*.55),n2=net(q*7.3+w*3.+w2*.9-time*.04,time*.7+2.);
float seam=pow(1.-smoothstep(0.,.62,n1),3.2)*.62+pow(1.-smoothstep(0.,.55,n2),3.4)*.42;
float glow=exp(-dot((u-sun)*vec2(size.x/size.y,1.),(u-sun)*vec2(size.x/size.y,1.))*1.5);
float d=clamp(u.x*.42+u.y*.62+(noise(q*.9+time*.02)-.5)*.5,0.,1.);
vec3 c=mix(A,B,smoothstep(0.,.55,d));c=mix(c,C,smoothstep(.45,1.1,d));c+=glow*mix(vec3(.05,.045,.02),vec3(.02,.10,.11),night);
// The whale, bent a little by the surface; its shadow lies deeper.
vec2 v=f-pose.xy;float ca=cos(pose.w),sa=sin(pose.w);v=vec2(ca*v.x+sa*v.y,-sa*v.x+ca*v.y);v+=(w*1.2+w2*.5)*pose.z*.035;vec2 uv=vec2(v.x/pose.z*(720./1024.)+.47,v.y/pose.z*(720./640.)+.5);
vec2 sh=uv+vec2(-.02,-.075);float s=0.;if(sh.x>0.&&sh.x<1.&&sh.y>0.&&sh.y<1.)s=textureLod(whale,sh,4.6).a;c=mix(c,C*.62,s*.33*(1.-depth));
if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){float l=1.+depth*3.2;vec4 t=textureLod(whale,uv,l);t.rgb/=max(t.a,.001);vec3 body=mix(t.rgb,mix(C,B,.25)*(.45+t.g*.9),.38+depth*.5);body+=vec3(.55,.8,.78)*seam*(.16+t.g*.35)*shine;c=mix(c,body,t.a*(1.-depth*.62));}
c+=seam*shine*mix(vec3(.26,.27,.24),vec3(.05,.17,.18),night)*(1.-.55*u.y*(1.-night))*(.35+.65*noise(q*1.3-time*.05));
c+=(h2(f+fract(time)).x-.5)*.012;o=vec4(c,1);}`;

/** Water on `canvas`. draw(): colours a, b, c from the light to the deep corner, and the whale's middle, length and heading on the page. */
export function seaOn(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false }); if (!gl) return null;
  const shader = (type, text) => { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, shader(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, shader(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  const U = (n) => gl.getUniformLocation(pr, n), at = Object.fromEntries(['size', 'time', 'scale', 'depth', 'shine', 'night', 'pose', 'A', 'B', 'C', 'sun'].map((n) => [n, U(n)]));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const p = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const skin = document.createElement('canvas'); skin.width = TW; skin.height = TH; const g = skin.getContext('2d');
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  return { draw({ w, h, ratio = 1, time, a, b, c, sun = [.1, 0], whale: [x, y, length, heading, turn = 0], depth = .2, shine = 1, night = 0 }) {
    const W = Math.round(w * ratio), H = Math.round(h * ratio); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } gl.viewport(0, 0, W, H);
    paintWhale(g, time, turn); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, skin); gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform2f(at.size, W, H); gl.uniform1f(at.scale, Math.max(520, Math.min(w, h * 1.6)) * .62 * ratio); for (const [k, v] of Object.entries({ time, depth, shine, night })) gl.uniform1f(at[k], v);
    gl.uniform4f(at.pose, x * ratio, y * ratio, length * ratio, heading); for (const [k, v] of [['A', a], ['B', b], ['C', c]]) gl.uniform3f(at[k], ...v.map((n) => n / 255)); gl.uniform2f(at.sun, ...sun); gl.drawArrays(gl.TRIANGLES, 0, 3);
  } };
}
/** Whether a point of the page lies over the whale's body. */
export function onWhale(px, py, [x, y, length, heading, turn]) { const c = Math.cos(heading), s = Math.sin(heading), dx = px - x, dy = py - y, k = (c * dx + s * dy) / length + .47 * 1024 / 720 - X0 / 720; if (k < .02 || k > 1) return false; return Math.abs((-s * dx + c * dy) / length - turn * (k - .3) ** 2 * .5) < half(k) + .008; }
