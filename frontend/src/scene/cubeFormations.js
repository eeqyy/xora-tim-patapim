// ============================================================
// XOLEARN — Minimalist 5-Chapter 3D Cube Formations (320 Instances)
// frontend/src/scene/cubeFormations.js
// ------------------------------------------------------------
// Didesain untuk ruang negatif lega tanpa tumpukan kartu HTML:
// 1. "hero"         — Awan kinetik kiri + 3 monolit patung 3D lega
// 2. "radial"       — Inti pusat + 6 gugus kompetensi mengorbit
// 3. "void"         — Larut bersih saat Demo Tanya Graf & Klimaks Biru
// 4. "architecture" — 3 lempeng arsitektural melayang di ruang gelap
// ============================================================

export const CUBE_COUNT = 320;
const STEP = 0.45;

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export function smoothstep(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

// 3 Hero cluster world anchors (top of each monolith for whisper tooltip)
export const HERO_CLUSTER_ANCHORS = [
  { id: 0, x: -0.75, y: 0.05, z: 0.45 },
  { id: 1, x: 2.05, y: 0.32, z: 0.45 },
  { id: 2, x: 4.75, y: -0.05, z: 0.45 },
];

// 6 Radial concept branch world anchors (graceful wide arc in open space)
export const RADIAL_BRANCH_ANCHORS = Array.from({ length: 6 }, (_, i) => {
  const deg = -158 + (i * 136) / 5; // -158° to -22°
  const rad = (deg * Math.PI) / 180;
  const radius = 4.65;
  return {
    id: i,
    x: Math.cos(rad) * radius,
    y: -0.1 + Math.sin(rad) * 1.48,
    z: 0.15,
  };
});

export const RADIAL_HUB_ANCHOR = { id: "hub", x: 0, y: -0.35, z: 0.25 };

const HERO_SCULPT_VARIANTS = [
  { rows: [5, 5, 4], blueMod: [3, 4, 2], spinOffset: 0 },
  { rows: [4, 5, 5], blueMod: [2, 2, 3], spinOffset: 0.24 },
  { rows: [5, 4, 5], blueMod: [4, 2, 2], spinOffset: -0.22 },
];

export function computeFormation(name, opts = {}) {
  const {
    hoveredCluster = null,
    selectedBranch = null,
    hoveredBranch = null,
    archProgress = 0,
    hoveredArchSlab = null,
    heroPersona = 0,
    heroProgress = 0,
    radialBloom = 1,
    compact = false,
  } = opts;

  const scaleMult = compact ? 0.72 : 1;
  const out = new Array(CUBE_COUNT);

  if (name === "hero") {
    const yDrop = compact ? -0.35 : 0;
    const organize = smoothstep(Math.min(1, heroProgress * 1.6));
    const variant = HERO_SCULPT_VARIANTS[heroPersona % HERO_SCULPT_VARIANTS.length];

    // 0..104: Kinetic cloud on lower-left breathing freely in open space
    for (let i = 0; i < 105; i++) {
      const h1 = hash(i + 1 + heroPersona * 7);
      const h2 = hash(i + 101);
      const h3 = hash(i + 201);
      const baseX = -6.8 + h1 * 4.35;
      const baseY = -2.2 + h2 * 2.1 + yDrop;
      const tier = i % 10 === 0 ? 2 : i % 3 === 0 ? 1 : 0;
      out[i] = {
        x: (baseX + organize * 1.45) * scaleMult,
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

    // 105..319: 3 pure architectural monoliths standing cleanly with zero overlapping cards!
    const clusterConfigs = [
      { cx: -0.75, cy: -1.1 + yDrop, cz: 0.05, cols: 4, rows: variant.rows[0], depth: 4 },
      { cx: 2.05, cy: -0.98 + yDrop, cz: 0.18, cols: 4, rows: variant.rows[1], depth: 4 },
      { cx: 4.75, cy: -1.12 + yDrop, cz: 0.0, cols: 4, rows: variant.rows[2], depth: 4 },
    ];

    let cursor = 105;
    for (let c = 0; c < 3; c++) {
      const cfg = clusterConfigs[c];
      const isHov = hoveredCluster === c;
      const isDim = hoveredCluster !== null && hoveredCluster !== c;
      const spread = isHov ? 1.2 : 1.0;
      const liftY = isHov ? 0.22 : 0;
      const pullZ = isHov ? 0.4 : 0;
      const baseScale = isDim ? 0.85 : isHov ? 1.06 : 1.0;
      const bMod = variant.blueMod[c];

      for (let gx = 0; gx < cfg.cols && cursor < CUBE_COUNT; gx++) {
        for (let gy = 0; gy < cfg.rows && cursor < CUBE_COUNT; gy++) {
          for (let gz = 0; gz < cfg.depth && cursor < CUBE_COUNT; gz++) {
            if (gy === cfg.rows - 1 && gx === 0 && gz === 0) continue;
            if (cursor >= 105 + (c + 1) * 71) break;

            const lx = (gx - (cfg.cols - 1) / 2) * STEP * spread;
            const ly = (gy - (cfg.rows - 1) / 2) * STEP * spread;
            const lz = (gz - (cfg.depth - 1) / 2) * STEP * spread;

            const isTopFocal = gy === cfg.rows - 1 && (gx + gz) % bMod === 0;
            const tier = isHov
              ? gy >= cfg.rows - 2
                ? 2
                : 1
              : isTopFocal
              ? 2
              : (gx + gy + gz) % 4 === 0
              ? 1
              : 0;

            out[cursor] = {
              x: (cfg.cx + lx) * scaleMult,
              y: (cfg.cy + ly + liftY) * scaleMult,
              z: cfg.cz + lz + pullZ,
              rx: 0.24 + (isHov ? 0.07 : 0),
              ry: -0.48 + c * 0.14 + variant.spinOffset + organize * 0.16 + (isHov ? 0.16 : 0),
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
        y: (-2.05 + h2 * 1.85 + yDrop) * scaleMult,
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

    // Center hub (27 cubes 3x3x3)
    for (let gx = -1; gx <= 1; gx++) {
      for (let gy = -1; gy <= 1; gy++) {
        for (let gz = -1; gz <= 1; gz++) {
          const isOuter = Math.abs(gx) + Math.abs(gy) + Math.abs(gz) >= 2;
          out[idx++] = {
            x: gx * STEP * 0.72 * scaleMult,
            y: (-0.35 + gy * STEP * 0.72) * scaleMult,
            z: gz * STEP * 0.72,
            rx: 0.32,
            ry: 0.62 + (1 - bloom) * 0.6,
            rz: 0,
            s: 0.72 * scaleMult,
            tier: gy === 1 && gz >= 0 ? 2 : isOuter ? 1 : 0,
            clusterId: 99,
          };
        }
      }
    }

    const perBranch = Math.floor((CUBE_COUNT - idx) / 6);
    for (let b = 0; b < 6; b++) {
      const anchor = RADIAL_BRANCH_ANCHORS[b];
      const isAct = activeBr === b;
      const isDim = activeBr !== null && activeBr !== b;
      const spread = isAct ? 1.22 : 1.0;
      const pullZ = isAct ? 0.5 : 0;
      const sVal = (isDim ? 0.68 : isAct ? 0.96 : 0.82) * scaleMult * (0.45 + 0.55 * bloom);

      const bx = anchor.x * bloom;
      const by = -0.35 + (anchor.y - -0.35) * bloom + (isAct ? 0.14 : 0);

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
          : k === 13 || (b === 3 && gy === 2)
          ? 2
          : k % 4 === 0
          ? 1
          : 0;

        out[idx++] = {
          x: (bx + lx) * scaleMult,
          y: (by + ly) * scaleMult,
          z: anchor.z + lz + pullZ,
          rx: 0.35 + b * 0.08 + (isAct ? 0.1 : 0),
          ry: -0.5 + b * 0.16 + (isAct ? 0.2 : 0),
          rz: 0,
          s: sVal,
          tier,
          clusterId: b,
        };
      }
    }

    while (idx < CUBE_COUNT) {
      out[idx++] = { x: 0, y: -0.35, z: -3, rx: 0, ry: 0, rz: 0, s: 0.001, tier: 0, clusterId: -1 };
    }
    return out;
  }

  if (name === "architecture") {
    // 3 monumental horizontal exploded slabs floating in clean dark space (200..202)
    const activeSlab =
      hoveredArchSlab !== null
        ? hoveredArchSlab
        : Math.min(2, Math.max(0, Math.floor(archProgress * 2.999)));
    const slabBaseY = [1.45, 0.1, -1.25];
    let idx = 0;

    for (let sIdx = 0; sIdx < 3; sIdx++) {
      const isSelected = activeSlab === sIdx;
      const yShift = sIdx < activeSlab ? 0.36 : sIdx > activeSlab ? -0.36 : 0;
      const yCenter = slabBaseY[sIdx] + yShift;
      const xPull = isSelected ? -0.25 : 0.12;
      const zPull = isSelected ? 0.45 : 0;

      for (let gx = 0; gx < 8; gx++) {
        for (let gz = 0; gz < 6; gz++) {
          const lx = (gx - 3.5) * STEP * 0.88;
          const lz = (gz - 2.5) * STEP * 0.88;
          const isRim = gx === 0 || gx === 7 || gz === 0 || gz === 5;
          const tier = isSelected ? (isRim ? 2 : 1) : (gx + gz) % 4 === 0 ? 1 : 0;

          out[idx++] = {
            x: (2.25 + xPull + lx) * scaleMult,
            y: yCenter * scaleMult,
            z: lz + zPull,
            rx: 0.42,
            ry: -0.58 + (archProgress - 0.5) * 0.22,
            rz: 0,
            s: (isSelected ? 0.94 : 0.65) * scaleMult,
            tier,
            clusterId: 200 + sIdx,
          };
        }
      }
    }

    while (idx < CUBE_COUNT) {
      out[idx++] = { x: 2.25, y: 0, z: -3, rx: 0, ry: 0, rz: 0, s: 0.001, tier: 0, clusterId: -1 };
    }
    return out;
  }

  // "void" — Cleanly dissolved out of the way (Ask-the-Graph Demo & #0000FF Climax)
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
