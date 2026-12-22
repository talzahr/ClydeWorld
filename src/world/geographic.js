import * as T from "three";
import { group, B, F, V, seed, texture, iron, brass, PI } from "./kit.js";
export function paving(base, cols, rows, noise = 26) {
  const rng = seed(62);
  return texture(512, 512, (g, w, h) => {
    g.fillStyle = "#5c5044";
    g.fillRect(0, 0, w, h);
    for (let j = 0; j < rows; j++)
      for (let i = -1; i < cols; i++) {
        let x = ((i + 0.5 * (j % 2)) * w) / cols,
          y = (j * h) / rows,
          a = w / cols,
          b = h / rows,
          v = (rng() - 0.5) * noise;
        g.fillStyle = "rgb(" + base.map((x) => Math.round(x + v)) + ")";
        if (cols === 1) {
          g.fillRect(0, 0, 512, 512);
          continue;
        }
        g.fillRect(x + 1, y + 1, a - 2, b - 2);
        g.fillStyle = "#ffffff27";
        g.fillRect(x + 1, y + 1, a - 2, 1.5);
        g.fillRect(x + 1, y + 1, 1.5, b - 2);
        g.fillStyle = "#160c0944";
        g.fillRect(x + 1, y + b - 3, a - 2, 2);
      }
    for (let i = 0; i < 28000; i++) {
      g.fillStyle = rng() > 0.5 ? "#27170317" : "#ffffff18";
      g.fillRect(rng() * w, rng() * h, 2 + rng() * 3, 2);
    }
  });
}
export function geographic(s, data, obstacles) {
  const asphalt = paving([115, 107, 99], 12, 23),
    side = paving([193, 170, 142], 4, 6),
    lawn = paving([121, 130, 74], 1, 1),
    stone = paving([167, 141, 114], 12, 6);
  function floor(p, x, z, w, d, y, t, size) {
    const map = t.clone();
    map.repeat.set(w / size, d / size);
    map.needsUpdate = true;
    const o = F(
      p,
      new T.MeshStandardMaterial({
        map,
        roughness: 0.87,
        bumpMap: map,
        bumpScale: 0.07,
      }),
      x,
      y,
      z,
      w,
      d,
    );
    o.rotation.x = -PI / 2;
    o.castShadow = false;
    return o;
  }
  floor(s, -33, -104.52, 48, 9, 0.115, side, 4);
  floor(s, 0, 0, 970, 970, 0, lawn, 8);
  for (const [i, r] of data.roads.entries()) {
    const [[x, z], [u, v]] = r.points,
      l = Math.hypot(x - u, z - v),
      p = group(s, (x + u) / 2, 0, (z + v) / 2, -Math.atan2(v - z, u - x));
    floor(p, 0, 0, l, r.width + 3, 0.022 + i * 0.001, side, 4);
    floor(p, 0, 0, l, r.width, 0.057 + i * 0.001, asphalt, 4.3);
  }
  // Continuous raised sidewalks, leaving both alleys and the drive to Jasmine's open.
  for (const [a, b, west, east] of [
    [-101, -51, -16, 14],
    [-46, -6, -16, 15],
    [-218, -126, -25, 22],
  ]) {
    for (let k of [-1, 1]) {
      const x = (a + b) * 0.012 + 6.8 * k,
        outer = k < 0 ? west : east,
        w = Math.abs(outer - x),
        p = group(s, (outer + x) / 2, 0, (a + b) / 2, 0.024);
      floor(p, 0, 0, w, b - a, 0.14, side, 4);
      B(p, 0xb9a794, (-k * w) / 2, 0.079, 0, 0.2, 0.156, b - a);
    }
  }
  for (const [a, b] of [
    [-229, -131],
    [-115, -13],
    [10, 48],
  ]) {
    const x = (a + b) / 2,
      p = group(s, x, 0, -6 - x * 0.023, 0.023);
    floor(p, 0, 0, b - a, 11, 0.12, side, 4);
    B(p, 0xbeae95, 0, 0.064, 5.5, b - a, 0.128, 0.18);
  }
  for (const [x, z, w, d] of [
    [-29, -48.45, 44, 4.9],
    [30, -49, 45, 4.7],
    [-43, -35, 5, 27],
    [-40, -85, 6, 73],
    [-14, -159, 31, 7],
  ]) {
    floor(s, x, z, w, d, 0.092, stone, 5);
  }
  const [[a, b], [c, d]] = data.railroad,
    len = Math.hypot(c - a, d - b),
    rail = group(s, a, 0, b, -Math.atan2(d - b, c - a));
  floor(rail, len / 2, 0, len, 11, 0.045, asphalt, 3);
  for (const z of [-2, 2]) {
    for (const k of [-0.72, 0.72])
      B(rail, iron, len / 2, 0.19, z + k, len, 0.13, 0.085);
    for (let x = 0; x < len; x += 0.76)
      B(rail, 0x644232, x, 0.1, z, 0.21, 0.12, 2.55);
  }
  const lines = new T.Group();
  s.add(lines);
  lines.visible = false;
  const mat = new T.LineBasicMaterial({
    color: 0xffd36a,
    transparent: true,
    depthTest: false,
  });
  for (let p of data.parcels) {
    const o = new T.LineLoop(
      new T.BufferGeometry().setFromPoints(
        p.outline.map(([x, z]) => new V(x, 0.22, z)),
      ),
      mat,
    );
    o.renderOrder = 15;
    lines.add(o);
  }
  const toggle = document.querySelector("#parcels");
  toggle.onclick = () => {
    lines.visible = !lines.visible;
    toggle.setAttribute("aria-pressed", String(lines.visible));
  };
  for (const b of data.buildings) {
    if (b.parcelId === "12232") continue;
    const shape = new T.Shape(
      b.footprint.map(([x, z]) => new T.Vector2(x, -z)),
    );
    const g = new T.ExtrudeGeometry(shape, {
      depth: b.height,
      bevelEnabled: false,
    });
    g.rotateX(-PI / 2);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) / 3.5, uv.getY(i) / 3.1);
    }
    const m = new T.MeshStandardMaterial({
      map: stone,
      color:
        b.parcelId === "12224"
          ? 0x6a8193
          : b.frontEdge != null
            ? 0xf3cbba
            : 0xb9b3a1,
    });
    const o = new T.Mesh(g, [
      new T.MeshStandardMaterial({ color: 0x665e57 }),
      m,
    ]);
    o.castShadow = o.receiveShadow = true;
    o.userData.buildingId = b.id;
    s.add(o);
    g.computeBoundingBox();
    obstacles.push(g.boundingBox);
  }
}
