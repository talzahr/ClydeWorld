import * as THREE from "three";
export function immersion(scene, camera, obstacles) {
  const root = new THREE.Group();
  root.position.set(-105, 0, -24);
  obstacles.push(
    new THREE.Box3().setFromCenterAndSize(
      new THREE.Vector3(-105, 1, -24),
      new THREE.Vector3(2.6, 2, 1.5),
    ),
  );
  scene.add(root);
  const iron = new THREE.MeshStandardMaterial({
      color: 0x35423e,
      metalness: 0.55,
      roughness: 0.4,
    }),
    brass = new THREE.MeshStandardMaterial({
      color: 0xb88b43,
      metalness: 0.65,
      roughness: 0.35,
    });
  function part(g, m, x, y, z) {
    const o = new THREE.Mesh(g, m);
    o.position.set(x, y, z);
    o.castShadow = true;
    root.add(o);
    return o;
  }
  part(new THREE.BoxGeometry(2.6, 0.35, 1.2), iron, 0, 0.18, 0);
  part(new THREE.CylinderGeometry(0.45, 0.45, 1.4, 20), brass, 0, 1, 0);
  const wheels = [];
  for (const [x, r] of [
    [-0.72, 0.56],
    [0.27, 0.43],
  ]) {
    const w = new THREE.Group();
    w.position.set(x, 1.3, 0.66);
    root.add(w);
    w.add(new THREE.Mesh(new THREE.TorusGeometry(r, 0.065, 8, 32), brass));
    for (let j = 0; j < 16; j++) {
      const a = (j * Math.PI) / 8;
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.12), brass);
      t.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
      t.rotation.z = a;
      w.add(t);
    }
    for (let j = 0; j < 3; j++) {
      const t = new THREE.Mesh(
        new THREE.BoxGeometry(r * 1.8, 0.06, 0.09),
        iron,
      );
      t.rotation.z = (j * Math.PI) / 3;
      w.add(t);
    }
    wheels.push(w);
  }
  let ac,
    master,
    trainGain,
    trainPan,
    steamGain,
    steamPan,
    enabled = false,
    lastWhistle = -100,
    time = 0;
  const button = document.querySelector("#sound");
  function source(freq, type, gain, pan) {
    const o = ac.createOscillator();
    o.type = type;
    o.frequency.value = freq;
    o.connect(gain);
    o.start();
  }
  button.onclick = async () => {
    try {
      if (!ac) {
        ac = new AudioContext();
        master = ac.createGain();
        master.gain.value = 0.3;
        master.connect(ac.destination);
        trainGain = ac.createGain();
        trainGain.gain.value = 0;
        trainPan = ac.createStereoPanner();
        trainGain.connect(trainPan).connect(master);
        source(48, "triangle", trainGain);
        steamGain = ac.createGain();
        steamGain.gain.value = 0;
        steamPan = ac.createStereoPanner();
        steamGain.connect(steamPan).connect(master);
        const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate),
          d = buf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const n = ac.createBufferSource();
        n.buffer = buf;
        n.loop = true;
        const f = ac.createBiquadFilter();
        f.type = "bandpass";
        f.frequency.value = 1300;
        n.connect(f).connect(steamGain);
        n.start();
      }
      enabled = !enabled;
      if (enabled) await ac.resume();
      else await ac.suspend();
      button.setAttribute("aria-pressed", String(enabled));
      button.title = enabled ? "Mute sound" : "Enable sound";
    } catch (e) {
      button.textContent = "Audio unavailable";
    }
  };
  function spatial(pos, g, p, volume) {
    const v = pos.clone().sub(camera.position),
      dist = v.length(),
      right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    p.pan.value = THREE.MathUtils.clamp(v.normalize().dot(right), -1, 1);
    g.gain.value = volume / (1 + (dist / 18) ** 2);
    return dist;
  }
  return (dt) => {
    time += dt;
    wheels[0].rotation.z += dt * 0.7;
    wheels[1].rotation.z -= dt * 0.91;
    if (enabled) {
      spatial(root.position, steamGain, steamPan, 0.08);
      const train = scene.userData.train;
      if (train) {
        const dist = spatial(
          train.position,
          trainGain,
          trainPan,
          0.25 * (0.55 + 0.45 * Math.sin(time * 12) ** 2),
        );
        if (dist < 65 && time - lastWhistle > 35) {
          lastWhistle = time;
          const o = ac.createOscillator(),
            g = ac.createGain();
          o.type = "triangle";
          o.frequency.setValueAtTime(420, ac.currentTime);
          o.frequency.linearRampToValueAtTime(360, ac.currentTime + 1.5);
          g.gain.setValueAtTime(0, ac.currentTime);
          g.gain.linearRampToValueAtTime(0.15, ac.currentTime + 0.2);
          g.gain.linearRampToValueAtTime(0, ac.currentTime + 1.7);
          o.connect(g).connect(trainPan);
          o.start();
          o.stop(ac.currentTime + 1.8);
        }
      }
    }
  };
}
