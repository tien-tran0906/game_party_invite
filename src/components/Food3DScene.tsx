"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { FoodItem } from "@/lib/partyConfig";

interface Food3DSceneProps {
  selectedId: FoodItem["id"];
}

function buildAppetizerModel(): THREE.Group {
  const group = new THREE.Group();

  // Ceramic plate
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 1.35, 0.14, 40),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.1 })
  );
  plate.position.y = 0.07;
  plate.receiveShadow = true;
  group.add(plate);

  // Tien's bacon-wrapped franks
  const frankMat = new THREE.MeshStandardMaterial({ color: 0xd98a6b, roughness: 0.55 });
  const baconMat = new THREE.MeshStandardMaterial({ color: 0x8a2e18, roughness: 0.42, metalness: 0.05 });

  const createFrank = (x: number, y: number, z: number, ry: number, rz = 0) => {
    const f = new THREE.Group();
    // Slimmer frank — the bacon wrap below is the star, so it should read
    // as thick, chunky coils around a smaller sausage, not the other way
    // around.
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.78, 6, 14), frankMat);
    body.rotation.z = Math.PI / 2;
    body.castShadow = true;
    f.add(body);

    // Bacon spiral wrap: wider radius and a thicker tube than the frank
    // itself, so each coil bulges out well past the sausage underneath.
    for (let i = 0; i < 4; i++) {
      const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.075, 6, 16), baconMat);
      wrap.rotation.y = Math.PI / 2.4;
      wrap.position.x = -0.34 + i * 0.23;
      f.add(wrap);
    }

    f.position.set(x, y, z);
    f.rotation.y = ry;
    f.rotation.z = rz;
    group.add(f);
  };

  createFrank(-0.55, 0.34, 0.3, 0.2);
  createFrank(-0.55, 0.34, -0.22, -0.15);
  createFrank(-0.55, 0.62, 0.04, 0.05, 0.03);

  // Milind's puff pastry bites, each with a dab of pesto
  const pastryMat = new THREE.MeshStandardMaterial({ color: 0xeab676, roughness: 0.5 });
  const pestoMat = new THREE.MeshStandardMaterial({ color: 0x4d7c2e, roughness: 0.6 });

  const createPastry = (x: number, z: number, scale = 1) => {
    const p = new THREE.Group();
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), pastryMat);
    puff.scale.set(1, 0.62, 1);
    puff.castShadow = true;
    p.add(puff);

    const dab = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), pestoMat);
    dab.position.y = 0.17;
    p.add(dab);

    p.position.set(x, 0.3, z);
    p.scale.setScalar(scale);
    group.add(p);
  };

  createPastry(0.55, 0.42);
  createPastry(0.85, 0.02, 0.92);
  createPastry(0.55, -0.4, 0.95);

  // Sweet chili dipping bowl
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.4, 0.28, 0.26, 24),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25 })
  );
  bowl.position.set(0.05, 0.24, -0.9);
  bowl.castShadow = true;
  group.add(bowl);

  const sauce = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.34, 0.05, 24),
    new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.12,
      metalness: 0.2,
    })
  );
  sauce.position.set(0.05, 0.35, -0.9);
  group.add(sauce);

  return group;
}

function buildMainCourseModel(): THREE.Group {
  const group = new THREE.Group();

  // Shared serving tray
  const tray = new THREE.Mesh(
    new THREE.CylinderGeometry(1.85, 1.5, 0.12, 44),
    new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.35, metalness: 0.25 })
  );
  tray.position.y = 0.06;
  tray.receiveShadow = true;
  group.add(tray);

  // --- Chicken biryani bowl (left) ---
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 0.62, 0.42, 32),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2, metalness: 0.05 })
  );
  bowl.position.set(-0.75, 0.33, 0.05);
  bowl.castShadow = true;
  bowl.receiveShadow = true;
  group.add(bowl);

  // Saffron & plain rice grains
  const riceMatA = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.5 });
  const riceMatB = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45 });
  for (let i = 0; i < 26; i++) {
    const grain = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.035, 0.1, 3, 6),
      i % 4 === 0 ? riceMatB : riceMatA
    );
    const a = Math.random() * Math.PI * 2;
    const r = Math.random() * 0.55;
    grain.position.set(-0.75 + Math.cos(a) * r, 0.58 + Math.random() * 0.08, 0.05 + Math.sin(a) * r);
    grain.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    group.add(grain);
  }

  // Chicken chunks
  const chickenMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.55 });
  for (let i = 0; i < 5; i++) {
    const chunk = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 7), chickenMat);
    const a = (i / 5) * Math.PI * 2;
    chunk.position.set(-0.75 + Math.cos(a) * 0.3, 0.64, 0.05 + Math.sin(a) * 0.3);
    chunk.scale.set(1, 0.7, 1);
    chunk.castShadow = true;
    group.add(chunk);
  }

  // Mint garnish
  const mintMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.5, side: THREE.DoubleSide });
  for (let i = 0; i < 3; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), mintMat);
    leaf.scale.set(1.4, 0.15, 0.7);
    leaf.position.set(-0.75 + (i - 1) * 0.12, 0.68, 0.05);
    leaf.rotation.y = i * 0.8;
    group.add(leaf);
  }

  // --- Build-your-own taco (right) ---
  const shellMat = new THREE.MeshStandardMaterial({ color: 0xe8b86d, roughness: 0.55, side: THREE.DoubleSide });
  const panelGeo = new THREE.BoxGeometry(0.95, 0.5, 0.035);

  const leftPanel = new THREE.Mesh(panelGeo, shellMat);
  leftPanel.position.set(0.75, 0.42, -0.19);
  leftPanel.rotation.x = -0.9;
  leftPanel.castShadow = true;
  group.add(leftPanel);

  const rightPanel = new THREE.Mesh(panelGeo, shellMat);
  rightPanel.position.set(0.75, 0.42, 0.19);
  rightPanel.rotation.x = 0.9;
  rightPanel.castShadow = true;
  group.add(rightPanel);

  // Taco fillings, layered inside the shell's V
  const beefMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.6 });
  const beef = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.75, 16), beefMat);
  beef.rotation.z = Math.PI / 2;
  beef.scale.set(1, 1, 0.5);
  beef.position.set(0.75, 0.33, 0);
  group.add(beef);

  const lettuceMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.6, side: THREE.DoubleSide });
  const lettuce = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.07, 6, 20, Math.PI), lettuceMat);
  lettuce.rotation.x = Math.PI / 2;
  lettuce.rotation.z = Math.PI / 2;
  lettuce.position.set(0.75, 0.46, 0.02);
  group.add(lettuce);

  const cheeseMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });
  for (let i = 0; i < 6; i++) {
    const shred = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.02, 0.04), cheeseMat);
    shred.position.set(0.75 + (Math.random() - 0.5) * 0.55, 0.52, (Math.random() - 0.5) * 0.2);
    shred.rotation.y = Math.random() * Math.PI;
    group.add(shred);
  }

  const tomatoMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 });
  for (let i = 0; i < 3; i++) {
    const dice = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, 0.07), tomatoMat);
    dice.position.set(0.56 + i * 0.18, 0.56, -0.03 + (i % 2) * 0.06);
    dice.rotation.y = i;
    group.add(dice);
  }

  return group;
}

function buildDessertModel(): THREE.Group {
  const group = new THREE.Group();

  // Base plate
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.15, 0.1, 40),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.15, metalness: 0.08 })
  );
  plate.position.y = 0.05;
  plate.receiveShadow = true;
  group.add(plate);

  // Glass parfait cup walls (transparent)
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.22,
    roughness: 0.08,
    transmission: 0.55,
    thickness: 0.3,
  });
  const glass = new THREE.Mesh(
    new THREE.CylinderGeometry(0.58, 0.42, 1.2, 28, 1, true),
    glassMat
  );
  glass.position.y = 0.72;
  group.add(glass);

  const glassBase = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 28), glassMat);
  glassBase.position.y = 0.13;
  group.add(glassBase);

  // Layered fill: granola, yogurt, fruit, yogurt, granola — radii match across
  // boundaries so each layer sits flush against the next with no visible seam.
  const granolaMat = new THREE.MeshStandardMaterial({ color: 0x92653a, roughness: 0.75 });
  const yogurtMat = new THREE.MeshStandardMaterial({ color: 0xfdfaf5, roughness: 0.25 });
  const berryMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.35 });
  const mangoMat = new THREE.MeshStandardMaterial({ color: 0xfb923c, roughness: 0.4 });

  const layer = (y: number, h: number, rTop: number, rBottom: number, mat: THREE.Material) => {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBottom, h, 26), mat);
    l.position.y = y;
    group.add(l);
  };

  layer(0.22, 0.14, 0.4, 0.42, granolaMat);
  layer(0.38, 0.18, 0.44, 0.4, yogurtMat);
  layer(0.52, 0.1, 0.46, 0.44, berryMat);
  layer(0.63, 0.12, 0.48, 0.46, yogurtMat);
  layer(0.74, 0.1, 0.5, 0.48, granolaMat);

  // Swirl of yogurt piled on top
  const swirl = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 20, 14, 0, Math.PI * 2, 0, Math.PI / 1.7),
    yogurtMat
  );
  swirl.position.y = 0.88;
  swirl.castShadow = true;
  group.add(swirl);

  // Fresh berries & mango scattered on top
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 7), i % 2 === 0 ? berryMat : mangoMat);
    berry.position.set(Math.cos(a) * 0.26, 1.1 + (i % 2) * 0.03, Math.sin(a) * 0.26);
    group.add(berry);
  }

  // Granola crumbs on top
  for (let i = 0; i < 8; i++) {
    const crumb = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), granolaMat);
    crumb.position.set((Math.random() - 0.5) * 0.6, 1.04 + Math.random() * 0.08, (Math.random() - 0.5) * 0.6);
    crumb.rotation.set(Math.random(), Math.random(), Math.random());
    group.add(crumb);
  }

  // Mint leaf garnish
  const mintMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.5, side: THREE.DoubleSide });
  const mint = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), mintMat);
  mint.scale.set(1.3, 0.16, 0.8);
  mint.position.set(0.1, 1.14, -0.1);
  mint.rotation.y = 0.6;
  group.add(mint);

  // Spoon resting against the rim
  const spoonMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.75 });
  const spoonHandle = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.85, 4, 8), spoonMat);
  spoonHandle.position.set(0.55, 1.15, 0.3);
  spoonHandle.rotation.z = Math.PI / 3.2;
  spoonHandle.rotation.x = -0.25;
  group.add(spoonHandle);

  const spoonHead = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), spoonMat);
  spoonHead.scale.set(1, 0.55, 0.7);
  spoonHead.position.set(0.74, 1.52, 0.47);
  spoonHead.rotation.z = Math.PI / 3.2;
  group.add(spoonHead);

  return group;
}

export default function Food3DScene({ selectedId }: Food3DSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const modelsRef = useRef<Record<FoodItem["id"], THREE.Group> | null>(null);
  const selectedIdRef = useRef(selectedId);
  const [shouldInit, setShouldInit] = useState(false);
  const isVisibleRef = useRef(false);
  const resumeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          setShouldInit(true);
          resumeRef.current?.();
        }
      },
      { rootMargin: "250px 0px" }
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!shouldInit) return;
    const container = mountRef.current;
    if (!container) return;

    const isMobile =
      window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 230;
    const initialAspect = width / height;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090814);

    const camera = new THREE.PerspectiveCamera(40, initialAspect, 0.1, 50);
    camera.position.set(0, 2.45, initialAspect < 1.2 ? 5.1 : 4.4);

    const renderer = new THREE.WebGLRenderer({ antialias: !isMobile });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.25 : 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.minDistance = 2.8;
    controls.maxDistance = 6.5;
    controls.maxPolarAngle = Math.PI / 2.1;
    controls.target.set(0, 0.45, 0);
    // Allow vertical finger swipes to scroll the page naturally on mobile
    renderer.domElement.style.touchAction = "pan-y";

    // GTA Studio Turntable Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const key = new THREE.DirectionalLight(0xfff7ed, 1.9);
    key.position.set(3, 5.5, 4);
    key.castShadow = true;
    key.shadow.mapSize.set(isMobile ? 512 : 1024, isMobile ? 512 : 1024);
    scene.add(key);

    const pinkEdge = new THREE.PointLight(0xff2e93, 3.8, 12);
    pinkEdge.position.set(-3.2, 2.0, -2.0);
    scene.add(pinkEdge);

    const cyanEdge = new THREE.PointLight(0x0ac8b9, 3.8, 12);
    cyanEdge.position.set(3.2, 2.0, -2.0);
    scene.add(cyanEdge);

    // Illuminated GTA Turntable Pedestal
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(2.15, 2.3, 0.25, 48),
      new THREE.MeshStandardMaterial({
        color: 0x111827,
        roughness: 0.25,
        metalness: 0.8,
      })
    );
    pedestal.position.y = -0.14;
    pedestal.receiveShadow = true;
    scene.add(pedestal);

    const neonRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.18, 0.03, 12, 64),
      new THREE.MeshBasicMaterial({ color: 0xff2e93 })
    );
    neonRing.rotation.x = Math.PI / 2;
    neonRing.position.y = -0.02;
    scene.add(neonRing);

    // Build all 3 food models
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const models: Record<FoodItem["id"], THREE.Group> = {
      "spring-rolls": buildAppetizerModel(),
      pasta: buildMainCourseModel(),
      flan: buildDessertModel(),
    };
    (Object.keys(models) as FoodItem["id"][]).forEach((key) => {
      models[key].visible = key === selectedIdRef.current;
      stageGroup.add(models[key]);
    });
    modelsRef.current = models;

    let frameId = 0;
    const clock = new THREE.Clock();

    const renderFrame = (dt: number) => {
      stageGroup.rotation.y += dt * 0.45;
      controls.update();
      renderer.render(scene, camera);
    };

    const animate = () => {
      if (!isVisibleRef.current) {
        frameId = 0;
        return;
      }
      const dt = Math.min(clock.getDelta(), 0.1);
      renderFrame(dt);
      frameId = requestAnimationFrame(animate);
    };

    renderFrame(0);
    if (isVisibleRef.current) {
      frameId = requestAnimationFrame(animate);
    }
    resumeRef.current = () => {
      if (!frameId) {
        clock.getDelta();
        frameId = requestAnimationFrame(animate);
      }
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 230;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    return () => {
      resumeRef.current = null;
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      window.removeEventListener("resize", handleResize);
      controls.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [shouldInit]);

  // Toggle visible model when selectedId changes
  useEffect(() => {
    if (!modelsRef.current) return;
    (Object.keys(modelsRef.current) as FoodItem["id"][]).forEach((key) => {
      modelsRef.current![key].visible = key === selectedId;
    });
  }, [selectedId]);

  return (
    <div className="relative w-full h-[230px] sm:h-[360px] rounded-2xl overflow-hidden border border-[#ff2e93]/45 bg-[#090814] shadow-[0_0_35px_rgba(255,46,147,0.18)]">
      <div ref={mountRef} className="w-full h-full touch-pan-y cursor-grab active:cursor-grabbing" />
      <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/65 font-hud text-[10px] uppercase tracking-wider text-slate-300 pointer-events-none">
        3D Render • Drag to Rotate
      </div>
    </div>
  );
}
