import * as THREE from "three";

// Vice City strip: city skyline, a row of pastel art deco hotels on Ocean Drive,
// palm-lined beach, ocean, and a big neon "Vice City" sign.
// Local x runs from the city (left, -x) to the ocean (right, +x).

export const VICE_W = 6.3;
export const VICE_D = 6.2;
const D = VICE_D;

// Zones along x
const CITY = [-3.15, -0.95];
const HOTELS = [-0.85, 0.45];
const SIDEWALK = [0.45, 0.75];
const ROAD = [0.75, 1.55];
const BEACH = [1.55, 2.35];
const OCEAN = [2.35, 3.35];

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function tex(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// Ground: city streets, sidewalk, Ocean Drive, sand
function groundTexture() {
  const W = 1024;
  const H = Math.round((W * D) / (BEACH[1] - CITY[0]));
  const [c, ctx] = canvas(W, H);
  const xs = (x: number) => ((x - CITY[0]) / (BEACH[1] - CITY[0])) * W;
  ctx.fillStyle = "#1c1830";
  ctx.fillRect(0, 0, W, H);
  // City streets grid
  ctx.fillStyle = "#2b2645";
  for (let i = 1; i < 4; i++) ctx.fillRect(xs(CITY[0] + (i * (CITY[1] - CITY[0])) / 3) - 6, 0, 12, H);
  for (let j = 1; j < 5; j++) ctx.fillRect(0, (j * H) / 5 - 6, xs(CITY[1]), 12);
  // Sidewalk in front of the hotels
  ctx.fillStyle = "#e7c9d6";
  ctx.fillRect(xs(HOTELS[0]), 0, xs(SIDEWALK[1]) - xs(HOTELS[0]), H);
  // Ocean Drive
  ctx.fillStyle = "#26233a";
  ctx.fillRect(xs(ROAD[0]), 0, xs(ROAD[1]) - xs(ROAD[0]), H);
  ctx.fillStyle = "#facc15";
  const mid = (xs(ROAD[0]) + xs(ROAD[1])) / 2;
  for (let y = 10; y < H; y += 46) ctx.fillRect(mid - 3, y, 6, 24);
  ctx.fillStyle = "#f4f1ea";
  ctx.fillRect(xs(ROAD[0]) + 4, 0, 3, H);
  ctx.fillRect(xs(ROAD[1]) - 7, 0, 3, H);
  // Sand with a darker wet edge
  const sand = ctx.createLinearGradient(xs(BEACH[0]), 0, xs(BEACH[1]), 0);
  sand.addColorStop(0, "#f2dcaa");
  sand.addColorStop(0.8, "#e8c98d");
  sand.addColorStop(1, "#c9a56c");
  ctx.fillStyle = sand;
  ctx.fillRect(xs(BEACH[0]), 0, W - xs(BEACH[0]), H);
  return tex(c);
}

// Facade: white base (tinted by material color), floor bands, windows; plus a lit-window map
function facadeTextures(seed: number, floors: number, cols: number, style: "deco" | "tower") {
  const rand = seeded(seed);
  const W = 256, H = 512;
  const [c, ctx] = canvas(W, H);
  const [e, ectx] = canvas(W, H);
  ctx.fillStyle = style === "deco" ? "#ffffff" : "#3a3760";
  ctx.fillRect(0, 0, W, H);
  ectx.fillStyle = "#000";
  ectx.fillRect(0, 0, W, H);
  const fh = H / floors;
  for (let f = 0; f < floors; f++) {
    const y = f * fh;
    if (style === "deco") {
      ctx.fillStyle = "#e9e4ee";
      ctx.fillRect(0, y + fh - 6, W, 6); // eyebrow ledge
    }
    for (let k = 0; k < cols; k++) {
      const cw = W / cols;
      const wx = k * cw + cw * 0.2;
      const wy = y + fh * 0.22;
      const ww = cw * 0.6;
      const wh = fh * 0.5;
      ctx.fillStyle = style === "deco" ? "#2a3b66" : "#141331";
      ctx.fillRect(wx, wy, ww, wh);
      if (rand() < (style === "deco" ? 0.55 : 0.45)) {
        const warm = rand() < 0.7;
        ectx.fillStyle = warm ? "#ffd38a" : "#8ff3ff";
        ectx.fillRect(wx, wy, ww, wh);
      }
    }
  }
  return { map: tex(c), emissiveMap: tex(e) };
}

function neonMat(color: number, intensity = 2.6) {
  return new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.4 });
}

// Big neon sign in script lettering
function signTexture() {
  const [c, ctx] = canvas(1024, 400);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "italic 700 200px 'Brush Script MT', 'Snell Roundhand', 'Segoe Script', cursive";
  const text = "Vice City";
  const layers: [string, number, number][] = [
    ["rgba(255,46,147,0.55)", 22, 40],
    ["#ff3fa0", 12, 24],
    ["#ff9ad0", 6, 10],
    ["#fff2fa", 2.5, 0],
  ];
  for (const [color, width, blur] of layers) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.shadowColor = "#ff2e93";
    ctx.shadowBlur = blur;
    ctx.strokeText(text, 512, 175);
    ctx.restore();
  }
  // Cyan underline swoosh
  for (const [color, width, blur] of [["rgba(10,220,255,0.6)", 14, 30], ["#5ff0ff", 6, 12], ["#e8ffff", 2, 0]] as const) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.shadowColor = "#0ad8ff";
    ctx.shadowBlur = blur;
    ctx.beginPath();
    ctx.moveTo(190, 318);
    ctx.bezierCurveTo(400, 290, 650, 300, 860, 330);
    ctx.stroke();
    ctx.restore();
  }
  return tex(c);
}

function oceanTexture() {
  const [c, ctx] = canvas(256, 256);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 256, 256);
  const rand = seeded(3);
  ctx.strokeStyle = "rgba(170,240,255,0.9)";
  ctx.lineCap = "round";
  for (let i = 0; i < 40; i++) {
    ctx.lineWidth = 1 + rand() * 2;
    const x = rand() * 256;
    const y = rand() * 256;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 2, y + 18 + rand() * 30);
    ctx.stroke();
  }
  const t = tex(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, 6);
  return t;
}

function makePalm(rand: () => number) {
  const palm = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8a5a2b, roughness: 0.9 });
  const lean = (rand() - 0.5) * 0.5;
  let x = 0, y = 0;
  const segs = 5;
  for (let i = 0; i < segs; i++) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.2, 6), trunkMat);
    x += lean * 0.04 * i;
    seg.position.set(x, y + 0.1, 0);
    seg.rotation.z = -lean * 0.25 * i;
    palm.add(seg);
    y += 0.19;
  }
  const frondMat = new THREE.MeshStandardMaterial({ color: 0x2fbf5a, emissive: 0x0b4d2a, emissiveIntensity: 0.5, side: THREE.DoubleSide, roughness: 0.7 });
  const frondGeo = new THREE.PlaneGeometry(0.42, 0.09);
  frondGeo.translate(0.21, 0, 0);
  for (let i = 0; i < 8; i++) {
    const f = new THREE.Mesh(frondGeo, frondMat);
    f.position.set(x, y, 0);
    f.rotation.order = "YZX";
    f.rotation.y = (i / 8) * Math.PI * 2 + rand() * 0.3;
    f.rotation.z = -0.35 - rand() * 0.35; // droop
    f.rotation.x = Math.PI / 2;
    palm.add(f);
  }
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), new THREE.MeshStandardMaterial({ color: 0x5a3a1a }));
  top.position.set(x, y, 0);
  palm.add(top);
  palm.traverse((o) => (o.castShadow = true));
  return palm;
}

function makeCar(color: number) {
  const car = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.07, 0.42), new THREE.MeshStandardMaterial({ color, metalness: 0.7, roughness: 0.25 }));
  body.position.y = 0.06;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.06, 0.2), new THREE.MeshStandardMaterial({ color: 0x101425, roughness: 0.1, metalness: 0.5 }));
  cabin.position.set(0, 0.12, 0.02);
  car.add(body, cabin);
  const head = neonMat(0xfff6d8, 3);
  const tail = neonMat(0xff2244, 2.4);
  for (const sx of [-0.06, 0.06]) {
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.025, 0.01), head);
    h.position.set(sx, 0.07, -0.215);
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.025, 0.01), tail);
    t.position.set(sx, 0.07, 0.215);
    car.add(h, t);
  }
  return car;
}

export function buildVice() {
  const group = new THREE.Group();
  const rand = seeded(11);
  const groundY = 0.04;

  // Ground (city to beach)
  const gw = BEACH[1] - CITY[0];
  const ground = new THREE.Mesh(
    new THREE.BoxGeometry(gw, 0.08, D),
    new THREE.MeshStandardMaterial({ map: groundTexture(), roughness: 0.8 })
  );
  ground.position.set((CITY[0] + BEACH[1]) / 2, 0, 0);
  ground.receiveShadow = true;
  group.add(ground);

  // Ocean with drifting wave streaks and a foam line
  const oceanTex = oceanTexture();
  const ocean = new THREE.Mesh(
    new THREE.BoxGeometry(OCEAN[1] - OCEAN[0], 0.06, D),
    new THREE.MeshStandardMaterial({ color: 0x1fb8cc, map: oceanTex, emissive: 0x0a5a80, emissiveIntensity: 0.6, roughness: 0.12, metalness: 0.25 })
  );
  ocean.position.set((OCEAN[0] + OCEAN[1]) / 2, -0.01, 0);
  group.add(ocean);
  const foam = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, D), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xbff6ff, emissiveIntensity: 0.9 }));
  foam.position.set(OCEAN[0] + 0.02, 0.03, 0);
  group.add(foam);

  // City skyline behind the hotels
  const towers: THREE.Mesh[] = [];
  const cityW = CITY[1] - CITY[0];
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 5; j++) {
      const cx = CITY[0] + (i + 0.5) * (cityW / 3);
      const cz = -D / 2 + (j + 0.5) * (D / 5);
      const h = 0.6 + rand() * (i === 0 ? 2.4 : 1.6);
      const w = 0.42 + rand() * 0.18;
      const { map, emissiveMap } = facadeTextures(100 + i * 10 + j, Math.max(6, Math.round(h * 7)), 4, "tower");
      const tower = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, w),
        new THREE.MeshStandardMaterial({ map, emissiveMap, emissive: 0xffffff, emissiveIntensity: 1.1, roughness: 0.5, metalness: 0.3 })
      );
      tower.position.set(cx, groundY + h / 2, cz);
      tower.castShadow = true;
      group.add(tower);
      towers.push(tower);
      if (h > 1.8) {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.04, w + 0.02), neonMat(rand() < 0.5 ? 0x0ad8ff : 0xb04dff));
        strip.position.set(cx, groundY + h - 0.03, cz);
        const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.35), new THREE.MeshStandardMaterial({ color: 0x555577 }));
        antenna.position.set(cx, groundY + h + 0.17, cz);
        const blink = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), neonMat(0xff2244, 3));
        blink.position.set(cx, groundY + h + 0.35, cz);
        blink.name = "blink";
        group.add(strip, antenna, blink);
      }
    }
  }

  // Art deco hotels on Ocean Drive, facing the ocean
  const hotels = [
    { h: 1.25, color: 0xffa9d4, neon: 0xff2e93 },
    { h: 1.75, color: 0x9ff2dc, neon: 0x0ad8ff },
    { h: 1.45, color: 0xcdb0ff, neon: 0xb04dff },
    { h: 2.05, color: 0xffcc9e, neon: 0xff8a2a },
    { h: 1.35, color: 0x96dcff, neon: 0xff2e93 },
  ];
  const hotelDepth = HOTELS[1] - HOTELS[0];
  const slot = D / hotels.length;
  hotels.forEach((hd, i) => {
    const z = -D / 2 + (i + 0.5) * slot;
    const w = slot * 0.86;
    const hx = (HOTELS[0] + HOTELS[1]) / 2;
    const { map, emissiveMap } = facadeTextures(i + 1, Math.round(hd.h * 5), 5, "deco");
    const mat = new THREE.MeshStandardMaterial({ color: hd.color, map, emissiveMap, emissive: 0xffffff, emissiveIntensity: 0.7, roughness: 0.55 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(hotelDepth, hd.h, w), mat);
    body.position.set(hx, groundY + hd.h / 2, z);
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    // Stepped roof block
    const crown = new THREE.Mesh(new THREE.BoxGeometry(hotelDepth * 0.6, 0.18, w * 0.55), new THREE.MeshStandardMaterial({ color: hd.color, roughness: 0.55 }));
    crown.position.set(hx - 0.1, groundY + hd.h + 0.09, z);
    group.add(crown);

    // Neon: roof outline and a band across the ocean side
    const nm = neonMat(hd.neon);
    const front = HOTELS[1] + 0.006;
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.035, w), nm);
    band.position.set(front, groundY + hd.h * 0.38, z);
    const roofFront = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.03, w), nm);
    roofFront.position.set(front, groundY + hd.h - 0.02, z);
    const roofSideA = new THREE.Mesh(new THREE.BoxGeometry(hotelDepth, 0.03, 0.02), nm);
    roofSideA.position.set(hx, groundY + hd.h - 0.02, z - w / 2 - 0.006);
    const roofSideB = roofSideA.clone();
    roofSideB.position.z = z + w / 2 + 0.006;
    group.add(band, roofFront, roofSideA, roofSideB);

    // Vertical neon fin above the entrance
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.55, 0.04), nm);
    fin.position.set(front + 0.02, groundY + hd.h + 0.1, z);
    group.add(fin);
    const light = new THREE.PointLight(hd.neon, 1.6, 1.6);
    light.position.set(front + 0.3, groundY + hd.h * 0.5, z);
    group.add(light);
  });

  // Street lights along the sidewalk
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x3a3a50, metalness: 0.6, roughness: 0.4 });
  const bulbMat = neonMat(0xffe2a8, 3);
  for (let z = -D / 2 + 0.5; z < D / 2; z += 1.0) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.45), poleMat);
    pole.position.set(SIDEWALK[1] - 0.06, groundY + 0.225, z);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), bulbMat);
    bulb.position.set(SIDEWALK[1] - 0.02, groundY + 0.46, z);
    group.add(pole, bulb);
  }

  // Palms on the beach and along the sidewalk
  const palmSpots: [number, number][] = [];
  for (let z = -D / 2 + 0.35; z < D / 2; z += 0.85) {
    palmSpots.push([BEACH[0] + 0.25 + rand() * 0.15, z + rand() * 0.2]);
    palmSpots.push([BEACH[1] - 0.25 - rand() * 0.15, z + 0.4 + rand() * 0.2]);
  }
  for (let z = -D / 2 + 0.75; z < D / 2; z += 1.0) palmSpots.push([SIDEWALK[0] + 0.1, z]);
  for (const [x, z] of palmSpots) {
    if (Math.abs(z) > D / 2 - 0.1) continue;
    const p = makePalm(rand);
    p.position.set(x, groundY, z);
    p.scale.setScalar(0.85 + rand() * 0.35);
    group.add(p);
  }

  // Lifeguard tower on the sand
  const tower = new THREE.Group();
  const towerBody = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.22), new THREE.MeshStandardMaterial({ color: 0xff6fae }));
  towerBody.position.y = 0.3;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.1, 4), new THREE.MeshStandardMaterial({ color: 0x5ff0ff }));
  roof.position.y = 0.43;
  roof.rotation.y = Math.PI / 4;
  tower.add(towerBody, roof);
  for (const [sx, sz] of [[-0.09, -0.09], [0.09, -0.09], [-0.09, 0.09], [0.09, 0.09]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.22), poleMat);
    leg.position.set(sx, 0.11, sz);
    tower.add(leg);
  }
  tower.position.set((BEACH[0] + BEACH[1]) / 2, groundY, 0.6);
  group.add(tower);

  // Cars cruising both ways on Ocean Drive
  const carA = makeCar(0xff2e93);
  carA.position.set(ROAD[0] + 0.2, groundY, 0);
  carA.rotation.y = Math.PI; // heading +z
  const carB = makeCar(0x0ad8ff);
  carB.position.set(ROAD[1] - 0.2, groundY, 0);
  const carC = makeCar(0xffffff);
  carC.position.set(ROAD[0] + 0.2, groundY, 0);
  carC.rotation.y = Math.PI;
  group.add(carA, carB, carC);

  // Neon "Vice City" sign on a steel frame at the back of the strip
  const sign = new THREE.Group();
  const signW = 3.9;
  const signH = signW * (400 / 1024);
  const signMat = new THREE.MeshBasicMaterial({ map: signTexture(), transparent: true, depthWrite: false, toneMapped: false });
  signMat.color.setScalar(1.3);
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(signW, signH), signMat);
  const backing = new THREE.Mesh(new THREE.PlaneGeometry(signW * 0.82, signH * 0.62), new THREE.MeshStandardMaterial({ color: 0x0b0a18, roughness: 0.8, side: THREE.DoubleSide }));
  backing.position.z = -0.03;
  sign.add(backing, signFace);
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x2a2a3c, metalness: 0.7, roughness: 0.4 });
  const signY = 2.75;
  for (const px of [-signW * 0.32, signW * 0.32]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, signY, 0.05), frameMat);
    post.position.set(px, -signY / 2, -0.06);
    sign.add(post);
  }
  const brace = new THREE.Mesh(new THREE.BoxGeometry(signW * 0.7, 0.04, 0.04), frameMat);
  brace.position.set(0, -signH * 0.35, -0.06);
  sign.add(brace);
  sign.position.set(-0.6, groundY + signY, -D / 2 + 0.12);
  group.add(sign);
  const signLight = new THREE.PointLight(0xff2e93, 6, 4.5);
  signLight.position.set(-0.4, groundY + signY, -D / 2 + 0.8);
  group.add(signLight);

  const blinks = group.children.filter((o) => o.name === "blink");
  const span = D + 0.6;

  const update = (t: number) => {
    oceanTex.offset.y = (t * 0.05) % 1;
    carA.position.z = ((t * 0.9) % span) - span / 2;
    carC.position.z = ((t * 0.9 + span / 2) % span) - span / 2;
    carB.position.z = span / 2 - ((t * 1.1) % span);
    // Neon sign buzz: two short flickers every 7 seconds
    const k = t % 7;
    const off = (k > 3.0 && k < 3.08) || (k > 3.2 && k < 3.26);
    signMat.opacity = off ? 0.35 : 1;
    signLight.intensity = off ? 2 : 6;
    const on = Math.floor(t * 1.2) % 2 === 0;
    blinks.forEach((b) => (b.visible = on));
  };

  return { group, update };
}
