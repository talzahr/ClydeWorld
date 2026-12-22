import * as T from "three";
import {
  V,
  PI,
  group,
  B,
  C,
  S,
  F,
  R,
  L,
  rod,
  glow,
  halo,
  label,
  texture,
  iron,
  teal,
  copper,
  brass,
  cream,
  mesh,
  gear,
  shadow,
} from "./kit.js";
import { face } from "./facades.js";
export function living(s, data, obstacles, rotors) {
  const find = (id) => data.buildings.find((b) => b.parcelId === id);
  const loader = new T.TextureLoader();
  function art(p, name, x, w, h, top = 1, bottom = 0) {
    const map = loader.load("./assets/textures/" + name + "-mural.webp");
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 8;
    map.repeat.y = top - bottom;
    map.offset.y = bottom;
    const m = new T.MeshStandardMaterial({
      map,
      emissiveMap: map,
      emissive: 0xffffff,
      emissiveIntensity: 0.25,
    });
    F(p, m, x, h / 2 + 0.17, 0.06, w, h);
  }
  const office = face(s, find("12218"), 0);
  art(office, "bulldog", 0, office.userData.width - 0.08, 7.94);
  const wall = face(s, find("12230"), 3),
    w = wall.userData.width;
  // Keep each painted panel near the original proportions with dark teal surrounds.
  B(wall, teal, 0, 2.54, 0.018, w - 0.04, 4.93, 0.06);
  for (const [name, x, len, bottom] of [
    ["train", -4, 8.17, 0.09],
    ["pecan", 3.63, 6.42, 0],
  ]) {
    art(wall, name, x, len, 4.66, 1, bottom);
    for (let k of [-1, 1])
      B(wall, brass, x + k * (len / 2 + 0.03), 2.5, 0.12, 0.057, 4.79, 0.09);
    for (let k of [0.15, 4.86]) B(wall, brass, x, k, 0.12, len, 0.055, 0.09);
  }
  const loc = find("12232").footprint.reduce(
    (v, [x, z]) => v.add(new V(x / 4, 0, z / 4)),
    new V(),
  );
  const p = group(s, loc.x, 0, loc.z);
  p.name = "12232 • Bandstand";
  B(p, 0xc3ae86, 0, 0.09, 0, 14, 0.18, 9);
  B(p, cream, 0, 0.23, 0, 12.6, 0.22, 7.8);
  for (let k of [-1, 1])
    for (let x of [-5.74, 5.74]) {
      const z = k * 3.27;
      for (let i = 0; i < 11; i++) {
        const h = 0.306,
          y = 0.5 + h * i,
          r = i === 0 || i === 10 ? 1.08 : 0.89;
        B(p, [0xd2ac79, 0xc29465, 0xe4ca9c][i % 3], x, y, z, r, h - 0.009, r);
      }
      obstacles.push(
        new T.Box3().setFromCenterAndSize(
          new V(x + loc.x, 1, z + loc.z),
          new V(1, 3, 1),
        ),
      );
      for (let j of [-1, 1])
        rod(p, teal, [x, 2.42, z], [x + j * 1.38, 3.64, z], 0.105);
    }
  function hip(w, d, r, h, c) {
    const a = [-w, h, -d],
      b = [w, h, -d],
      u = [w, h, d],
      v = [-w, h, d],
      l = [-w + d, h + r, 0],
      m = [w - d, h + r, 0];
    const g = new T.BufferGeometry();
    g.setAttribute(
      "position",
      new T.Float32BufferAttribute(
        [a, b, l, l, b, m, b, u, m, u, v, l, u, l, m, v, a, l].flat(),
        3,
      ),
    );
    g.computeVertexNormals();
    mesh(
      p,
      g,
      new T.MeshStandardMaterial({ color: c, side: T.DoubleSide }),
      0,
      0,
      0,
    );
    for (let x = -w + 0.4; x < w; x += 0.49)
      for (let k of [-1, 1])
        rod(
          p,
          brass,
          [x, h + 0.03, d * k],
          [Math.max(d - w, Math.min(w - d, x)), h + r + 0.04, 0],
          0.026,
        );
    B(p, brass, 0, h + r, 0, (w - d) * 2 + 0.26, 0.135, 0.16);
  }
  B(p, teal, 0, 3.73, 0, 14.5, 0.34, 9.3);
  hip(7.38, 4.72, 2.06, 3.9, 0x32746d);
  for (let z of [-4.62, 4.62]) {
    B(p, brass, 0, 3.67, z, 14.65, 0.095, 0.12);
    for (let x = -6.75; x < 7; x += 0.75) S(p, glow, x, 3.5, z, 0.064);
  }
  for (let x of [-3, 0, 3]) {
    C(p, iron, x, 3.24, 0, 0.036, 0.74);
    S(p, glow, x, 2.87, 0, 0.23);
    halo(p, x, 2.9, 0, 2);
  }
  const clock = group(p, 0, 4.23, 4.79);
  const dial = texture(512, 512, (g, w, h) => {
    g.fillStyle = "#ffebb2";
    g.fillRect(0, 0, w, h);
    g.translate(256, 256);
    g.fillStyle = "#142e32";
    g.font = "bold 49px Georgia";
    g.textAlign = "center";
    g.textBaseline = "middle";
    for (let i = 0; i < 60; i++) {
      if (i % 5 === 0) g.fillText(i ? i / 5 : 12, 0, -182);
      g.fillRect(-2, -237, 5, i % 5 ? 10 : 21);
      g.rotate(PI / 30);
    }
  });
  C(clock, iron, 0, 0, 0, 1.06, 0.3).rotation.x = PI / 2;
  mesh(
    clock,
    new T.CircleGeometry(0.92, 64),
    new T.MeshBasicMaterial({ map: dial }),
    0,
    0,
    0.169,
  );
  R(clock, brass, 0, 0, 0.17, 0.97);
  const hands = [0.47, 0.73].map((len, i) => {
    const hand = group(clock, 0, 0, 0.2 + i * 0.05);
    B(hand, iron, 0, len * 0.46, 0, 0.055, len, 0.045);
    hand.userData.moving = true;
    return hand;
  });
  S(clock, copper, 0, 0, 0.31, 0.076);
  for (let k of [-1, 1]) {
    const g = gear(clock, 1.52 * k, -0.27, 0, 0.47);
    g.userData.moving = true;
    rotors.push({ object: g, speed: k * 0.42 });
  }
  // The little footbridge runs south across the drainage strip, before the rails.
  const bridge = group(s, -106, 0, 24);
  B(bridge, 0x435b55, 0, 0.015, 0, 45, 0.025, 4.5);
  for (let i = -10; i <= 10; i++)
    B(bridge, 0x956039, 0, 0.1, i * 0.32, 2, 0.16, 0.31);
  for (let k of [-1, 1]) {
    for (let z of [-3, 0, 3]) C(bridge, iron, k, 0.56, z, 0.053, 1.05);
    for (let y of [0.56, 1.08])
      B(bridge, y === 0.56 ? iron : brass, k, y, 0, 0.09, 0.08, 6.1);
    obstacles.push(
      new T.Box3().setFromCenterAndSize(
        new V(-106 + k, 1, 24),
        new V(0.1, 1, 6.1),
      ),
    );
  }
  const tank = group(s, 231, 0, 53);
  for (let i = 0; i < 6; i++) {
    const q = group(tank, 0, 0, 0, (i * PI) / 3);
    rod(q, 0xaaa497, [5, 0, 0], [3.6, 22, 0], 0.17);
    for (let j of [1, 8, 15]) {
      const r = 5 - j * 0.064;
      rod(
        q,
        iron,
        [r, j, 0],
        [r * 0.5 - 0.22, j + 7, -0.866 * (r - 0.45)],
        0.045,
      );
      rod(q, iron, [r - 0.45, j + 7, 0], [r * 0.5, j, -0.866 * r], 0.045);
    }
  }
  C(tank, 0xe0dacc, 0, 25, 0, 5.7, 6);
  S(tank, 0xb9b6a8, 0, 22, 0, 5.7, 2.8, 5.7);
  for (let y of [22, 28]) C(tank, iron, 0, y, 0, 5.86, 0.22);
  mesh(tank, new T.ConeGeometry(5.9, 2.6, 24), 0x9faba7, 0, 29.3, 0);
  label(group(tank, 0, 0, 0, -PI / 2), "CLYDE", 0, 25, 5.75, 7.8, 2.36);
  return () => {
    let date = new Date(),
      m = date.getMinutes() + date.getSeconds() / 60;
    hands[1].rotation.z = (-m * PI) / 30;
    hands[0].rotation.z = (-(date.getHours() + m / 60) * PI) / 6;
  };
}
