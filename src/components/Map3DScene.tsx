"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

type CameraView = "hybrid" | "rift" | "vice";

export default function Map3DScene() {
  const mountRef = useRef<HTMLDivElement>(null);
  const cameraTargetRef = useRef<{ pos: THREE.Vector3; look: THREE.Vector3 } | null>(null);
  const [activeView, setActiveView] = useState<CameraView>("hybrid");

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070a17);
    scene.fog = new THREE.FogExp2(0x070a17, 0.032);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 8.5, 11.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2.15;
    controls.minDistance = 5;
    controls.maxDistance = 19;
    controls.enableZoom = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.55;
    // Allow vertical finger swipes to scroll the page naturally on mobile
    renderer.domElement.style.touchAction = "pan-y";

    // Lighting
    scene.add(new THREE.AmbientLight(0x8899cc, 0.75));
    const sun = new THREE.DirectionalLight(0xffe9c8, 1.5);
    sun.position.set(8, 12, 6);
    sun.castShadow = true;
    scene.add(sun);

    const viceGlow = new THREE.PointLight(0xff2e93, 5, 16);
    viceGlow.position.set(4, 3.5, 3.5);
    scene.add(viceGlow);

    const riftGlow = new THREE.PointLight(0x0ac8b9, 5, 16);
    riftGlow.position.set(-4, 3.5, -3.5);
    scene.add(riftGlow);

    // Base Map Island Platform
    const baseGeo = new THREE.BoxGeometry(13, 0.7, 10);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x101726,
      roughness: 0.85,
      metalness: 0.2,
    });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = -0.35;
    base.receiveShadow = true;
    scene.add(base);

    // --- SUMMONER'S RIFT HALF (Left / Back) ---
    const riftGround = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 0.12, 9.6),
      new THREE.MeshStandardMaterial({ color: 0x132c28, roughness: 0.9 })
    );
    riftGround.position.set(-3.2, 0.06, 0);
    riftGround.receiveShadow = true;
    scene.add(riftGround);

    // Glowing River dividing Rift & Vice City
    const river = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.08, 9.8),
      new THREE.MeshStandardMaterial({
        color: 0x0ac8b9,
        emissive: 0x0ac8b9,
        emissiveIntensity: 0.55,
        roughness: 0.15,
        metalness: 0.6,
      })
    );
    river.position.set(0, 0.05, 0);
    scene.add(river);

    // Stone Bridge across river
    const bridge = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, 0.22, 1.4),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.7 })
    );
    bridge.position.set(0, 0.18, 0.4);
    bridge.castShadow = true;
    scene.add(bridge);

    // Hextech Nexus (Left corner)
    const nexusGroup = new THREE.Group();
    nexusGroup.position.set(-4.3, 0.2, -2.5);
    scene.add(nexusGroup);

    const nexusPedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.35, 0.35, 8),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.4 })
    );
    nexusGroup.add(nexusPedestal);

    const nexusCrystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.68, 0),
      new THREE.MeshStandardMaterial({
        color: 0x0ac8b9,
        emissive: 0x0ac8b9,
        emissiveIntensity: 0.85,
        roughness: 0.1,
        metalness: 0.3,
      })
    );
    nexusCrystal.position.y = 1.05;
    nexusGroup.add(nexusCrystal);

    const nexusRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.06, 10, 32),
      new THREE.MeshStandardMaterial({ color: 0xc8aa6e, metalness: 0.85, roughness: 0.25 })
    );
    nexusRing.position.y = 1.05;
    nexusGroup.add(nexusRing);

    // Outer Turrets
    const createTurret = (x: number, z: number) => {
      const t = new THREE.Group();
      t.position.set(x, 0.15, z);
      const pillar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.4, 1.2, 8),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 })
      );
      pillar.position.y = 0.6;
      pillar.castShadow = true;
      t.add(pillar);
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 16, 16),
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0ac8b9,
          emissiveIntensity: 0.9,
        })
      );
      orb.position.y = 1.38;
      t.add(orb);
      scene.add(t);
    };
    createTurret(-2.1, -1.2);
    createTurret(-2.3, 2.2);

    // Rift Stylized Trees
    const createRiftTree = (x: number, z: number) => {
      const tree = new THREE.Group();
      tree.position.set(x, 0.12, z);
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.14, 0.6, 6),
        new THREE.MeshStandardMaterial({ color: 0x5c4033 })
      );
      trunk.position.y = 0.3;
      tree.add(trunk);
      const crown = new THREE.Mesh(
        new THREE.ConeGeometry(0.48, 1.0, 7),
        new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.8 })
      );
      crown.position.y = 0.9;
      crown.castShadow = true;
      tree.add(crown);
      scene.add(tree);
    };
    createRiftTree(-5.2, 1.4);
    createRiftTree(-4.6, 3.3);
    createRiftTree(-2.0, -3.6);

    // --- GTA VICE CITY HALF (Right / Front) ---
    const viceGround = new THREE.Mesh(
      new THREE.BoxGeometry(6.4, 0.12, 9.6),
      new THREE.MeshStandardMaterial({ color: 0x1a152e, roughness: 0.75 })
    );
    viceGround.position.set(3.2, 0.06, 0);
    viceGround.receiveShadow = true;
    scene.add(viceGround);

    // Ocean Drive Asphalt Strip + Neon Grid
    const road = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.13, 9.4),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
    );
    road.position.set(2.1, 0.07, 0);
    scene.add(road);

    // Dashed yellow center line
    for (let z = -4.0; z <= 4.0; z += 0.9) {
      const dash = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.02, 0.45),
        new THREE.MeshBasicMaterial({ color: 0xfacc15 })
      );
      dash.position.set(2.1, 0.14, z);
      scene.add(dash);
    }

    // Pastel & Neon Vice City Art Deco Buildings
    const createViceBuilding = (
      x: number,
      z: number,
      w: number,
      h: number,
      d: number,
      color: number,
      neonColor: number
    ) => {
      const b = new THREE.Group();
      b.position.set(x, 0.12, z);
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({ color, roughness: 0.4, metalness: 0.25 })
      );
      body.position.y = h / 2;
      body.castShadow = true;
      b.add(body);

      const neonStrip = new THREE.Mesh(
        new THREE.BoxGeometry(w + 0.06, 0.12, d + 0.06),
        new THREE.MeshStandardMaterial({
          color: neonColor,
          emissive: neonColor,
          emissiveIntensity: 1.2,
        })
      );
      neonStrip.position.y = h - 0.15;
      b.add(neonStrip);
      scene.add(b);
    };

    createViceBuilding(4.4, -2.6, 1.6, 2.7, 1.5, 0x3b1d5e, 0xff2e93);
    createViceBuilding(4.6, 0.2, 1.5, 3.4, 1.8, 0x1e293b, 0x0ac8b9);
    createViceBuilding(4.3, 2.8, 1.7, 2.1, 1.6, 0x4c1d4b, 0xf59e0b);

    // Vice City Palm Trees
    const createPalm = (x: number, z: number) => {
      const palm = new THREE.Group();
      palm.position.set(x, 0.12, z);
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.11, 1.35, 8),
        new THREE.MeshStandardMaterial({ color: 0x78350f })
      );
      trunk.position.y = 0.68;
      palm.add(trunk);
      for (let i = 0; i < 5; i++) {
        const frond = new THREE.Mesh(
          new THREE.BoxGeometry(0.65, 0.04, 0.18),
          new THREE.MeshStandardMaterial({
            color: 0x22c55e,
            emissive: 0x064e3b,
            emissiveIntensity: 0.35,
          })
        );
        const angle = (i / 5) * Math.PI * 2;
        frond.position.set(Math.cos(angle) * 0.3, 1.35, Math.sin(angle) * 0.3);
        frond.rotation.y = -angle;
        frond.rotation.z = -0.25;
        palm.add(frond);
      }
      scene.add(palm);
    };
    createPalm(1.1, -3.2);
    createPalm(1.1, 2.9);
    createPalm(3.1, -3.8);

    // Low-poly GTA Sports Car cruising on Ocean Drive
    const car = new THREE.Group();
    car.position.set(2.1, 0.24, 1.5);
    const carBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.22, 1.1),
      new THREE.MeshStandardMaterial({
        color: 0xff2e93,
        metalness: 0.7,
        roughness: 0.2,
      })
    );
    car.add(carBody);
    const carCabin = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.18, 0.52),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.1 })
    );
    carCabin.position.set(0, 0.18, -0.05);
    car.add(carCabin);
    scene.add(car);

    // --- PARTY HQ LOCATION BEACON (Apt 26-203) ---
    const pinGroup = new THREE.Group();
    pinGroup.position.set(0.3, 0.25, 0.4);
    scene.add(pinGroup);

    const beaconRing = new THREE.Mesh(
      new THREE.RingGeometry(0.55, 0.72, 32),
      new THREE.MeshBasicMaterial({
        color: 0xff2e93,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      })
    );
    beaconRing.rotation.x = -Math.PI / 2;
    beaconRing.position.y = 0.08;
    pinGroup.add(beaconRing);

    const pinCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.36, 0.9, 16),
      new THREE.MeshStandardMaterial({
        color: 0xc8aa6e,
        emissive: 0xff2e93,
        emissiveIntensity: 0.55,
        metalness: 0.6,
        roughness: 0.2,
      })
    );
    pinCone.rotation.x = Math.PI;
    pinCone.position.y = 1.4;
    pinGroup.add(pinCone);

    const pinOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 20, 20),
      new THREE.MeshStandardMaterial({
        color: 0xff2e93,
        emissive: 0xff2e93,
        emissiveIntensity: 0.8,
      })
    );
    pinOrb.position.y = 1.95;
    pinGroup.add(pinOrb);

    // Camera transition helper
    cameraTargetRef.current = null;
    const setCameraPreset = (pos: [number, number, number], look: [number, number, number]) => {
      cameraTargetRef.current = {
        pos: new THREE.Vector3(...pos),
        look: new THREE.Vector3(...look),
      };
    };

    // Expose preset handler via custom event on container
    const handlePresetEvent = (e: Event) => {
      const view = (e as CustomEvent<CameraView>).detail;
      if (view === "hybrid") setCameraPreset([0, 8.5, 11.5], [0, 0.5, 0]);
      if (view === "rift") setCameraPreset([-6.5, 5.2, 5.5], [-3.2, 0.5, -0.5]);
      if (view === "vice") setCameraPreset([6.5, 5.0, 5.8], [3.2, 0.8, 0]);
    };
    container.addEventListener("camera-preset", handlePresetEvent);

    let frameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      nexusCrystal.rotation.y = t * 0.9;
      nexusCrystal.position.y = 1.05 + Math.sin(t * 2) * 0.1;
      nexusRing.rotation.x = t * 0.6;
      nexusRing.rotation.y = t * 0.4;

      // Car cruising loop on Ocean Drive
      car.position.z = ((t * 1.4 + 4.5) % 8.4) - 4.2;

      // Beacon pulse
      pinOrb.position.y = 1.95 + Math.sin(t * 3) * 0.14;
      pinCone.position.y = 1.4 + Math.sin(t * 3) * 0.14;
      const ringScale = 1 + ((t * 0.9) % 1) * 0.9;
      beaconRing.scale.setScalar(ringScale);
      (beaconRing.material as THREE.MeshBasicMaterial).opacity = 1 - ((t * 0.9) % 1);

      // Smooth camera preset transition
      if (cameraTargetRef.current) {
        camera.position.lerp(cameraTargetRef.current.pos, 0.08);
        controls.target.lerp(cameraTargetRef.current.look, 0.08);
        if (camera.position.distanceTo(cameraTargetRef.current.pos) < 0.15) {
          cameraTargetRef.current = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      container.removeEventListener("camera-preset", handlePresetEvent);
      window.removeEventListener("resize", handleResize);
      controls.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const switchView = (view: CameraView) => {
    setActiveView(view);
    mountRef.current?.dispatchEvent(
      new CustomEvent("camera-preset", { detail: view })
    );
  };

  return (
    <div className="relative w-full h-[360px] sm:h-[430px] rounded-2xl overflow-hidden border border-[#c8aa6e]/40 shadow-[0_0_40px_rgba(10,200,185,0.16)] bg-[#070a17]">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Camera Preset Switcher */}
      <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex gap-1.5 pointer-events-auto">
          {(
            [
              { id: "hybrid", label: "Rift × Vice" },
              { id: "rift", label: "Summoner's Rift" },
              { id: "vice", label: "Vice City" },
            ] as const
          ).map((btn) => (
            <button
              key={btn.id}
              onClick={() => switchView(btn.id)}
              className={`px-3 py-1.5 rounded-lg font-hud text-xs uppercase tracking-wider transition-all cursor-pointer ${
                activeView === btn.id
                  ? "bg-[#0ac8b9] text-[#060812] font-bold shadow-[0_0_15px_rgba(10,200,185,0.5)]"
                  : "bg-[#0b1021]/85 text-slate-300 border border-slate-700 hover:border-[#c8aa6e]"
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
        <span className="hidden sm:inline px-2.5 py-1 rounded bg-[#0b1021]/75 font-hud text-[11px] text-slate-400 tracking-wider uppercase">
          Drag to orbit • Pinch / scroll
        </span>
      </div>
    </div>
  );
}
