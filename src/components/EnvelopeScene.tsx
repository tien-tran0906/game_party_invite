"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { soundEngine } from "@/lib/soundEffects";
import { PARTY_CONFIG } from "@/lib/partyConfig";
import { SmokeSystem, createSmokePuffCanvas } from "@/lib/smokeParticles";

interface EnvelopeSceneProps {
  onOpened: () => void;
  /** Fires the moment the rocket hits the seal. */
  onImpact?: () => void;
}

const HEADER_TITLE = "CLASSIFIED INVITATION";
const HEADER_SUB = PARTY_CONFIG.subtitle;
const STAMP_LINE_1 = "MILIND × TIEN  •  CHRISTMAS PARTY";
const STAMP_LINE_2 = "JAN 9TH, 5PM";

function createEnvelopePatternCanvas(): {
  canvas: HTMLCanvasElement;
  baseImage: HTMLCanvasElement;
  tex: THREE.CanvasTexture;
} {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 768;
  const ctx = canvas.getContext("2d")!;

  // Deep obsidian-navy cardstock base
  const grad = ctx.createLinearGradient(0, 0, 1024, 768);
  grad.addColorStop(0, "#0b1021");
  grad.addColorStop(0.5, "#11162e");
  grad.addColorStop(1, "#090c1a");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 768);

  // Subtle paper grain
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 768;
    const alpha = Math.random() * 0.04;
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Vice City diagonal neon grid lines
  ctx.strokeStyle = "rgba(255, 46, 147, 0.12)";
  ctx.lineWidth = 1.5;
  for (let x = -400; x < 1400; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 320, 768);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(10, 200, 185, 0.1)";
  for (let y = 0; y < 768; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Vice City palm silhouettes in corners
  const drawPalm = (px: number, py: number, scale: number, flip: number) => {
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(scale * flip, scale);
    ctx.fillStyle = "rgba(255, 46, 147, 0.22)";
    ctx.beginPath();
    ctx.moveTo(-6, 120);
    ctx.quadraticCurveTo(10, 55, 22, 0);
    ctx.lineTo(14, 0);
    ctx.quadraticCurveTo(2, 55, -14, 120);
    ctx.closePath();
    ctx.fill();
    for (let a = -2.4; a <= 0.8; a += 0.65) {
      ctx.beginPath();
      ctx.moveTo(18, 0);
      ctx.quadraticCurveTo(
        18 + Math.cos(a) * 45,
        Math.sin(a) * 35 - 12,
        18 + Math.cos(a) * 75,
        Math.sin(a) * 52 + 12
      );
      ctx.quadraticCurveTo(
        18 + Math.cos(a) * 38,
        Math.sin(a) * 20,
        18,
        4
      );
      ctx.fill();
    }
    ctx.restore();
  };
  drawPalm(95, 590, 1.35, 1);
  drawPalm(925, 590, 1.35, -1);

  // Hextech gold outer border & corner brackets
  ctx.strokeStyle = "#c8aa6e";
  ctx.lineWidth = 5;
  ctx.strokeRect(24, 24, 976, 720);

  ctx.strokeStyle = "rgba(10, 200, 185, 0.6)";
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, 952, 696);

  // Corner Hextech diamonds
  const corners = [
    [24, 24],
    [1000, 24],
    [24, 744],
    [1000, 744],
  ];
  ctx.fillStyle = "#c8aa6e";
  corners.forEach(([cx, cy]) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-10, -10, 20, 20);
    ctx.restore();
  });

  // Subtle repeated watermark pattern: LoL x GTA
  ctx.font = "bold 24px sans-serif";
  ctx.fillStyle = "rgba(200, 170, 110, 0.08)";
  ctx.textAlign = "center";
  for (let y = 110; y < 700; y += 130) {
    for (let x = 140; x < 920; x += 260) {
      ctx.fillText("LOL × GTA", x + ((y / 130) % 2) * 80, y);
    }
  }

  // Save clean base image before drawing letter-by-letter stamp
  const baseImage = document.createElement("canvas");
  baseImage.width = 1024;
  baseImage.height = 768;
  baseImage.getContext("2d")!.drawImage(canvas, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return { canvas, baseImage, tex };
}

function drawEnvelopeStamp(
  canvas: HTMLCanvasElement,
  baseImage: HTMLCanvasElement,
  tex: THREE.CanvasTexture,
  revealedChars: number
) {
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, 1024, 768);
  ctx.drawImage(baseImage, 0, 0);

  const line1Count = Math.min(revealedChars, STAMP_LINE_1.length);
  const line2Count = Math.max(0, revealedChars - STAMP_LINE_1.length);

  ctx.textAlign = "center";
  if (line1Count > 0) {
    ctx.save();
    // Shrink the font if the full line would be wider than the envelope
    ctx.font = "bold 36px sans-serif";
    const fullWidth = ctx.measureText(STAMP_LINE_1).width;
    if (fullWidth > 800) ctx.font = `bold ${Math.floor((36 * 800) / fullWidth)}px sans-serif`;
    const goldGrad = ctx.createLinearGradient(0, 452, 0, 492);
    goldGrad.addColorStop(0, "#faf0d4");
    goldGrad.addColorStop(0.35, "#dfc388");
    goldGrad.addColorStop(0.65, "#c8aa6e");
    goldGrad.addColorStop(1, "#8f7139");
    ctx.fillStyle = goldGrad;
    ctx.shadowColor = "rgba(6, 9, 20, 0.9)";
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
    ctx.fillText(STAMP_LINE_1.slice(0, line1Count), 512, 485);
    ctx.restore();
  }
  if (line2Count > 0) {
    ctx.font = "bold 23px sans-serif";
    ctx.fillStyle = "rgba(10, 200, 185, 0.94)";
    ctx.fillText(STAMP_LINE_2.slice(0, line2Count), 512, 528);
  }
  tex.needsUpdate = true;
}

function createRocketSharkTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  // Coral-red warhead base with subtle weathered shading
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, "#b92b2e");
  grad.addColorStop(0.5, "#dc3b3e");
  grad.addColorStop(1, "#a62427");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Draw angry cartoon shark eyes + sharp toothy grin on both sides (u = 0.25 and u = 0.75)
  const drawSideFace = (cx: number, flip: number) => {
    ctx.save();
    ctx.translate(cx, 290);
    ctx.scale(flip, 1);

    // Angry slanted white eye with black outline & pupil
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#18181b";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-42, -55);
    ctx.lineTo(18, -30);
    ctx.quadraticCurveTo(8, -2, -32, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pupil
    ctx.fillStyle = "#18181b";
    ctx.beginPath();
    ctx.arc(-14, -28, 7, 0, Math.PI * 2);
    ctx.fill();

    // Curved shark grin with sharp white teeth
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(-62, 42);
    ctx.quadraticCurveTo(0, 12, 62, 34);
    ctx.quadraticCurveTo(0, 68, -62, 42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tooth divider lines
    ctx.strokeStyle = "#18181b";
    ctx.lineWidth = 4;
    for (let tx = -36; tx <= 36; tx += 24) {
      ctx.beginPath();
      ctx.moveTo(tx, 22);
      ctx.lineTo(tx + 4, 54);
      ctx.stroke();
    }

    ctx.restore();
  };

  drawSideFace(128, 1);
  drawSideFace(384, -1);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function EnvelopeScene({ onOpened, onImpact }: EnvelopeSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const triggerRocketRef = useRef<(() => void) | null>(null);
  const onOpenedRef = useRef(onOpened);
  const onImpactRef = useRef(onImpact);
  useEffect(() => {
    onOpenedRef.current = onOpened;
    onImpactRef.current = onImpact;
  }, [onOpened, onImpact]);
  const [phase, setPhase] = useState<"sealed" | "firing" | "exploded">("sealed");
  const [sealReady, setSealReady] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [hoveringSeal, setHoveringSeal] = useState(false);
  const [headerTitleCount, setHeaderTitleCount] = useState(0);
  const [headerSubCount, setHeaderSubCount] = useState(0);
  const [headerAtTop, setHeaderAtTop] = useState(false);

  useEffect(() => {
    soundEngine.preloadRocketSound();
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const initialAspect = width / height;
    const isPortrait = initialAspect < 1;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x060812, 0.045);

    const camera = new THREE.PerspectiveCamera(42, initialAspect, 0.1, 100);
    const getCameraZ = (aspect: number) =>
      aspect < 1 ? Math.max(6.8, 3.8 / Math.max(aspect, 0.42)) : 7.6;
    camera.position.set(0, 0.15, getCameraZ(initialAspect));

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.touchAction = "none";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    // Lighting for realistic paper depth + neon LoL/GTA highlights
    const ambient = new THREE.AmbientLight(0x8fa8ff, 0.65);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.85);
    keyLight.position.set(3.5, 5.5, 6);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const pinkRim = new THREE.PointLight(0xff2e93, 4.5, 16);
    pinkRim.position.set(-4.5, -2.5, 3.5);
    scene.add(pinkRim);

    const cyanRim = new THREE.PointLight(0x0ac8b9, 4.2, 16);
    cyanRim.position.set(4.5, 2.8, 3.5);
    scene.add(cyanRim);

    const explosionLight = new THREE.PointLight(0xff4da6, 0, 20);
    explosionLight.position.set(0, 0.2, 1.8);
    scene.add(explosionLight);

    // Ambient floating dust motes
    const dustCount = 160;
    const dustGeo = new THREE.BufferGeometry();
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 14;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 9;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1;
    }
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xc8aa6e,
      size: 0.045,
      transparent: true,
      opacity: 0.55,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    // Envelope Group (starts hidden, fades & glides in from 4.5s to 10.5s)
    const envelopeGroup = new THREE.Group();
    envelopeGroup.visible = false;
    scene.add(envelopeGroup);

    const { canvas: envCanvas, baseImage: envBase, tex: patternTex } =
      createEnvelopePatternCanvas();
    const cardMat = new THREE.MeshStandardMaterial({
      map: patternTex,
      roughness: 0.62,
      metalness: 0.18,
      transparent: true,
      opacity: 0,
    });

    const innerCardMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x0ac8b9,
      emissiveIntensity: 0.18,
      roughness: 0.35,
      metalness: 0.4,
      transparent: true,
      opacity: 0,
    });

    // Envelope dimensions: vertical full-screen on phone, horizontal on desktop
    const envW = isPortrait ? 3.25 : 4.6;
    const envH = isPortrait ? 5.25 : 3.05;
    const envD = 0.14;
    const flapDrop = envH * (isPortrait ? 0.42 : 0.56);

    const backMesh = new THREE.Mesh(
      new THREE.BoxGeometry(envW, envH, envD),
      cardMat
    );
    backMesh.castShadow = true;
    backMesh.receiveShadow = true;
    envelopeGroup.add(backMesh);

    // Inner Invitation Card (slides up when opened)
    const innerCard = new THREE.Mesh(
      new THREE.BoxGeometry(envW * 0.9, envH * 0.85, 0.05),
      innerCardMat
    );
    innerCard.position.set(0, 0, 0.03);
    envelopeGroup.add(innerCard);

    // Gold border trim on inner card
    const innerTrim = new THREE.Mesh(
      new THREE.BoxGeometry(envW * 0.84, envH * 0.78, 0.06),
      new THREE.MeshStandardMaterial({
        color: 0xc8aa6e,
        roughness: 0.3,
        metalness: 0.8,
        wireframe: true,
      })
    );
    innerCard.add(innerTrim);

    // Front Pocket (lower front panel)
    const frontPocket = new THREE.Mesh(
      new THREE.BoxGeometry(envW, envH * 0.62, 0.04),
      cardMat
    );
    frontPocket.position.set(0, -envH * 0.19, 0.09);
    frontPocket.castShadow = true;
    envelopeGroup.add(frontPocket);

    // Hinged Top Triangular Flap
    const flapPivot = new THREE.Group();
    flapPivot.position.set(0, envH / 2, 0.11);
    envelopeGroup.add(flapPivot);

    const flapShape = new THREE.Shape();
    flapShape.moveTo(-envW / 2, 0);
    flapShape.lineTo(envW / 2, 0);
    flapShape.lineTo(0, -flapDrop);
    flapShape.closePath();

    const flapGeo = new THREE.ExtrudeGeometry(flapShape, {
      depth: 0.03,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
    const flapMat = new THREE.MeshStandardMaterial({
      color: 0x131a36,
      roughness: 0.52,
      metalness: 0.25,
      transparent: true,
      opacity: 0,
    });
    const flapMesh = new THREE.Mesh(flapGeo, flapMat);
    flapMesh.castShadow = true;
    flapPivot.add(flapMesh);

    // Gold trim along the flap V-edges
    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0xc8aa6e,
      roughness: 0.28,
      metalness: 0.85,
      transparent: true,
      opacity: 0,
    });
    const edgeLen = Math.hypot(envW / 2, flapDrop);
    const edgeAngle = Math.atan2(-flapDrop, envW / 2);

    const leftEdge = new THREE.Mesh(new THREE.BoxGeometry(edgeLen, 0.035, 0.05), edgeMat);
    leftEdge.position.set(-envW / 4, -flapDrop / 2, 0.02);
    leftEdge.rotation.z = edgeAngle;
    flapPivot.add(leftEdge);

    const rightEdge = new THREE.Mesh(new THREE.BoxGeometry(edgeLen, 0.035, 0.05), edgeMat);
    rightEdge.position.set(envW / 4, -flapDrop / 2, 0.02);
    rightEdge.rotation.z = -edgeAngle;
    flapPivot.add(rightEdge);

    // 3D Jinx Wax Seal Disc at flap tip (appears last at 18.5s)
    const sealGroup = new THREE.Group();
    sealGroup.position.set(0, -flapDrop * 0.93, 0.08);
    sealGroup.visible = false;
    sealGroup.scale.setScalar(0.01);
    flapPivot.add(sealGroup);

    const sealBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.4, 0.07, 36),
      new THREE.MeshStandardMaterial({
        color: 0x05070e,
        roughness: 0.4,
        metalness: 0.3,
      })
    );
    sealBase.rotation.x = Math.PI / 2;
    sealGroup.add(sealBase);

    const sealTex = new THREE.TextureLoader().load("/images/jinx-seal.png");
    sealTex.colorSpace = THREE.SRGBColorSpace;
    const sealFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.36, 36),
      new THREE.MeshBasicMaterial({ map: sealTex })
    );
    sealFace.position.z = 0.04;
    sealGroup.add(sealFace);

    const sealRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.38, 0.028, 12, 36),
      edgeMat
    );
    sealGroup.add(sealRing);

    // Generous invisible hit-target disc for reliable click/tap raycasting
    const sealHitTarget = new THREE.Mesh(
      new THREE.CircleGeometry(0.68, 24),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    sealHitTarget.position.z = 0.07;
    sealGroup.add(sealHitTarget);

    // Jinx Super Mega Death Rocket Group (hidden until fired)
    const rocketGroup = new THREE.Group();
    rocketGroup.visible = false;
    rocketGroup.scale.setScalar(0.95);
    scene.add(rocketGroup);

    const gunmetalMat = new THREE.MeshStandardMaterial({
      color: 0x1e242b,
      roughness: 0.45,
      metalness: 0.75,
    });
    const bronzeMat = new THREE.MeshStandardMaterial({
      color: 0x9c6b30,
      roughness: 0.35,
      metalness: 0.8,
    });
    const redMat = new THREE.MeshStandardMaterial({
      color: 0xd9383e,
      roughness: 0.4,
      metalness: 0.25,
    });

    // 1. Red Shark Bullet Nosecone (pointed along +X)
    const sharkTex = createRocketSharkTexture();
    const nosePoints = [
      new THREE.Vector2(0.28, 0),
      new THREE.Vector2(0.28, 0.22),
      new THREE.Vector2(0.24, 0.44),
      new THREE.Vector2(0.16, 0.62),
      new THREE.Vector2(0.06, 0.72),
      new THREE.Vector2(0.0, 0.75),
    ];
    const noseGeo = new THREE.LatheGeometry(nosePoints, 28);
    const noseMesh = new THREE.Mesh(
      noseGeo,
      new THREE.MeshStandardMaterial({
        map: sharkTex,
        roughness: 0.42,
        metalness: 0.2,
      })
    );
    noseMesh.rotation.z = -Math.PI / 2;
    noseMesh.position.x = 0.46;
    rocketGroup.add(noseMesh);

    // Small red shark fins on the nosecone (top & sides)
    [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].forEach((angle) => {
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.24, 4), redMat);
      fin.position.set(
        0.52,
        Math.cos(angle) * 0.28,
        Math.sin(angle) * 0.28
      );
      fin.rotation.x = angle;
      fin.rotation.z = 0.55;
      rocketGroup.add(fin);
    });

    // Dark gunmetal neck collar behind nosecone
    const neckCollar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.26, 0.22, 24),
      gunmetalMat
    );
    neckCollar.rotation.z = -Math.PI / 2;
    neckCollar.position.x = 0.36;
    rocketGroup.add(neckCollar);

    // 2. Front Glowing Neon-Green Energy Rods
    const greenCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.34, 16),
      gunmetalMat
    );
    greenCore.rotation.z = -Math.PI / 2;
    greenCore.position.x = 0.12;
    rocketGroup.add(greenCore);

    const greenRodMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.028, 0.34, 10),
        greenRodMat
      );
      rod.rotation.z = -Math.PI / 2;
      rod.position.set(0.12, Math.cos(a) * 0.2, Math.sin(a) * 0.2);
      rocketGroup.add(rod);
    }

    // 3. Wide Center Flange Disc with Glowing Green Rim + Bronze Collar
    const centerFlange = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.35, 0.08, 28),
      gunmetalMat
    );
    centerFlange.rotation.z = -Math.PI / 2;
    centerFlange.position.x = -0.07;
    rocketGroup.add(centerFlange);

    const greenRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.355, 0.022, 10, 32),
      greenRodMat
    );
    greenRim.rotation.y = Math.PI / 2;
    greenRim.position.x = -0.07;
    rocketGroup.add(greenRim);

    const midBronze = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.2, 24),
      bronzeMat
    );
    midBronze.rotation.z = -Math.PI / 2;
    midBronze.position.x = -0.2;
    rocketGroup.add(midBronze);

    // 4. Rear Glowing Neon-Yellow Energy Rods
    const yellowCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.13, 0.28, 16),
      gunmetalMat
    );
    yellowCore.rotation.z = -Math.PI / 2;
    yellowCore.position.x = -0.43;
    rocketGroup.add(yellowCore);

    const yellowRodMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.026, 0.026, 0.28, 10),
        yellowRodMat
      );
      rod.rotation.z = -Math.PI / 2;
      rod.position.set(-0.43, Math.cos(a) * 0.18, Math.sin(a) * 0.18);
      rocketGroup.add(rod);
    }

    // 5. Rear Bronze Collar, Tail Nozzle & 4 Swept Dark Tail Fins
    const rearBronze = new THREE.Mesh(
      new THREE.CylinderGeometry(0.23, 0.25, 0.16, 24),
      bronzeMat
    );
    rearBronze.rotation.z = -Math.PI / 2;
    rearBronze.position.x = -0.63;
    rocketGroup.add(rearBronze);

    const tailCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.23, 0.16, 16),
      gunmetalMat
    );
    tailCap.rotation.z = -Math.PI / 2;
    tailCap.position.x = -0.78;
    rocketGroup.add(tailCap);

    // 4 Swept Tail Fins
    const finShape = new THREE.Shape();
    finShape.moveTo(0, 0.18);
    finShape.lineTo(0.32, 0.18);
    finShape.lineTo(0.12, 0.42);
    finShape.lineTo(-0.08, 0.38);
    finShape.closePath();
    const tailFinGeo = new THREE.ExtrudeGeometry(finShape, {
      depth: 0.025,
      bevelEnabled: false,
    });
    for (let i = 0; i < 4; i++) {
      const fin = new THREE.Mesh(tailFinGeo, gunmetalMat);
      fin.position.set(-0.74, 0, 0);
      fin.rotation.x = (i * Math.PI) / 2 + Math.PI / 4;
      rocketGroup.add(fin);
    }

    const rocketFlame = new THREE.Mesh(
      new THREE.ConeGeometry(0.14, 0.55, 16),
      new THREE.MeshBasicMaterial({ color: 0x39ff14 })
    );
    rocketFlame.rotation.z = Math.PI / 2;
    rocketFlame.position.x = -1.08;
    rocketGroup.add(rocketFlame);

    // Shockwave ring
    const shockwave = new THREE.Mesh(
      new THREE.RingGeometry(0.2, 0.38, 40),
      new THREE.MeshBasicMaterial({
        color: 0xff2e93,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
      })
    );
    shockwave.position.set(0, -0.05, 0.35);
    scene.add(shockwave);

    // Realistic smoke: pooled sprites with fractal-noise puff textures
    const smokeTextures = [0, 1, 2, 3].map((i) => {
      const tex = new THREE.CanvasTexture(createSmokePuffCanvas(i * 7919 + 13, 128));
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    });
    const smoke = new SmokeSystem(scene, smokeTextures, 320);
    const smokeGrays = [0x7d8089, 0x666a73, 0x9a9da5, 0x55585f];
    const pickGray = () => smokeGrays[Math.floor(Math.random() * smokeGrays.length)];
    const randomSpread = (amount: number) =>
      new THREE.Vector3(
        (Math.random() - 0.5) * amount,
        (Math.random() - 0.5) * amount,
        (Math.random() - 0.5) * amount
      );
    const tailLocal = new THREE.Vector3(-0.95, 0, 0);
    const prevTail = new THREE.Vector3();
    let hasPrevTail = false;
    let trailAccumulator = 0;

    // Thick smoke screen that bursts out of the impact point and fills the view
    const spawnSmokeScreen = (center: THREE.Vector3) => {
      // Dense, fire-lit core that rolls outward
      for (let i = 0; i < 70; i++) {
        const dir = new THREE.Vector3(
          Math.random() - 0.5,
          Math.random() - 0.5,
          Math.random() * 0.6
        ).normalize();
        smoke.spawn({
          position: center.clone().add(randomSpread(0.5)),
          velocity: dir.multiplyScalar(1.5 + Math.random() * 3),
          life: 3.2 + Math.random() * 1.4,
          startSize: 0.6 + Math.random() * 0.5,
          endSize: 2.6 + Math.random() * 1.8,
          opacity: 0.88,
          drag: 2.4,
          rise: 0.2,
          base: pickGray(),
          glow: Math.random() < 0.5 ? 0xffa860 : 0xff7aa8,
          glowDecay: 3.2,
        });
      }
      // Wide wall of smoke pushing out to the screen edges and toward the camera
      for (let i = 0; i < 80; i++) {
        const angle = (i / 80) * Math.PI * 2 + Math.random() * 0.3;
        const velocity = new THREE.Vector3(
          Math.cos(angle) * (3 + Math.random() * 5),
          Math.sin(angle) * (2 + Math.random() * 3.5),
          0.8 + Math.random() * 1.8
        );
        smoke.spawn({
          position: center.clone().add(randomSpread(0.8)),
          velocity,
          life: 3.6 + Math.random() * 1.6,
          startSize: 0.9 + Math.random() * 0.6,
          endSize: 3.5 + Math.random() * 2.2,
          opacity: 0.78,
          drag: 1.9,
          rise: 0.14,
          base: pickGray(),
          glow: 0xffb070,
          glowDecay: 4.5,
        });
      }
    };

    // Mouse parallax + raycasting on the 3D Jinx seal
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let isHovered = false;
    let targetRotX = 0;
    let targetRotY = 0;

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetRotY = nx * 0.24;
      targetRotX = -ny * 0.16;

      if (animPhase === "idle" && sealGroup.visible) {
        updatePointer(e);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObject(sealGroup, true);
        const hit = hits.length > 0;
        if (hit !== isHovered) {
          isHovered = hit;
          setHoveringSeal(hit);
        }
      }
    };

    const handleCanvasPointerDown = (e: PointerEvent) => {
      if (animPhase !== "idle" || !sealGroup.visible) return;
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObject(sealGroup, true);
      if (hits.length > 0) {
        setHoveringSeal(false);
        triggerRocketRef.current?.();
      }
    };

    window.addEventListener("pointermove", handlePointerMove);
    renderer.domElement.addEventListener("pointerdown", handleCanvasPointerDown);

    // Animation & 20s intro choreography state
    let animPhase: "idle" | "rocket" | "explode" = "idle";
    let rocketProgress = 0;
    let frameId = 0;
    let lastHeaderTitle = 0;
    let lastHeaderSub = 0;
    let movedHeaderToTop = false;
    let lastDrawnChars = 0;
    let sealShown = false;
    const totalStampChars = STAMP_LINE_1.length + STAMP_LINE_2.length;
    const clock = new THREE.Clock();
    // Key click for each new letter; spaces stay silent
    const typeClick = (ch: string | undefined) => {
      if (ch && ch.trim()) soundEngine.playTypeKey();
    };

    triggerRocketRef.current = () => {
      if (animPhase !== "idle" || !sealGroup.visible) return;
      animPhase = "rocket";
      rocketProgress = 0;
      rocketGroup.visible = true;
      setPhase("firing");
      // Fade Locke down quietly without pausing so mobile keeps audio unlocked for GTA
      soundEngine.duckBackgroundMusic(600);
      soundEngine.playRocketLaunch();
    };

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      dust.rotation.y = elapsed * 0.03;

      if (animPhase === "idle") {
        // Phase 1a (0.2s - 2.4s): "CLASSIFIED INVITATION" letter by letter in center
        if (elapsed >= 0.2) {
          const t1 = Math.min((elapsed - 0.2) / 2.2, 1);
          const c1 = Math.floor(t1 * HEADER_TITLE.length);
          if (c1 !== lastHeaderTitle) {
            if (c1 > lastHeaderTitle) typeClick(HEADER_TITLE[c1 - 1]);
            lastHeaderTitle = c1;
            setHeaderTitleCount(c1);
          }
        }

        // Phase 1b (2.5s - 5.5s): "LEAGUE OF LEGENDS × GRAND THEFT AUTO" letter by letter in center
        if (elapsed >= 2.5) {
          const t2 = Math.min((elapsed - 2.5) / 3.0, 1);
          const c2 = Math.floor(t2 * HEADER_SUB.length);
          if (c2 !== lastHeaderSub) {
            if (c2 > lastHeaderSub) typeClick(HEADER_SUB[c2 - 1]);
            lastHeaderSub = c2;
            setHeaderSubCount(c2);
          }
        }

        // Phase 1c (5.8s): Move header smoothly from middle of screen to top
        if (elapsed >= 5.8 && !movedHeaderToTop) {
          movedHeaderToTop = true;
          setHeaderAtTop(true);
        }

        // Phase 2 (7.2s - 11.8s): 3D Envelope materializes slowly
        if (elapsed >= 7.2) {
          envelopeGroup.visible = true;
          const envT = Math.min((elapsed - 7.2) / 4.6, 1);
          const eased = 1 - Math.pow(1 - envT, 3);
          cardMat.opacity = eased;
          flapMat.opacity = eased;
          edgeMat.opacity = eased;
          innerCardMat.opacity = eased;
          envelopeGroup.position.z = (1 - eased) * -2.6;
        }

        // Phase 3 (11.8s - 17.5s): Letter-by-letter stamp on the envelope (1s faster)
        if (elapsed >= 11.8) {
          const textT = Math.min((elapsed - 11.8) / 5.7, 1);
          const targetChars = Math.floor(textT * totalStampChars);
          if (targetChars > lastDrawnChars) {
            typeClick((STAMP_LINE_1 + STAMP_LINE_2)[targetChars - 1]);
            lastDrawnChars = targetChars;
            drawEnvelopeStamp(envCanvas, envBase, patternTex, targetChars);
          }
        }

        // Phase 4 (17.5s - 19.0s): Jinx seal appears last
        if (elapsed >= 17.5) {
          sealGroup.visible = true;
          if (!sealShown) {
            sealShown = true;
            setSealReady(true);
          }
          const sealT = Math.min((elapsed - 17.5) / 1.5, 1);
          const sealEased = 1 - Math.pow(1 - sealT, 3);
          const baseScale = isHovered ? 1.14 : 1;
          sealGroup.scale.setScalar(
            sealEased * (baseScale + Math.sin(elapsed * 3.5) * 0.04)
          );
        }

        // Gentle float & parallax tilt
        envelopeGroup.position.y = Math.sin(elapsed * 1.4) * 0.08;
        envelopeGroup.rotation.y += (targetRotY - envelopeGroup.rotation.y) * 0.08;
        envelopeGroup.rotation.x += (targetRotX - envelopeGroup.rotation.x) * 0.08;
      } else if (animPhase === "rocket") {
        rocketProgress += dt * 1.45;
        const t = Math.min(rocketProgress, 1);

        // Curved rocket trajectory from upper-left offscreen to the Jinx seal
        const start = new THREE.Vector3(-5.2, 2.8, 3.8);
        const ctrl = new THREE.Vector3(-1.5, 1.4, 2.2);
        const end = new THREE.Vector3(0, envH / 2 - flapDrop * 0.93, 0.35);

        const pos = new THREE.Vector3()
          .copy(start)
          .multiplyScalar((1 - t) * (1 - t))
          .addScaledVector(ctrl, 2 * (1 - t) * t)
          .addScaledVector(end, t * t);

        rocketGroup.position.copy(pos);

        // Point rocket along tangent
        const nextT = Math.min(t + 0.02, 1);
        const nextPos = new THREE.Vector3()
          .copy(start)
          .multiplyScalar((1 - nextT) * (1 - nextT))
          .addScaledVector(ctrl, 2 * (1 - nextT) * nextT)
          .addScaledVector(end, nextT * nextT);
        const dir = nextPos.sub(pos).normalize();
        rocketGroup.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir);
        rocketFlame.scale.setScalar(0.85 + Math.random() * 0.4);

        // Exhaust trail: spread puffs along the path traveled this frame so there are no gaps
        rocketGroup.updateMatrixWorld();
        const tail = rocketGroup.localToWorld(tailLocal.clone());
        if (!hasPrevTail) {
          prevTail.copy(tail);
          hasPrevTail = true;
        }
        trailAccumulator += dt * 130;
        const trailCount = Math.floor(trailAccumulator);
        trailAccumulator -= trailCount;
        for (let i = 0; i < trailCount; i++) {
          const along = (i + Math.random()) / trailCount;
          smoke.spawn({
            position: prevTail.clone().lerp(tail, along).add(randomSpread(0.08)),
            velocity: dir.clone().multiplyScalar(-0.8).add(randomSpread(0.6)),
            life: 1.8 + Math.random() * 1.2,
            startSize: 0.2 + Math.random() * 0.12,
            endSize: 1.1 + Math.random() * 0.9,
            opacity: 0.5 + Math.random() * 0.2,
            drag: 1.6,
            rise: 0.12,
            base: pickGray(),
            glow: 0x9dff8a,
            glowDecay: 7,
          });
        }
        prevTail.copy(tail);

        if (t >= 1) {
          animPhase = "explode";
          rocketGroup.visible = false;
          sealGroup.visible = false;
          explosionLight.intensity = 18;
          (shockwave.material as THREE.MeshBasicMaterial).opacity = 0.95;
          setPhase("exploded");
          setShaking(true);
          soundEngine.playExplosion();
          spawnSmokeScreen(end);
          onImpactRef.current?.();
          setTimeout(() => onOpenedRef.current(), 2300);
        }
      } else if (animPhase === "explode") {

        // Open envelope flap dramatically
        flapPivot.rotation.x = THREE.MathUtils.lerp(
          flapPivot.rotation.x,
          -Math.PI * 0.78,
          dt * 6
        );
        // Slide inner invite card up
        innerCard.position.y = THREE.MathUtils.lerp(
          innerCard.position.y,
          1.45,
          dt * 4.2
        );
        innerCard.position.z = THREE.MathUtils.lerp(
          innerCard.position.z,
          0.35,
          dt * 4.2
        );

        // Fade flash & expand shockwave
        explosionLight.intensity = Math.max(0, explosionLight.intensity - dt * 24);
        shockwave.scale.addScalar(dt * 11);
        const swMat = shockwave.material as THREE.MeshBasicMaterial;
        swMat.opacity = Math.max(0, swMat.opacity - dt * 1.4);

      }

      smoke.update(dt);
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const aspect = w / h;
      camera.aspect = aspect;
      camera.position.z = getCameraZ(aspect);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      renderer.domElement.removeEventListener("pointerdown", handleCanvasPointerDown);
      window.removeEventListener("resize", handleResize);
      smoke.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleOpenClick = () => {
    triggerRocketRef.current?.();
  };

  return (
    <div
      className={`relative w-full h-[100dvh] min-h-[560px] overflow-hidden flex flex-col items-center justify-between py-6 sm:py-8 px-4 ${
        shaking ? "animate-shake" : ""
      }`}
    >
      {/* Header: starts centered, types letter-by-letter, then glides to top */}
      <div
        className={`fixed left-0 right-0 z-10 px-4 text-center pointer-events-none select-none transition-all duration-[1500ms] ease-out ${
          headerAtTop
            ? "top-5 sm:top-7 translate-y-0"
            : "top-1/2 -translate-y-1/2"
        }`}
      >
        <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-wider text-[#f0e6d2] drop-shadow-[0_2px_12px_rgba(200,170,110,0.4)] min-h-[1.3em]">
          {HEADER_TITLE.slice(0, headerTitleCount)}
        </h1>
        <p className="font-hud text-[11px] sm:text-sm tracking-[0.22em] sm:tracking-[0.35em] uppercase text-[#0ac8b9] mt-1.5 min-h-[1.3em]">
          {HEADER_SUB.slice(0, headerSubCount)}
        </p>
      </div>

      {/* 3D WebGL Canvas */}
      <div
        ref={mountRef}
        className={`absolute inset-0 z-0 touch-none ${hoveringSeal && phase === "sealed" ? "cursor-pointer" : ""}`}
      />

      {/* Status / Tap Hint (appears once seal reveals at ~18.5s) */}
      {phase === "sealed" && sealReady && (
        <div className="relative z-10 mt-auto mb-0 pointer-events-auto">
          <button
            onClick={handleOpenClick}
            className="px-4 sm:px-5 py-1.5 sm:py-2 rounded-full bg-[#0b1021]/90 border border-[#6ed6e8]/55 font-hud text-[11px] sm:text-sm tracking-[0.16em] sm:tracking-[0.22em] uppercase text-[#6ed6e8] shadow-lg animate-pulse hover:bg-[#111936] hover:border-[#ff2e93] transition-colors cursor-pointer"
          >
            Tap &ldquo;GET JINXED!&rdquo; Seal to Open
          </button>
        </div>
      )}

      {phase === "firing" && (
        <div className="relative z-10 mt-auto mb-2 pointer-events-none">
          <span className="px-4 sm:px-5 py-2 rounded-full bg-pink-600/30 border border-pink-400 font-hud text-xs sm:text-sm tracking-[0.2em] uppercase text-pink-200 backdrop-blur-sm">
            SUPER MEGA DEATH ROCKET INBOUND...
          </span>
        </div>
      )}

      {phase === "exploded" && (
        <div className="relative z-10 mt-auto mb-2 pointer-events-none">
          <span className="px-5 py-2 rounded-full bg-[#0ac8b9]/25 border border-[#0ac8b9] font-display text-sm sm:text-base tracking-[0.2em] uppercase text-[#f0e6d2] backdrop-blur-sm">
            GET EXCITED! OPENING INVITE...
          </span>
        </div>
      )}
    </div>
  );
}
