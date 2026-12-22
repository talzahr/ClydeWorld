import * as T from "three";
import { V, texture, seed } from "./kit.js";
export function atmosphere(scene, camera, renderer) {
  const rng = seed(),
    noise = texture(256, 256, (g) => {
      for (let x = 0; x < 256; x++)
        for (let y = 0; y < 256; y++) {
          let a = Math.floor(rng() * 256);
          g.fillStyle = "rgb(" + [a, a, a] + ")";
          g.fillRect(x, y, 1, 1);
        }
    });
  noise.colorSpace = T.NoColorSpace;
  const uniforms = {
    dir: { value: new V() },
    n: { value: noise },
    age: { value: 0 },
    day: { value: 1 },
    dusk: { value: 1 },
  };
  const sky = new T.Mesh(
    new T.SphereGeometry(550, 32, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms,
      vertexShader:
        "varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 ray; uniform sampler2D n;uniform float age,day,dusk;uniform vec3 dir;
 float cloud(vec2 p){float f=0.,w=.55;for(int i=0;i<5;i++){f+=texture2D(n,p/256.).r*w;p=mat2(1.6,-1.2,1.2,1.6)*p+12.;w*=.51;}return f;}
 void main(){
 vec3 d=normalize(ray);float v=max(0.,d.y);float s=distance(d,dir);float edge=exp(-3.4*v);
 vec3 horizon=mix(vec3(.75,.87,1.),vec3(1.5,.55,.2),dusk);
 vec3 top=mix(vec3(.055,.27,.56),vec3(.037,.141,.24),dusk);
 vec3 col=mix(mix(vec3(.003,.009,.035),vec3(.045,.076,.16),edge),mix(top,horizon,edge),day);
 vec2 p=d.xz/(v+.08)*2.4+vec2(age*.014,0.);
 float f=cloud(p);float a=smoothstep(.48,.75,f)*smoothstep(.005,.14,v);
 vec3 c=mix(vec3(1.1,.94,.85),vec3(.25,.31,.44),smoothstep(.51,.87,f));
 col=mix(col,mix(vec3(.04,.055,.11),c*mix(vec3(1.),vec3(1.25,.58,.39),dusk),day),a*.85);
 col+=vec3(1.,.55,.17)*(exp(-s*5.)*1.3+exp(-s*22.)*3.)*day;
 col+=vec3(4.,3.5,2.)*(1.-smoothstep(.037,.039,s))*day;
 float m=distance(d,normalize(vec3(.48,.36,-1.)));
 col+=(vec3(.75,.83,1.)*(1.-smoothstep(.038,.04,m)+.24*exp(-m*8.))+
 vec3(step(.997,texture2D(n,floor(p*25.)/256.).r))*.65*smoothstep(.08,.3,v))*(1.-day);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`,
    }),
  );
  sky.renderOrder = -10;
  scene.add(sky);
  const sun = scene.children.find((x) => x.isDirectionalLight),
    hemi = scene.children.find((x) => x.isHemisphereLight);
  scene.add(sun.target);
  scene.fog.density = 0.0064;
  sun.shadow.normalBias = 0.021;
  sun.shadow.bias = -0.00021;
  Object.assign(sun.shadow.camera, {
    left: -34,
    right: 34,
    top: 34,
    bottom: -34,
    far: 195,
  });
  sun.shadow.camera.updateProjectionMatrix();
  // A small studio panorama gives the brasswork bright bands even in shade.
  const env = texture(512, 256, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 256);
    ["#243949", "#ffe4b2", "#3a2924", "#956546"].forEach((c, i) =>
      grad.addColorStop([0, 0.48, 0.53, 1][i], c),
    );
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = "#fff";
    for (let x of [48, 230, 409]) g.fillRect(x, 25, 35, 98);
  });
  env.mapping = T.EquirectangularReflectionMapping;
  scene.environment = env;
  let hour = 17.35,
    auto = false;
  const time = document.querySelector("#time"),
    cycle = document.querySelector("#cycle");
  time.onclick = () => {
    auto = false;
    hour = hour >= 19 || hour < 6 ? 8 : hour < 10 ? 13 : hour < 16 ? 17.35 : 22;
  };
  cycle.onclick = () => (auto = !auto);
  return (dt) => {
    if (auto) hour = (hour + dt / 35) % 24;
    const h = ((hour - 6) * Math.PI) / 12,
      y = Math.sin(h),
      day = T.MathUtils.smoothstep(y, -0.16, 0.16),
      dusk = 1 - T.MathUtils.smoothstep(y, 0.11, 0.55);
    const dir = uniforms.dir.value
      .set(0.16 * Math.cos(h), y, Math.cos(h))
      .normalize();
    uniforms.day.value = day;
    uniforms.dusk.value = dusk;
    uniforms.age.value += dt;
    sky.position.copy(camera.position);
    sun.target.position.copy(camera.position);
    sun.position
      .copy(camera.position)
      .addScaledVector(day > 0.15 ? dir : new V(0.48, 0.6, -1).normalize(), 85);
    sun.intensity = 0.42 + 2.85 * day;
    sun.color
      .set(day < 0.2 ? 0x8eafff : 0xfff6de)
      .lerp(new T.Color(0xffad61), day * dusk);
    hemi.color.set(0xc6dfff);
    hemi.groundColor.set(0xffba8d);
    hemi.intensity = 0.28 + 1.38 * day;
    scene.environmentIntensity = 0.23 + 0.5 * day;
    scene.fog.color
      .set(0x263550)
      .lerp(new T.Color(0xd2e5f7).lerp(new T.Color(0xffbd8b), dusk), day);
    const name =
      day < 0.3
        ? "Night"
        : hour < 10
          ? "Morning"
          : hour < 16
            ? "Daylight"
            : "Sunset";
    if (time.textContent !== name) time.textContent = name;
    cycle.setAttribute("aria-pressed", String(auto));
    return 1 - day + 0.4 * day * dusk;
  };
}
