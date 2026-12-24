// ============================================================
// XOLEARN — Single Persistent WebGL 3D Canvas (Three.js InstancedMesh)
// frontend/src/scene/ExperienceCanvas.jsx
// ------------------------------------------------------------
// Master Spec §1 & §5:
// - HANYA 1 <canvas> WebGL tetap (fixed full-viewport) untuk seluruh
//   landing page, nol remount antar-babak.
// - 320 RoundedBoxGeometry dalam 1 InstancedMesh ber-shading lembut.
// - Interpolasi critically damped (1 - Math.exp(-5.5 * delta)).
// - ProjectionBridge: memproyeksikan titik 3D -> 2D untuk tooltip HTML.
// - Graceful degradation saat prefers-reduced-motion atau WebGL nonaktif.
// ============================================================

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  CUBE_COUNT,
  HERO_CLUSTER_ANCHORS,
  RADIAL_BRANCH_ANCHORS,
  computeFormation,
} from "./cubeFormations";

export default function ExperienceCanvas({
  chapter = "hero",
  isDarkTheme = false,
  hoveredCluster = null,
  hoveredBranch = null,
  pipelineStep = 0,
  archPrimitive = 0,
  hoveredTileIndex = null,
  onProjectedAnchors,
}) {
  const mountRef = useRef(null);
  const stateRef = useRef({
    chapter,
    isDarkTheme,
    hoveredCluster,
    hoveredBranch,
    pipelineStep,
    archPrimitive,
    hoveredTileIndex,
    onProjectedAnchors,
  });

  stateRef.current = {
    chapter,
    isDarkTheme,
    hoveredCluster,
    hoveredBranch,
    pipelineStep,
    archPrimitive,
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

    // Studio Architectural Lighting Rig (Master Spec §5)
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

    // Per-instance current interpolation state
    const curPos = Array.from({ length: CUBE_COUNT }, () => new THREE.Vector3());
    const curQuat = Array.from({ length: CUBE_COUNT }, () => new THREE.Quaternion());
    const curScale = Array.from({ length: CUBE_COUNT }, () => new THREE.Vector3(1, 1, 1));
    const curColor = Array.from({ length: CUBE_COUNT }, () => new THREE.Color(0xe8e3d9));

    const tmpMatrix = new THREE.Matrix4();
    const tmpPos = new THREE.Vector3();
    const tmpQuat = new THREE.Quaternion();
    const tmpEuler = new THREE.Euler();
    const tmpScale = new THREE.Vector3();
    const tmpColor = new THREE.Color();
    const groupQuat = new THREE.Quaternion();
    const projVec = new THREE.Vector3();

    // Deterministic per-instance ±4% warmth/brightness variance
    const baseVariance = Array.from({ length: CUBE_COUNT }, (_, i) => {
      const n = Math.sin(i * 43.17 + 19.3) * 0.5 + 0.5;
      return 0.96 + n * 0.08;
    });

    // Initialize immediately at hero resting composition
    const initTargets = computeFormation(stateRef.current.chapter, {
      compact: window.innerWidth < 768,
    });
    for (let i = 0; i < CUBE_COUNT; i++) {
      const t = initTargets[i];
      curPos[i].set(t.x, t.y, t.z);
      tmpEuler.set(t.rx, t.ry, t.rz);
      curQuat[i].setFromEuler(tmpEuler);
      curScale[i].set(t.s, t.s, t.s);
    }

    let lastKey = "";
    let targets = initTargets;
    let lastTime = performance.now();
    let elapsed = 0;
    let frameCount = 0;
    let rafId = 0;

    const handleResize = () => {
      const w = window.innerWidth;
      const h = Math.max(1, window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      lastKey = ""; // recompute compact scale
    };
    window.addEventListener("resize", handleResize);

    const animate = (now) => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;
      frameCount++;

      const st = stateRef.current;
      const compact = window.innerWidth < 768;
      const formationKey = `${st.chapter}|${st.hoveredCluster}|${st.hoveredBranch}|${st.pipelineStep}|${st.archPrimitive}|${st.hoveredTileIndex}|${compact}`;

      if (formationKey !== lastKey) {
        targets = computeFormation(st.chapter, {
          hoveredCluster: st.hoveredCluster,
          hoveredBranch: st.hoveredBranch,
          pipelineStep: st.pipelineStep,
          archPrimitive: st.archPrimitive,
          hoveredTileIndex: st.hoveredTileIndex,
          compact,
        });
        lastKey = formationKey;
      }

      // Smoothly adapt lighting for Dark Architecture vs Light Editorial chapters
      const isDarkScene =
        st.isDarkTheme || st.chapter === "architecture" || st.chapter === "connectors";
      const targetAmbient = isDarkScene ? 0.55 : 0.72;
      ambient.intensity += (targetAmbient - ambient.intensity) * Math.min(1, dt * 4);
      rimLight.color.setHex(isDarkScene ? 0x7b8bff : 0xdce4ff);
      rimLight.intensity += ((isDarkScene ? 0.65 : 0.42) - rimLight.intensity) * Math.min(1, dt * 4);

      const lerpAlpha = reducedMotion ? 1 : 1 - Math.exp(-5.5 * dt);
      const colorAlpha = reducedMotion ? 1 : 1 - Math.exp(-6.0 * dt);

      // Subtle continuous ambient spin on cohesive cores
      const slowSpinY = reducedMotion ? 0 : Math.sin(elapsed * 0.45) * 0.14;
      const connectorSpinY = reducedMotion ? 0 : elapsed * 0.32;

      const stoneLight = new THREE.Color(0xeae5db);
      const stoneDark = new THREE.Color(0x3a3a36);
      const blueLight = new THREE.Color(0x0000ff);
      const blueDark = new THREE.Color(0x4a63ff);

      for (let i = 0; i < CUBE_COUNT; i++) {
        const t = targets[i];

        // Gentle deterministic drift for loose hero cubes only
        let dx = 0;
        let dy = 0;
        if (!reducedMotion && st.chapter === "hero" && t.clusterId === -1) {
          dx = Math.sin(elapsed * 0.65 + i * 0.7) * 0.12;
          dy = Math.cos(elapsed * 0.55 + i * 0.9) * 0.14;
        }

        // Rotate core clusters cohesively in pipeline / connectors
        if ((st.chapter === "pipeline" || st.chapter === "connectors") && t.s > 0.01) {
          const pivotX = st.chapter === "pipeline" ? (compact ? -1.5 : -2.1) : 0;
          const pivotY = st.chapter === "pipeline" ? 0.2 : -1.88;
          const angle = st.chapter === "connectors" ? connectorSpinY : slowSpinY;
          const rx = t.x - pivotX;
          const rz = t.z;
          const cosA = Math.cos(angle);
          const sinA = Math.sin(angle);
          tmpPos.set(pivotX + rx * cosA - rz * sinA, t.y, rx * sinA + rz * cosA);
          tmpEuler.set(t.rx, t.ry + angle, t.rz);
        } else {
          tmpPos.set(t.x + dx, t.y + dy, t.z);
          tmpEuler.set(
            t.rx + (!reducedMotion && t.clusterId === -1 ? elapsed * 0.12 : 0),
            t.ry + (!reducedMotion && t.clusterId >= 0 ? slowSpinY * 0.4 : 0),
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

        // Per-instance material tinting (tactile warm stone vs Xolearn blue focal cubes)
        if (t.accent) {
          tmpColor.copy(isDarkScene ? blueDark : blueLight);
        } else {
          tmpColor.copy(isDarkScene ? stoneDark : stoneLight).multiplyScalar(baseVariance[i]);
          if (isDarkScene && t.s > 0.8) {
            tmpColor.offsetHSL(0, 0, 0.12);
          }
        }
        curColor[i].lerp(tmpColor, colorAlpha);
        mesh.setColorAt(i, curColor[i]);
      }

      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

      renderer.render(scene, camera);

      // Project 3D world anchor coordinates to 2D viewport % (throttled every 6 frames)
      if (st.onProjectedAnchors && frameCount % 6 === 1) {
        const scaleMult = compact ? 0.72 : 1;
        const projectList = (anchors) =>
          anchors.map((a) => {
            projVec.set(a.x * scaleMult, a.y * scaleMult, a.z).project(camera);
            return {
              id: a.id,
              xPct: (projVec.x * 0.5 + 0.5) * 100,
              yPct: (-projVec.y * 0.5 + 0.5) * 100,
            };
          });

        st.onProjectedAnchors({
          hero: projectList(HERO_CLUSTER_ANCHORS),
          radial: projectList(RADIAL_BRANCH_ANCHORS),
        });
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
  }, []);

  return (
    <div
      ref={mountRef}
      className="pointer-events-none fixed inset-0 z-[1]"
      aria-hidden="true"
    />
  );
}
