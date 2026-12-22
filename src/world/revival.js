import * as THREE from "three";
export function revival(scene, data) {
  const iron = new THREE.MeshStandardMaterial({
      color: 0x253b39,
      metalness: 0.45,
      roughness: 0.45,
    }),
    brass = new THREE.MeshStandardMaterial({
      color: 0xc39a52,
      metalness: 0.55,
      roughness: 0.32,
    }),
    wood = new THREE.MeshStandardMaterial({ color: 0x633d29, roughness: 0.75 }),
    red = new THREE.MeshStandardMaterial({ color: 0x672e26, roughness: 0.55 }),
    glass = new THREE.MeshStandardMaterial({
      color: 0xffdf9b,
      emissive: 0xff9a32,
      emissiveIntensity: 0.3,
    });
  const box = new THREE.BoxGeometry(1, 1, 1),
    cyl = new THREE.CylinderGeometry(1, 1, 1, 20),
    ball = new THREE.SphereGeometry(1, 12, 8);
  function part(p, g, m, x, y, z, w, h, d) {
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z);
    o.scale.set(w, h, d);
    o.castShadow = true;
    o.receiveShadow = true;
    p.add(o);
    return o;
  }
  const B = (p, m, x, y, z, w, h, d) => part(p, box, m, x, y, z, w, h, d),
    C = (p, m, x, y, z, r, h) => part(p, cyl, m, x, y, z, r, h, r);
  // A train follows the existing mapped track; no building or road coordinates are modified.
  const [a, b] = data.railroad,
    dx = b[0] - a[0],
    dz = b[1] - a[1],
    len = Math.hypot(dx, dz),
    ux = dx / len,
    uz = dz / len;
  const train = new THREE.Group();
  scene.userData.train = train;
  scene.add(train);
  train.rotation.y = -Math.atan2(dz, dx);
  const wheels = [];
  function wheel(x, y, z, r) {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z);
    train.add(pivot);
    const disk = C(pivot, iron, 0, 0, 0, r, 0.16);
    disk.rotation.x = Math.PI / 2;
    for (let i = 0; i < 8; i++) {
      const s = B(pivot, brass, 0, 0, 0, r * 1.65, 0.055, 0.18);
      s.rotation.z = (i * Math.PI) / 4;
    }
    wheels.push({ pivot, r });
  }
  B(train, iron, 0, 1.05, 0, 8, 0.45, 2.5);
  const boiler = C(train, iron, 0.9, 2.15, 0, 0.83, 4.7);
  boiler.rotation.z = Math.PI / 2;
  for (const x of [-1, 0.6, 2.1]) {
    const ring = C(train, brass, x, 2.15, 0, 0.86, 0.13);
    ring.rotation.z = Math.PI / 2;
  }
  B(train, red, -2.5, 2.35, 0, 2.2, 2.5, 2.45);
  B(train, iron, -2.5, 3.65, 0, 2.55, 0.18, 2.8);
  for (const z of [-1.24, 1.24]) B(train, glass, -2.5, 2.8, z, 1.2, 0.65, 0.06);
  C(train, iron, 2.45, 3.3, 0, 0.25, 1.2);
  C(train, brass, 2.45, 3.92, 0, 0.39, 0.16);
  C(train, brass, 0.3, 3.08, 0, 0.32, 0.55);
  B(train, red, 4, 0.85, 0, 0.65, 0.5, 2.7);
  part(train, ball, glass, 3.35, 2.45, 0, 0.23, 0.23, 0.23);
  for (const x of [-2.6, -0.7, 1.2, 3])
    for (const z of [-1.15, 1.15])
      wheel(x, x === 3 ? 0.66 : 0.84, z, x === 3 ? 0.55 : 0.73);
  for (let i = 0; i < 3; i++) {
    const x = -9 - i * 7;
    B(train, i === 0 ? iron : wood, x, 1.7, 0, 6.3, 2, 2.55);
    B(train, iron, x, 2.8, 0, 6.5, 0.2, 2.7);
    for (const z of [-1.15, 1.15])
      for (const t of [-2, 2]) wheel(x + t, 0.61, z, 0.5);
    if (i > 0)
      for (const z of [-1.29, 1.29])
        for (const t of [-2, 0, 2])
          B(train, glass, x + t, 2, z, 1.2, 0.75, 0.05);
  }
  for (const x of [-5, -12.5, -19.5]) B(train, iron, x, 1.04, 0, 3, 0.18, 0.3);
  for (const x of [-16, -23])
    for (const z of [-1.32, 1.32])
      for (let y of [1.46, 2.53]) B(train, brass, x, y, z, 6.26, 0.055, 0.04); // Keep the wheel rims on the rails and tie the three driving axles together.
  const rods = [];
  for (const z of [-1.29, 1.29]) {
    const link = B(train, brass, 0, 0, z, 3.98, 0.105, 0.09);
    rods.push(link);
    for (const x of [-2.6, -0.7, 1.2]) {
      const hub = C(train, brass, x, 0.84, z, 0.178, 0.13);
      hub.rotation.x = Math.PI / 2;
    }
  }
  const smokeCanvas = document.createElement("canvas");
  smokeCanvas.width = 64;
  smokeCanvas.height = 64;
  const ctx = smokeCanvas.getContext("2d"),
    gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(220,215,205,.65)");
  gradient.addColorStop(1, "rgba(220,215,205,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(smokeCanvas);
  const smoke = Array.from({ length: 24 }, () => {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
      }),
    );
    scene.add(s);
    return { s, age: 99 };
  });
  let travel = 222,
    emit = 0,
    next = 0;
  return (dt, night) => {
    glass.emissiveIntensity = 0.36 + night;
    travel = (travel + 9 * dt) % (len + 70);
    const t = travel - 30;
    train.position.set(a[0] + ux * t - uz * 2, 0.145, a[1] + uz * t + ux * 2);
    for (const w of wheels) w.pivot.rotation.z -= (9 * dt) / w.r;
    for (const rod of rods) {
      rod.position.x = -0.7 + 0.36 * Math.cos(wheels[0].pivot.rotation.z);
      rod.position.y = 0.84 + 0.36 * Math.sin(wheels[0].pivot.rotation.z);
    }
    emit += dt;
    if (emit > 0.14) {
      emit = 0;
      const p = smoke[next++ % smoke.length];
      p.age = 0;
      p.s.position.copy(train.localToWorld(new THREE.Vector3(2.45, 4.05, 0)));
    }
    for (const p of smoke) {
      p.age += dt;
      p.s.visible = p.age < 3.3;
      if (p.s.visible) {
        p.s.position.y += dt * 1.7;
        p.s.position.x += dt * 0.65;
        p.s.scale.setScalar(0.7 + p.age * 1.1);
        p.s.material.opacity = Math.max(0, 0.65 * (1 - p.age / 3.3));
      }
    }
  };
}
