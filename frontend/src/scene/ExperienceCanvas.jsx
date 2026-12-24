// ============================================================
// XOLEARN — Single Persistent Scroll-Scrubbed WebGL 3D Canvas
// frontend/src/scene/ExperienceCanvas.jsx
// ------------------------------------------------------------
// - HANYA 1 <canvas> WebGL tetap untuk seluruh landing page.
// - Membaca scrollStateRef langsung di requestAnimationFrame (0
//   React re-render per piksel scroll!).
// - Mendukung interpolasi kontinu formA -> formB, rotasi inti
//   berbasis scroll, pencahayaan adaptif tema terang/gelap, dan
//   ProjectionBridge 3D -> 2D untuk tooltip HTML mengambang.
// ============================================================

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  CUBE_COUNT,
  HERO_CLUSTER_ANCHORS,
  RADIAL_BRANCH_ANCHORS,
  RADIAL_HUB_ANCHOR,
  computeFormation,
  blendFormations,
} from "./cubeFormations";

export default function ExperienceCanvas({
  scrollStateRef,
  isDarkTheme = false,
  hoveredCluster = null,
  hoveredBranch = null,
  hoveredTileIndex = null,
  onProjectedAnchors,
}) {
  const mountRef = useRef(null);
  const propsRef = useRef({
    isDarkTheme,
    hoveredCluster,
    hoveredBranch,
    hoveredTileIndex,
    onProjectedAnchors,
  });

  propsRef.current = {
    isDarkTheme,
    hoveredCluster,
    hoveredBranch,
    hoveredTileIndex,
    onProjectedAnchors,
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container || typeof window === "undefined") return undefined;

    const reducedMotion =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      34,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      60
    );
    camera.position.set(0, 0.35, 13.5);
    camera.lookAt(0, 0, 0);

    // Studio Architectural Lighting Rig
    const ambient = new THREE.AmbientLight(0xfaf8f4, 0.72);
    scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0xffffff, 0xc9c3b8, 0.58);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffdf9, 1.32);
    keyLight.position.set(8, 12, 10);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.radius = 4;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 32;
    keyLight.shadow.camera.left = -10;
    keyLight.shadow.camera.right = 10;
    keyLight.shadow.camera.top = 8;
    keyLight.shadow.camera.bottom = -8;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xdce4ff, 0.42);
    rimLight.position.set(-10, 4, -8);
    scene.add(rimLight);

    // Single InstancedMesh with tactile rounded cubes
    const geometry = new RoundedBoxGeometry(0.41, 0.41, 0.41, 2, 0.032);
    const material = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.84,
      metalness: 0.03,
    });

    const mesh = new THREE.InstancedMesh(geometry, material, CUBE_COUNT);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(mesh);

    // Per-instance damped interpolation state
    const curPos = Array.from({ length: CUBE_COUNT }, () => new THREE.Vector3());
    const curQuat = Array.from({ length: CUBE_COUNT }, () => new THREE.Quaternion());
    const curScale = Array.from({ length: CUBE_COUNT }, () => new THREE.Vector3(1, 1, 1));
    const curColor = Array.from({ length: CUBE_COUNT }, () => new THREE.Color(0xeae5db));

    const tmpMatrix = new THREE.Matrix4();
    const tmpPos = new THREE.Vector3();
    const tmpQuat = new THREE.Quaternion();
    const tmpEuler = new THREE.Euler();
    const tmpScale = new THREE.Vector3();
    const tmpColor = new THREE.Color();
    const projVec = new THREE.Vector3();

    const stoneLight = new THREE.Color(0xeae5db);
    const stoneDark = new THREE.Color(0x3a3a36);
    const blueLight = new THREE.Color(0x0000ff);
    const blueDark = new THREE.Color(0x4f68ff);
    const stoneMix = new THREE.Color();
    const blueMix = new THREE.Color();

    const baseVariance = Array.from({ length: CUBE_COUNT }, (_, i) => {
      const n = Math.sin(i * 43.17 + 19.3) * 0.5 + 0.5;
      return 0.96 + n * 0.08;
    });

    // Initialize immediately at Hero resting composition
    const initTargets = computeFormation("hero", {
      compact: window.innerWidth < 1024,
    });
    for (let i = 0; i < CUBE_COUNT; i++) {
      const t = initTargets[i];
      curPos[i].set(t.x, t.y, t.z);
      tmpEuler.set(t.rx, t.ry, t.rz);
      curQuat[i].setFromEuler(tmpEuler);
      curScale[i].set(t.s, t.s, t.s);
    }

    let lastTime = performance.now();
    let elapsed = 0;
    let frameCount = 0;
    let rafId = 0;
    let lastProjKey = "";

    const handleResize = () => {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      lastProjKey = "";
    };
    window.addEventListener("resize", handleResize);

    const animate = (now) => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;
      frameCount++;

      const st = scrollStateRef?.current || {
        formA: "hero",
        formB: "hero",
        blend: 0,
        heroProgress: 0,
        radialBloom: 1,
        pipelineProgress: 0,
        archProgress: 0,
        darkBlend: 0,
      };
      const pr = propsRef.current;
      const compact = window.innerWidth < 1024;

      const commonOpts = {
        hoveredCluster: pr.hoveredCluster,
        hoveredBranch: pr.hoveredBranch,
        hoveredTileIndex: pr.hoveredTileIndex,
        heroProgress: st.heroProgress || 0,
        radialBloom: st.radialBloom ?? 1,
        pipelineProgress: st.pipelineProgress || 0,
        archProgress: st.archProgress || 0,
        compact,
      };

      const formA = computeFormation(st.formA, commonOpts);
      const targets =
        st.formA === st.formB || st.blend <= 0.001
          ? formA
          : blendFormations(formA, computeFormation(st.formB, commonOpts), st.blend);

      // Continuous theme lighting blend (0 = Warm Cream, 1 = Deep Charcoal)
      const darkFactor = pr.isDarkTheme ? 1 : Math.max(0, Math.min(1, st.darkBlend || 0));
      const targetAmbient = 0.72 - darkFactor * 0.17;
      ambient.intensity += (targetAmbient - ambient.intensity) * Math.min(1, dt * 6);
      rimLight.color.setHex(darkFactor > 0.5 ? 0x7b8bff : 0xdce4ff);
      rimLight.intensity += ((0.42 + darkFactor * 0.25) - rimLight.intensity) * Math.min(1, dt * 6);

      // Subtle continuous camera breathing synced to chapter depth
      const targetCamY =
        st.formA === "pipeline" || st.formB === "pipeline" ? 0.45 : 0.35;
      const targetCamZ =
        st.formA === "connectors" || st.formB === "connectors" ? 13.8 : 13.5;
      camera.position.y += (targetCamY - camera.position.y) * Math.min(1, dt * 4);
      camera.position.z += (targetCamZ - camera.position.z) * Math.min(1, dt * 4);
      camera.lookAt(0, 0, 0);

      // Crisp critically damped tracking (slightly faster so scroll scrubbing feels tight!)
      const lerpAlpha = reducedMotion ? 1 : 1 - Math.exp(-8.5 * dt);
      const colorAlpha = reducedMotion ? 1 : 1 - Math.exp(-7.5 * dt);

      const slowSpinY = reducedMotion ? 0 : Math.sin(elapsed * 0.45) * 0.1;
      const connectorSpinY = reducedMotion ? 0 : elapsed * 0.34;

      stoneMix.copy(stoneLight).lerp(stoneDark, darkFactor);
      blueMix.copy(blueLight).lerp(blueDark, darkFactor);

      const activeCore = st.blend > 0.5 ? st.formB : st.formA;

      for (let i = 0; i < CUBE_COUNT; i++) {
        const t = targets[i];

        // Gentle ambient drift for loose Hero cubes only
        let dx = 0;
        let dy = 0;
        if (!reducedMotion && activeCore === "hero" && t.clusterId === -1 && t.s > 0.05) {
          dx = Math.sin(elapsed * 0.65 + i * 0.7) * 0.11;
          dy = Math.cos(elapsed * 0.55 + i * 0.9) * 0.13;
        }

        // Cohesive spin around core pivot in connectors (and gentle breath in pipeline)
        if (activeCore === "connectors" && st.blend < 0.2 && t.s > 0.05) {
          const rx = t.x;
          const rz = t.z;
          const cosA = Math.cos(connectorSpinY);
          const sinA = Math.sin(connectorSpinY);
          tmpPos.set(rx * cosA - rz * sinA, t.y, rx * sinA + rz * cosA);
          tmpEuler.set(t.rx, t.ry + connectorSpinY, t.rz);
        } else if (activeCore === "pipeline" && st.blend < 0.2 && t.s > 0.05) {
          const pivotX = compact ? -1.5 : -2.15;
          const angle = slowSpinY * 0.6;
          const rx = t.x - pivotX;
          const rz = t.z;
          const cosA = Math.cos(angle);
          const sinA = Math.sin(angle);
          tmpPos.set(pivotX + rx * cosA - rz * sinA, t.y, rx * sinA + rz * cosA);
          tmpEuler.set(t.rx, t.ry + angle, t.rz);
        } else {
          tmpPos.set(t.x + dx, t.y + dy, t.z);
          tmpEuler.set(
            t.rx + (!reducedMotion && t.clusterId === -1 ? elapsed * 0.1 : 0),
            t.ry + (!reducedMotion && t.clusterId >= 0 ? slowSpinY * 0.3 : 0),
            t.rz
          );
        }

        tmpQuat.setFromEuler(tmpEuler);
        tmpScale.set(t.s, t.s, t.s);

        curPos[i].lerp(tmpPos, lerpAlpha);
        curQuat[i].slerp(tmpQuat, lerpAlpha);
        curScale[i].lerp(tmpScale, lerpAlpha);

        tmpMatrix.compose(curPos[i], curQuat[i], curScale[i]);
        mesh.setMatrixAt(i, tmpMatrix);

        if (t.accent) {
          tmpColor.copy(blueMix);
        } else {
          tmpColor.copy(stoneMix).multiplyScalar(baseVariance[i]);
          if (darkFactor > 0.5 && t.s > 0.82) {
            tmpColor.offsetHSL(0, 0, 0.14 * darkFactor);
          }
        }
        curColor[i].lerp(tmpColor, colorAlpha);
        mesh.setColorAt(i, curColor[i]);
      }

      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

      renderer.render(scene, camera);

      // ProjectionBridge: compute 2D viewport % coords for Hero tooltips & Radial splines
      if (pr.onProjectedAnchors && (frameCount === 1 || frameCount % 15 === 0)) {
        const scaleMult = compact ? 0.7 : 1;
        const projKey = `${window.innerWidth}x${window.innerHeight}|${compact}`;
        if (projKey !== lastProjKey) {
          lastProjKey = projKey;
          const projectPoint = (a) => {
            projVec.set(a.x * scaleMult, a.y * scaleMult, a.z).project(camera);
            return {
              id: a.id,
              xPct: (projVec.x * 0.5 + 0.5) * 100,
              yPct: (-projVec.y * 0.5 + 0.5) * 100,
            };
          };
          pr.onProjectedAnchors({
            hero: HERO_CLUSTER_ANCHORS.map(projectPoint),
            radialHub: projectPoint(RADIAL_HUB_ANCHOR),
            radial: RADIAL_BRANCH_ANCHORS.map(projectPoint),
          });
        }
      }
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollStateRef]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
    />
  );
}
