"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { FoodItem } from "@/lib/partyConfig";

interface Food3DSceneProps {
  selectedId: FoodItem["id"];
}

function buildSpringRollsModel(): THREE.Group {
  const group = new THREE.Group();

  // Ceramic plate
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 1.35, 0.14, 40),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.1 })
  );
  plate.position.y = 0.07;
  plate.receiveShadow = true;
  group.add(plate);

  // Crispy wrapper texture
  const rollMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.58,
    metalness: 0.08,
  });
  const fillingMat = new THREE.MeshStandardMaterial({
    color: 0x4ade80,
    roughness: 0.7,
  });

  const createRoll = (x: number, y: number, z: number, ry: number, rz = 0) => {
    const r = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 1.65, 20), rollMat);
    body.rotation.z = Math.PI / 2;
    body.castShadow = true;
    r.add(body);

    // Filling visible at ends
    const end1 = new THREE.Mesh(new THREE.CircleGeometry(0.19, 16), fillingMat);
    end1.rotation.y = Math.PI / 2;
    end1.position.x = 0.83;
    r.add(end1);

    const end2 = new THREE.Mesh(new THREE.CircleGeometry(0.19, 16), fillingMat);
    end2.rotation.y = -Math.PI / 2;
    end2.position.x = -0.83;
    r.add(end2);

    r.position.set(x, y, z);
    r.rotation.y = ry;
    r.rotation.z = rz;
    group.add(r);
  };

  createRoll(-0.15, 0.36, 0.28, 0.25);
  createRoll(-0.15, 0.36, -0.26, 0.25);
  createRoll(-0.15, 0.74, 0.02, 0.25, 0.04);

  // Sweet chili dipping bowl
  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.3, 0.28, 24),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.25 })
  );
  bowl.position.set(0.9, 0.25, -0.55);
  bowl.castShadow = true;
  group.add(bowl);

  const sauce = new THREE.Mesh(
    new THREE.CylinderGeometry(0.39, 0.39, 0.05, 24),
    new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.12,
      metalness: 0.2,
    })
  );
  sauce.position.set(0.9, 0.37, -0.55);
  group.add(sauce);

  return group;
}

function buildPastaModel(): THREE.Group {
  const group = new THREE.Group();

  // Deep stoneware pasta bowl
  const bowlOuter = new THREE.Mesh(
    new THREE.CylinderGeometry(1.65, 0.95, 0.72, 36),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.22, metalness: 0.05 })
  );
  bowlOuter.position.y = 0.36;
  bowlOuter.castShadow = true;
  bowlOuter.receiveShadow = true;
  group.add(bowlOuter);

  // Rich sauce base
  const saucePool = new THREE.Mesh(
    new THREE.CylinderGeometry(1.38, 1.38, 0.12, 32),
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.22, metalness: 0.15 })
  );
  saucePool.position.y = 0.62;
  group.add(saucePool);

  // Coiled pasta strands & rigatoni tubes
  const pastaMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.42,
    metalness: 0.05,
  });

  for (let i = 0; i < 6; i++) {
    const torus = new THREE.Mesh(
      new THREE.TorusGeometry(0.45 + (i % 3) * 0.22, 0.085, 10, 28),
      pastaMat
    );
    torus.rotation.x = Math.PI / 2 + (Math.random() - 0.5) * 0.35;
    torus.rotation.y = (Math.random() - 0.5) * 0.4;
    torus.position.set(
      (Math.random() - 0.5) * 0.35,
      0.7 + i * 0.05,
      (Math.random() - 0.5) * 0.35
    );
    torus.castShadow = true;
    group.add(torus);
  }

  // Fresh basil leaves on top
  const basilMat = new THREE.MeshStandardMaterial({
    color: 0x16a34a,
    roughness: 0.5,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 4; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), basilMat);
    leaf.scale.set(1.3, 0.18, 0.8);
    leaf.position.set(
      Math.cos((i * Math.PI) / 2) * 0.28,
      1.03,
      Math.sin((i * Math.PI) / 2) * 0.28
    );
    leaf.rotation.y = i * 1.1;
    leaf.rotation.z = 0.25;
    group.add(leaf);
  }

  return group;
}

function buildFlanModel(): THREE.Group {
  const group = new THREE.Group();

  // Porcelain dessert plate
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(1.65, 1.25, 0.12, 40),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.15, metalness: 0.08 })
  );
  plate.position.y = 0.06;
  plate.receiveShadow = true;
  group.add(plate);

  // Caramel pool on plate
  const caramelPool = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.2, 0.04, 36),
    new THREE.MeshStandardMaterial({
      color: 0x78350f,
      roughness: 0.08,
      metalness: 0.25,
    })
  );
  caramelPool.position.y = 0.13;
  group.add(caramelPool);

  // Silky custard body (slightly tapered cylinder)
  const custard = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.92, 0.88, 36),
    new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      roughness: 0.22,
      metalness: 0.05,
    })
  );
  custard.position.y = 0.58;
  custard.castShadow = true;
  group.add(custard);

  // Glossy dark-amber caramel glaze cap
  const caramelCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.77, 0.78, 0.16, 36),
    new THREE.MeshStandardMaterial({
      color: 0x92400e,
      roughness: 0.06,
      metalness: 0.3,
    })
  );
  caramelCap.position.y = 0.99;
  group.add(caramelCap);

  // Caramel drips running down the custard sides
  const dripMat = new THREE.MeshStandardMaterial({
    color: 0x78350f,
    roughness: 0.08,
    metalness: 0.25,
  });
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const dripH = 0.3 + (i % 3) * 0.16;
    const drip = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.045, dripH, 6, 10),
      dripMat
    );
    drip.position.set(
      Math.cos(angle) * 0.78,
      0.95 - dripH / 2,
      Math.sin(angle) * 0.78
    );
    group.add(drip);
  }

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
      "spring-rolls": buildSpringRollsModel(),
      pasta: buildPastaModel(),
      flan: buildFlanModel(),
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
