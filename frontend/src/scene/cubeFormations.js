// ============================================================
// XOLEARN — Pure Math 3D Cube Formation Generators (320 Instances)
// frontend/src/scene/cubeFormations.js
// ------------------------------------------------------------
// Satu InstancedMesh tunggal (320 kubus arsitektural) bermorfosis
// mulus lintas seluruh 8 babak tanpa pernah me-mount ulang Canvas.
// ============================================================

export const CUBE_COUNT = 320;
const STEP = 0.44;

// Deterministic pseudo-random helper (0..1) so formations never flicker
function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

// 3 Hero cluster world anchors (used by ProjectionBridge for HTML tooltips)
export const HERO_CLUSTER_ANCHORS = [
  { id: 0, x: -0.75, y: -1.25, z: 0.2 },
  { id: 1, x: 2.05, y: -1.15, z: 0.2 },
  { id: 2, x: 4.75, y: -1.25, z: 0.2 },
];

// 6 Radial concept branch anchors (semi-circular arc framed strictly below subtitle)
export const RADIAL_BRANCH_ANCHORS = Array.from({ length: 6 }, (_, i) => {
  const deg = -160 + (i * 140) / 5; // -160° to -20°
  const rad = (deg * Math.PI) / 180;
  const radius = 4.6;
  return {
    id: i,
    x: Math.cos(rad) * radius,
    y: -0.22 + Math.sin(rad) * 1.38,
    z: 0.15,
  };
});

/**
 * Generates an array of target transforms for a given chapter & interactive state.
 * Each entry: { x, y, z, rx, ry, rz, s, accent, clusterId }
 */
export function computeFormation(chapter, opts = {}) {
  const {
    hoveredCluster = null,
    pipelineStep = 0,
    archPrimitive = 0,
    hoveredBranch = null,
    hoveredTileIndex = null,
    compact = false,
  } = opts;

  const scaleMult = compact ? 0.72 : 1;
  const out = new Array(CUBE_COUNT);

  if (chapter === "hero") {
    const yDrop = compact ? -0.45 : 0;
    // 0..109: Loose tumbling cloud on lower-left viewport (strictly below hero headline)
    for (let i = 0; i < 110; i++) {
      const h1 = hash(i + 1);
      const h2 = hash(i + 101);
      const h3 = hash(i + 201);
      out[i] = {
        x: (-6.9 + h1 * 4.4) * scaleMult,
        y: (-2.45 + h2 * 2.05 + yDrop) * scaleMult,
        z: -1.6 + h3 * 2.6,
        rx: h1 * Math.PI,
        ry: h2 * Math.PI,
        rz: h3 * Math.PI,
        s: (0.45 + h2 * 0.34) * scaleMult,
        accent: i % 19 === 0,
        clusterId: -1,
      };
    }

    // 110..319 (210 cubes): 3 architectural voxel monolith clusters (70 cubes each)
    const clusterOffsets = [
      { cx: -0.75, cy: -1.35 + yDrop, cz: 0.0, cols: 4, rows: 4, depth: 4 },
      { cx: 2.05, cy: -1.2 + yDrop, cz: 0.15, cols: 4, rows: 5, depth: 4 },
      { cx: 4.75, cy: -1.35 + yDrop, cz: -0.05, cols: 4, rows: 4, depth: 4 },
    ];

    let cursor = 110;
    for (let c = 0; c < 3; c++) {
      const cfg = clusterOffsets[c];
      const isHov = hoveredCluster === c;
      const isDim = hoveredCluster !== null && hoveredCluster !== c;
      const spread = isHov ? 1.13 : 1.0;
      const baseScale = isDim ? 0.84 : isHov ? 1.05 : 1.0;

      for (let gx = 0; gx < cfg.cols && cursor < CUBE_COUNT; gx++) {
        for (let gy = 0; gy < cfg.rows && cursor < CUBE_COUNT; gy++) {
          for (let gz = 0; gz < cfg.depth && cursor < CUBE_COUNT; gz++) {
            // Architectural stepped cutout so each monolith feels hand-built
            if (gy === cfg.rows - 1 && gx === 0 && gz === 0) continue;
            if (gy === cfg.rows - 1 && gx === cfg.cols - 1 && gz === cfg.depth - 1 && c !== 1) continue;
            if (cursor >= 110 + (c + 1) * 70) break;

            const lx = (gx - (cfg.cols - 1) / 2) * STEP * spread;
            const ly = (gy - (cfg.rows - 1) / 2) * STEP * spread;
            const lz = (gz - (cfg.depth - 1) / 2) * STEP * spread;
            const isFocal = gx === cfg.cols - 1 && gy === cfg.rows - 1 && gz === 1;

            out[cursor] = {
              x: (cfg.cx + lx) * scaleMult,
              y: (cfg.cy + ly) * scaleMult,
              z: cfg.cz + lz,
              rx: 0.24,
              ry: -0.48 + c * 0.14,
              rz: 0,
              s: baseScale * scaleMult,
              accent: isFocal,
              clusterId: c,
            };
            cursor++;
          }
        }
      }
    }

    // Any leftover cubes drift softly in far lower-left background
    for (let i = cursor; i < CUBE_COUNT; i++) {
      const h1 = hash(i + 50);
      const h2 = hash(i + 150);
      out[i] = {
        x: (-6.5 + h1 * 3.8) * scaleMult,
        y: (-2.25 + h2 * 1.85 + yDrop) * scaleMult,
        z: -2.0 + hash(i + 250) * 1.6,
        rx: h1 * 2,
        ry: h2 * 2,
        rz: 0,
        s: 0.42 * scaleMult,
        accent: false,
        clusterId: -1,
      };
    }
    return out;
  }

  if (chapter === "radial") {
    // 6 orbital branch clusters (~48 cubes each = 288) + 27 central hub cubes framed cleanly below headline
    let idx = 0;
    // Center hub (27 cubes 3x3x3) centered cleanly below subtitle inside the arc
    for (let gx = -1; gx <= 1; gx++) {
      for (let gy = -1; gy <= 1; gy++) {
        for (let gz = -1; gz <= 1; gz++) {
          out[idx++] = {
            x: gx * STEP * 0.72 * scaleMult,
            y: (-0.52 + gy * STEP * 0.72) * scaleMult,
            z: gz * STEP * 0.72,
            rx: 0.32,
            ry: 0.62,
            rz: 0,
            s: 0.68 * scaleMult,
            accent: gx === 0 && gy === 1 && gz === 1,
            clusterId: -1,
          };
        }
      }
    }

    const perBranch = Math.floor((CUBE_COUNT - idx) / 6);
    for (let b = 0; b < 6; b++) {
      const anchor = RADIAL_BRANCH_ANCHORS[b];
      const isHov = hoveredBranch === b;
      const isDim = hoveredBranch !== null && hoveredBranch !== b;
      const spread = isHov ? 1.15 : 1.0;
      const sVal = (isDim ? 0.68 : isHov ? 0.92 : 0.78) * scaleMult;

      for (let k = 0; k < perBranch && idx < CUBE_COUNT; k++) {
        const gx = k % 3;
        const gy = Math.floor(k / 3) % 3;
        const gz = Math.floor(k / 9) % 3;
        const lx = (gx - 1) * STEP * 0.78 * spread;
        const ly = (gy - 1) * STEP * 0.78 * spread;
        const lz = (gz - 1) * STEP * 0.78 * spread;
        out[idx++] = {
          x: (anchor.x + lx) * scaleMult,
          y: (anchor.y + ly) * scaleMult,
          z: anchor.z + lz,
          rx: 0.35 + b * 0.08,
          ry: -0.5 + b * 0.16,
          rz: 0,
          s: sVal,
          accent: k === 13 && (isHov || b === 3),
          clusterId: b,
        };
      }
    }

    while (idx < CUBE_COUNT) {
      out[idx] = { x: 0, y: 1.05, z: -3, rx: 0, ry: 0, rz: 0, s: 0.001, accent: false, clusterId: -1 };
      idx++;
    }
    return out;
  }

  if (chapter === "ledger" || chapter === "ask") {
    // Yield full visual priority to interactive HTML Ledger & Ask-the-Graph workspace
    for (let i = 0; i < CUBE_COUNT; i++) {
      const angle = (i / CUBE_COUNT) * Math.PI * 2;
      const radius = 8.5 + hash(i) * 3.5;
      out[i] = {
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * 4.5,
        z: -5.5,
        rx: hash(i) * 2,
        ry: hash(i + 20) * 2,
        rz: 0,
        s: chapter === "ask" && i % 9 === 0 ? 0.22 : 0.001,
        accent: false,
        clusterId: -1,
      };
    }
    return out;
  }

  if (chapter === "pipeline") {
    // Cohesive 6x6x6 architectural core (216 cubes) sliced horizontally by active step
    const dim = 6;
    const activeLayer = Math.min(dim - 1, Math.max(0, pipelineStep + 1));
    let idx = 0;

    for (let gy = 0; gy < dim; gy++) {
      // Slice gap opens subtly around active pipeline layer
      const sliceOffset = gy >= activeLayer ? 0.34 : -0.18;
      const isLitLayer = gy === activeLayer;
      for (let gx = 0; gx < dim; gx++) {
        for (let gz = 0; gz < dim; gz++) {
          const lx = (gx - (dim - 1) / 2) * STEP * 0.88;
          const ly = (gy - (dim - 1) / 2) * STEP * 0.88 + sliceOffset;
          const lz = (gz - (dim - 1) / 2) * STEP * 0.88;
          out[idx++] = {
            x: (-2.1 + lx) * scaleMult,
            y: (0.2 + ly) * scaleMult,
            z: lz,
            rx: 0.48,
            ry: 0.72 + pipelineStep * 0.14,
            rz: 0,
            s: (isLitLayer ? 0.88 : 0.76) * scaleMult,
            accent: isLitLayer && gx === dim - 1 && gz === dim - 1,
            clusterId: gy,
          };
        }
      }
    }

    // Remaining 104 cubes quietly parked at scale 0.001
    while (idx < CUBE_COUNT) {
      out[idx++] = { x: -2.1, y: 0.2, z: -2, rx: 0, ry: 0, rz: 0, s: 0.001, accent: false, clusterId: -1 };
    }
    return out;
  }

  if (chapter === "architecture") {
    // 3 horizontal exploded architectural slabs (Bukti, Relasi, Akar Masalah)
    // Positioned cleanly beside the 3 clickable rows and strictly above the quote divider
    let idx = 0;
    const slabBaseY = [1.85, 0.75, -0.35];
    for (let sIdx = 0; sIdx < 3; sIdx++) {
      const isSelected = archPrimitive === sIdx;
      const yShift =
        sIdx < archPrimitive ? 0.24 : sIdx > archPrimitive ? -0.24 : 0;
      const yCenter = slabBaseY[sIdx] + yShift;

      for (let gx = 0; gx < 8; gx++) {
        for (let gz = 0; gz < 6; gz++) {
          const lx = (gx - 3.5) * STEP * 0.86;
          const lz = (gz - 2.5) * STEP * 0.86;
          out[idx++] = {
            x: (2.25 + lx) * scaleMult,
            y: yCenter * scaleMult,
            z: lz,
            rx: 0.42,
            ry: -0.58,
            rz: 0,
            s: (isSelected ? 0.88 : 0.66) * scaleMult,
            accent: isSelected && gx === 4 && gz === 3,
            clusterId: sIdx,
          };
        }
      }
    }

    while (idx < CUBE_COUNT) {
      out[idx++] = { x: 2.25, y: 0, z: -3, rx: 0, ry: 0, rz: 0, s: 0.001, accent: false, clusterId: -1 };
    }
    return out;
  }

  if (chapter === "connectors") {
    // Compact rotating 4x4x4 central core (64 cubes) receiving splines
    let idx = 0;
    const tiltX = hoveredTileIndex !== null ? ((hoveredTileIndex % 4) - 1.5) * 0.14 : 0;
    const tiltY = hoveredTileIndex !== null ? (hoveredTileIndex < 4 ? 0.14 : -0.14) : 0;

    for (let gx = 0; gx < 4; gx++) {
      for (let gy = 0; gy < 4; gy++) {
        for (let gz = 0; gz < 4; gz++) {
          const lx = (gx - 1.5) * STEP * 0.92;
          const ly = (gy - 1.5) * STEP * 0.92;
          const lz = (gz - 1.5) * STEP * 0.92;
          out[idx++] = {
            x: lx * scaleMult,
            y: (-1.88 + ly) * scaleMult,
            z: lz,
            rx: 0.45 + tiltY,
            ry: 0.78 + tiltX,
            rz: 0,
            s: 0.84 * scaleMult,
            accent: gx === 3 && gy === 3 && gz === 3,
            clusterId: 0,
          };
        }
      }
    }

    while (idx < CUBE_COUNT) {
      out[idx++] = { x: 0, y: -1.88, z: -3, rx: 0, ry: 0, rz: 0, s: 0.001, accent: false, clusterId: -1 };
    }
    return out;
  }

  // "climax": cleanly scale out beneath solid #0000FF conversion band
  for (let i = 0; i < CUBE_COUNT; i++) {
    out[i] = { x: 0, y: 0, z: -4, rx: 0, ry: 0, rz: 0, s: 0.001, accent: false, clusterId: -1 };
  }
  return out;
}
