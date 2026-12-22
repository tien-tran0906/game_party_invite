import * as THREE from "three";

// Miniature Summoner's Rift: square map, bases in two corners, three lanes,
// a diagonal river, and raised jungle walls with trees on top.
// Map coordinates (u, v) run 0..1, with v going toward the camera (+z).

export const RIFT_SIZE = 6.2;
const WALL_H = 0.42;
const GROUND_H = 0.1;
const GROUND_GRAY = Math.round((GROUND_H / WALL_H) * 255);

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Worm { x: number; y: number; r: number; a0: number; sweep: number; w: number }
interface Bush { x: number; y: number; rx: number; ry: number; rot: number }

// Jungle wall curls for one half of the map; the other half is the same shapes turned 180 degrees
function makeJungle() {
  const rand = seeded(42);
  const worms: Worm[] = [];
  const bushes: Bush[] = [];
  const inLeft = (x: number, y: number) => y > x + 0.1 && x + y < 0.9 && x > 0.18 && y < 0.82;
  const inTop = (x: number, y: number) => x > y + 0.1 && x + y < 0.9 && y > 0.18 && x < 0.82;
  for (const inRegion of [inLeft, inTop]) {
    let made = 0;
    let guard = 0;
    while (made < 15 && guard++ < 2000) {
      const x = 0.17 + rand() * 0.66;
      const y = 0.17 + rand() * 0.66;
      if (!inRegion(x, y)) continue;
      worms.push({
        x,
        y,
        r: 0.022 + rand() * 0.035,
        a0: rand() * Math.PI * 2,
        sweep: 1.4 + rand() * 3.2,
        w: 0.02 + rand() * 0.012,
      });
      made++;
    }
    made = 0;
    guard = 0;
    while (made < 6 && guard++ < 2000) {
      const x = 0.17 + rand() * 0.66;
      const y = 0.17 + rand() * 0.66;
      if (!inRegion(x, y)) continue;
      bushes.push({ x, y, rx: 0.018 + rand() * 0.018, ry: 0.009, rot: rand() * Math.PI });
      made++;
    }
  }
  return { worms, bushes };
}

const JUNGLE = makeJungle();

const PALETTE = {
  color: {
    wall: "#1d3a24",
    ground: "#5f7d3c",
    lane: "#bca77a",
    river: "#2f8fd0",
    pit: "#1d5d93",
    base: "#7f90a6",
    baseRing: "#5d6d84",
    bush: "#3fb04c",
  },
  height: {
    wall: "#ffffff",
    ground: `rgb(${GROUND_GRAY},${GROUND_GRAY},${GROUND_GRAY})`,
    lane: `rgb(${GROUND_GRAY},${GROUND_GRAY},${GROUND_GRAY})`,
    river: "#000000",
    pit: "#000000",
    base: `rgb(${GROUND_GRAY},${GROUND_GRAY},${GROUND_GRAY})`,
    baseRing: `rgb(${GROUND_GRAY},${GROUND_GRAY},${GROUND_GRAY})`,
    bush: "",
  },
};

function paintMap(ctx: CanvasRenderingContext2D, N: number, mode: "color" | "height") {
  const c = PALETTE[mode];
  const P = (n: number) => n * N;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Everything starts as wall; the playable square is cut out of it
  ctx.fillStyle = c.wall;
  ctx.fillRect(0, 0, N, N);
  ctx.fillStyle = c.ground;
  ctx.fillRect(P(0.05), P(0.05), P(0.9), P(0.9));

  const bothHalves = (draw: () => void) => {
    draw();
    ctx.save();
    ctx.translate(N, N);
    ctx.rotate(Math.PI);
    draw();
    ctx.restore();
  };

  // Jungle walls
  ctx.strokeStyle = c.wall;
  bothHalves(() => {
    for (const w of JUNGLE.worms) {
      ctx.lineWidth = P(w.w);
      ctx.beginPath();
      ctx.arc(P(w.x), P(w.y), P(w.r), w.a0, w.a0 + w.sweep);
      ctx.stroke();
    }
  });

  // Brush (color only)
  if (mode === "color") {
    ctx.fillStyle = c.bush;
    bothHalves(() => {
      for (const b of JUNGLE.bushes) {
        ctx.beginPath();
        ctx.ellipse(P(b.x), P(b.y), P(b.rx), P(b.ry), b.rot, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  // River from top-left to bottom-right, with Baron and Dragon pits
  ctx.strokeStyle = c.river;
  ctx.lineWidth = P(0.075);
  ctx.beginPath();
  ctx.moveTo(P(0.17), P(0.17));
  ctx.lineTo(P(0.83), P(0.83));
  ctx.stroke();
  ctx.fillStyle = c.river;
  for (const [x, y] of [[0.3, 0.3], [0.7, 0.7]]) {
    ctx.beginPath();
    ctx.arc(P(x), P(y), P(0.06), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = c.pit;
  for (const [x, y] of [[0.3, 0.3], [0.7, 0.7]]) {
    ctx.beginPath();
    ctx.arc(P(x), P(y), P(0.035), 0, Math.PI * 2);
    ctx.fill();
  }

  // Lanes: top, bottom, and mid (mid crosses the river)
  ctx.strokeStyle = c.lane;
  ctx.lineWidth = P(0.075);
  ctx.beginPath();
  ctx.moveTo(P(0.1), P(0.88));
  ctx.lineTo(P(0.1), P(0.1));
  ctx.lineTo(P(0.88), P(0.1));
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(P(0.12), P(0.9));
  ctx.lineTo(P(0.9), P(0.9));
  ctx.lineTo(P(0.9), P(0.12));
  ctx.stroke();
  ctx.lineWidth = P(0.065);
  ctx.beginPath();
  ctx.moveTo(P(0.12), P(0.88));
  ctx.lineTo(P(0.88), P(0.12));
  ctx.stroke();

  // Bases in the bottom-left and top-right corners
  for (const [x, y] of [[0, N], [N, 0]]) {
    ctx.fillStyle = c.baseRing;
    ctx.beginPath();
    ctx.arc(x, y, P(0.24), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.base;
    ctx.beginPath();
    ctx.arc(x, y, P(0.2), 0, Math.PI * 2);
    ctx.fill();
  }
}

const TURRETS: [number, number][] = [
  [0.1, 0.62], [0.1, 0.34], // top lane
  [0.3, 0.7], [0.4, 0.6], // mid
  [0.38, 0.9], [0.66, 0.9], // bottom
];

export function buildRift() {
  const group = new THREE.Group();
  const S = RIFT_SIZE;
  const toWorld = (u: number, v: number) => new THREE.Vector3((u - 0.5) * S, 0, (v - 0.5) * S);

  // Color map and height map
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = colorCanvas.height = 512;
  paintMap(colorCanvas.getContext("2d")!, 512, "color");
  const HN = 128;
  const heightCanvas = document.createElement("canvas");
  heightCanvas.width = heightCanvas.height = HN;
  const hctx = heightCanvas.getContext("2d", { willReadFrequently: true })!;
  paintMap(hctx, HN, "height");
  const heights = hctx.getImageData(0, 0, HN, HN).data;

  const heightAt = (u: number, v: number) => {
    const x = Math.min(HN - 1.001, Math.max(0, u * HN - 0.5));
    const y = Math.min(HN - 1.001, Math.max(0, v * HN - 0.5));
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const fx = x - x0, fy = y - y0;
    const g = (xx: number, yy: number) => heights[(yy * HN + xx) * 4] / 255;
    const top = g(x0, y0) * (1 - fx) + g(x0 + 1, y0) * fx;
    const bot = g(x0, y0 + 1) * (1 - fx) + g(x0 + 1, y0 + 1) * fx;
    return (top * (1 - fy) + bot * fy) * WALL_H;
  };

  // Terrain: raise vertices by the height map, then recompute normals so slopes shade.
  // 48 keeps the painted terrain smooth at this card's viewing distance while
  // cutting the per-vertex height lookup and normal recompute below by ~63%.
  const SEG = 48;
  const geo = new THREE.PlaneGeometry(S, S, SEG, SEG);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) / S + 0.5;
    const v = pos.getZ(i) / S + 0.5;
    pos.setY(i, heightAt(u, v));
  }
  geo.computeVertexNormals();
  const colorTex = new THREE.CanvasTexture(colorCanvas);
  colorTex.colorSpace = THREE.SRGBColorSpace;
  const terrain = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: colorTex, roughness: 0.92 }));
  terrain.receiveShadow = true;
  group.add(terrain);

  // River surface: one flat plane that only shows where the ground dips below it
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x2aa3e6,
    emissive: 0x0b74c4,
    emissiveIntensity: 0.6,
    roughness: 0.15,
    metalness: 0.3,
    transparent: true,
    opacity: 0.88,
  });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(S * 0.9, S * 0.9), waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.06;
  group.add(water);

  // Trees on top of the jungle walls
  const rand = seeded(7);
  const treeSpots: { p: THREE.Vector3; s: number }[] = [];
  for (let u = 0.02; u < 0.98; u += 0.024) {
    for (let v = 0.02; v < 0.98; v += 0.024) {
      const ju = u + (rand() - 0.5) * 0.008;
      const jv = v + (rand() - 0.5) * 0.008;
      const h = heightAt(ju, jv);
      if (h > WALL_H * 0.92 && rand() < 0.5) {
        const p = toWorld(ju, jv);
        p.y = h;
        treeSpots.push({ p, s: 0.7 + rand() * 0.6 });
      }
    }
  }
  const treeGeo = new THREE.ConeGeometry(0.075, 0.24, 6);
  treeGeo.translate(0, 0.12, 0);
  const trees = new THREE.InstancedMesh(treeGeo, new THREE.MeshStandardMaterial({ roughness: 0.85 }), treeSpots.length);
  const m = new THREE.Matrix4();
  const greens = [0x1f6b35, 0x2a7f3e, 0x18592c, 0x3a8f45];
  treeSpots.forEach((t, i) => {
    m.makeScale(t.s, t.s * (0.9 + rand() * 0.4), t.s);
    m.setPosition(t.p);
    trees.setMatrixAt(i, m);
    trees.setColorAt(i, new THREE.Color(greens[i % greens.length]));
  });
  trees.castShadow = true;
  group.add(trees);

  // Base platforms (quarter discs) in the two corners
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x8a9bb2, roughness: 0.6, metalness: 0.15 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xc8aa6e, roughness: 0.3, metalness: 0.8 });
  const makeBase = (corner: THREE.Vector3, thetaStart: number) => {
    const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.1, 32, 1, false, thetaStart, Math.PI / 2), stoneMat);
    tier1.position.set(corner.x, GROUND_H + 0.05, corner.z);
    const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.1, 32, 1, false, thetaStart, Math.PI / 2), stoneMat);
    tier2.position.set(corner.x, GROUND_H + 0.15, corner.z);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.025, 6, 32, Math.PI / 2), trimMat);
    rim.rotation.x = -Math.PI / 2;
    rim.rotation.z = thetaStart - Math.PI / 2;
    rim.position.set(corner.x, GROUND_H + 0.1, corner.z);
    tier1.receiveShadow = tier2.receiveShadow = true;
    group.add(tier1, tier2, rim);
  };
  makeBase(toWorld(0, 1), Math.PI / 2);
  makeBase(toWorld(1, 0), (3 * Math.PI) / 2);

  // Nexus crystals
  const nexuses: THREE.Mesh[] = [];
  const makeNexus = (u: number, v: number, color: number) => {
    const p = toWorld(u, v);
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.16, 8), trimMat);
    pedestal.position.set(p.x, GROUND_H + 0.28, p.z);
    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22, 0),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.5, roughness: 0.1 })
    );
    crystal.position.set(p.x, GROUND_H + 0.65, p.z);
    crystal.scale.y = 1.5;
    group.add(pedestal, crystal);
    nexuses.push(crystal);
    const glow = new THREE.PointLight(color, 1.2, 1.8);
    glow.position.set(p.x, GROUND_H + 0.8, p.z);
    group.add(glow);
  };
  makeNexus(0.08, 0.92, 0x48a8ff);
  makeNexus(0.92, 0.08, 0xff3b5c);

  // Turrets along each lane, blue side and red side
  const makeTurret = (u: number, v: number, color: number) => {
    const p = toWorld(u, v);
    const t = new THREE.Group();
    t.position.set(p.x, GROUND_H, p.z);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.085, 0.36, 6), stoneMat);
    body.position.y = 0.18;
    body.castShadow = true;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.06, 6), trimMat);
    crown.position.y = 0.39;
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 12, 12),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2.4 })
    );
    orb.position.y = 0.48;
    t.add(body, crown, orb);
    group.add(t);
  };
  for (const [u, v] of TURRETS) {
    makeTurret(u, v, 0x48a8ff);
    makeTurret(1 - u, 1 - v, 0xff3b5c);
  }

  // Baron (purple) and Dragon (orange) glowing in their pits
  const pits: THREE.Mesh[] = [];
  for (const [u, v, color] of [[0.3, 0.3, 0xb04dff], [0.7, 0.7, 0xff8a2a]] as const) {
    const p = toWorld(u, v);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.2, 0.018, 8, 32),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(p.x, 0.08, p.z);
    const orb = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.09, 0),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.8, flatShading: true })
    );
    orb.position.set(p.x, 0.25, p.z);
    group.add(ring, orb);
    pits.push(orb);
  }

  const update = (t: number) => {
    nexuses.forEach((n, i) => {
      n.rotation.y = t * 0.9 + i;
      n.position.y = GROUND_H + 0.65 + Math.sin(t * 2 + i) * 0.05;
    });
    pits.forEach((p, i) => {
      p.rotation.y = t * 1.2;
      p.position.y = 0.25 + Math.sin(t * 2.4 + i * 2) * 0.04;
    });
    waterMat.emissiveIntensity = 0.55 + Math.sin(t * 1.6) * 0.1;
  };

  return { group, update };
}
