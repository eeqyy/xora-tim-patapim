// ============================================================
// XOLEARN — Continuous Scroll-Scrubbed 3D Cube Formations (320 Instances)
// frontend/src/scene/cubeFormations.js
// ------------------------------------------------------------
// Mendukung morfosis kontinu (formA -> formB, blend 0..1),
// scroll-scrubbed Hero organization, Radial bloom, 5-stage
// Pipeline slicing, 3-slab Architecture explosion, dan clean
// dissolve ("void") untuk babak bacaan (Ledger, Ask, Quote, Climax).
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

// 3 Hero cluster world anchors (used by ProjectionBridge for floating HTML tooltips)
export const HERO_CLUSTER_ANCHORS = [
  { id: 0, x: -0.75, y: -0.32, z: 0.45 },
  { id: 1, x: 2.05, y: -0.05, z: 0.45 },
  { id: 2, x: 4.75, y: -0.32, z: 0.45 },
];

// 6 Radial concept branch world anchors (semi-circular arc strictly below subtitle)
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

export const RADIAL_HUB_ANCHOR = { id: "hub", x: 0, y: -0.52, z: 0.25 };

/**
 * Generates target transforms for a single named formation.
 */
export function computeFormation(name, opts = {}) {
  const {
    hoveredCluster = null,
    hoveredBranch = null,
    pipelineProgress = 0, // continuous 0..1 across 5 stages
    archProgress = 0, // continuous 0..1 across 3 slabs
    hoveredTileIndex = null,
    heroProgress = 0, // continuous 0..1 inside Hero
    radialBloom = 1, // continuous 0..1 fan-out from center hub
    compact = false,
  } = opts;

  const scaleMult = compact ? 0.7 : 1;
  const out = new Array(CUBE_COUNT);

  if (name === "hero") {
    const yDrop = compact ? -0.45 : 0;
    // As user scrolls through Hero (0..0.55), loose cloud subtly streams rightward toward order
    const organize = smoothstep(Math.min(1, heroProgress * 1.6));

    // 0..109: Loose tumbling cloud on lower-left viewport (strictly below hero headline)
    for (let i = 0; i < 110; i++) {
      const h1 = hash(i + 1);
      const h2 = hash(i + 101);
      const h3 = hash(i + 201);
      const baseX = -6.9 + h1 * 4.4;
      const baseY = -2.4 + h2 * 2.0 + yDrop;
      out[i] = {
        x: (baseX + organize * 1.35) * scaleMult,
        y: (baseY + organize * 0.28) * scaleMult,
        z: -1.6 + h3 * 2.5,
        rx: h1 * Math.PI * (1 - organize * 0.35),
        ry: h2 * Math.PI * (1 - organize * 0.35),
        rz: h3 * Math.PI * (1 - organize * 0.45),
        s: (0.45 + h2 * 0.34) * scaleMult,
        accent: i % 19 === 0,
        clusterId: -1,
      };
    }

    // 110..319 (210 cubes): 3 architectural voxel monolith clusters
    const clusterOffsets = [
      { cx: -0.75, cy: -1.3 + yDrop, cz: 0.0, cols: 4, rows: 4, depth: 4 },
      { cx: 2.05, cy: -1.15 + yDrop, cz: 0.15, cols: 4, rows: 5, depth: 4 },
      { cx: 4.75, cy: -1.3 + yDrop, cz: -0.05, cols: 4, rows: 4, depth: 4 },
    ];

    let cursor = 110;
    for (let c = 0; c < 3; c++) {
      const cfg = clusterOffsets[c];
      const isHov = hoveredCluster === c;
      const isDim = hoveredCluster !== null && hoveredCluster !== c;
      const spread = isHov ? 1.14 : 1.0;
      const baseScale = isDim ? 0.82 : isHov ? 1.06 : 1.0;

      for (let gx = 0; gx < cfg.cols && cursor < CUBE_COUNT; gx++) {
        for (let gy = 0; gy < cfg.rows && cursor < CUBE_COUNT; gy++) {
          for (let gz = 0; gz < cfg.depth && cursor < CUBE_COUNT; gz++) {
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
              ry: -0.48 + c * 0.14 + organize * 0.16,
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

    for (let i = cursor; i < CUBE_COUNT; i++) {
      const h1 = hash(i + 50);
      const h2 = hash(i + 150);
      out[i] = {
        x: (-6.5 + h1 * 3.8 + organize * 1.1) * scaleMult,
        y: (-2.2 + h2 * 1.85 + yDrop) * scaleMult,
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

  if (name === "radial") {
    const bloom = smoothstep(radialBloom);
    let idx = 0;
    // Center hub (27 cubes 3x3x3) cleanly below subtitle
    for (let gx = -1; gx <= 1; gx++) {
      for (let gy = -1; gy <= 1; gy++) {
        for (let gz = -1; gz <= 1; gz++) {
          out[idx++] = {
            x: gx * STEP * 0.72 * scaleMult,
            y: (-0.52 + gy * STEP * 0.72) * scaleMult,
            z: gz * STEP * 0.72,
            rx: 0.32,
            ry: 0.62 + (1 - bloom) * 0.6,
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
      const spread = isHov ? 1.16 : 1.0;
      const sVal = (isDim ? 0.66 : isHov ? 0.94 : 0.78) * scaleMult * (0.45 + 0.55 * bloom);

      // Bloom outward from hub center (0, -0.52, 0.15) to orbital anchor
      const bx = anchor.x * bloom;
      const by = -0.52 + (anchor.y - -0.52) * bloom;

      for (let k = 0; k < perBranch && idx < CUBE_COUNT; k++) {
        const gx = k % 3;
        const gy = Math.floor(k / 3) % 3;
        const gz = Math.floor(k / 9) % 3;
        const lx = (gx - 1) * STEP * 0.78 * spread;
        const ly = (gy - 1) * STEP * 0.78 * spread;
        const lz = (gz - 1) * STEP * 0.78 * spread;
        out[idx++] = {
          x: (bx + lx) * scaleMult,
          y: (by + ly) * scaleMult,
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
      out[idx++] = { x: 0, y: -0.52, z: -3, rx: 0, ry: 0, rz: 0, s: 0.001, accent: false, clusterId: -1 };
    }
    return out;
  }

  if (name === "pipeline") {
    // Cohesive 6x6x6 architectural core (216 cubes) sliced continuously by scroll progress
    const dim = 6;
    const stepFloat = Math.max(0, Math.min(4, pipelineProgress * 4.4));
    const activeLayer = Math.min(dim - 1, Math.max(0, Math.round(stepFloat) + 1));
    let idx = 0;

    for (let gy = 0; gy < dim; gy++) {
      // Smooth continuous slice gap opening right around active stage layer
      const deltaLayer = gy - (stepFloat + 1);
      const sliceOffset = deltaLayer >= -0.25 ? 0.36 : -0.2;
      const isLitLayer = gy === activeLayer;

      for (let gx = 0; gx < dim; gx++) {
        for (let gz = 0; gz < dim; gz++) {
          const lx = (gx - (dim - 1) / 2) * STEP * 0.88;
          const ly = (gy - (dim - 1) / 2) * STEP * 0.88 + sliceOffset;
          const lz = (gz - (dim - 1) / 2) * STEP * 0.88;
          out[idx++] = {
            x: (-2.15 + lx) * scaleMult,
            y: (0.18 + ly) * scaleMult,
            z: lz,
            rx: 0.46,
            ry: 0.68 + pipelineProgress * 1.15,
            rz: 0,
            s: (isLitLayer ? 0.9 : 0.75) * scaleMult,
            accent: isLitLayer && gx === dim - 1 && gz === dim - 1,
            clusterId: gy,
          };
        }
      }
    }

    while (idx < CUBE_COUNT) {
      out[idx++] = { x: -2.15, y: 0.18, z: -2, rx: 0, ry: 0, rz: 0, s: 0.001, accent: false, clusterId: -1 };
    }
    return out;
  }

  if (name === "architecture") {
    // 3 horizontal exploded architectural slabs (Bukti, Relasi, Akar Masalah) on the right
    // Driven continuously by archProgress (0 -> 1 across 3 primitives)
    const activeSlab = Math.min(2, Math.max(0, Math.floor(archProgress * 2.999)));
    const slabBaseY = [1.45, 0.15, -1.15];
    let idx = 0;

    for (let sIdx = 0; sIdx < 3; sIdx++) {
      const isSelected = activeSlab === sIdx;
      const yShift = sIdx < activeSlab ? 0.34 : sIdx > activeSlab ? -0.34 : 0;
      const yCenter = slabBaseY[sIdx] + yShift;
      const xPull = isSelected ? -0.18 : 0.12;

      for (let gx = 0; gx < 8; gx++) {
        for (let gz = 0; gz < 6; gz++) {
          const lx = (gx - 3.5) * STEP * 0.86;
          const lz = (gz - 2.5) * STEP * 0.86;
          out[idx++] = {
            x: (2.2 + xPull + lx) * scaleMult,
            y: yCenter * scaleMult,
            z: lz,
            rx: 0.42,
            ry: -0.58 + (archProgress - 0.5) * 0.22,
            rz: 0,
            s: (isSelected ? 0.9 : 0.64) * scaleMult,
            accent: isSelected && (gx === 4 || gx === 3) && gz === 3,
            clusterId: sIdx,
          };
        }
      }
    }

    while (idx < CUBE_COUNT) {
      out[idx++] = { x: 2.2, y: 0, z: -3, rx: 0, ry: 0, rz: 0, s: 0.001, accent: false, clusterId: -1 };
    }
    return out;
  }

  if (name === "connectors") {
    // Compact rotating 4x4x4 central core (64 cubes) receiving 8 curved blue splines
    let idx = 0;
    const tiltX = hoveredTileIndex !== null ? ((hoveredTileIndex % 4) - 1.5) * 0.16 : 0;
    const tiltY = hoveredTileIndex !== null ? (hoveredTileIndex < 4 ? 0.16 : -0.16) : 0;

    for (let gx = 0; gx < 4; gx++) {
      for (let gy = 0; gy < 4; gy++) {
        for (let gz = 0; gz < 4; gz++) {
          const lx = (gx - 1.5) * STEP * 0.92;
          const ly = (gy - 1.5) * STEP * 0.92;
          const lz = (gz - 1.5) * STEP * 0.92;
          out[idx++] = {
            x: lx * scaleMult,
            y: (-1.72 + ly) * scaleMult,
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
      out[idx++] = { x: 0, y: -1.72, z: -3, rx: 0, ry: 0, rz: 0, s: 0.001, accent: false, clusterId: -1 };
    }
    return out;
  }

  // "void" — Cleanly dissolved out of the way (Ledger, Ask the Graph, Proof Quote, Climax)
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
      accent: false,
      clusterId: -1,
    };
  }
  return out;
}

/**
 * Continuously blends two formations A -> B with smoothstepped alpha (0..1)
 * and a subtle spatial swirl arc during transitions.
 */
export function blendFormations(formA, formB, rawBlend) {
  const t = smoothstep(rawBlend);
  if (t <= 0.001) return formA;
  if (t >= 0.999) return formB;

  const arc = Math.sin(t * Math.PI) * 0.45; // subtle depth breath mid-morph
  const out = new Array(CUBE_COUNT);
  for (let i = 0; i < CUBE_COUNT; i++) {
    const a = formA[i];
    const b = formB[i];
    out[i] = {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      z: a.z + (b.z - a.z) * t - arc * (i % 3 === 0 ? 0.6 : 0.2),
      rx: a.rx + (b.rx - a.rx) * t,
      ry: a.ry + (b.ry - a.ry) * t,
      rz: a.rz + (b.rz - a.rz) * t,
      s: a.s + (b.s - a.s) * t,
      accent: t > 0.5 ? b.accent : a.accent,
      clusterId: t > 0.5 ? b.clusterId : a.clusterId,
    };
  }
  return out;
}
