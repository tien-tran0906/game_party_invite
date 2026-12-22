"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { buildRift } from "@/lib/map3d/rift";
import { buildVice } from "@/lib/map3d/vice";

type CameraView = "hybrid" | "rift" | "vice";

// Camera position and look-at point for each view button
const VIEWS: Record<CameraView, { pos: [number, number, number]; look: [number, number, number] }> = {
  hybrid: { pos: [0, 8.2, 10.5], look: [0, 0.4, 0] },
  rift: { pos: [-3.45, 7.2, 5.4], look: [-3.45, 0, -0.2] },
  vice: { pos: [6.8, 3.4, 5.6], look: [2.8, 1.0, -0.8] },
};

export default function Map3DScene() {
  const mountRef = useRef<HTMLDivElement>(null);
  const cameraTargetRef = useRef<{ pos: THREE.Vector3; look: THREE.Vector3 } | null>(null);
  const [activeView, setActiveView] = useState<CameraView>("hybrid");
  const [shouldInit, setShouldInit] = useState(false);
  const isVisibleRef = useRef(false);
  const resumeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          resumeRef.current?.();
          // This section sits right at the top of the page, so it's
          // already intersecting the instant the envelope hands off to
          // the main content. Build the scene on the next idle slot
          // instead of this frame, so the one-time shader-compile/shadow
          // setup cost doesn't stall the smoke-clear animation that's
          // covering the swap.
          const idle: typeof window.requestIdleCallback =
            typeof window.requestIdleCallback === "function"
              ? window.requestIdleCallback
              : ((cb: () => void) => window.setTimeout(cb, 150)) as typeof window.requestIdleCallback;
          idle(() => setShouldInit(true), { timeout: 400 });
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
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    // Night sky: deep purple fading to a pink horizon
    const sky = document.createElement("canvas");
    sky.width = 4;
    sky.height = 256;
    const sctx = sky.getContext("2d")!;
    const grad = sctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#07061a");
    grad.addColorStop(0.6, "#1a0b33");
    grad.addColorStop(1, "#4a1550");
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 4, 256);
    const skyTex = new THREE.CanvasTexture(sky);
    skyTex.colorSpace = THREE.SRGBColorSpace;
    scene.background = skyTex;
    scene.fog = new THREE.FogExp2(0x120a26, 0.028);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    // Narrow screens (phones) need the camera further back to fit the island
    const viewFor = (name: CameraView, aspect: number) => {
      const v = VIEWS[name];
      const look = new THREE.Vector3(...v.look);
      const pos = new THREE.Vector3(...v.pos);
      const pull = aspect < 1 ? 1.55 : aspect < 1.4 ? 1.2 : 1;
      pos.sub(look).multiplyScalar(pull).add(look);
      return { pos, look };
    };
    camera.position.copy(viewFor("hybrid", width / height).pos);

    const renderer = new THREE.WebGLRenderer({ antialias: !isMobile });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.25 : 1.75));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    // Glow on neon and crystals (desktop only to avoid multi-pass GPU stall on mobile)
    const composer = isMobile ? null : new EffectComposer(renderer);
    const bloom = isMobile
      ? null
      : new UnrealBloomPass(new THREE.Vector2(width / 2, height / 2), 0.85, 0.55, 0.78);
    if (composer && bloom) {
      composer.addPass(new RenderPass(scene, camera));
      composer.addPass(bloom);
      composer.addPass(new OutputPass());
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...VIEWS.hybrid.look);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2.2;
    controls.minDistance = 4;
    controls.maxDistance = 24;
    controls.enableZoom = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.45;
    // Allow vertical finger swipes to scroll the page naturally on mobile
    renderer.domElement.style.touchAction = "pan-y";

    // Lighting: cool moonlight plus warm fill
    scene.add(new THREE.HemisphereLight(0x9fb4ff, 0x2a1a3a, 0.9));
    const sun = new THREE.DirectionalLight(0xfff0dd, 1.6);
    sun.position.set(-6, 12, 8);
    sun.castShadow = true;
    // A 2048 soft shadow map was overkill for a card-sized scene; this is
    // never shown full-screen, and the drop cuts the shadow pass cost ~4x.
    sun.shadow.mapSize.set(isMobile ? 768 : 1024, isMobile ? 768 : 1024);
    const sc = sun.shadow.camera;
    sc.left = -8;
    sc.right = 8;
    sc.top = 6;
    sc.bottom = -6;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    // Island the two halves sit on
    const island = new THREE.Mesh(
      new THREE.BoxGeometry(13.9, 0.7, 6.9),
      new THREE.MeshStandardMaterial({ color: 0x14122a, roughness: 0.85, metalness: 0.2 })
    );
    island.position.set(0.1, -0.36, 0);
    island.receiveShadow = true;
    scene.add(island);
    const islandTrim = new THREE.Mesh(
      new THREE.BoxGeometry(13.95, 0.04, 6.95),
      new THREE.MeshStandardMaterial({ color: 0xc8aa6e, metalness: 0.8, roughness: 0.3 })
    );
    islandTrim.position.set(0.1, -0.02, 0);
    scene.add(islandTrim);

    const rift = buildRift();
    rift.group.position.set(-3.45, 0, 0);
    scene.add(rift.group);

    const vice = buildVice();
    vice.group.position.set(3.45, 0, 0);
    scene.add(vice.group);

    // Gold seam between the two worlds
    const seam = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 0.06, 6.9),
      new THREE.MeshStandardMaterial({ color: 0x1b1836, roughness: 0.6 })
    );
    seam.position.set(-0.03, 0.02, 0);
    scene.add(seam);
    for (const sx of [-0.33, 0.27]) {
      const line = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.07, 6.9),
        new THREE.MeshStandardMaterial({ color: 0xc8aa6e, emissive: 0xc8aa6e, emissiveIntensity: 0.6, metalness: 0.8 })
      );
      line.position.set(sx, 0.03, 0);
      scene.add(line);
    }

    // --- PARTY HQ LOCATION BEACON (Apt 28-103) ---
    const pinGroup = new THREE.Group();
    pinGroup.position.set(-0.03, 0.06, 0.3);
    scene.add(pinGroup);

    const beaconRing = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.6, 40),
      new THREE.MeshBasicMaterial({ color: 0xff2e93, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    beaconRing.rotation.x = -Math.PI / 2;
    beaconRing.position.y = 0.03;
    pinGroup.add(beaconRing);

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.16, 3.2, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xff5fb0, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false })
    );
    beam.position.y = 1.6;
    pinGroup.add(beam);

    const pinCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.26, 0.7, 20),
      new THREE.MeshStandardMaterial({ color: 0xc8aa6e, emissive: 0xff2e93, emissiveIntensity: 0.6, metalness: 0.6, roughness: 0.2 })
    );
    pinCone.rotation.x = Math.PI;
    pinCone.position.y = 1.2;
    pinGroup.add(pinCone);

    const pinOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 24, 24),
      new THREE.MeshStandardMaterial({ color: 0xff2e93, emissive: 0xff2e93, emissiveIntensity: 1.8 })
    );
    pinOrb.position.y = 1.62;
    pinGroup.add(pinOrb);

    // Camera transition helper
    cameraTargetRef.current = null;
    const handlePresetEvent = (e: Event) => {
      cameraTargetRef.current = viewFor((e as CustomEvent<CameraView>).detail, camera.aspect);
    };
    container.addEventListener("camera-preset", handlePresetEvent);

    let frameId = 0;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      const t = clock.getElapsedTime();

      rift.update(t);
      vice.update(t);

      // Beacon pulse
      pinOrb.position.y = 1.62 + Math.sin(t * 3) * 0.12;
      pinCone.position.y = 1.2 + Math.sin(t * 3) * 0.12;
      const ringT = (t * 0.9) % 1;
      beaconRing.scale.setScalar(1 + ringT * 1.1);
      (beaconRing.material as THREE.MeshBasicMaterial).opacity = 1 - ringT;

      // Smooth camera preset transition
      if (cameraTargetRef.current) {
        camera.position.lerp(cameraTargetRef.current.pos, 0.08);
        controls.target.lerp(cameraTargetRef.current.look, 0.08);
        if (camera.position.distanceTo(cameraTargetRef.current.pos) < 0.15) {
          cameraTargetRef.current = null;
        }
      }

      controls.update();
      if (composer) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
    };

    const animate = () => {
      if (!isVisibleRef.current) {
        frameId = 0;
        return;
      }
      renderFrame();
      frameId = requestAnimationFrame(animate);
    };

    // Paint an initial frame immediately, then loop only while visible
    renderFrame();
    if (isVisibleRef.current) {
      frameId = requestAnimationFrame(animate);
    }
    resumeRef.current = () => {
      if (!frameId) {
        frameId = requestAnimationFrame(animate);
      }
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (composer && bloom) {
        composer.setSize(w, h);
        bloom.resolution.set(w / 2, h / 2);
      }
    };
    window.addEventListener("resize", handleResize);

    return () => {
      resumeRef.current = null;
      cancelAnimationFrame(frameId);
      container.removeEventListener("camera-preset", handlePresetEvent);
      window.removeEventListener("resize", handleResize);
      controls.dispose();
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const mats = mesh.material ? (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) : [];
        for (const mat of mats) {
          for (const value of Object.values(mat)) {
            if (value instanceof THREE.Texture) value.dispose();
          }
          mat.dispose();
        }
      });
      skyTex.dispose();
      composer?.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [shouldInit]);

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
