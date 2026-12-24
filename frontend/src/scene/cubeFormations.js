// ============================================================
// XOLEARN — Interactive & Scroll-Scrubbed 3D Cube Formations
// frontend/src/scene/cubeFormations.js
// ------------------------------------------------------------
// - Mendukung profil siswa interaktif (mengubah tinggi & rasio biru monolit)
// - Palet 3-tingkat (stone, cobalt mapped evidence, electric #0000FF focal)
// - Tanpa layar kosong: babak bacaan tetap memiliki bingkai kedalaman
//   arsitektural di tepi luar (|x| > 6.8) yang bereaksi terhadap kursor!
// ============================================================

export const CUBE_COUNT = 320;
const STEP = 0.44;

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export function smoothstep(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

// 3 Hero cluster world anchors (used by ProjectionBridge)
export const HERO_CLUSTER_ANCHORS = [
  { id: 0, x: -0.85, y: -0.25, z: 0.45 },
  { id: 1, x: 1.95, y: -0.05, z: 0.45 },
  { id: 2, x: 4.65, y: -0.25, z: 0.45 },
];

// 6 Radial concept branch world anchors
export const RADIAL_BRANCH_ANCHORS = Array.from({ length: 6 }, (_, i) => {
  const deg = -160 + (i * 140) / 5;
  const rad = (deg * Math.PI) / 180;
  const radius = 4.6;
  return {
    id: i,
    x: Math.cos(rad) * radius,
    y: -0.18 + Math.sin(rad) * 1.38,
    z: 0.15,
  };
});

export const RADIAL_HUB_ANCHOR = { id: "hub", x: 0, y: -0.48, z: 0.25 };

// Persona presets reshaping Hero 3D monolith rows & blue ratios live!
const PERSONA_SHAPES = [
  // Persona 0: Gap Async P1 (HTML tall & strong, CSS medium, JS compact w/ intense gap signal)
  { rows: [5, 4, 3], blueMod: [3, 4, 2], spinOffset: 0 },
  // Persona 1: Fondasi Merata (balanced high mastery across all 3 monoliths)
  { rows: [5, 5, 5], blueMod: [2, 2, 2], spinOffset: 0.28 },
  // Persona 2: Fokus Remediasi CSS & DOM (HTML solid, CSS highlighted, JS growing)
  { rows: [4, 5, 4], blueMod: [4, 2, 3], spinOffset: -0.24 },
];

/**
 * Generates target transforms for a named formation.
 * tier: 0 = warm stone, 1 = soft cobalt structural, 2 = electric #0000FF focal
 */
export function computeFormation(name, opts = {}) {
  const {
    hoveredCluster = null,
    selectedBranch = null,
    hoveredBranch = null,
    pipelineProgress = 0,
    hoveredPipeLayer = null,
    archProgress = 0,
    hoveredArchSlab = null,
    hoveredTileIndex = null,
    heroPersona = 0,
    heroProgress = 0,
    radialBloom = 1,
    compact = false,
  } = opts;

  const scaleMult = compact ? 0.7 : 1;
  const out = new Array(CUBE_COUNT);

  if (name === "hero") {
    const yDrop = compact ? -0.45 : 0;
    const organize = smoothstep(Math.min(1, heroProgress * 1.6));
    const persona = PERSONA_SHAPES[heroPersona] || PERSONA_SHAPES[0];

    // 0..104: Kinetic cloud on lower-left with rich cobalt + electric blue accents
    for (let i = 0; i < 105; i++) {
      const h1 = hash(i + 1 + heroPersona * 7);
      const h2 = hash(i + 101);
      const h3 = hash(i + 201);
      const baseX = -6.8 + h1 * 4.3;
      const baseY = -2.35 + h2 * 2.05 + yDrop;
      const tier = i % 9 === 0 ? 2 : i % 3 === 0 ? 1 : 0;
      out[i] = {
        x: (baseX + organize * 1.4) * scaleMult,
        y: (baseY + organize * 0.25) * scaleMult,
        z: -1.4 + h3 * 2.5,
        rx: h1 * Math.PI * (1 - organize * 0.35),
        ry: h2 * Math.PI * (1 - organize * 0.35),
        rz: h3 * Math.PI * (1 - organize * 0.45),
        s: (0.48 + h2 * 0.36) * scaleMult,
        tier,
        clusterId: -1,
      };
    }

    // 105..319: 3 interactive voxel monoliths shaped by active learner persona!
    const clusterConfigs = [
      { cx: -0.85, cy: -1.22 + yDrop, cz: 0.05, cols: 4, rows: persona.rows[0], depth: 4 },
      { cx: 1.95, cy: -1.12 + yDrop, cz: 0.18, cols: 4, rows: persona.rows[1], depth: 4 },
      { cx: 4.65, cy: -1.22 + yDrop, cz: 0.0, cols: 4, rows: persona.rows[2], depth: 4 },
    ];

    let cursor = 105;
    for (let c = 0; c < 3; c++) {
      const cfg = clusterConfigs[c];
      const isHov = hoveredCluster === c;
      const isDim = hoveredCluster !== null && hoveredCluster !== c;
      const spread = isHov ? 1.22 : 1.0;
      const liftY = isHov ? 0.24 : 0;
      const pullZ = isHov ? 0.42 : 0;
      const baseScale = isDim ? 0.82 : isHov ? 1.08 : 1.0;
      const bMod = persona.blueMod[c];

      for (let gx = 0; gx < cfg.cols && cursor < CUBE_COUNT; gx++) {
        for (let gy = 0; gy < cfg.rows && cursor < CUBE_COUNT; gy++) {
          for (let gz = 0; gz < cfg.depth && cursor < CUBE_COUNT; gz++) {
            if (gy === cfg.rows - 1 && gx === 0 && gz === 0) continue;
            if (cursor >= 105 + (c + 1) * 71) break;

            const lx = (gx - (cfg.cols - 1) / 2) * STEP * spread;
            const ly = (gy - (cfg.rows - 1) / 2) * STEP * spread;
            const lz = (gz - (cfg.depth - 1) / 2) * STEP * spread;

            const isTopEdge = gy === cfg.rows - 1 && (gx + gz) % bMod === 0;
            const tier = isHov
              ? gy >= cfg.rows - 2
                ? 2
                : 1
              : isTopEdge
              ? 2
              : (gx + gy + gz) % 4 === 0
              ? 1
              : 0;

            out[cursor] = {
              x: (cfg.cx + lx) * scaleMult,
              y: (cfg.cy + ly + liftY) * scaleMult,
              z: cfg.cz + lz + pullZ,
              rx: 0.24 + (isHov ? 0.08 : 0),
              ry: -0.48 + c * 0.14 + persona.spinOffset + organize * 0.16 + (isHov ? 0.18 : 0),
              rz: 0,
              s: baseScale * scaleMult,
              tier,
              clusterId: c,
            };
            cursor++;
          }
        }
      }
    }

    for (let i = cursor; i < CUBE_COUNT; i++) {
      const h1 = hash(i + 50);
      const h2 = hash(i + 150);
      out[i] = {
        x: (-6.4 + h1 * 3.8 + organize * 1.1) * scaleMult,
        y: (-2.15 + h2 * 1.85 + yDrop) * scaleMult,
        z: -1.8 + hash(i + 250) * 1.6,
        rx: h1 * 2,
        ry: h2 * 2,
        rz: 0,
        s: 0.45 * scaleMult,
        tier: i % 4 === 0 ? 1 : 0,
        clusterId: -1,
      };
    }
    return out;
  }

  if (name === "radial") {
    const bloom = smoothstep(radialBloom);
    const activeBr = hoveredBranch !== null ? hoveredBranch : selectedBranch;
    let idx = 0;

    // Center hub (27 cubes 3x3x3) with vivid electric blue core
    for (let gx = -1; gx <= 1; gx++) {
      for (let gy = -1; gy <= 1; gy++) {
        for (let gz = -1; gz <= 1; gz++) {
          const isOuter = Math.abs(gx) + Math.abs(gy) + Math.abs(gz) >= 2;
          out[idx++] = {
            x: gx * STEP * 0.72 * scaleMult,
            y: (-0.48 + gy * STEP * 0.72) * scaleMult,
            z: gz * STEP * 0.72,
            rx: 0.32,
            ry: 0.62 + (1 - bloom) * 0.6,
            rz: 0,
            s: 0.7 * scaleMult,
            tier: gy === 1 && gz >= 0 ? 2 : isOuter ? 1 : 0,
            clusterId: 99, // hub ID
          };
        }
      }
    }

    const perBranch = Math.floor((CUBE_COUNT - idx) / 6);
    for (let b = 0; b < 6; b++) {
      const anchor = RADIAL_BRANCH_ANCHORS[b];
      const isAct = activeBr === b;
      const isDim = activeBr !== null && activeBr !== b;
      const spread = isAct ? 1.24 : 1.0;
      const pullZ = isAct ? 0.55 : 0;
      const sVal = (isDim ? 0.64 : isAct ? 0.96 : 0.8) * scaleMult * (0.45 + 0.55 * bloom);

      const bx = anchor.x * bloom;
      const by = -0.48 + (anchor.y - -0.48) * bloom + (isAct ? 0.14 : 0);

      for (let k = 0; k < perBranch && idx < CUBE_COUNT; k++) {
        const gx = k % 3;
        const gy = Math.floor(k / 3) % 3;
        const gz = Math.floor(k / 9) % 3;
        const lx = (gx - 1) * STEP * 0.78 * spread;
        const ly = (gy - 1) * STEP * 0.78 * spread;
        const lz = (gz - 1) * STEP * 0.78 * spread;
        const tier = isAct
          ? gy === 2 || k % 3 === 0
            ? 2
            : 1
          : k === 13 || k === 22 || (b === 3 && gy === 2)
          ? 2
          : k % 4 === 0
          ? 1
          : 0;

        out[idx++] = {
          x: (bx + lx) * scaleMult,
          y: (by + ly) * scaleMult,
          z: anchor.z + lz + pullZ,
          rx: 0.35 + b * 0.08 + (isAct ? 0.12 : 0),
          ry: -0.5 + b * 0.16 + (isAct ? 0.22 : 0),
          rz: 0,
          s: sVal,
          tier,
          clusterId: b,
        };
      }
    }

    while (idx < CUBE_COUNT) {
      out[idx++] = { x: 0, y: -0.48, z: -3, rx: 0, ry: 0, rz: 0, s: 0.001, tier: 0, clusterId: -1 };
    }
    return out;
  }

  if (name === "pipeline") {
    // Cohesive 6x6x6 architectural core where each horizontal slice is an interactive drawer!
    const dim = 6;
    const stepFloat = Math.max(0, Math.min(4, pipelineProgress * 4.4));
    const activeLayer =
      hoveredPipeLayer !== null
        ? hoveredPipeLayer
        : Math.min(dim - 1, Math.max(0, Math.round(stepFloat) + 1));
    let idx = 0;

    for (let gy = 0; gy < dim; gy++) {
      const isLitLayer = gy === activeLayer;
      const sliceOffset = gy > activeLayer ? 0.36 : gy < activeLayer ? -0.22 : 0.08;
      // Pull the active/hovered slice out forward like a physical architectural drawer!
      const drawerPullX = isLitLayer ? 0.38 : 0;
      const drawerPullZ = isLitLayer ? 0.45 : 0;

      for (let gx = 0; gx < dim; gx++) {
        for (let gz = 0; gz < dim; gz++) {
          const lx = (gx - (dim - 1) / 2) * STEP * 0.88;
          const ly = (gy - (dim - 1) / 2) * STEP * 0.88 + sliceOffset;
          const lz = (gz - (dim - 1) / 2) * STEP * 0.88;
          const tier = isLitLayer
            ? gx === dim - 1 || gz === dim - 1
              ? 2
              : 1
            : (gx + gz + gy) % 5 === 0
            ? 1
            : 0;

          out[idx++] = {
            x: (-2.15 + lx + drawerPullX) * scaleMult,
            y: (0.18 + ly) * scaleMult,
            z: lz + drawerPullZ,
            rx: 0.46,
            ry: 0.68 + pipelineProgress * 1.15,
            rz: 0,
            s: (isLitLayer ? 0.94 : 0.75) * scaleMult,
            tier,
            clusterId: 100 + gy, // 100..105 for direct raycast slice detection!
          };
        }
      }
    }

    while (idx < CUBE_COUNT) {
      out[idx++] = { x: -2.15, y: 0.18, z: -2, rx: 0, ry: 0, rz: 0, s: 0.001, tier: 0, clusterId: -1 };
    }
    return out;
  }

  if (name === "architecture") {
    // 3 horizontal exploded architectural slabs (200..202 for direct raycast!)
    const activeSlab =
      hoveredArchSlab !== null
        ? hoveredArchSlab
        : Math.min(2, Math.max(0, Math.floor(archProgress * 2.999)));
    const slabBaseY = [1.45, 0.15, -1.15];
    let idx = 0;

    for (let sIdx = 0; sIdx < 3; sIdx++) {
      const isSelected = activeSlab === sIdx;
      const yShift = sIdx < activeSlab ? 0.36 : sIdx > activeSlab ? -0.36 : 0;
      const yCenter = slabBaseY[sIdx] + yShift;
      const xPull = isSelected ? -0.28 : 0.12;
      const zPull = isSelected ? 0.45 : 0;

      for (let gx = 0; gx < 8; gx++) {
        for (let gz = 0; gz < 6; gz++) {
          const lx = (gx - 3.5) * STEP * 0.86;
          const lz = (gz - 2.5) * STEP * 0.86;
          const isRim = gx === 0 || gx === 7 || gz === 0 || gz === 5;
          const tier = isSelected ? (isRim ? 2 : 1) : (gx + gz) % 4 === 0 ? 1 : 0;

          out[idx++] = {
            x: (2.2 + xPull + lx) * scaleMult,
            y: yCenter * scaleMult,
            z: lz + zPull,
            rx: 0.42,
            ry: -0.58 + (archProgress - 0.5) * 0.22,
            rz: 0,
            s: (isSelected ? 0.92 : 0.64) * scaleMult,
            tier,
            clusterId: 200 + sIdx,
          };
        }
      }
    }

    while (idx < CUBE_COUNT) {
      out[idx++] = { x: 2.2, y: 0, z: -3, rx: 0, ry: 0, rz: 0, s: 0.001, tier: 0, clusterId: -1 };
    }
    return out;
  }

  if (name === "connectors") {
    let idx = 0;
    const isHovAny = hoveredTileIndex !== null;
    const tiltX = isHovAny ? ((hoveredTileIndex % 4) - 1.5) * 0.2 : 0;
    const tiltY = isHovAny ? (hoveredTileIndex < 4 ? 0.18 : -0.18) : 0;
    const spread = isHovAny ? 1.08 : 0.92;

    for (let gx = 0; gx < 4; gx++) {
      for (let gy = 0; gy < 4; gy++) {
        for (let gz = 0; gz < 4; gz++) {
          const lx = (gx - 1.5) * STEP * spread;
          const ly = (gy - 1.5) * STEP * spread;
          const lz = (gz - 1.5) * STEP * spread;
          const tier =
            (gx === 3 && gy === 3) || (isHovAny && (gx + gy + gz) % 3 === hoveredTileIndex % 3)
              ? 2
              : (gx + gy + gz) % 2 === 0
              ? 1
              : 0;

          out[idx++] = {
            x: lx * scaleMult,
            y: (-1.72 + ly) * scaleMult,
            z: lz,
            rx: 0.45 + tiltY,
            ry: 0.78 + tiltX,
            rz: 0,
            s: (isHovAny ? 0.88 : 0.84) * scaleMult,
            tier,
            clusterId: 300,
          };
        }
      }
    }

    while (idx < CUBE_COUNT) {
      out[idx++] = { x: 0, y: -1.72, z: -3, rx: 0, ry: 0, rz: 0, s: 0.001, tier: 0, clusterId: -1 };
    }
    return out;
  }

  if (name === "perimeter") {
    // Tactile peripheral depth columns in outer margins (|x| > 7.1) for Ledger & Ask:
    // Zero overlap with 1280px workspace, yet keeps 3D scene alive & responsive to cursor!
    for (let i = 0; i < CUBE_COUNT; i++) {
      if (i < 64) {
        const side = i < 32 ? -1 : 1;
        const local = i % 32;
        const col = local % 2;
        const row = Math.floor(local / 2);
        out[i] = {
          x: side * (7.35 + col * 0.55) * scaleMult,
          y: (-3.2 + row * 0.44) * scaleMult,
          z: -1.5 - col * 0.6,
          rx: 0.25,
          ry: side * -0.45,
          rz: 0,
          s: (compact ? 0.001 : 0.58) * scaleMult,
          tier: row % 5 === 0 ? 2 : row % 2 === 0 ? 1 : 0,
          clusterId: -1,
        };
      } else {
        out[i] = { x: 0, y: 0, z: -7, rx: 0, ry: 0, rz: 0, s: 0.0001, tier: 0, clusterId: -1 };
      }
    }
    return out;
  }

  // "void" — Cleanly dissolved out of the way (Proof Quote & #0000FF Climax)
  for (let i = 0; i < CUBE_COUNT; i++) {
    const angle = (i / CUBE_COUNT) * Math.PI * 2;
    const radius = 6.5 + hash(i) * 2.5;
    out[i] = {
      x: Math.cos(angle) * radius,
      y: Math.sin(angle) * 3.5,
      z: -6.5,
      rx: hash(i) * 2,
      ry: hash(i + 20) * 2,
      rz: 0,
      s: 0.0001,
      tier: 0,
      clusterId: -1,
    };
  }
  return out;
}

/**
 * Continuously blends two formations A -> B with smoothstepped alpha (0..1).
 */
export function blendFormations(formA, formB, rawBlend) {
  const t = smoothstep(rawBlend);
  if (t <= 0.001) return formA;
  if (t >= 0.999) return formB;

  const arc = Math.sin(t * Math.PI) * 0.42;
  const out = new Array(CUBE_COUNT);
  for (let i = 0; i < CUBE_COUNT; i++) {
    const a = formA[i];
    const b = formB[i];
    out[i] = {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      z: a.z + (b.z - a.z) * t - arc * (i % 3 === 0 ? 0.55 : 0.18),
      rx: a.rx + (b.rx - a.rx) * t,
      ry: a.ry + (b.ry - a.ry) * t,
      rz: a.rz + (b.rz - a.rz) * t,
      s: a.s + (b.s - a.s) * t,
      tier: t > 0.5 ? b.tier : a.tier,
      clusterId: t > 0.5 ? b.clusterId : a.clusterId,
    };
  }
  return out;
}
