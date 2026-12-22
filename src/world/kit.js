import * as T from "three";
export const V = T.Vector3,
  PI = Math.PI,
  iron = 0x243338,
  brass = 0xe2a64a,
  copper = 0xb86038,
  cream = 0xf9deac,
  teal = 0x135052,
  red = 0x902f28;
const cube = new T.BoxGeometry(),
  drum = new T.CylinderGeometry(1, 1, 1, 14),
  ball = new T.SphereGeometry(1, 20, 14),
  ring = new T.TorusGeometry(1, 0.095, 7, 32),
  leaf = new T.DodecahedronGeometry(1),
  plane = new T.PlaneGeometry();
const mats = new Map();
export function material(c) {
  if (c.isMaterial) return c;
  if (!mats.has(c)) {
    const metal = [iron, copper, brass].includes(c);
    mats.set(
      c,
      new T.MeshStandardMaterial({
        color: c,
        metalness: metal ? 0.53 : 0,
        roughness: metal ? 0.3 : 0.8,
      }),
    );
  }
  return mats.get(c);
}
export const glow = new T.MeshBasicMaterial({
  color: 0xffe7a0,
  toneMapped: false,
});
export function group(p, x = 0, y = 0, z = 0, ry = 0) {
  const o = new T.Group();
  p.add(o);
  o.position.set(x, y, z);
  o.rotation.y = ry;
  return o;
}
export function mesh(p, g, c, x, y, z, a = 1, b = 1, d = 1) {
  const o = new T.Mesh(g, material(c));
  p.add(o);
  o.position.set(x, y, z);
  o.scale.set(a, b, d);
  o.castShadow = o.receiveShadow =
    !o.material.transparent && !o.material.isMeshBasicMaterial;
  return o;
}
export const B = (p, c, x, y, z, w, h, d) => mesh(p, cube, c, x, y, z, w, h, d),
  C = (p, c, x, y, z, r, h) => mesh(p, drum, c, x, y, z, r, h, r),
  S = (p, c, x, y, z, r, h = r, d = r) => mesh(p, ball, c, x, y, z, r, h, d),
  L = (p, c, x, y, z, r, h = r, d = r) => mesh(p, leaf, c, x, y, z, r, h, d),
  R = (p, c, x, y, z, r) => mesh(p, ring, c, x, y, z, r, r, r),
  F = (p, c, x, y, z, w, h) => mesh(p, plane, c, x, y, z, w, h, 1);
export function rod(p, c, a, b, r) {
  const m = new V(...a),
    n = new V(...b),
    v = m.clone().lerp(n, 0.5);
  const o = C(p, c, ...v, r, m.distanceTo(n));
  o.quaternion.setFromUnitVectors(new V(0, 1, 0), n.sub(m).normalize());
  return o;
}
export function gear(p, x, y, z, r, c = brass) {
  const g = group(p, x, y, z);
  g.scale.setScalar(r);
  R(g, c, 0, 0, 0, 1);
  for (let i = 0; i < 14; i++) {
    const a = (i * PI) / 7;
    B(
      g,
      c,
      1.07 * Math.cos(a),
      1.07 * Math.sin(a),
      0,
      0.24,
      0.16,
      0.16,
    ).rotation.z = a;
  }
  for (let i = 0; i < 4; i++)
    B(g, c, 0, 0, 0, 2, 0.095, 0.095).rotation.z = (PI * i) / 4;
  C(g, c, 0, 0, 0, 0.26, 0.25).rotation.x = PI / 2;
  S(g, iron, 0, 0, 0.12, 0.12);
  return g;
}
export function texture(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
export function label(p, txt, x, y, z, w, h, bg = "#163532", fg = "#ffde97") {
  const map = texture(1024, 192, (g, W, H) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);
    g.strokeStyle = fg;
    g.lineWidth = 4;
    g.strokeRect(7, 7, W - 14, H - 14);
    g.lineWidth = 1.5;
    g.strokeRect(14, 14, W - 28, H - 28);
    g.fillStyle = fg;
    g.textBaseline = "middle";
    g.textAlign = "center";
    g.font = "bold 116px Georgia,serif";
    g.fillText(txt, W / 2, 103, 920);
    for (let u of [30, 994])
      for (let v of [30, 162]) {
        g.beginPath();
        g.arc(u, v, 5, 0, 7);
        g.fill();
      }
  });
  B(p, brass, x, y, z - 0.049, w + 0.065, h + 0.065, 0.09);
  return F(
    p,
    new T.MeshStandardMaterial({
      map,
      emissiveMap: map,
      emissive: 0xffffff,
      emissiveIntensity: 0.44,
    }),
    x,
    y,
    z + 0.003,
    w,
    h,
  );
}
const spot = texture(128, 128, (g) => {
  let a = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [t, v] of [
    [0, 1],
    [0.15, 0.53],
    [0.5, 0.15],
    [1, 0],
  ])
    a.addColorStop(t, "rgba(255,255,255," + v + ")");
  g.fillStyle = a;
  g.fillRect(0, 0, 128, 128);
});
const aura = new T.SpriteMaterial({
  map: spot,
  depthWrite: false,
  transparent: true,
  opacity: 0.55,
  color: 0xff9c3e,
  blending: T.AdditiveBlending,
});
export function halo(p, x, y, z, r) {
  const s = new T.Sprite(aura);
  s.position.set(x, y, z);
  s.scale.set(r, r, 1);
  p.add(s);
  return s;
}
const shade = new T.MeshBasicMaterial({
  map: spot,
  color: 0x190d08,
  transparent: true,
  opacity: 0.85,
  depthWrite: false,
});
export function shadow(p, x, y, z, w, h) {
  F(p, shade, x, y, z, w, h).rotation.x = -PI / 2;
}
export function seed(n = 18) {
  return () => ((n = Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
}
// Collapse the rigid pieces of a district (or one joint) into instanced batches.
// Animated pivots stay separate, including all ancestors of those pivots.
export function batch(root, cellSize = 64) {
  root.updateWorldMatrix(true, true);
  const inv = root.matrixWorld.clone().invert(),
    buckets = new Map();
  function visit(o) {
    if (o !== root && o.userData.moving) return;
    if (
      o.isMesh &&
      [cube, drum, ball, ring, leaf, plane].includes(o.geometry) &&
      !o.material.transparent &&
      !o.material.map
    ) {
      const m = o.material,
        e = o.matrixWorld.elements,
        k = [
          o.geometry.id,
          m.metalness,
          m.isMeshBasicMaterial,
          Math.floor(e[12] / cellSize),
          Math.floor(e[14] / cellSize),
        ].join(",");
      if (!buckets.has(k)) buckets.set(k, []);
      buckets.get(k).push(o);
    }
    o.children.forEach(visit);
  }
  visit(root);
  for (const list of buckets.values()) {
    if (list.length < 2) continue;
    const src = list[0],
      mat = src.material.clone();
    mat.color.set(0xffffff);
    const inst = new T.InstancedMesh(src.geometry, mat, list.length);
    inst.receiveShadow = inst.castShadow = src.castShadow;
    list.forEach((o, i) => {
      inst.setMatrixAt(i, new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
      inst.setColorAt(i, o.material.color);
      o.removeFromParent();
    });
    root.add(inst);
  }
}
