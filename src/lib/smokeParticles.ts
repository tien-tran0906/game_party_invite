import * as THREE from "three";

const puffCache = new Map<string, HTMLCanvasElement>();

/**
 * Draws one soft, billowy smoke puff on a canvas using fractal value noise.
 * Results are cached by (seed, size, rgb) so repeated mounts have zero CPU cost.
 */
export function createSmokePuffCanvas(
  seed: number,
  size = 128,
  rgb: [number, number, number] = [255, 255, 255]
): HTMLCanvasElement {
  const key = `${seed}:${size}:${rgb[0]},${rgb[1]},${rgb[2]}`;
  const cached = puffCache.get(key);
  if (cached) return cached;

  let s = seed >>> 0 || 1;
  const rand = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };

  const G = 32;
  const grid = new Float32Array(G * G);
  for (let i = 0; i < grid.length; i++) grid[i] = rand();

  const noise = (x: number, y: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const u = xf * xf * (3 - 2 * xf);
    const v = yf * yf * (3 - 2 * yf);
    const x0 = ((xi % G) + G) % G;
    const y0 = ((yi % G) + G) % G;
    const x1 = (x0 + 1) % G;
    const y1 = (y0 + 1) % G;
    const a = grid[y0 * G + x0];
    const b = grid[y0 * G + x1];
    const c = grid[y1 * G + x0];
    const d = grid[y1 * G + x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };

  const fbm = (x: number, y: number) => {
    let sum = 0;
    let amp = 0.5;
    let freq = 3;
    let norm = 0;
    for (let o = 0; o < 5; o++) {
      sum += noise(x * freq, y * freq) * amp;
      norm += amp;
      amp *= 0.5;
      freq *= 2;
    }
    return sum / norm;
  };

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const data = img.data;

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const u = px / size;
      const v = py / size;
      const dx = (u - 0.5) * 2;
      const dy = (v - 0.5) * 2;
      const r = Math.sqrt(dx * dx + dy * dy);

      const n = fbm(u, v);
      const n2 = fbm(u + 5.2, v + 1.3);

      // Noise-warped round falloff gives a lumpy, cauliflower outline
      const warped = r + (n - 0.5) * 0.6;
      const falloff = Math.pow(Math.max(0, 1 - warped), 1.5);
      const edgeMask = Math.min(1, Math.max(0, (1 - r) / 0.25));
      const density = Math.min(1, falloff * edgeMask * (0.35 + 0.95 * n));

      // Brighter top, darker bottom, plus noise shading for self-shadowed billows
      const shade = Math.min(1, Math.max(0.45, 0.72 + 0.3 * (n2 - 0.5) * 2 - dy * 0.12));

      const i = (py * size + px) * 4;
      data[i] = rgb[0] * shade;
      data[i + 1] = rgb[1] * shade;
      data[i + 2] = rgb[2] * shade;
      data[i + 3] = density * 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  puffCache.set(key, canvas);
  return canvas;
}

/** Pre-builds and caches the 4 smoke puff canvases used by SmokeClearOverlay. */
export function getOverlaySmokeImages(): HTMLCanvasElement[] {
  return [0, 1, 2, 3].map((i) =>
    createSmokePuffCanvas(i * 7919 + 13, 96, [118, 121, 129])
  );
}

export interface PuffOptions {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  life: number;
  startSize: number;
  endSize: number;
  opacity: number;
  /** How fast the puff slows down (per second). */
  drag?: number;
  /** Upward pull from hot air (units per second squared). */
  rise?: number;
  /** Final smoke color. */
  base?: number;
  /** Color while the puff is still lit by fire. */
  glow?: number;
  /** How fast the fire color fades (per second). */
  glowDecay?: number;
}

interface Puff {
  sprite: THREE.Sprite;
  mat: THREE.SpriteMaterial;
  vel: THREE.Vector3;
  age: number;
  life: number;
  size0: number;
  size1: number;
  spin: number;
  opacity: number;
  drag: number;
  rise: number;
  base: THREE.Color;
  glow: THREE.Color;
  glowDecay: number;
  active: boolean;
}

/** A fixed pool of smoke sprites. New puffs reuse the oldest slot. */
export class SmokeSystem {
  private puffs: Puff[] = [];
  private next = 0;
  private textures: THREE.Texture[];
  private scene: THREE.Scene;

  constructor(scene: THREE.Scene, textures: THREE.Texture[], count: number) {
    this.scene = scene;
    this.textures = textures;
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: textures[i % textures.length],
        transparent: true,
        depthWrite: false,
        opacity: 0,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.visible = false;
      scene.add(sprite);
      this.puffs.push({
        sprite,
        mat,
        vel: new THREE.Vector3(),
        age: 0,
        life: 1,
        size0: 1,
        size1: 1,
        spin: 0,
        opacity: 1,
        drag: 1,
        rise: 0,
        base: new THREE.Color(),
        glow: new THREE.Color(),
        glowDecay: 4,
        active: false,
      });
    }
  }

  spawn(o: PuffOptions) {
    const p = this.puffs[this.next];
    this.next = (this.next + 1) % this.puffs.length;

    p.sprite.position.copy(o.position);
    p.vel.copy(o.velocity);
    p.age = 0;
    p.life = o.life;
    p.size0 = o.startSize;
    p.size1 = o.endSize;
    p.opacity = o.opacity;
    p.drag = o.drag ?? 1.5;
    p.rise = o.rise ?? 0.15;
    p.base.set(o.base ?? 0x7d8089);
    p.glow.set(o.glow ?? o.base ?? 0x7d8089);
    p.glowDecay = o.glowDecay ?? 4;
    p.spin = (Math.random() - 0.5) * 0.8;
    p.mat.rotation = Math.random() * Math.PI * 2;
    p.mat.map = this.textures[Math.floor(Math.random() * this.textures.length)];
    p.mat.opacity = 0;
    p.sprite.scale.set(o.startSize, o.startSize, 1);
    p.sprite.visible = true;
    p.active = true;
  }

  update(dt: number) {
    for (const p of this.puffs) {
      if (!p.active) continue;
      p.age += dt;
      const t = p.age / p.life;
      if (t >= 1) {
        p.active = false;
        p.sprite.visible = false;
        continue;
      }

      p.vel.multiplyScalar(Math.exp(-p.drag * dt));
      p.vel.y += p.rise * dt;
      p.sprite.position.addScaledVector(p.vel, dt);

      // Fast early expansion that slows down, like real billowing smoke
      const grow = 1 - Math.pow(1 - t, 2.6);
      const size = p.size0 + (p.size1 - p.size0) * grow;
      p.sprite.scale.set(size, size, 1);
      p.mat.rotation += p.spin * dt * (1 - t * 0.7);

      const fadeIn = Math.min(1, t / 0.06);
      const fadeOut = Math.pow(1 - t, 1.4);
      p.mat.opacity = p.opacity * fadeIn * fadeOut;

      const g = Math.exp(-p.age * p.glowDecay);
      p.mat.color.copy(p.base).lerp(p.glow, g);
    }
  }

  dispose() {
    for (const p of this.puffs) {
      this.scene.remove(p.sprite);
      p.mat.dispose();
    }
    this.textures.forEach((t) => t.dispose());
    this.puffs = [];
  }
}
