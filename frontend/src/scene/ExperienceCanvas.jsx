// ============================================================
// XOLEARN — Interactive Tactile WebGL 3D Canvas (Raycaster + Physics)
// frontend/src/scene/ExperienceCanvas.jsx
// ------------------------------------------------------------
// - 1 <canvas> WebGL tetap dengan Raycaster + Cursor Magnetic Field!
// - Gerakan kursor memicu:
//   1) Parallax orbit kamera halus (±0.42 X, ±0.26 Y)
//   2) Gelombang magnetik 3D & kilau biru pada kubus di dekat kursor
//   3) Deteksi hover & klik langsung pada objek 3D (monolit Hero,
//      gugus Radial, laci lapisan 6x6x6 Pipeline, 3 lempeng Arsitektur)
//   4) Click Shockwave (gelombang kejut radial saat kubus diklik!)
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
  heroPersona = 0,
  hoveredCluster = null,
  selectedBranch = null,
  hoveredBranch = null,
  hoveredPipeLayer = null,
  hoveredArchSlab = null,
  hoveredTileIndex = null,
  onProjectedAnchors,
  onDirect3DHover,
  onDirect3DClick,
}) {
  const mountRef = useRef(null);
  const propsRef = useRef({});
  propsRef.current = {
    isDarkTheme,
    heroPersona,
    hoveredCluster,
    selectedBranch,
    hoveredBranch,
    hoveredPipeLayer,
    hoveredArchSlab,
    hoveredTileIndex,
    onProjectedAnchors,
    onDirect3DHover,
    onDirect3DClick,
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
    renderer.toneMappingExposure = 1.06;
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

    const keyLight = new THREE.DirectionalLight(0xfffdf9, 1.34);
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

    const rimLight = new THREE.DirectionalLight(0xc7d4ff, 0.52);
    rimLight.position.set(-10, 4, -8);
    scene.add(rimLight);

    // Cursor-following subtle blue point light so moving mouse illuminates cubes!
    const cursorLight = new THREE.PointLight(0x3b5bff, 0, 5.5, 2);
    scene.add(cursorLight);

    const geometry = new RoundedBoxGeometry(0.41, 0.41, 0.41, 2, 0.032);
    const material = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.8,
      metalness: 0.04,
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
    const curClusterIds = new Int16Array(CUBE_COUNT).fill(-1);

    const tmpMatrix = new THREE.Matrix4();
    const tmpPos = new THREE.Vector3();
    const tmpQuat = new THREE.Quaternion();
    const tmpEuler = new THREE.Euler();
    const tmpScale = new THREE.Vector3();
    const tmpColor = new THREE.Color();
    const projVec = new THREE.Vector3();

    // 3-tier palette: Stone, Cobalt Mapped Evidence, Electric Xolearn Blue
    const stoneLight = new THREE.Color(0xeae5db);
    const stoneDark = new THREE.Color(0x383834);
    const cobaltLight = new THREE.Color(0xc5d0ff);
    const cobaltDark = new THREE.Color(0x45539e);
    const blueLight = new THREE.Color(0x0000ff);
    const blueDark = new THREE.Color(0x5770ff);
    const hoverGlow = new THREE.Color(0x1f3bff);

    const stoneMix = new THREE.Color();
    const cobaltMix = new THREE.Color();
    const blueMix = new THREE.Color();

    const baseVariance = Array.from({ length: CUBE_COUNT }, (_, i) => {
      const n = Math.sin(i * 43.17 + 19.3) * 0.5 + 0.5;
      return 0.96 + n * 0.08;
    });

    const initTargets = computeFormation("hero", {
      compact: window.innerWidth < 1024,
    });
    for (let i = 0; i < CUBE_COUNT; i++) {
      const t = initTargets[i];
      curPos[i].set(t.x, t.y, t.z);
      tmpEuler.set(t.rx, t.ry, t.rz);
      curQuat[i].setFromEuler(tmpEuler);
      curScale[i].set(t.s, t.s, t.s);
      curClusterIds[i] = t.clusterId;
    }

    // ── Pointer Physics & Raycaster State ──
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(99, 99);
    const smoothNdc = new THREE.Vector2(0, 0);
    const cursorWorld = new THREE.Vector3(99, 99, 0);
    const cursorPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    let pointerActive = false;
    let pointerDirty = false;
    let lastHitCluster = null;
    // Click shockwave impulse { x, y, z, time }
    let shockwave = null;

    const isInteractiveDom = (target) => {
      if (!target || typeof target.closest !== "function") return false;
      return Boolean(target.closest("button, a, input, select, textarea, [role='tab'], [role='button']"));
    };

    const onPointerMove = (e) => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      pointerNdc.x = (e.clientX / w) * 2 - 1;
      pointerNdc.y = -(e.clientY / h) * 2 + 1;
      pointerActive = true;
      pointerDirty = !isInteractiveDom(e.target);

      // Update cursor hint dynamically when hovering directly over interactive 3D cubes
      if (!pointerDirty && lastHitCluster !== null) {
        lastHitCluster = null;
        document.body.style.cursor = "";
        propsRef.current.onDirect3DHover?.(null);
      }
    };

    const onPointerLeave = () => {
      pointerActive = false;
      if (lastHitCluster !== null) {
        lastHitCluster = null;
        document.body.style.cursor = "";
        propsRef.current.onDirect3DHover?.(null);
      }
    };

    const onWindowClick = (e) => {
      if (isInteractiveDom(e.target)) return;
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      pointerNdc.x = (e.clientX / w) * 2 - 1;
      pointerNdc.y = -(e.clientY / h) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);
      const hitPoint = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(cursorPlane, hitPoint)) {
        shockwave = { x: hitPoint.x, y: hitPoint.y, start: performance.now() };
      }

      mesh.computeBoundingSphere();
      const hits = raycaster.intersectObject(mesh, false);
      if (hits.length > 0 && hits[0].instanceId !== undefined) {
        const cid = curClusterIds[hits[0].instanceId];
        propsRef.current.onDirect3DClick?.(cid);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("click", onWindowClick);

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
        heroPersona: pr.heroPersona,
        hoveredCluster: pr.hoveredCluster,
        selectedBranch: pr.selectedBranch,
        hoveredBranch: pr.hoveredBranch,
        hoveredPipeLayer: pr.hoveredPipeLayer,
        hoveredArchSlab: pr.hoveredArchSlab,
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

      // Continuous theme lighting blend
      const darkFactor = pr.isDarkTheme ? 1 : Math.max(0, Math.min(1, st.darkBlend || 0));
      const targetAmbient = 0.72 - darkFactor * 0.16;
      ambient.intensity += (targetAmbient - ambient.intensity) * Math.min(1, dt * 6);
      rimLight.color.setHex(darkFactor > 0.5 ? 0x7b8bff : 0xc7d4ff);
      rimLight.intensity += ((0.5 + darkFactor * 0.28) - rimLight.intensity) * Math.min(1, dt * 6);

      // Smooth Mouse Camera Parallax + Chapter Perspective Shift!
      const targetNdcX = pointerActive && !reducedMotion ? pointerNdc.x : 0;
      const targetNdcY = pointerActive && !reducedMotion ? pointerNdc.y : 0;
      smoothNdc.x += (targetNdcX - smoothNdc.x) * Math.min(1, dt * 5.5);
      smoothNdc.y += (targetNdcY - smoothNdc.y) * Math.min(1, dt * 5.5);

      const activeCore = st.blend > 0.5 ? st.formB : st.formA;
      const baseCamX =
        activeCore === "pipeline" ? -0.32 : activeCore === "architecture" ? 0.28 : 0;
      const baseCamY =
        activeCore === "radial" ? 0.58 : activeCore === "pipeline" ? 0.62 : 0.35;
      const baseCamZ =
        activeCore === "pipeline" ? 13.0 : activeCore === "connectors" ? 13.6 : 13.45;

      camera.position.x += (baseCamX + smoothNdc.x * 0.48 - camera.position.x) * Math.min(1, dt * 5);
      camera.position.y += (baseCamY + smoothNdc.y * 0.3 - camera.position.y) * Math.min(1, dt * 5);
      camera.position.z += (baseCamZ - camera.position.z) * Math.min(1, dt * 4);
      camera.lookAt(0, 0, 0);

      // Project cursor onto z=0 plane for magnetic tactile field + point light
      if (pointerActive && !reducedMotion) {
        raycaster.setFromCamera(pointerNdc, camera);
        raycaster.ray.intersectPlane(cursorPlane, cursorWorld);
        cursorLight.position.set(cursorWorld.x, cursorWorld.y, 2.2);
        cursorLight.intensity += (1.35 - cursorLight.intensity) * Math.min(1, dt * 8);
      } else {
        cursorWorld.set(99, 99, 0);
        cursorLight.intensity += (0 - cursorLight.intensity) * Math.min(1, dt * 6);
      }

      // Throttled 3D Raycast for direct hover on 3D clusters/slabs/drawers (every 3 frames)
      if (pointerActive && pointerDirty && frameCount % 3 === 0) {
        raycaster.setFromCamera(pointerNdc, camera);
        mesh.boundingSphere = null;
        const hits = raycaster.intersectObject(mesh, false);
        const hitCid =
          hits.length > 0 && hits[0].instanceId !== undefined
            ? curClusterIds[hits[0].instanceId]
            : null;
        const actionableCid = hitCid !== null && hitCid >= 0 ? hitCid : null;
        if (actionableCid !== lastHitCluster) {
          lastHitCluster = actionableCid;
          document.body.style.cursor = actionableCid !== null ? "pointer" : "";
          pr.onDirect3DHover?.(actionableCid);
        }
      }

      // Active click shockwave age (lasts 650ms)
      let waveAge = -1;
      if (shockwave) {
        waveAge = (now - shockwave.start) / 1000;
        if (waveAge > 0.68) shockwave = null;
      }

      const lerpAlpha = reducedMotion ? 1 : 1 - Math.exp(-9.0 * dt);
      const colorAlpha = reducedMotion ? 1 : 1 - Math.exp(-8.0 * dt);

      const slowSpinY = reducedMotion ? 0 : Math.sin(elapsed * 0.5) * 0.12;
      const connectorSpinY = reducedMotion ? 0 : elapsed * 0.38;

      stoneMix.copy(stoneLight).lerp(stoneDark, darkFactor);
      cobaltMix.copy(cobaltLight).lerp(cobaltDark, darkFactor);
      blueMix.copy(blueLight).lerp(blueDark, darkFactor);

      for (let i = 0; i < CUBE_COUNT; i++) {
        const t = targets[i];
        curClusterIds[i] = t.clusterId;

        let dx = 0;
        let dy = 0;
        if (!reducedMotion && activeCore === "hero" && t.clusterId === -1 && t.s > 0.05) {
          dx = Math.sin(elapsed * 0.72 + i * 0.7) * 0.12;
          dy = Math.cos(elapsed * 0.6 + i * 0.9) * 0.14;
        }

        if (activeCore === "connectors" && st.blend < 0.2 && t.s > 0.05) {
          const rx = t.x;
          const rz = t.z;
          const cosA = Math.cos(connectorSpinY);
          const sinA = Math.sin(connectorSpinY);
          tmpPos.set(rx * cosA - rz * sinA, t.y, rx * sinA + rz * cosA);
          tmpEuler.set(t.rx, t.ry + connectorSpinY, t.rz);
        } else if (activeCore === "pipeline" && st.blend < 0.2 && t.s > 0.05) {
          const pivotX = compact ? -1.5 : -2.15;
          const angle = slowSpinY * 0.65;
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
            t.ry + (!reducedMotion && t.clusterId >= 0 ? slowSpinY * 0.32 : 0),
            t.rz
          );
        }

        // ── Tactile Cursor Magnetic Ripple & Click Shockwave ──
        let magGlow = 0;
        let scaleBoost = 1;
        if (!reducedMotion && t.s > 0.05) {
          const cdx = tmpPos.x - cursorWorld.x;
          const cdy = tmpPos.y - cursorWorld.y;
          const distSq = cdx * cdx + cdy * cdy;
          const radiusSq = 2.15 * 2.15;
          if (distSq < radiusSq) {
            const prox = 1 - Math.sqrt(distSq) / 2.15;
            const easeP = prox * prox;
            // Lift cube toward user + subtle radial push + tilt!
            tmpPos.z += easeP * 0.42;
            tmpPos.x += cdx * easeP * 0.09;
            tmpPos.y += cdy * easeP * 0.09;
            tmpEuler.x -= cdy * easeP * 0.22;
            tmpEuler.y += cdx * easeP * 0.22;
            scaleBoost += easeP * 0.15;
            magGlow = easeP * 0.78;
          }

          if (shockwave && waveAge >= 0) {
            const sdx = tmpPos.x - shockwave.x;
            const sdy = tmpPos.y - shockwave.y;
            const sDist = Math.sqrt(sdx * sdx + sdy * sdy);
            const ringPos = waveAge * 7.5;
            const band = Math.max(0, 1 - Math.abs(sDist - ringPos) / 1.15);
            const decay = Math.max(0, 1 - waveAge / 0.68);
            const impulse = band * decay;
            if (impulse > 0.01) {
              tmpPos.z += impulse * 0.55;
              scaleBoost += impulse * 0.18;
              magGlow = Math.max(magGlow, impulse * 0.95);
            }
          }
        }

        tmpQuat.setFromEuler(tmpEuler);
        tmpScale.set(t.s * scaleBoost, t.s * scaleBoost, t.s * scaleBoost);

        curPos[i].lerp(tmpPos, lerpAlpha);
        curQuat[i].slerp(tmpQuat, lerpAlpha);
        curScale[i].lerp(tmpScale, lerpAlpha);

        tmpMatrix.compose(curPos[i], curQuat[i], curScale[i]);
        mesh.setMatrixAt(i, tmpMatrix);

        // 3-tier color + live cursor magnetic blue glow!
        if (t.tier === 2) {
          tmpColor.copy(blueMix);
        } else if (t.tier === 1) {
          tmpColor.copy(cobaltMix).multiplyScalar(baseVariance[i]);
        } else {
          tmpColor.copy(stoneMix).multiplyScalar(baseVariance[i]);
          if (darkFactor > 0.5 && t.s > 0.82) {
            tmpColor.offsetHSL(0, 0, 0.12 * darkFactor);
          }
        }
        if (magGlow > 0.02) {
          tmpColor.lerp(darkFactor > 0.5 ? blueDark : hoverGlow, magGlow);
        }

        curColor[i].lerp(tmpColor, colorAlpha);
        mesh.setColorAt(i, curColor[i]);
      }

      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

      renderer.render(scene, camera);

      // ProjectionBridge (updates when viewport dimensions change)
      if (pr.onProjectedAnchors && (frameCount === 1 || frameCount % 20 === 0)) {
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
      document.body.style.cursor = "";
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("click", onWindowClick);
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
