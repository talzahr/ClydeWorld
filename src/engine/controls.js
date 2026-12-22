import { topics } from "../characters/stories.js";
import * as T from "three";
import { PointerLockControls } from "three/addons/controls/PointerLockControls.js";
export function createControls(
  camera,
  canvas,
  obstacles,
  bounds = { minX: -29, maxX: 29, minZ: -39, maxZ: 39 },
  guide,
) {
  const controls = new PointerLockControls(camera, canvas),
    keys = new Set(),
    body = document.body;
  const start = document.querySelector("#start"),
    talk = document.querySelector("#talk"),
    meet = document.querySelector("#meet"),
    prompt = document.querySelector("#prompt");
  let active = false,
    drag = false;
  let beforeTalk;
  const close = () => {
    if (beforeTalk) {
      camera.quaternion.copy(beforeTalk);
      beforeTalk = null;
    }
    talk.hidden = true;
    body.classList.remove("talking");
    controls.enabled = true;
    keys.clear();
  };
  function playing(value) {
    active = value;
    keys.clear();
    body.classList.toggle("playing", value);
    start.textContent = "Resume walk";
    body.classList.toggle("visiting", !value && !!guide);
    if (!value && guide) {
      document.querySelector("#description").textContent =
        "Resume where you stopped or choose a destination below.";
      document
        .querySelectorAll("nav button")
        .forEach((b) => b.classList.remove("current"));
    }
    if (!active) close();
  }
  const hint = document.querySelector("#location");
  let timer;
  function explain(text) {
    hint.textContent = text;
    hint.classList.add("visible");
    clearTimeout(timer);
    timer = setTimeout(() => hint.classList.remove("visible"), 5200);
  }
  controls.addEventListener("lock", () => {
    if (active) explain("Mouse to look · Esc for menu");
    else document.exitPointerLock();
  });
  controls.addEventListener("unlock", () => playing(false));
  document.addEventListener("pointerlockerror", () => {
    if (active) explain("Drag to look · WASD to walk · Esc for menu");
  });
  start.onclick = () => {
    start.blur();
    playing(true);
    explain("WASD to walk · Drag to look · Click for mouse look");
  };
  start.textContent = "Explore on foot";
  start.disabled = false;
  let moved = false;
  canvas.onclick = () => {
    if (!active || moved || controls.isLocked || !talk.hidden) return;
    const fallback = () => explain("Drag to look · WASD to walk · Esc for menu");
    try {
      if (!canvas.requestPointerLock) return fallback();
      canvas.requestPointerLock()?.catch(fallback);
    } catch { fallback(); }
  };
  // Drag look also works where the host browser cannot grant pointer lock.
  canvas.onpointerdown = (e) => {
    if (active && !controls.isLocked && talk.hidden) {
      moved = false;
      drag = true;
      canvas.setPointerCapture(e.pointerId);
    }
  };
  canvas.onlostpointercapture = () => (drag = false);
  canvas.onpointermove = (e) => {
    if (drag && active && talk.hidden && !controls.isLocked) {
      if (e.movementX || e.movementY) moved = true;
      camera.rotation.order = "YXZ";
      camera.rotation.y -= e.movementX * 0.003;
      camera.rotation.x = T.MathUtils.clamp(
        camera.rotation.x - e.movementY * 0.003,
        -1.53,
        1.53,
      );
    }
  };
  addEventListener("blur", () => keys.clear());
  addEventListener("keyup", (e) => keys.delete(e.code));
  function line(i) {
    document.querySelector("#line").textContent = topics[i][1];
  }
  for (let [i, [name]] of topics.entries()) {
    const b = document.createElement("button");
    b.textContent = i + 1 + "  " + name;
    b.onclick = () => (i === 3 ? close() : line(i));
    document.querySelector("#topics").append(b);
  }
  function speak() {
    if (!guide || guide.distance() > 4.7) return;
    beforeTalk = camera.quaternion.clone();
    keys.clear();
    controls.enabled = false;
    talk.hidden = false;
    prompt.hidden = true;
    body.classList.add("talking");
    camera.lookAt(guide.root.position.x + 0.18, 1.25, guide.root.position.z);
    document.querySelector("#line").textContent =
      "Howdy! Robert Clyde, at your service. The fellow with the good ears is Rivet. What brings you to Oak Street?";
  }
  meet.onclick = speak;
  addEventListener("keydown", (e) => {
    if (e.repeat) return;
    if (!talk.hidden) {
      if (["Escape", "KeyE", "Digit4"].includes(e.code)) close();
      else if (/^Digit[123]$/.test(e.code)) line(+e.code.at(-1) - 1);
      return;
    }
    if (guide) {
      const b = { KeyT: "time", KeyY: "cycle", KeyP: "parcels", KeyM: "sound" }[
        e.code
      ];
      if (b) document.getElementById(b).click();
      if (e.code === "KeyE") speak();
    }
    if (active && e.code === "Escape" && !controls.isLocked) playing(false);
    if (active && talk.hidden) keys.add(e.code);
  });
  const valid = (x, z) =>
    x > bounds.minX &&
    x < bounds.maxX &&
    z > bounds.minZ &&
    z < bounds.maxZ &&
    !obstacles.some(
      (b) =>
        x > b.min.x - 0.32 &&
        x < b.max.x + 0.32 &&
        z > b.min.z - 0.32 &&
        z < b.max.z + 0.32,
    ) &&
    (!guide ||
      [guide.root, guide.dog].every(
        (o) => Math.hypot(o.position.x - x, o.position.z - z) > 0.57,
      ));
  const forward = new T.Vector3(),
    right = new T.Vector3(),
    up = new T.Vector3(0, 1, 0);
  return (dt) => {
    const can = guide && guide.distance() < 4.7;
    meet.hidden = !can;
    prompt.hidden = !can || !active || !talk.hidden;
    guide?.tick(dt, active, !talk.hidden);
    if (!active || !talk.hidden) return;
    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();
    right.crossVectors(forward, up);
    const motion = forward
      .multiplyScalar(keys.has("KeyW") - keys.has("KeyS"))
      .addScaledVector(right, keys.has("KeyD") - keys.has("KeyA"));
    const p = camera.position;
    if (motion.lengthSq()) {
      motion
        .normalize()
        .multiplyScalar(
          (keys.has("ShiftLeft") || keys.has("ShiftRight") ? 8 : 4.4) * dt,
        );
      if (valid(p.x + motion.x, p.z)) p.x += motion.x;
      if (valid(p.x, p.z + motion.z)) p.z += motion.z;
    }
  };
}
