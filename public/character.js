// A small 3D Krish who stands on the page and jumps to the next section as you scroll.
// Places he can stand are the elements with class "perch" in index.html.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';

const COLORS = { skin: '#C68A62', hair: '#17120F', hoodie: '#2438E8', trousers: '#1B1D26', shoe: '#FFFFFF', sole: '#C9CEDC', metal: '#D5D9E4' };
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const perches = [...document.querySelectorAll('.perch')];

const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.domElement.className = 'stage';
renderer.domElement.setAttribute('aria-hidden', 'true');
document.body.append(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(16, 1, 10, 20000);
scene.add(new THREE.HemisphereLight('#FFFFFF', '#B9BEDD', 2.1));

// ---------- Building the body ----------
const mat = (color, roughness = .75) => new THREE.MeshStandardMaterial({ color, roughness });
const M = { skin: mat(COLORS.skin, .6), hair: mat(COLORS.hair, .5), hoodie: mat(COLORS.hoodie, .85), trousers: mat(COLORS.trousers, .9), shoe: mat(COLORS.shoe, .5), sole: mat(COLORS.sole), black: mat('#0B0A0A', .15), white: mat('#FFFFFF', .4), metal: mat(COLORS.metal, .35), lip: mat('#7A3B2C') };
const group = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
function part(parent, geometry, material, [x, y, z] = [0, 0, 0], [sx, sy, sz] = [1, 1, 1], [rx, ry, rz] = [0, 0, 0]) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
const ball = new THREE.SphereGeometry(1, 40, 28);
const capsule = (r, l) => new THREE.CapsuleGeometry(r, l, 10, 24);

const root = new THREE.Group();   // position and size on the page
const spin = group(root);         // turning left and right
const body = group(spin);         // bouncing
scene.add(root);

const key = new THREE.DirectionalLight('#FFF6EA', 2.6);
key.position.set(-2.5, 6, 5); key.castShadow = true;
key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.normalBias = .02;
root.add(key, key.target); key.target.position.set(0, 1.6, 0);
const rim = new THREE.DirectionalLight('#8FA0FF', 1.6);
rim.position.set(4, 3, -4); root.add(rim, rim.target);

// Hoodie
const outline = [[0, .98], [.5, .98], [.56, 1.03], [.57, 1.12], [.55, 1.4], [.49, 1.68], [.36, 1.88], [.2, 1.95], [0, 1.96]].map(p => new THREE.Vector2(...p));
part(body, new THREE.LatheGeometry(new THREE.SplineCurve(outline).getPoints(50), 48), M.hoodie, [0, 0, 0], [1, 1, .8]);
part(body, new THREE.TorusGeometry(.51, .055, 14, 48), M.hoodie, [0, 1.03, 0], [1, .8, 1.1], [Math.PI / 2, 0, 0]);
part(body, new THREE.TorusGeometry(.27, .11, 16, 40), M.hoodie, [0, 1.9, -.02], [1.1, 1, 1], [Math.PI / 2 - .2, 0, 0]);
part(body, ball, M.hoodie, [0, 1.76, -.36], [.33, .27, .16]);
part(body, ball, M.hoodie, [0, 1.25, .36], [.3, .15, .11]);
for (const s of [-1, 1]) {
  part(body, capsule(.017, .2), M.white, [s * .11, 1.66, .375], [1, 1, 1], [-.18, 0, s * .06]);
}

// Head
const head = group(body, 0, 1.95, 0);
part(head, capsule(.15, .1), M.skin, [0, .02, 0]);
part(head, ball, M.skin, [0, .68, 0], [.7, .66, .63]);
part(head, ball, M.skin, [0, .46, .1], [.5, .4, .46]);
const eyes = [];
for (const s of [-1, 1]) {
  part(head, ball, M.skin, [s * .69, .62, -.02], [.1, .15, .1]);
  const eye = group(head, s * .25, .62, .57);
  part(eye, ball, M.black, [0, 0, 0], [.078, .108, .05], [0, s * .3, 0]).castShadow = false;
  part(eye, ball, new THREE.MeshBasicMaterial({ color: '#FFFFFF' }), [-.024, .04, .045], [.023, .028, .012]).castShadow = false;
  eyes.push(eye);
  part(head, capsule(.024, .15), M.hair, [s * .26, .83, .565], [1, 1, .8], [0, s * .35, Math.PI / 2 + s * -.12]).castShadow = false;
}
part(head, ball, M.skin, [0, .5, .625], [.07, .06, .07]);
part(head, new THREE.TorusGeometry(.13, .02, 10, 24, Math.PI * .8), M.lip, [0, .415, .535], [1, .8, 1], [.18, 0, Math.PI * 1.1]).castShadow = false;

// Hair: a cap, then locks swept to one side
part(head, new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, Math.PI * .52), M.hair, [0, .72, -.06], [.745, .69, .68], [-.32, 0, 0]);
part(head, ball, M.hair, [0, .62, -.28], [.66, .52, .44]);
[[-.47, 1.0, .4, .24, .13, .17, .75], [-.27, 1.08, .5, .27, .14, .16, .45], [.0, 1.12, .53, .29, .14, .16, .12], [.27, 1.08, .49, .28, .14, .16, -.3], [.49, .98, .37, .22, .13, .17, -.75],
 [-.3, 1.3, .12, .3, .14, .3, .35], [.05, 1.37, .12, .34, .14, .32, .1], [.36, 1.28, .08, .28, .14, .3, -.35], [.1, 1.36, -.2, .4, .14, .32, 0]]
  .forEach(([x, y, z, sx, sy, sz, r]) => part(head, ball, M.hair, [x, y, z], [sx, sy, sz], [0, 0, r]));

// Headphones
part(head, new THREE.TorusGeometry(.79, .04, 14, 60, Math.PI), M.white, [0, .66, -.04], [1, 1.23, 1.6]);
for (const s of [-1, 1]) {
  part(head, new THREE.CylinderGeometry(.2, .2, .13, 36), M.white, [s * .78, .64, -.05], [1, 1, 1], [0, 0, Math.PI / 2]);
  part(head, new THREE.TorusGeometry(.17, .05, 14, 36), M.trousers, [s * .71, .64, -.05], [1, 1, 1], [0, Math.PI / 2, 0]);
  part(head, new THREE.CylinderGeometry(.11, .11, .02, 30), M.hoodie, [s * .853, .64, -.05], [1, 1, 1], [0, 0, Math.PI / 2]);
}

// Arms and legs. Each has two joints: shoulder and elbow, or hip and knee
const arms = [-1, 1].map(s => {
  const shoulder = group(body, s * .43, 1.72, 0), elbow = group(shoulder, 0, -.4, 0);
  part(shoulder, capsule(.135, .32), M.hoodie, [0, -.2, 0]);
  part(elbow, capsule(.125, .22), M.hoodie, [0, -.14, 0]);
  part(elbow, new THREE.TorusGeometry(.1, .04, 12, 28), M.hoodie, [0, -.32, 0], [1, 1, 1.2], [Math.PI / 2, 0, 0]);
  part(elbow, ball, M.skin, [0, -.44, 0], [.115, .135, .09]);
  part(elbow, capsule(.036, .07), M.skin, [-s * .11, -.43, .03], [1, 1, 1], [0, 0, -s * .7]);
  for (const f of [-1, 0, 1]) part(elbow, capsule(.036, .08), M.skin, [f * .062, -.575 + Math.abs(f) * .015, .01], [1, 1, 1], [0, 0, f * .2]);
  return { shoulder, elbow, s };
});
const legs = [-1, 1].map(s => {
  const hip = group(body, s * .235, 1.03, 0), knee = group(hip, 0, -.42, 0);
  part(hip, capsule(.205, .28), M.trousers, [0, -.16, 0]);
  part(knee, capsule(.18, .22), M.trousers, [0, -.13, 0]);
  part(knee, ball, M.shoe, [0, -.475, .09], [.19, .15, .3]);
  part(knee, capsule(.17, .22), M.sole, [0, -.565, .09], [1, 1, .27], [Math.PI / 2, 0, 0]);
  part(knee, ball, M.hoodie, [0, -.37, .06], [.12, .07, .15]);
  return { hip, knee, s };
});

// Laptop, shown only while he is coding
const laptop = group(body, 0, 1.2, .8);
part(laptop, new THREE.BoxGeometry(.86, .035, .56), M.metal);
const lid = group(laptop, 0, .01, .28);
part(lid, new THREE.BoxGeometry(.86, .56, .03), M.metal, [0, .28, 0]);
part(lid, new THREE.CylinderGeometry(.06, .06, .01, 24), M.hoodie, [0, .3, .018], [1, 1, 1], [Math.PI / 2, 0, 0]);
lid.rotation.x = .32;

// Soft shadow on the ground
const dot = document.createElement('canvas'); dot.width = dot.height = 128;
const ink = dot.getContext('2d'), fade = ink.createRadialGradient(64, 64, 0, 64, 64, 64);
fade.addColorStop(0, 'rgba(5,8,40,.5)'); fade.addColorStop(.5, 'rgba(5,8,40,.18)'); fade.addColorStop(1, 'rgba(5,8,40,0)');
ink.fillStyle = fade; ink.fillRect(0, 0, 128, 128);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(dot), transparent: true, depthWrite: false }));
ground.rotation.x = -Math.PI / 2; ground.position.y = .005; root.add(ground);

// ---------- Poses: [shoulder forward, shoulder out, elbow bend, elbow out] for each arm ----------
const POSES = {
  wave:  t => ({ l: [.05, .16, -.25, 0], r: [0, 1.95, 0, .5 + Math.sin(t * 7) * .3], look: .12 }),
  stand: t => ({ l: [.1, .16, -.3, 0], r: [-.75, .35, -.9, -.5], look: -.5 }),
  code:  t => ({ l: [-.55, .08, -1.0 + Math.sin(t * 13) * .05, -.3], r: [-.55, .08, -1.0 + Math.sin(t * 13 + 2) * .05, -.3], look: -.3, laptop: 1, down: .2 }),
  cheer: t => ({ l: [0, 2.2 + Math.sin(t * 6) * .12, 0, .35], r: [0, 2.2 + Math.sin(t * 6) * .12, 0, .35], look: 0, hop: 1 })
};
const JUMP = { l: [-.3, 1.7, -.2, .2], r: [-.3, 1.7, -.2, .2], look: 0 };

const mouse = { x: 0, y: 0 }, now = { l: [0, .16, 0, 0], r: [0, .16, 0, 0], look: 0, laptop: 0, down: 0, hop: 0, tuck: 0, hx: 0, hy: 0 };
let current = 0, from = null, started = 0, twirl = -9, W = 0, H = 0;

function resize() {
  W = document.documentElement.clientWidth; H = innerHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(W, H);
  camera.aspect = W / H;
  camera.position.z = H / 2 / Math.tan(camera.fov * Math.PI / 360);
  camera.far = camera.position.z * 3; camera.near = camera.position.z / 5;
  camera.updateProjectionMatrix();
}
const spot = i => { const r = perches[i].getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.bottom, size: r.height / 3.75 }; };

function nearest() {
  let best = current, gap = Infinity;
  perches.forEach((p, i) => {
    const r = p.getBoundingClientRect(), d = Math.abs(r.y + r.height / 2 - H * .5) - (i === current ? H * .08 : 0);
    if (d < gap) { gap = d; best = i; }
  });
  return best;
}

function frame(ms) {
  const t = ms / 1000, next = nearest();
  if (next !== current) {
    from = still ? null : { x: root.userData.x, y: root.userData.y, size: root.userData.size };
    current = next; started = t;
  }
  let { x, y, size } = spot(current), air = 0;
  if (from) {
    const p = Math.min((t - started) / .85, 1), e = p * p * (3 - 2 * p);
    air = Math.sin(p * Math.PI);
    x = from.x + (x - from.x) * e; size = from.size + (size - from.size) * e;
    y = from.y + (y - from.y) * e - air * 90;
    if (p === 1) from = null;
  }
  root.userData = { x, y, size };

  const pose = from ? JUMP : POSES[perches[current].dataset.pose](still ? .2 : t), k = still ? 1 : .16;
  const ease = (key, to) => { now[key] += (to - now[key]) * k; };
  for (const side of ['l', 'r']) pose[side].forEach((v, i) => { now[side][i] += (v - now[side][i]) * (still ? 1 : .22); });
  ease('look', pose.look); ease('laptop', pose.laptop || 0); ease('down', pose.down || 0); ease('hop', pose.hop || 0); ease('tuck', from ? 1 : 0);
  ease('hx', Math.max(-1, Math.min(1, (mouse.x - x) / 500))); ease('hy', Math.max(-1, Math.min(1, (mouse.y - y + size * 2.6) / 500)));

  arms.forEach(({ shoulder, elbow, s }) => {
    const a = s < 0 ? now.l : now.r;
    shoulder.rotation.set(a[0], 0, s * a[1]); elbow.rotation.set(a[2], 0, s * a[3]);
  });
  const hop = still ? 0 : now.hop * Math.abs(Math.sin(t * 5)) * .22, breathe = still ? 0 : Math.sin(t * 2.2);
  legs.forEach(({ hip, knee, s }) => {
    hip.rotation.set(-now.tuck * (s < 0 ? 1.1 : .35), 0, s * .04); knee.rotation.x = now.tuck * (s < 0 ? 1.3 : 1);
  });
  body.position.y = hop; body.scale.y = 1 + breathe * .006;
  head.rotation.set(now.hy * .22 + now.down + breathe * .012, now.hx * .45 - now.look * .35, still ? 0 : Math.sin(t * 1.3) * .025);
  const blink = !still && t % 3.7 < .13 ? .1 : 1;
  eyes.forEach(e => { e.scale.y = blink; });
  laptop.scale.setScalar(Math.max(now.laptop, .001)); laptop.visible = now.laptop > .03;
  const turn = Math.min((t - twirl) / .8, 1);
  spin.rotation.y = now.look + now.hx * .18 + (turn < 1 && turn >= 0 ? (1 - Math.pow(1 - turn, 3)) * Math.PI * 2 : 0);
  ground.material.opacity = 1 - Math.max(air, hop * 2) * .85;

  root.position.set(x - W / 2, H / 2 - y, 0); root.scale.setScalar(size); root.rotation.x = .1;
  const c = key.shadow.camera, r = 2.4 * size;
  if (Math.abs(c.right - r) > .5) { Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: size, far: 14 * size }); c.updateProjectionMatrix(); }
  renderer.render(scene, camera);
}

addEventListener('resize', resize);
addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
addEventListener('click', e => {   // tap him and he turns around
  const { x, y, size } = root.userData;
  if (!still && Math.abs(e.clientX - x) < size && e.clientY < y && e.clientY > y - size * 3.6) twirl = performance.now() / 1000;
});
resize();
const first = spot(0); mouse.x = first.x; mouse.y = first.y - first.size * 2.6;
root.userData = first; current = nearest();
renderer.setAnimationLoop(frame);
