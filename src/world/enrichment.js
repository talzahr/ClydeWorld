import * as T from "three";
import {
  V,
  PI,
  group,
  B,
  C,
  S,
  L,
  R,
  rod,
  glow,
  halo,
  label,
  iron,
  teal,
  copper,
  brass,
  cream,
  mesh,
  seed,
  shadow,
} from "./kit.js";
export function enrich(s, scene, camera, obstacles) {
  const rng = seed(928),
    lamps = [];
  function block(x, z, w, d) {
    obstacles.push(
      new T.Box3().setFromCenterAndSize(new V(x, 1, z), new V(w, 2, d)),
    );
  }
  function lamp(x, z, y = 0.14) {
    const p = group(s, x, y, z);
    block(x, z, 0.36, 0.36);
    shadow(p, 0, 0.02, 0, 1.4, 1.4);
    C(p, iron, 0, 1.94, 0, 0.078, 3.88);
    for (let [r, h, a, c] of [
      [0.275, 0.18, 0.09, iron],
      [0.192, 0.65, 0.47, iron],
      [0.214, 0.065, 0.83, brass],
      [0.122, 0.19, 0.94, copper],
      [0.103, 0.09, 2.75, brass],
      [0.17, 0.14, 3.39, brass],
      [0.39, 0.12, 3.52, iron],
      [0.42, 0.096, 4.31, brass],
    ])
      C(p, c, 0, a, 0, r, h);
    mesh(p, new T.CylinderGeometry(0.334, 0.235, 0.73, 6), glow, 0, 3.91, 0);
    mesh(p, new T.ConeGeometry(0.5, 0.4, 6), iron, 0, 4.55, 0);
    S(p, brass, 0, 4.8, 0, 0.095, 0.14, 0.095);
    for (let i = 0; i < 6; i++) {
      let a = (i * PI) / 3;
      rod(
        p,
        iron,
        [Math.sin(a) * 0.25, 3.55, Math.cos(a) * 0.25],
        [Math.sin(a) * 0.36, 4.33, Math.cos(a) * 0.36],
        0.025,
      );
    }
    halo(p, 0, 3.88, 0.01, 3.8);
    lamps.push(new V(x, 3.84 + y, z));
    for (let k of [-1, 1]) R(p, brass, k * 0.24, 3.22, 0, 0.21);
    return p;
  }
  for (const z of [
    -9, -28, -43, -54, -72, -90, -99, -129, -151, -175, -198, -214,
  ])
    for (const k of [-1, 1]) {
      const x = z * 0.024 + k * 7.24;
      const p = lamp(x, z);
      if ([-9, -99, -129].includes(z) && k < 0) {
        label(p, "OAK ST", -0.76, 2.7, 0.14, 1.68, 0.38);
        label(
          group(p, 0, 0, 0, PI / 2),
          z === -9 ? "N FIRST" : "N SECOND",
          -0.83,
          2.26,
          0.14,
          1.93,
          0.38,
        );
      }
    }
  for (let x of [
    -224, -203, -178, -154, -134, -114, -96, -84, -67, -48, -29, 30, 46,
  ])
    lamp(x, -1.17 - 0.023 * x, 0.12);
  lamps.push(new V(-106, 2.6, -13), new V(-91, 3, -17));
  // Suspended festoon lights along Oak.
  for (let z of [-9, -28, -43, -72, -99]) {
    const point = (u) => [z * 0.024 + 7.26 * u, 4.83 + 0.96 * (u * u - 1), z];
    for (let i = 1; i <= 22; i++) {
      const [x, y, a] = point(i / 11 - 1);
      rod(s, iron, point((i - 1) / 11 - 1), [x, y, a], 0.014);
      if (i < 22) {
        C(s, iron, x, y - 0.05, a, 0.029, 0.1);
        S(s, glow, x, y - 0.15, a, 0.059, 0.078, 0.059);
        if (i % 2 === 0) halo(s, x, y - 0.13, a, 0.73);
      }
    }
  }
  function tree(x, z, r = 1, fall = false) {
    const p = group(s, x, 0, z);
    p.scale.setScalar(r);
    block(x, z, 0.53 * r, 0.53 * r);
    shadow(p, 0, 0.018, 0, 8, 8);
    const bark = 0x503528;
    mesh(p, new T.CylinderGeometry(0.14, 0.33, 3.5, 9), bark, 0, 1.75, 0);
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4,
        u = Math.sin(a) * ((i % 3) + 0.6),
        v = Math.cos(a) * ((i % 3) + 0.6),
        y = 4.4 + rng() * 2.3;
      rod(
        p,
        bark,
        [0, 1.65 + i * 0.18, 0],
        [u * 0.74, y - 0.98, v * 0.74],
        0.11,
      );
      rod(p, bark, [u * 0.74, y - 0.98, v * 0.74], [u, y, v], 0.068);
      for (let j = 0; j < 5; j++) {
        const c = (
          fall
            ? [0xbc5422, 0xc07724, 0xda9637, 0xe5b74c, 0xa43e1c]
            : [0x526636, 0x687633, 0x7b873c, 0x939745, 0x405332]
        )[j];
        const leaf = L(
          p,
          c,
          u + rng() - 0.5,
          y + j * 0.26 - 1,
          v + rng() - 0.5,
          1 + rng(),
          0.84 + rng() * 0.57,
          1 + rng(),
        );
        leaf.rotation.y = a;
      }
    }
  }
  for (let x = -283; x < 244; x += 12 + rng() * 9)
    if (Math.abs(x + 106) > 6 && Math.abs(x - 50) > 9)
      tree(x, 18 - 0.024 * x, 1 + rng() * 0.4, rng() < 0.55);
  for (let x = -265; x < 240; x += 17)
    if (Math.abs(x - 50) > 9) tree(x, 93 - 0.022 * x, 1.35, rng() < 0.33);
  for (let [x, z, r] of [
    [-95, -30, 1.2],
    [-113, -22, 1.1],
    [-94, -4, 0.69],
    [-70, -38, 1],
    [-16, -159, 0.9],
    [-16, -215, 0.9],
    [14, -138, 1.1],
    [8, -184, 0.85],
    [-57, -52, 0.83],
    [-48, -107, 0.93],
    [6, -95, 0.71],
    [5.9, -57, 0.69],
    [-9.1, -39, 0.63],
    [8.85, -22, 0.86],
    [-10, -70, 0.56],
  ])
    tree(x, z, r, rng() < 0.68);
  for (const x of [-215, -198, -165, -148, -138, -86, -75, 87, 131, 156, 187])
    tree(x, -49, 0.7 + rng() * 0.44, rng() < 0.45);
  for (let x = -300; x < 280; x += 13)
    tree(x, -264 + rng() * 14, 1.45, rng() < 0.26);
  function bench(x, z, a) {
    const p = group(s, x, 0.14, z, a);
    for (let k = -2; k < 3; k++)
      B(p, 0x99512b, 0, 0.52, k * 0.115, 2.17, 0.08, 0.103);
    for (let y of [0.74, 0.92, 1.1])
      B(p, 0xa85b30, 0, y, -0.28, 2.17, 0.15, 0.08);
    for (let k of [-0.87, 0.87]) {
      for (let v of [-0.21, 0.21]) B(p, iron, k, 0.26, v, 0.086, 0.5, 0.086);
      B(p, iron, k, 0.76, -0.26, 0.09, 0.87, 0.08);
      R(p, brass, k, 0.62, 0, 0.24).rotation.y = PI / 2;
    }
    block(x, z, a ? 0.58 : 2.2, a ? 2.2 : 0.58);
  }
  for (let x of [-110, -103]) bench(x, -5, 0);
  bench(-8.6, -33, PI / 2);
  bench(7.46, -80, -PI / 2);
  for (let [x, z] of [
    [-8, -27],
    [-8.55, -36],
    [7.4, -38],
    [7, -44],
    [-9.6, -64],
    [-9.7, -74],
    [6, -83],
    [-113, -5],
    [-99, -5],
    [-62, -3],
    [-50, -2],
    [-26, -3],
    [-100, -20],
  ]) {
    const p = group(s, x, 0.14, z);
    mesh(p, new T.CylinderGeometry(0.48, 0.31, 0.71, 10), teal, 0, 0.355, 0);
    C(p, brass, 0, 0.69, 0, 0.51, 0.075);
    block(x, z, 0.72, 0.72);
    for (let i = 0; i < 24; i++) {
      let u = rng() - 0.5,
        v = rng() - 0.5;
      L(p, 0x547632, u, 0.82, v, 0.16, 0.26, 0.17);
      L(
        p,
        [0xe7503d, 0xffbd33, 0xffe2b6][i % 3],
        u,
        0.98 + rng() * 0.22,
        v,
        0.115,
      );
    }
  }
  const lights = Array.from({ length: 8 }, () => {
    let l = new T.PointLight(0xffae50, 20, 10, 1.8);
    scene.add(l);
    return l;
  });
  return (night) => {
    lamps.sort(
      (a, b) =>
        a.distanceToSquared(camera.position) -
        b.distanceToSquared(camera.position),
    );
    lights.forEach((l, i) => {
      l.position.copy(lamps[i]);
      l.intensity =
        (10 + night * 57) *
        Math.max(0, 1 - lamps[i].distanceTo(camera.position) / 54);
    });
  };
}
