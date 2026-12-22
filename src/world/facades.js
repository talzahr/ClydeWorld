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
  rod,
  gear,
  glow,
  halo,
  label,
  texture,
  iron,
  teal,
  copper,
  red,
  brass,
  cream,
  mesh,
  seed,
} from "./kit.js";
import { paving } from "./geographic.js";
// Field photos supply the color, opening and sign cues. Extra trim is fictional.
const shops = {
  12224: ["CALLAHAN", 0x354455, iron, "oak"],
  12223: ["PRINT & BINDERY", 0x97523c, 0x59402b, "works"],
  12222: ["OAK MERCANTILE", 0xa86c50, teal, "awn"],
  12221: ["", 0xbd9b78, 0x896f52, "closed"],
  12220: ["", 0xd6c5ab, 0x914131, "rehab"],
  12219: ["", 0xede0c6, 0x47483f, "office"],
  12218: ["", 0xede0c6, 0x47483f, "office"],
  12211: ["Bailey-Howard", 0xdcc9af, 0x343b48, "portico"],
  12212: ["FEATHERED STAR", 0x983932, 0x263238, "star"],
  12213: ["Jitters Coffee", 0xa99985, 0x71312c, "cafe"],
  12214: ["", 0xe6e5d7, red, "shade"],
  12215: ["", 0xa56345, teal, "library"],
  12217: ["CLYDE PUBLIC LIBRARY", 0xae6744, teal, "library"],
  12225: ["", 0xdcc392, 0x7a4633, "closed"],
  12227: ["CALLAHAN THRIFT", 0xc08189, 0x702b43, "awn"],
  studio: ["WONDERLAND", 0x995536, 0x403536, "studio"],
  12230: ["", 0x766e62, 0x254344, "arcade"],
  12237: ["COMMUNITY CENTER", 0x98a6a2, 0x3d5257, "tin"],
  122440: ["CLYDE  •  VOLUNTEER FIRE & RESCUE", 0xe5ddca, red, "fire"],
  12241: ["FARM & RANCH", 0xc9c8af, teal, "farm"],
  12161: ["CITY OF CLYDE", 0xb66d47, 0x243a54, "hall"],
  12162: ["", 0xb18b68, red, "shade"],
  12163: ["Jasmine’s Boutique", 0x47515b, teal, "cafe"],
  12164: ["JUSTICE OF THE PEACE", 0xe2c399, 0x4a5048, "office"],
  12165: ["THE PAINTED LADY", 0xd7ae88, 0x564038, "awn"],
  12166: ["", 0xd6a588, 0x544539, "shade"],
  12176: ["", 0xf1dbbc, teal, "house"],
  12178: ["FELLOWSHIP HALL", 0xccc7b5, 0x4a5254, "tin"],
  12179: ["", 0x995f42, 0x573529, "chapel"],
};
function glassTexture(kind) {
  const rand = seed(98);
  const map = texture(256, 384, (g, w, h) => {
    const a = g.createLinearGradient(0, 0, 0, h);
    a.addColorStop(0, "#303647");
    a.addColorStop(0.36, "#75513b");
    a.addColorStop(0.67, "#e9a555");
    a.addColorStop(1, "#422a25");
    g.fillStyle = a;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 18; i++) {
      g.fillStyle = "rgba(255,198,118,.11)";
      g.fillRect(rand() * w, 0, rand() * 19, h);
    }
    if (kind === "books")
      for (let j of [255, 318]) {
        for (let x = 5; x < w; x += 14) {
          g.fillStyle = ["#694338", "#a76b36", "#524038", "#823729", "#324346"][
            Math.floor(rand() * 5)
          ];
          g.fillRect(x, j, 12, -12 - 43 * rand());
        }
        g.fillStyle = "#291d1c";
        g.fillRect(0, j, w, 8);
      }
    g.fillStyle = "#302322";
    g.fillRect(126, 0, 4, 98);
    g.beginPath();
    g.ellipse(128, 117, 39, 24, 0, Math.PI, Math.PI * 2);
    g.fill();
    const b = g.createRadialGradient(128, 123, 4, 128, 123, 98);
    b.addColorStop(0, "#fffaab");
    b.addColorStop(0.22, "#ffc154aa");
    b.addColorStop(1, "#ff630000");
    g.fillStyle = b;
    g.fillRect(0, 0, w, h);
    if (kind === "blinds") {
      g.fillStyle = "#1b354685";
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 18; i++) {
        g.fillStyle = "#f4d9aa40";
        g.fillRect(0, i * 14, w, 9);
      }
      g.fillStyle = "#31251ead";
      g.fillRect(0, 313, w, 71);
    } else if (kind === "chapel") {
      g.fillStyle = "#142c3d";
      g.fillRect(0, 0, w, h);
      for (let i = -1; i < 8; i++)
        for (let j = -1; j < 10; j++) {
          g.save();
          g.translate(i * 42, j * 42);
          g.rotate(Math.PI / 4);
          g.fillStyle = ["#277e8f", "#f1b653", "#923a32", "#56859f"][
            Math.floor(rand() * 4)
          ];
          g.fillRect(-13, -13, 26, 26);
          g.restore();
        }
    } else if (kind === "cafe") {
      g.fillStyle = "#442716";
      g.fillRect(0, 298, w, 12);
      for (let i of [41, 128, 215]) {
        g.strokeStyle = "#ffdda0";
        g.lineWidth = 6;
        g.beginPath();
        g.arc(i + 25, 274, 12, 0, Math.PI * 2);
        g.stroke();
        g.fillStyle = "#f7d6a5";
        g.beginPath();
        g.arc(i, 261, 32, 0, Math.PI);
        g.fill();
        g.fillRect(i - 37, 291, 74, 4);
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(i, 252);
        g.bezierCurveTo(i - 23, 233, i + 15, 231, i, 210);
        g.stroke();
      }
    } else if (kind === "cloth") {
      g.fillStyle = "#50342a";
      g.fillRect(0, 174, w, 6);
      for (let i = 0; i < 6; i++) {
        let x = 22 + i * 43;
        g.fillRect(x, 174, 3, 23);
        g.fillStyle = [
          "#604740",
          "#603b32",
          "#3e524b",
          "#964e2c",
          "#4c3432",
          "#594050",
        ][i];
        g.beginPath();
        g.moveTo(x, 188);
        g.lineTo(x + 20, 207);
        g.lineTo(x + 12, 244);
        g.lineTo(x + 24, 322);
        g.lineTo(x - 24, 322);
        g.lineTo(x - 12, 244);
        g.lineTo(x - 20, 207);
        g.fill();
      }
    }
    g.fillStyle = "#ffebbc14";
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(250, 0);
    g.lineTo(0, 268);
    g.fill();
  });
  return new T.MeshStandardMaterial({
    map,
    emissiveMap: map,
    emissive: 0xffdfad,
    emissiveIntensity: 0.86,
    roughness: 0.25,
    metalness: 0.22,
  });
}
export function face(s, b, e = b.frontEdge) {
  const [x, z] = b.footprint[e],
    [u, v] = b.footprint[(e + 1) % 4];
  const p = group(
    s,
    (x + u) / 2,
    0,
    (z + v) / 2,
    PI - Math.atan2(v - z, u - x),
  );
  p.userData.width = Math.hypot(u - x, v - z);
  return p;
}
export function facades(s, data, rotors, vents, obstacles) {
  const windows = Object.fromEntries(
    ["books", "cloth", "blinds", "cafe", "chapel", "plain"].map((k) => [
      k,
      glassTexture(k),
    ]),
  );
  let glass;
  const brick = paving([247, 242, 226], 10, 25, 38),
    white = 0xf6e6c4;
  const walls = new Map();
  function wall(p, w, h, c) {
    const key = c + ":" + Math.round(w) + ":" + h;
    if (!walls.has(key)) {
      const map = brick.clone();
      map.repeat.set(w / 3.4, h / 3.2);
      map.needsUpdate = true;
      walls.set(
        key,
        new T.MeshStandardMaterial({
          map,
          bumpMap: map,
          bumpScale: 0.08,
          color: c,
        }),
      );
    }
    F(p, walls.get(key), 0, h / 2, 0.018, w, h);
  }
  function pane(p, x, w, t, door = false, bottom = 0.56, top = 2.78) {
    if (door) bottom = 0.16;
    const y = (bottom + top) / 2,
      h = top - bottom;
    B(p, t, x, y, 0.079, w, h, 0.1);
    B(
      p,
      glass,
      x,
      y + (door ? 0.19 : 0),
      0.142,
      w - 0.16,
      h - (door ? 0.66 : 0.17),
      0.04,
    );
    B(p, brass, x, top - 0.47, 0.174, w, 0.038, 0.04);
    B(p, t, x, y, 0.178, 0.042, h, 0.05);
    if (w > 1.5)
      for (let k of [-1, 1])
        B(p, t, x + k * w * 0.255, y, 0.175, 0.04, h, 0.05);
    if (door) {
      B(p, brass, x + 0.31, 1.17, 0.23, 0.038, 0.34, 0.08);
      B(p, t, x, 0.43, 0.156, w - 0.11, 0.45, 0.045);
    } else B(p, cream, x, bottom - 0.03, 0.135, w + 0.12, 0.12, 0.27);
  }
  function gable(p, w, h, r, depth, c, roof) {
    const g = new T.Shape([
      new T.Vector2(-w / 2, h),
      new T.Vector2(w / 2, h),
      new T.Vector2(0, h + r),
    ]);
    mesh(
      p,
      new T.ExtrudeGeometry(g, { depth, bevelEnabled: false }),
      c,
      0,
      0,
      -depth + 0.06,
    );
    for (const k of [-1, 1]) {
      const a = Math.atan2(r, w / 2),
        l = Math.hypot(r, w / 2);
      B(
        p,
        roof,
        (k * w) / 4,
        h + r / 2 + 0.05,
        -depth / 2,
        l + 0.52,
        0.24,
        depth + 1,
      ).rotation.z = -k * a;
      B(
        p,
        cream,
        (k * w) / 4,
        h + r / 2,
        0.55,
        l + 0.6,
        0.14,
        0.13,
      ).rotation.z = -k * a;
    }
  }
  function tower(p, x, z) {
    B(p, 0xa2674c, x, 4.05, z, 2.45, 8.1, 2.45);
    for (let a of [-1, 1])
      for (let b of [-1, 1]) B(p, cream, x + a, 9.3, z + b, 0.22, 2.6, 0.22);
    B(p, cream, x, 8.1, z, 2.82, 0.22, 2.82);
    B(p, iron, x, 10.62, z, 3, 0.22, 3);
    mesh(p, new T.ConeGeometry(2.28, 3, 4), teal, x, 12.14, z).rotation.y =
      PI / 4;
    mesh(p, new T.CylinderGeometry(0.28, 0.69, 0.94, 16), brass, x, 9.4, z);
    S(p, brass, x, 8.88, z, 0.19);
    B(p, brass, x, 14, z, 0.08, 1.4, 0.09);
    B(p, brass, x, 14.2, z, 0.76, 0.1, 0.09);
  }
  for (const b of data.buildings) {
    if (b.frontEdge == null) continue;
    const id = b.parcelId,
      p = face(s, b),
      w = p.userData.width,
      h = b.height,
      [title, c, t, style] = shops[id] || [
        "DEPOT STORES",
        0xa06d50,
        iron,
        "plain",
      ];
    glass =
      windows[
        {
          12213: "cafe",
          12212: "cloth",
          12227: "cloth",
          12163: "cloth",
          12165: "cloth",
          12217: "books",
          12215: "books",
          12223: "books",
          12222: "books",
          12179: "chapel",
          12211: "blinds",
          12161: "blinds",
          12218: "blinds",
          12219: "blinds",
          12164: "blinds",
          12214: "blinds",
        }[id] || "plain"
      ];
    p.name = "Front " + id;
    wall(p, w, h, c);
    const depth = Math.hypot(
      ...b.footprint[(b.frontEdge + 2) % 4].map(
        (v, i) => v - b.footprint[(b.frontEdge + 1) % 4][i],
      ),
    );
    const rear = face(s, b, (b.frontEdge + 2) % 4);
    B(rear, iron, 0, 1.4, 0.08, 3, 2.8, 0.14);
    for (let i = 0; i < 12; i++)
      B(rear, 0x969187, 0, 0.26 + i * 0.214, 0.17, 2.85, 0.207, 0.08);
    B(rear, iron, 0, 3, 1, 4, 0.14, 2.1);
    C(rear, copper, w * 0.38, 1.86, 0.18, 0.084, 3.72);
    if (id === "12224") {
      const side = face(s, b, 2);
      wall(side, side.userData.width, h, c);
      B(side, iron, 3, 1.57, 0.07, 4, 3, 0.1);
      label(side, "LEATHERPRESS", -4, 3, 0.12, 6, 0.84, "#293544");
    }
    if (style === "chapel") {
      gable(p, w, h, b.id.endsWith("35") ? 7 : 3.4, depth, c, 0x713a2b);
      if (b.id.endsWith("35")) tower(p, -w * 0.5 - 3, -3);
      for (let k of [-1, 0, 1]) {
        const x = k * w * 0.32,
          r = k === 0 ? 2 : 0.74,
          y = k === 0 ? 5 : 3.5;
        C(p, cream, x, y, 0.2, r, 0.18).rotation.x = PI / 2;
        C(p, teal, x, y, 0.32, r * 0.88, 0.14).rotation.x = PI / 2;
        pane(p, x, r * 2, cream, false, 0.7, y + 0.01);
        B(p, brass, x, y + r * 0.42, 0.43, 0.09, r, 0.07);
        R(p, brass, x, y, 0.46, r * 0.89);
      }
      continue;
    }
    if (style === "house" || style === "farm" || style === "tin") {
      gable(
        p,
        w,
        h,
        style === "farm" ? 3.5 : 2,
        depth,
        c,
        style === "house" ? 0x623728 : 0x526b70,
      );
      for (let x = -w * 0.48; x < w * 0.48; x += 0.52)
        B(p, c, x, h / 2, 0.066, 0.035, h, 0.085);
    }
    for (const [y, a, d, m] of [
      [0.31, 0.33, 0.18, t],
      [h - 0.4, 0.14, 0.25, t],
      [h - 0.21, 0.12, 0.32, brass],
      [h - 0.06, 0.17, 0.41, t],
    ])
      B(p, m, 0, y, 0.09, w + 0.06, a, d);
    if (!["office", "tin", "shade", "house", "rehab"].includes(style)) {
      for (let x = -w / 2 + 0.22; x < w / 2; x += 0.39)
        B(p, cream, x, h - 0.44, 0.21, 0.14, 0.23, 0.14);
    }
    const n =
        style === "hall"
          ? 3
          : style === "office"
            ? Math.floor(w / 1.5)
            : Math.max(3, Math.floor(w / 2.35)),
      bay = (w - 0.74) / n;
    for (let i = 0; i < n; i++) {
      let x = (i + 0.5 - n / 2) * bay,
        door = i === Math.floor(n / 2);
      if (style === "hall" && door) continue;
      if (style === "portico" && Math.abs(x) < 4) continue;
      if (style === "fire" && i < 5) continue;
      if (
        style === "rehab" ||
        style === "closed" ||
        (style === "oak" && !door)
      ) {
        B(p, 0x412f25, x, 1.57, 0.1, bay - 0.07, 2.76, 0.14);
        if (style === "rehab" && i >= n - 3) {
          B(p, 0x171920, x, 1.55, 0.179, bay, 2.7, 0.03);
          for (let j = 0; j < 4; j++)
            B(
              p,
              0x745440,
              x + 0.14,
              0.21 + j * 0.093,
              0.38,
              bay * 0.8,
              0.085,
              0.42,
            ).rotation.y = 0.055 * j;
          if (i === n - 2)
            B(p, 0x8e4930, x - bay / 2, 1.6, 0.24, 0.12, 3, 0.16);
        } else {
          for (let j = 0; j < 6; j++)
            B(
              p,
              j % 2 ? 0xb7824d : 0xc18e58,
              x + ((j - 2.5) * bay) / 6,
              1.56,
              0.183,
              bay / 6 - 0.012,
              2.69,
              0.06,
            );
          if (style !== "oak")
            B(p, 0x815734, x, 1.55, 0.26, bay, 0.16, 0.07).rotation.z =
              0.4 * (i % 2 ? 1 : -1);
        }
      } else {
        if (style === "tin" && Math.abs(x) > 3) continue;
        if (style === "shade" && i % 2 === 1 && !door) continue;
        const top = style === "hall" ? 4.65 : style === "office" ? 2.54 : 2.85;
        pane(
          p,
          x,
          door ? 1.34 : bay * (style === "office" ? 0.46 : 0.91),
          t,
          door,
          0.58,
          top,
        );
        if (style === "shade") {
          B(p, t, x, 2.96, 0.53, bay, 0.12, 1).rotation.x = 0.22;
          B(p, t, x, 2.76, 1, bay, 0.22, 0.08);
        }
      }
    }
    for (let k of [-1, 1]) {
      const x = k * (w / 2 - 0.19);
      B(p, t, x, h / 2, 0.125, 0.32, h, 0.24);
      for (let y of [0.36, 0.68, 2.93, h - 0.58])
        B(p, brass, x, y, 0.16, 0.41, 0.1, 0.32);
      C(p, copper, x, 1.64, 0.29, 0.071, 2.8);
      if (!["office", "rehab", "shade"].includes(style)) {
        B(p, iron, x, 2.86, 0.57, 0.09, 0.095, 0.84);
        C(p, iron, x, 2.68, 0.94, 0.165, 0.18);
        C(p, glow, x, 2.43, 0.94, 0.123, 0.34);
        C(p, brass, x, 2.23, 0.94, 0.165, 0.085);
        halo(p, x, 2.46, 1.03, 1.42);
      }
    }
    if (
      [
        "awn",
        "cafe",
        "arcade",
        "studio",
        "star",
        "oak",
        "works",
        "portico",
        "library",
        "fire",
        "farm",
      ].includes(style)
    ) {
      const count = Math.ceil(w / 0.44),
        stripe = ["awn", "cafe"].includes(style);
      for (let j = 0; j < count; j++) {
        const u = ((j + 0.5 - count / 2) * w) / count,
          col = stripe && j % 2 ? cream : t;
        B(p, col, u, 3.19, 0.92, w / count + 0.005, 0.11, 1.8).rotation.x =
          style === "studio" ? 0.54 : 0.23;
        B(p, col, u, 2.91, 1.79, w / count + 0.003, 0.23, 0.085);
      }
      B(p, brass, 0, 2.8, 1.8, w, 0.04, 0.1);
      for (let x = -w / 2 + 0.29; x < w / 2; x += 3.3)
        rod(p, iron, [x, 2.05, 0.25], [x, 3, 1.65], 0.044);
    }
    if (style === "fire") {
      for (let x of [-w * 0.415, -w * 0.244]) {
        B(p, iron, x, 1.86, 0.14, 5.56, 3.6, 0.22);
        for (let i = 0; i < 10; i++)
          B(
            p,
            i === 6 ? glass : white,
            x,
            0.33 + i * 0.32,
            0.28,
            5.24,
            0.3,
            0.1,
          );
      }
      label(p, "PIZZA HOUSE", 4, 2.95, 1.92, 5, 0.56, "#8a2420");
    }
    if (style === "farm") {
      const q = group(p, w * 0.41, 0, -3.6);
      for (let i of [-1, 1])
        for (let j of [-1, 1]) C(q, iron, i * 1.56, 3, j * 1.56, 0.12, 6);
      C(q, 0xd8c7a7, 0, 7, 0, 2.33, 4.7);
      for (let y of [4.7, 7, 9.3]) C(q, copper, 0, y, 0, 2.39, 0.16);
      mesh(q, new T.ConeGeometry(2.47, 1, 20), iron, 0, 9.87, 0);
    }
    if (style === "hall") {
      for (const k of [-1, 1]) {
        B(p, cream, k * 3.3, 2.75, 0.27, 0.24, 5.48, 0.34);
        B(p, 0xb26c4b, k * 3.3, 2.7, 0.43, 0.34, 5.32, 0.14);
      }
      B(p, iron, 0.8, 3.3, 0.76, 4.95, 0.18, 1.61);
      B(p, brass, 0.8, 3.35, 1.56, 5, 0.09, 0.1);
      B(p, 0x512b20, 1.72, 1.44, 0.405, 1.47, 2.66, 0.075);
      B(p, red, 1.72, 1.44, 0.453, 1.31, 2.52, 0.061);
      B(p, glass, 1.72, 2.05, 0.493, 1.16, 0.98, 0.035);
      B(p, brass, 2.18, 1.24, 0.53, 0.06, 0.28, 0.09);

      B(p, 0x1d3554, 0, 1.63, 0.29, 1.72, 2.9, 0.12);
      B(p, white, 1.71, 2.34, 0.3, 1.7, 1.43, 0.13);
      B(p, red, 1.71, 0.9, 0.3, 1.7, 1.43, 0.13);
      const star = texture(128, 128, (g) => {
        g.fillStyle = "#1d3554";
        g.fillRect(0, 0, 128, 128);
        g.fillStyle = "white";
        g.beginPath();
        for (let j = 0; j < 10; j++) {
          let a = (PI * j) / 5,
            r = j % 2 ? 23 : 62;
          g.lineTo(64 + r * Math.sin(a), 64 - r * Math.cos(a));
        }
        g.fill();
      });
      F(p, new T.MeshBasicMaterial({ map: star }), 0, 1.62, 0.36, 1.4, 1.4);
    }
    if (style === "star") {
      for (let i = 0; i < 5; i++)
        rod(
          p,
          brass,
          [
            0.4 * Math.sin(i * PI * 0.4),
            4.02 + 0.4 * Math.cos(i * PI * 0.4),
            0.42,
          ],
          [
            0.4 * Math.sin((i + 2) * PI * 0.4),
            4.02 + 0.4 * Math.cos((i + 2) * PI * 0.4),
            0.42,
          ],
          0.039,
        );
    }
    if (title) {
      const width =
        style === "fire"
          ? 17
          : Math.min(w - 0.89, Math.max(4.3, title.length * 0.48 + 1.5));
      label(
        p,
        title,
        style === "fire" ? 4 : 0,
        style === "portico"
          ? 2.33
          : style === "hall"
            ? 5.05
            : style === "star"
              ? 2.99
              : style === "office"
                ? 3.23
                : Math.min(h - 0.89, 4.09),
        style === "star" ? 1.9 : 0.34,
        width,
        style === "fire"
          ? 0.7
          : style === "star"
            ? 0.52
            : Math.min(0.92, width * 0.143),
        "#" + t.toString(16).padStart(6, "0"),
      );
    }
    if (["works", "cafe", "library", "farm", "arcade", "oak"].includes(style)) {
      const x = -w * 0.5 + 0.58;
      const g = group(p, x, h + 0.47, 0.28, PI / 2);
      B(g, iron, 0, -0.62, 0, 0.16, 2, 0.27);
      B(g, iron, -0.8, 0.14, 0, 2, 0.14, 0.16);
      for (let k of [-1, 1]) {
        const wheel = gear(g, -1.17, 0.12, k * 0.18, 0.78);
        wheel.userData.moving = true;
        rotors.push({ object: wheel, speed: 0.52 });
      }
      const boiler = group(p, w * 0.29, h, -1.6);
      C(boiler, copper, 0, 0.83, 0, 0.81, 1.66);
      S(boiler, copper, 0, 1.66, 0, 0.8, 0.42, 0.8);
      for (let y of [0.21, 1.42]) C(boiler, brass, 0, y, 0, 0.85, 0.11);
      C(boiler, iron, 0, 2.55, 0, 0.23, 1.47);
      C(boiler, brass, 0, 3.21, 0, 0.34, 0.18);
      vents.push(boiler.localToWorld(new V(0, 3.3, 0)));
    }
  }
}
