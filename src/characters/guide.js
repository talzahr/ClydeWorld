import * as T from "three";
import {
  PI,
  group,
  B,
  C,
  S,
  R,
  rod,
  gear,
  iron,
  brass,
  cream,
  red,
  teal,
  copper,
  mesh,
  shadow,
  batch,
} from "../world/kit.js";
const brown = 0x512717,
  black = 0x251c1c,
  skin = 0xeaa070,
  coat = 0x12494c,
  pants = 0x313b47;
function taper(p, c, x, y, z, a, b, h, d = 1) {
  const o = mesh(p, new T.CylinderGeometry(a, b, h, 24), c, x, y, z);
  o.scale.z = d;
  return o;
}
function arc(p, c, r, ...pts) {
  const curve = new T.CatmullRomCurve3(pts.map((v) => new T.Vector3(...v)));
  mesh(p, new T.TubeGeometry(curve, 16, r, 8), c, 0, 0, 0);
}
function engineer(root) {
  const body = group(root),
    legs = [],
    arms = [],
    eyes = [];
  const head = group(body, 0, 1.598, 0);
  S(head, skin, 0, 0.01, 0, 0.2, 0.221, 0.188);
  S(head, skin, 0, -0.072, 0.025, 0.182, 0.159, 0.156);
  S(head, brown, 0, 0.03, -0.069, 0.212, 0.22, 0.167);
  C(body, cream, 0, 1.39, 0, 0.119, 0.154);
  for (const k of [-1, 1]) {
    S(head, skin, k * 0.197, -0.025, 0.009, 0.041, 0.062, 0.032);
    S(head, brown, k * 0.178, 0.037, 0.041, 0.026, 0.115, 0.07);
    S(head, 0xd6563e, k * 0.112, -0.061, 0.142, 0.052, 0.026, 0.018);
    const eye = group(head, 0.084 * k, 0.019, 0.164);
    eye.userData.moving = true;
    eyes.push(eye);
    S(eye, cream, 0, 0, 0, 0.042, 0.046, 0.025);
    S(eye, 0x382318, 0, -0.003, 0.018, 0.027, 0.034, 0.019);
    S(eye, 0xfff3c9, -0.009, 0.012, 0.036, 0.0075);
    S(head, brown, 0.089 * k, 0.078, 0.168, 0.064, 0.016, 0.016).rotation.z =
      -k * 0.15;
    S(head, brown, k * 0.058, -0.087, 0.192, 0.081, 0.037, 0.036).rotation.z =
      -0.24 * k;
    arc(
      head,
      brown,
      0.015,
      [k * 0.076, -0.09, 0.2],
      [k * 0.148, -0.102, 0.194],
      [k * 0.185, -0.06, 0.198],
    );
  }
  S(head, skin, 0, -0.027, 0.187, 0.046, 0.052, 0.047);
  arc(
    head,
    0x8d4631,
    0.006,
    [-0.047, -0.135, 0.172],
    [0, -0.145, 0.173],
    [0.047, -0.135, 0.172],
  );
  S(head, brown, 0, -0.198, 0.112, 0.068, 0.041, 0.039);
  // Felt top hat and leather-strapped brass goggles.
  C(head, black, 0, 0.174, 0, 0.294, 0.031);
  C(head, brass, 0, 0.163, 0, 0.291, 0.007);
  taper(head, black, 0, 0.325, 0, 0.227, 0.201, 0.287);
  C(head, brown, 0, 0.246, 0, 0.218, 0.089);
  C(head, brass, 0, 0.203, 0, 0.221, 0.012);
  C(head, brass, 0, 0.469, 0, 0.234, 0.009);
  for (const k of [-1, 1]) {
    const lens = group(head, k * 0.098, 0.27, 0.196, k * 0.37);
    C(lens, brass, 0, 0, 0, 0.087, 0.076).rotation.x = PI / 2;
    C(lens, 0x183441, 0, 0, 0.039, 0.072, 0.007).rotation.x = PI / 2;
    S(lens, 0x318894, 0, 0, 0.043, 0.064, 0.064, 0.019);
    S(lens, 0xadf7ec, -0.022, 0.021, 0.06, 0.017, 0.009, 0.003);
    R(lens, brass, 0, 0, 0.048, 0.073);
  }
  const pin = gear(head, -0.213, 0.367, 0.065, 0.064);
  pin.rotation.y = -1.2;
  taper(body, coat, 0, 1.12, 0, 0.237, 0.192, 0.55, 0.7);
  taper(body, coat, 0, 0.785, -0.033, 0.194, 0.247, 0.22, 0.72);
  S(body, 0xb76623, 0, 1.12, 0.103, 0.142, 0.287, 0.071);
  S(body, cream, 0, 1.329, 0.125, 0.104, 0.125, 0.054);
  S(body, red, 0, 1.32, 0.188, 0.052, 0.045, 0.036);
  C(body, brown, 0, 0.92, 0, 0.211, 0.081).scale.z = 0.16;
  B(body, brass, 0, 0.92, 0.173, 0.104, 0.067, 0.026);
  for (let i = 0; i < 4; i++) S(body, brass, 0, 1.208 - i * 0.065, 0.18, 0.012);
  arc(
    body,
    brass,
    0.005,
    [0.01, 1.08, 0.18],
    [0.105, 1, 0.183],
    [0.183, 1.126, 0.125],
  );
  C(body, brass, 0.163, 1.118, 0.142, 0.037, 0.02).rotation.x = PI / 2;
  for (const k of [-1, 1]) {
    B(body, 0x246164, k * 0.151, 1.231, 0.143, 0.093, 0.35, 0.036).rotation.z =
      -k * 0.394;
    B(body, brass, k * 0.107, 1.234, 0.167, 0.008, 0.36, 0.01).rotation.z =
      -k * 0.394;
    S(body, red, k * 0.048, 1.344, 0.18, 0.048, 0.034, 0.024);
    const arm = group(body, k * 0.242, 1.336, 0);
    arms.push(arm);
    arm.rotation.z = k * 0.125;
    S(arm, coat, 0, -0.134, 0, 0.087, 0.216, 0.1);
    S(arm, brass, 0, 0.002, 0.002, 0.104, 0.039, 0.117);
    S(arm, coat, 0, -0.379, 0.044, 0.077, 0.169, 0.083).rotation.x = -0.25;
    for (let i of [0, 1])
      C(arm, brass, 0, -0.48 + i * 0.061, 0.074, 0.079, 0.022);
    S(arm, brown, 0, -0.561, 0.09, 0.075, 0.093, 0.072);
    S(arm, 0x8c4926, -k * 0.048, -0.543, 0.142, 0.032, 0.062, 0.039);
    const leg = group(root, k * 0.108, 0.822, 0);
    legs.push(leg);
    S(leg, pants, 0, -0.195, 0, 0.113, 0.298, 0.13);
    taper(leg, brown, 0, -0.576, 0, 0.092, 0.079, 0.356);
    C(leg, copper, 0, -0.413, 0, 0.101, 0.048);
    S(leg, brown, 0, -0.718, 0.059, 0.1, 0.09, 0.166);
    S(leg, black, 0, -0.789, 0.066, 0.105, 0.032, 0.167);
  }
  return { body, head, legs, arms, eyes };
}
function bulldog(dog) {
  const fawn = 0xc7793d,
    white = 0xffe9c6;
  const head = group(dog, 0, 0.493, 0.164),
    legs = [];
  S(dog, fawn, 0, 0.332, -0.061, 0.226, 0.209, 0.361);
  S(dog, white, 0, 0.338, 0.126, 0.24, 0.235, 0.194);
  C(dog, red, 0, 0.41, 0.111, 0.259, 0.087);
  S(dog, brass, 0, 0.369, 0.375, 0.046, 0.055, 0.013);
  S(head, white, 0, 0.048, 0, 0.266, 0.222, 0.208);
  for (let k of [-1, 1]) {
    S(head, fawn, k * 0.204, 0.186, -0.034, 0.088, 0.081, 0.047).rotation.z =
      k * 0.47;
    S(head, brown, k * 0.212, 0.156, 0, 0.052, 0.046, 0.018);
    S(
      head,
      k === 1 ? fawn : white,
      k * 0.116,
      0.102,
      0.117,
      0.107,
      0.133,
      0.079,
    );
    S(head, black, k * 0.102, 0.073, 0.196, 0.034, 0.041, 0.028);
    S(head, white, k * 0.109, 0.085, 0.221, 0.011);
    S(
      head,
      k === 1 ? brown : fawn,
      k * 0.11,
      0.135,
      0.184,
      0.065,
      0.02,
      0.02,
    ).rotation.z = k * 0.22;
    for (let j of [-1, 1]) {
      const leg = group(dog, 0.146 * k, 0.274, -0.074 + j * 0.203);
      legs.push(leg);
      S(leg, white, 0, -0.093, 0, 0.076, 0.146, 0.078);
      S(leg, white, 0, -0.216, 0.035, 0.085, 0.052, 0.098);
      for (let n of [-1, 1])
        S(leg, fawn, 0.025 * n, -0.222, 0.128, 0.006, 0.017, 0.005);
    }
  }
  S(head, brown, 0, -0.079, 0.192, 0.135, 0.074, 0.076);
  S(head, 0xed7870, 0, -0.126, 0.255, 0.052, 0.069, 0.022);
  for (let k of [-1, 1]) {
    S(head, white, k * 0.07, -0.03, 0.219, 0.09, 0.081, 0.072);
    for (let i = 0; i < 3; i++)
      S(
        head,
        brown,
        k * (0.066 + i * 0.015),
        -0.039 + (i % 2) * 0.024,
        0.291 - i * 0.004,
        0.005,
      );
  }
  S(head, black, 0, 0.023, 0.272, 0.075, 0.048, 0.034);
  const tail = group(dog, 0, 0.39, -0.365);
  S(tail, white, 0, 0.056, -0.055, 0.037, 0.098, 0.036).rotation.x = -0.68;
  return { head, legs, tail };
}
export function guide(scene, camera) {
  const root = group(scene, -5.32, 0.07, -21.6),
    dog = group(scene, -4.42, 0.07, -21.49);
  const man = engineer(root),
    pup = bulldog(dog);
  shadow(root, 0, 0.008, 0, 1.39, 0.85);
  shadow(dog, 0, 0.008, 0, 1.14, 1.41);
  batch(man.head);
  batch(pup.head);
  let t = 0,
    phase = 0,
    walk = 0,
    target = -29,
    wait = 1;
  function reset() {
    root.position.z = -21.6;
    dog.position.z = -21.49;
    wait = 2;
    walk = 0;
    target = -29;
  }
  function distance() {
    return Math.hypot(
      camera.position.x - root.position.x,
      camera.position.z - root.position.z,
    );
  }
  function tick(dt, active, talk) {
    t += dt;
    const near = distance() < 4.7;
    if (active && !near && !talk) wait -= dt;
    const moving = active && !near && !talk && wait <= 0;
    const sign = Math.sign(target - root.position.z);
    walk = T.MathUtils.damp(walk, moving ? 1 : 0, 8, dt);
    if (moving) {
      root.position.z +=
        sign * Math.min(dt * 1.04, Math.abs(target - root.position.z));
      if (Math.abs(target - root.position.z) < 0.01) {
        target = target === -29 ? -14 : -29;
        wait = 4;
      }
    }
    dog.position.z = root.position.z + 0.11;
    phase += dt * 6 * walk;
    for (const o of [root, dog]) {
      const a = near
        ? Math.atan2(
            camera.position.x - o.position.x,
            camera.position.z - o.position.z,
          )
        : sign < 0
          ? PI
          : 0;
      const d = a - o.rotation.y;
      o.rotation.y +=
        Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 6);
    }
    const stride = Math.sin(phase) * walk;
    man.legs.forEach((l, i) => {
      l.rotation.x = (i ? 1 : -1) * 0.45 * stride;
      man.arms[i].rotation.x = -l.rotation.x - 0.09;
    });
    man.body.position.y = 0.007 * Math.sin(t * 2.7) + 0.026 * Math.abs(stride);
    man.head.rotation.set(
      0.025 * Math.cos(t * 3) + (talk ? 0.05 * Math.sin(t * 8) : 0),
      0.073 * Math.sin(t),
      0.034 * Math.sin(t * 1.7),
    );
    man.eyes.forEach((e) => (e.scale.y = t % 4.9 < 0.12 ? 0.1 : 1));
    pup.tail.rotation.z = Math.sin(t * 10) * 0.82;
    pup.head.rotation.z = 0.155 * Math.sin(t * 1.71);
    pup.head.rotation.x = near ? -0.18 : -0.04;
    pup.legs.forEach(
      (l, i) =>
        (l.rotation.x =
          (i === 1 || i === 2 ? 1 : -1) * Math.sin(phase * 2) * walk * 0.52),
    );
  }
  return { tick, reset, distance, root, dog };
}
