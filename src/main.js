import { immersion } from "./world/immersion.js";
import { living } from "./world/living.js";
import { revival } from "./world/revival.js";
import { atmosphere } from "./world/atmosphere.js";
import { createRenderer } from "./engine/renderer.js";
import { createControls } from "./engine/controls.js";
import { buildings } from "./world/buildings.js";
import { streets } from "./world/streets.js";
import { createSteam } from "./effects/steam.js";
import { geographic } from "./world/geographic.js";
import { group, batch } from "./world/kit.js";
import { facades } from "./world/facades.js";
import { enrich } from "./world/enrichment.js";
import { guide } from "./characters/guide.js";
const demo = new URLSearchParams(location.search).get("world") === "demo";
const { scene, camera, renderer } = createRenderer();
const rotors = [],
  vents = [];
let obstacles = [],
  tick = () => {},
  bounds,
  host;
if (demo) {
  document.body.classList.add("demo");
  document.querySelector("#description").textContent =
    "The original Victorian test street, preserved from the first days of ClydeWorld.";
  const link = document.querySelector("#demo");
  link.href = "./";
  link.textContent = "Back to downtown ↗";
  streets(scene);
  obstacles = buildings(scene, rotors, vents);
} else {
  camera.far = 700;
  camera.near = 0.045;
  camera.fov = 58;
  camera.updateProjectionMatrix();
  bounds = { minX: -330, maxX: 270, minZ: -330, maxZ: 110 };
  const response = await fetch("./data/geography/downtown.json");
  if (!response.ok)
    throw Error(
      "Cannot load downtown.json. Start a local web server from the project root.",
    );
  const data = await response.json();
  const town = group(scene);
  geographic(town, data, obstacles);
  facades(town, data, rotors, vents, obstacles);
  const clock = living(town, data, obstacles, rotors),
    lights = enrich(town, scene, camera, obstacles);
  batch(town);
  for (const { object } of rotors) batch(object);
  const sky = atmosphere(scene, camera, renderer),
    train = revival(scene, data),
    sound = immersion(scene, camera, obstacles);
  host = guide(scene, camera);
  const views = [
    [
      "Robert & Rivet",
      -5.27,
      -18.06,
      -6.5,
      0.92,
      -21.6,
      "Meet Robert Clyde and his bulldog, Rivet, on a walk through a clockwork West Texas.",
    ],
    [
      "Oak Street",
      1,
      -5,
      -5,
      2,
      -27,
      "Start at Callahan Leatherpress and follow the brass lamps north past Jitters Coffee.",
    ],
    [
      "Bandstand",
      -110,
      4,
      -103,
      2,
      -14,
      "Cross North First to the pavilion. Look east for the painted locomotive and Burkett pecan.",
    ],
    [
      "Murals",
      -98.7,
      -18,
      -88,
      2.4,
      -18.35,
      "The train rolls out of the trees beside Clyde’s painted welcome on the east side of the plaza.",
    ],
    [
      "Bulldog",
      -10,
      -114,
      -21,
      3.8,
      -99,
      "Look for the bulldog high on the corner of Oak and North Second.",
    ],
    [
      "City Hall",
      -5,
      -210,
      -23,
      2.75,
      -204,
      "The Texas flag marks City Hall. Turn around to find the church and its open bell tower.",
    ],
    [
      "Fire hall",
      -166,
      12,
      -186,
      2.3,
      -6,
      "Visit Pizza House in the old fire station and the farm store next door.",
    ],
    [
      "Railroad",
      -98,
      29,
      -111,
      2,
      45,
      "Watch for the west-to-east steam train. Across the tracks, South First leads toward the water tower.",
    ],
  ];

  function jump(i) {
    document.body.classList.toggle("visiting", i !== 0);
    const [name, x, z, tx, ty, tz, desc] = views[i];
    if (!i) host.reset();
    const extra = i === 0 ? Math.max(0, 1.4 - camera.aspect) * 2 : 0;
    camera.position.set(x, 1.67, z + extra);
    camera.lookAt(tx, ty, tz);
    document.querySelector("#description").textContent = desc;
    document.querySelector("#location").textContent = name;
    document
      .querySelectorAll("nav button")
      .forEach((b, j) => b.classList.toggle("current", i === j));
    const start = document.querySelector("#start");
    if (!start.disabled) start.textContent = "Explore on foot";
  }
  views.forEach(([name], i) => {
    const b = document.createElement("button");
    b.textContent = name;
    b.onclick = () => jump(i);
    document.querySelector("nav").append(b);
  });
  jump(0);
  tick = (dt) => {
    const night = sky(dt);
    train(dt, night);
    lights(night);
    clock();
    sound(dt);
  };
}
const steam = createSteam(scene, vents);
// Cull static signs, windows and lamp halos beyond useful viewing range.
const details = [];
scene.updateMatrixWorld(true);
scene.traverse((o) => {
  if (
    o.isSprite ||
    (o.isMesh && o.material?.emissiveMap && !o.isInstancedMesh)
  ) {
    const pos = o.getWorldPosition(o.position.clone());
    if (!o.isSprite || o.position.equals(pos) === false)
      details.push([o, pos, o.isSprite ? 92 : 158]);
  }
});
const update = createControls(
  camera,
  renderer.domElement,
  obstacles,
  bounds,
  host,
);
let last = performance.now();
renderer.setAnimationLoop((now) => {
  const dt = Math.min((now - last) / 1000, 0.07);
  last = now;
  update(dt);
  steam(dt);
  tick(dt);
  for (const [o, pos, range] of details)
    o.visible = pos.distanceToSquared(camera.position) < range * range;
  for (const r of rotors) r.object.rotation.z += r.speed * dt;
  renderer.render(scene, camera);
});
