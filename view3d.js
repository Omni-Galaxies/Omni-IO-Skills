/* the exported 3D model as a textured surface, a point cloud or a mesh */
import * as T from './vendor/three.module.min.js';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
async function load(f) {
  const b = await (await fetch(`models/${f}.bin`)).arrayBuffer(), n = new DataView(b).getUint32(0, true), m = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let o = 4 + n;
  const pad = x => x + (4 - x % 4) % 4, q = new Uint16Array(b.slice(o, o + m.nv * 6)); o += pad(m.nv * 6); const c = new Uint8Array(b, o, m.nv * 3); o += pad(m.nv * 3);
  const x = new (m.big ? Uint32Array : Uint16Array)(b.slice(o, o + m.ni * (m.big ? 4 : 2))), G = new T.BufferGeometry(), p = new Float32Array(m.nv * 3), k = new Float32Array(m.nv * 3), t = new T.Color();
  for (let i = 0; i < p.length; i++) p[i] = q[i] / 65535 * 2 - m.size[i % 3];
  for (let i = 0; i < m.nv; i++) t.setRGB(c[i * 3] / 255, c[i * 3 + 1] / 255, c[i * 3 + 2] / 255, T.SRGBColorSpace).toArray(k, i * 3);
  G.setAttribute('position', new T.BufferAttribute(p, 3)); G.setAttribute('color', new T.BufferAttribute(k, 3)); G.setIndex(new T.BufferAttribute(x, 1)); G.computeVertexNormals(); return G;
}
class View {
  constructor(el, G) {
    this.el = el; this.az = .35; this.up = .3; this.auto = !still; const r = this.r = new T.WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.s = new T.Scene(); this.cam = new T.PerspectiveCamera(26, 1, .1, 30); this.s.add(new T.HemisphereLight(0xffffff, 0xcfc9dc, 2.6)); this.sun = new T.DirectionalLight(0xffffff, 1.6); this.s.add(this.sun);
    const side = T.DoubleSide, mesh = new T.Group(); mesh.add(new T.Mesh(G, new T.MeshBasicMaterial({ color: 0xffffff, side, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 1 })), new T.Mesh(G, new T.MeshBasicMaterial({ color: 0x5a4a9c, wireframe: true, transparent: true, opacity: .42 })));
    this.v = { surface: new T.Mesh(G, new T.MeshLambertMaterial({ vertexColors: true, side })), mesh, points: new T.Points(G, new T.PointsMaterial({ size: 1.6 * Math.min(devicePixelRatio, 2), sizeAttenuation: false, vertexColors: true })) };
    Object.values(this.v).forEach(o => this.s.add(o)); const cv = r.domElement; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', el.dataset.label); el.querySelector('img')?.remove(); el.prepend(cv);
    let p = null; cv.addEventListener('pointerdown', e => { p = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); this.auto = false; });
    cv.addEventListener('pointermove', e => { if (!p) return; this.az -= (e.clientX - p[0]) * .009; this.up = Math.max(-1.4, Math.min(1.4, this.up + (e.clientY - p[1]) * .007)); p = [e.clientX, e.clientY]; this.draw(); });
    ['pointerup', 'pointercancel'].forEach(k => cv.addEventListener(k, () => { p = null; }));
    const B = [...el.querySelectorAll('.seg button')]; B.forEach(b => b.addEventListener('click', () => this.show(b.dataset.mode))); this.B = B; this.show('surface');
    new ResizeObserver(() => this.size()).observe(el); new IntersectionObserver(([e]) => { this.vis = e.isIntersecting; if (this.vis) this.spin(); }, { threshold: .1 }).observe(el);
  }
  show(m) { Object.entries(this.v).forEach(([k, o]) => { o.visible = k === m; }); this.B.forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m)); this.draw(); }
  size() { const w = this.el.clientWidth, h = this.el.clientHeight; if (!w || !h) return; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this.draw(); }
  draw() { const d = 4.5, c = Math.cos(this.up); this.cam.position.set(d * c * Math.sin(this.az), d * Math.sin(this.up), d * c * Math.cos(this.az)); this.cam.lookAt(0, 0, 0); this.cam.rotateX(-.035); this.sun.position.copy(this.cam.position).add(new T.Vector3(1.5, 3, 0)); this.r.render(this.s, this.cam); }
  spin() { if (this.run) return; this.run = true; let t0 = performance.now(); const f = t => { if (!this.vis || !this.auto) { this.run = false; return; } this.az += Math.min(t - t0, 60) * .00045; t0 = t; this.draw(); requestAnimationFrame(f); }; requestAnimationFrame(f); }
}
const near = new IntersectionObserver(es => es.forEach(async e => {
  if (!e.isIntersecting) return; near.unobserve(e.target); try { e.target.view = new View(e.target, await load(e.target.dataset.model)); } catch (x) { console.error(x); }   // without WebGL the still image stays
}), { rootMargin: '500px' });
document.querySelectorAll('.v3').forEach(e => near.observe(e));
