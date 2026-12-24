// ============================================================
// XOLEARN — Interactive Tactile 3D Diagnostic Graph Landing
// frontend/src/pages/HomePage.jsx
// ------------------------------------------------------------
// Interaktivitas penuh 3D + Simulasi Diagnostik Langsung:
// - Direct WebGL 3D hover & click (monolit Hero, gugus Radial,
//   laci lapisan 6x6x6 Pipeline, 3 lempeng Arsitektur) + cursor ripple!
// - Hero: Switcher 3 profil siswa yang membentuk ulang monolit 3D live
// - Radial: Klik gugus 3D / kartu membuka rincian konsep per pilar
// - Ledger: Filter status + tombol "Simulasikan Remediasi P1" live
// - Tanya Graf: Seluruh 8 simpul SVG bisa diklik/hover + inspektor simpul
// - Ekosistem: Klik/hover tile mengunci paket spline & telemetri modul
// ============================================================

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useNavbarControl } from "../context/NavbarContext";
import { Link, useRouter } from "../context/RouterContext";
import ExperienceCanvas from "../scene/ExperienceCanvas";
import {
  CHAPTER_NAV,
  HERO_PERSONAS,
  RADIAL_BRANCHES,
  LEDGER_ROWS,
  PIPELINE_STEPS,
  GRAPH_QUERIES,
  ASK_GRAPH_NODES,
  ASK_GRAPH_EDGES,
  ARCH_PRIMITIVES,
  PROOF_NOTES,
  CONNECTOR_TILES,
} from "../data/landingData";
import {
  PageContainer,
  PageHeader,
  PrimaryButton,
  OutlineButton,
  HAIRLINE,
  INK,
  MUTED,
  cx,
} from "../components";
import {
  IconBook,
  IconCompass,
  IconChart,
  IconUser,
  IconArrowRight,
  IconArrowLeft,
  IconChevronDown,
} from "../components/Icons";

const EASE_INERTIAL = [0.22, 1, 0.36, 1];
const CREAM_RGB = [236, 234, 228]; // #ECEAE4
const DARK_RGB = [26, 26, 25]; // #1A1A19
const BLUE_RGB = [0, 0, 255]; // #0000FF

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function mixRgb(a, b, t) {
  const c = clamp01(t);
  return `rgb(${Math.round(a[0] + (b[0] - a[0]) * c)}, ${Math.round(
    a[1] + (b[1] - a[1]) * c
  )}, ${Math.round(a[2] + (b[2] - a[2]) * c)})`;
}

function measureStage(el, vh) {
  if (!el) return { p: 0, enter: 0, leave: 0, top: 9999, bottom: 9999, scrollable: 1 };
  const rect = el.getBoundingClientRect();
  const scrollable = Math.max(1, el.offsetHeight - vh);
  return {
    p: clamp01(-rect.top / scrollable),
    enter: clamp01(1 - rect.top / Math.max(1, vh)),
    leave: clamp01(1 - rect.bottom / Math.max(1, vh)),
    top: rect.top,
    bottom: rect.bottom,
    scrollable,
  };
}

function HaloDot({ className = "", dark = false }) {
  return (
    <span className={cx("relative inline-block h-2.5 w-2.5 align-baseline", className)} aria-hidden="true">
      <span
        className={cx(
          "halo-pulse pointer-events-none absolute left-1/2 top-1/2 h-6 w-6 rounded-full border",
          dark ? "border-[#7B8BFF]" : "border-brand"
        )}
      />
      <span
        className={cx(
          "block h-full w-full rounded-full",
          dark ? "bg-[#7B8BFF]" : "bg-brand"
        )}
      />
    </span>
  );
}

const FALLBACK_RADIAL_HUB = { xPct: 50, yPct: 56 };
const FALLBACK_RADIAL_BRANCHES = [
  { id: 0, xPct: 19, yPct: 57 },
  { id: 1, xPct: 27, yPct: 67 },
  { id: 2, xPct: 41, yPct: 72 },
  { id: 3, xPct: 59, yPct: 72 },
  { id: 4, xPct: 73, yPct: 67 },
  { id: 5, xPct: 81, yPct: 57 },
];
const FALLBACK_HERO_ANCHORS = [
  { id: 0, xPct: 45, yPct: 54 },
  { id: 1, xPct: 64, yPct: 51 },
  { id: 2, xPct: 83, yPct: 54 },
];

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const { isDark } = useTheme();
  const { navigate } = useRouter();
  const { setNavbarState, resetNavbarState } = useNavbarControl();

  const isAdmin = Array.isArray(user?.roles) && user.roles.includes("ADMIN");

  // Active chapter & theme flags
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [isDarkStage, setIsDarkStage] = useState(isDark);
  const [isClimaxStage, setIsClimaxStage] = useState(false);

  // Rich interactive states (synced between DOM controls AND direct WebGL 3D raycasting!)
  const [heroPersona, setHeroPersona] = useState(0);
  const [hoveredCluster, setHoveredCluster] = useState(null);
  const [selectedBranch, setSelectedBranch] = useState(3); // Default highlight: Scope & Closure P1
  const [hoveredBranch, setHoveredBranch] = useState(null);

  // Ledger live filter & remediation simulation
  const [ledgerFilter, setLedgerFilter] = useState("all"); // "all" | "gap" | "ok"
  const [simulateRemediated, setSimulateRemediated] = useState(false);
  const [expandedRow, setExpandedRow] = useState("scope");

  // Pipeline 5-stage + direct 3D drawer hover
  const [pipelineStep, setPipelineStep] = useState(0);
  const [hoveredPipeLayer, setHoveredPipeLayer] = useState(null);

  // Ask-the-Graph interactive nodes, citations & streaming
  const [selectedQueryId, setSelectedQueryId] = useState(GRAPH_QUERIES[0].id);
  const [inspectedNodeId, setInspectedNodeId] = useState("scope");
  const [streamedAnswer, setStreamedAnswer] = useState(GRAPH_QUERIES[0].answer);

  // Dark Architecture 3 slabs + direct 3D slab hover
  const [archPrimitive, setArchPrimitive] = useState(0);
  const [hoveredArchSlab, setHoveredArchSlab] = useState(null);
  const [proofIdx, setProofIdx] = useState(0);

  // Ecosystem 8 tiles lock + hover
  const [lockedTileIndex, setLockedTileIndex] = useState(null);
  const [hoveredTileIndex, setHoveredTileIndex] = useState(null);

  const [projected, setProjected] = useState({
    hero: FALLBACK_HERO_ANCHORS,
    radialHub: FALLBACK_RADIAL_HUB,
    radial: FALLBACK_RADIAL_BRANCHES,
  });

  // High-frequency mutable scroll state read by WebGL rAF
  const scrollStateRef = useRef({
    formA: "hero",
    formB: "hero",
    blend: 0,
    heroProgress: 0,
    radialBloom: 1,
    pipelineProgress: 0,
    archProgress: 0,
    darkBlend: 0,
  });

  const shellRef = useRef(null);
  const sectionRefs = useRef({});
  const stageRefs = useRef({});
  const pipelineBarRef = useRef(null);
  const spineFillRef = useRef(null);
  const radialSplineRefs = useRef([]);
  const climaxRingRef = useRef(null);

  const registerSection = (key) => (el) => {
    sectionRefs.current[key] = el;
  };
  const registerStage = (key) => (el) => {
    stageRefs.current[key] = el;
  };

  // Direct 3D Raycast Hover & Click Handlers from ExperienceCanvas!
  const handleDirect3DHover = useCallback((cid) => {
    if (cid === null) {
      setHoveredCluster(null);
      setHoveredBranch(null);
      setHoveredPipeLayer(null);
      setHoveredArchSlab(null);
      return;
    }
    const core =
      scrollStateRef.current.blend > 0.5
        ? scrollStateRef.current.formB
        : scrollStateRef.current.formA;

    if (core === "hero" && cid >= 0 && cid <= 2) {
      setHoveredCluster(cid);
    } else if (core === "radial" && cid >= 0 && cid <= 5) {
      setHoveredBranch(cid);
    } else if (core === "pipeline" && cid >= 100 && cid <= 105) {
      const slice = cid - 100;
      setHoveredPipeLayer(slice);
      setPipelineStep(Math.min(4, Math.max(0, slice - 1)));
    } else if (core === "architecture" && cid >= 200 && cid <= 202) {
      const slab = cid - 200;
      setHoveredArchSlab(slab);
      setArchPrimitive(slab);
    }
  }, []);

  const handleDirect3DClick = useCallback((cid) => {
    const core =
      scrollStateRef.current.blend > 0.5
        ? scrollStateRef.current.formB
        : scrollStateRef.current.formA;

    if (core === "hero") {
      if (cid >= 0 && cid <= 2) {
        setHoveredCluster(cid);
      }
      // Clicking any 3D cube in Hero also cycles learner persona tactically!
      setHeroPersona((prev) => (prev + 1) % HERO_PERSONAS.length);
    } else if (core === "radial" && cid >= 0 && cid <= 5) {
      setSelectedBranch(cid);
    } else if (core === "pipeline" && cid >= 100 && cid <= 105) {
      const stepIdx = Math.min(4, Math.max(0, cid - 101));
      setPipelineStep(stepIdx);
      scrollStateRef.current.pipelineProgress = (stepIdx + 0.5) / 5;
    } else if (core === "architecture" && cid >= 200 && cid <= 202) {
      const slab = cid - 200;
      setArchPrimitive(slab);
      scrollStateRef.current.archProgress = (slab + 0.5) / 3;
    } else if (core === "connectors") {
      setLockedTileIndex((prev) => (prev === null ? 0 : (prev + 1) % CONNECTOR_TILES.length));
    }
  }, []);

  // Simulated streaming answer on query change
  const activeQuery = GRAPH_QUERIES.find((q) => q.id === selectedQueryId) || GRAPH_QUERIES[0];
  useEffect(() => {
    setInspectedNodeId(activeQuery.citations[0]?.nodeId || "scope");
    const full = activeQuery.answer;
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      setStreamedAnswer(full);
      return undefined;
    }

    let pos = 0;
    setStreamedAnswer("");
    const timer = window.setInterval(() => {
      pos += 7;
      if (pos >= full.length) {
        setStreamedAnswer(full);
        window.clearInterval(timer);
      } else {
        setStreamedAnswer(full.slice(0, pos));
      }
    }, 16);

    return () => window.clearInterval(timer);
  }, [activeQuery]);

  const scrollToSection = useCallback((key, fraction = 0) => {
    const el = sectionRefs.current[key];
    if (!el) return;
    const vh = window.innerHeight;
    const topAbs = el.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(0, el.offsetHeight - vh);
    const targetY = Math.max(0, topAbs + scrollable * fraction);
    window.scrollTo({ top: targetY, behavior: "smooth" });
  }, []);

  const handleSelectPipelineStep = useCallback(
    (idx) => {
      setPipelineStep(idx);
      setHoveredPipeLayer(null);
      scrollStateRef.current.pipelineProgress = (idx + 0.5) / PIPELINE_STEPS.length;
      if (window.innerWidth >= 1024) {
        const frac = 0.06 + ((idx + 0.35) / PIPELINE_STEPS.length) * 0.78;
        scrollToSection("pipeline", frac);
      }
    },
    [scrollToSection]
  );

  const handleSelectArchPrimitive = useCallback(
    (idx) => {
      setArchPrimitive(idx);
      setHoveredArchSlab(null);
      scrollStateRef.current.archProgress = (idx + 0.5) / ARCH_PRIMITIVES.length;
      if (window.innerWidth >= 1024) {
        const frac = 0.08 + ((idx + 0.35) / ARCH_PRIMITIVES.length) * 0.74;
        scrollToSection("architecture", frac);
      }
    },
    [scrollToSection]
  );

  // ── Continuous 60 FPS Scroll-Scrubbing Controller (Tight Transitions, Zero Blank Screens!) ──
  useEffect(() => {
    if (isAuthenticated) {
      resetNavbarState();
      return undefined;
    }

    let rafId = 0;
    let prevChapterIdx = -1;
    let prevNavTone = "";
    let prevDarkFlag = null;
    let prevClimaxFlag = null;
    let prevPipeStep = -1;
    let prevArchStep = -1;

    const setStageVisual = (key, opacity, shiftY = 0) => {
      const el = stageRefs.current[key];
      if (!el) return;
      const op = clamp01(opacity);
      el.style.opacity = op.toFixed(3);
      el.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0)`;
      el.style.pointerEvents = op < 0.15 ? "none" : "auto";
    };

    const update = () => {
      rafId = 0;
      const vh = Math.max(1, window.innerHeight);
      const isDesktop = window.innerWidth >= 1024;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const totalP = clamp01(window.scrollY / maxScroll);

      if (spineFillRef.current) {
        spineFillRef.current.style.transform = `scaleY(${Math.max(0.02, totalP).toFixed(4)})`;
      }

      const sHero = measureStage(sectionRefs.current.hero, vh);
      const sRadial = measureStage(sectionRefs.current.radial, vh);
      const sLedger = measureStage(sectionRefs.current.ledger, vh);
      const sPipe = measureStage(sectionRefs.current.pipeline, vh);
      const sAsk = measureStage(sectionRefs.current.ask, vh);
      const sArch = measureStage(sectionRefs.current.architecture, vh);
      const sProof = measureStage(sectionRefs.current.proof, vh);
      const sConn = measureStage(sectionRefs.current.connectors, vh);
      const sClimax = measureStage(sectionRefs.current.climax, vh);

      // Continuous RGB Theme Interpolation
      const darkBlend = isDark ? 1 : clamp01((sArch.enter - 0.18) / 0.42);
      const blueBlend = clamp01((sClimax.enter - 0.18) / 0.5);

      if (shellRef.current) {
        if (blueBlend > 0.005) {
          shellRef.current.style.backgroundColor = mixRgb(DARK_RGB, BLUE_RGB, blueBlend);
        } else {
          shellRef.current.style.backgroundColor = mixRgb(CREAM_RGB, DARK_RGB, darkBlend);
        }
      }

      const darkActive = isDark || darkBlend > 0.5;
      const climaxActive = blueBlend > 0.55;
      if (darkActive !== prevDarkFlag) {
        prevDarkFlag = darkActive;
        setIsDarkStage(darkActive);
      }
      if (climaxActive !== prevClimaxFlag) {
        prevClimaxFlag = climaxActive;
        setIsClimaxStage(climaxActive);
      }

      const navTone = climaxActive ? "blue" : darkActive ? "dark" : "auto";
      if (navTone !== prevNavTone) {
        prevNavTone = navTone;
        setNavbarState({ hidden: false, tone: navTone });
      }

      if (climaxRingRef.current) {
        const ringScale = 0.88 + sClimax.enter * 0.16;
        climaxRingRef.current.style.transform = `translate(-50%, -50%) scale(${ringScale.toFixed(3)})`;
      }

      const chapterChecks = [
        sHero.top,
        sRadial.top,
        sLedger.top,
        sPipe.top,
        sAsk.top,
        sArch.top,
        sConn.top,
        sClimax.top,
      ];
      let chIdx = 0;
      for (let i = 0; i < chapterChecks.length; i++) {
        if (chapterChecks[i] <= vh * 0.48) chIdx = i;
      }
      if (chIdx !== prevChapterIdx) {
        prevChapterIdx = chIdx;
        setActiveChapterIdx(chIdx);
      }

      const st = scrollStateRef.current;
      st.darkBlend = darkBlend;

      if (!isDesktop) {
        ["hero", "radial", "pipeline", "architecture", "connectors"].forEach((k) =>
          setStageVisual(k, 1, 0)
        );
        const mobileMap = [
          "hero",
          "radial",
          "void",
          "pipeline",
          "void",
          "architecture",
          "connectors",
          "void",
        ];
        st.formA = mobileMap[chIdx] || "void";
        st.formB = st.formA;
        st.blend = 0;
        st.heroProgress = 0;
        st.radialBloom = 1;
        return;
      }

      // ── Tighter Desktop Pinned Choreography (Zero Dead/Blank Screens!) ──
      const heroOp = sHero.p < 0.68 ? 1 : 1 - clamp01((sHero.p - 0.68) / 0.28);
      const heroShift = sHero.p < 0.68 ? 0 : -22 * clamp01((sHero.p - 0.68) / 0.28);
      setStageVisual("hero", heroOp, heroShift);

      const radialIn = clamp01((sRadial.enter - 0.62) / 0.36);
      const radialOut = 1 - clamp01((sRadial.p - 0.80) / 0.18);
      const radialOp = sRadial.enter < 1 ? radialIn : radialOut;
      const radialShift = sRadial.enter < 1 ? (1 - radialIn) * 18 : -18 * (1 - radialOut);
      setStageVisual("radial", radialOp, radialShift);

      const radialBloom = sRadial.enter < 0.82 ? 0.15 : clamp01(0.15 + (sRadial.p / 0.24) * 0.85);
      radialSplineRefs.current.forEach((pathEl) => {
        if (!pathEl) return;
        const len = pathEl.getTotalLength ? pathEl.getTotalLength() : 420;
        pathEl.style.strokeDasharray = `${len}`;
        pathEl.style.strokeDashoffset = `${(len * (1 - radialBloom)).toFixed(1)}`;
      });

      const pipeIn = clamp01((sPipe.enter - 0.60) / 0.38);
      const pipeOut = 1 - clamp01((sPipe.p - 0.86) / 0.13);
      const pipeOp = sPipe.enter < 1 ? pipeIn : pipeOut;
      const pipeShift = sPipe.enter < 1 ? (1 - pipeIn) * 18 : -18 * (1 - pipeOut);
      setStageVisual("pipeline", pipeOp, pipeShift);

      const pipeNorm = clamp01((sPipe.p - 0.04) / 0.80);
      st.pipelineProgress = pipeNorm;
      if (pipelineBarRef.current) {
        pipelineBarRef.current.style.transform = `scaleX(${Math.max(0.05, pipeNorm).toFixed(4)})`;
      }
      if (sPipe.enter >= 0.85 && sPipe.leave < 0.5) {
        const nextPipeStep = Math.min(PIPELINE_STEPS.length - 1, Math.floor(pipeNorm * PIPELINE_STEPS.length));
        if (nextPipeStep !== prevPipeStep) {
          prevPipeStep = nextPipeStep;
          setPipelineStep(nextPipeStep);
        }
      }

      const archIn = clamp01((sArch.enter - 0.62) / 0.36);
      const archOut = 1 - clamp01((sArch.p - 0.85) / 0.13);
      const archOp = sArch.enter < 1 ? archIn : archOut;
      const archShift = sArch.enter < 1 ? (1 - archIn) * 18 : -18 * (1 - archOut);
      setStageVisual("architecture", archOp, archShift);

      const archNorm = clamp01((sArch.p - 0.05) / 0.78);
      st.archProgress = archNorm;
      if (sArch.enter >= 0.85 && sArch.leave < 0.5) {
        const nextArchStep = Math.min(ARCH_PRIMITIVES.length - 1, Math.floor(archNorm * ARCH_PRIMITIVES.length));
        if (nextArchStep !== prevArchStep) {
          prevArchStep = nextArchStep;
          setArchPrimitive(nextArchStep);
        }
      }

      const connIn = clamp01((sConn.enter - 0.58) / 0.40);
      const connOut = 1 - clamp01((sConn.p - 0.82) / 0.16);
      const connOp = sConn.enter < 1 ? connIn : connOut;
      const connShift = sConn.enter < 1 ? (1 - connIn) * 16 : -16 * (1 - connOut);
      setStageVisual("connectors", connOp, connShift);

      // ── Continuous 3D Timeline Mapping (Perimeter Frame in Ledger/Ask so 3D stays tactile!) ──
      st.heroProgress = sHero.p;
      st.radialBloom = radialBloom;

      if (sHero.leave < 0.98) {
        if (sHero.p < 0.62) {
          st.formA = "hero";
          st.formB = "hero";
          st.blend = 0;
        } else {
          st.formA = "hero";
          st.formB = "radial";
          st.radialBloom = 0.15;
          st.blend = clamp01((sHero.p - 0.62) / 0.36);
        }
      } else if (sRadial.leave < 0.98) {
        if (sRadial.p < 0.78) {
          st.formA = "radial";
          st.formB = "radial";
          st.blend = 0;
        } else {
          st.formA = "radial";
          st.formB = "void";
          st.blend = clamp01((sRadial.p - 0.78) / 0.20);
        }
      } else if (sPipe.enter < 0.48) {
        st.formA = "void";
        st.formB = "void";
        st.blend = 0;
      } else if (sPipe.leave < 0.98) {
        if (sPipe.enter < 1) {
          st.formA = "void";
          st.formB = "pipeline";
          st.blend = clamp01((sPipe.enter - 0.48) / 0.52);
        } else if (sPipe.p < 0.84) {
          st.formA = "pipeline";
          st.formB = "pipeline";
          st.blend = 0;
        } else {
          st.formA = "pipeline";
          st.formB = "void";
          st.blend = clamp01((sPipe.p - 0.84) / 0.15);
        }
      } else if (sArch.enter < 0.54) {
        st.formA = "void";
        st.formB = "void";
        st.blend = 0;
      } else if (sArch.leave < 0.98) {
        if (sArch.enter < 1) {
          st.formA = "void";
          st.formB = "architecture";
          st.blend = clamp01((sArch.enter - 0.54) / 0.46);
        } else if (sArch.p < 0.84) {
          st.formA = "architecture";
          st.formB = "architecture";
          st.blend = 0;
        } else {
          st.formA = "architecture";
          st.formB = "void";
          st.blend = clamp01((sArch.p - 0.84) / 0.15);
        }
      } else if (sConn.enter < 0.48) {
        st.formA = "void";
        st.formB = "void";
        st.blend = 0;
      } else if (sConn.leave < 0.98) {
        if (sConn.enter < 1) {
          st.formA = "void";
          st.formB = "connectors";
          st.blend = clamp01((sConn.enter - 0.48) / 0.52);
        } else if (sConn.p < 0.82) {
          st.formA = "connectors";
          st.formB = "connectors";
          st.blend = 0;
        } else {
          st.formA = "connectors";
          st.formB = "void";
          st.blend = clamp01((sConn.p - 0.82) / 0.16);
        }
      } else {
        st.formA = "void";
        st.formB = "void";
        st.blend = 0;
      }
      void sProof;
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      resetNavbarState();
    };
  }, [isAuthenticated, isDark, setNavbarState, resetNavbarState]);

  // ── Authenticated Quick-Access Home ──
  if (isAuthenticated) {
    const quickLinks = isAdmin
      ? [
          {
            idx: "01",
            to: "/admin",
            title: "Panel Admin",
            desc: "Ringkasan statistik sistem dan pintasan pengelolaan platform.",
            icon: <IconChart size={18} />,
          },
          {
            idx: "02",
            to: "/admin/assessments",
            title: "Kelola Asesmen & Bank Soal",
            desc: "Atur instrumen evaluasi, konsep terkait, dan kualitas butir soal.",
            icon: <IconBook size={18} />,
          },
          {
            idx: "03",
            to: "/dashboard",
            title: "Analitik Siswa",
            desc: "Pantau penguasaan konsep, kesenjangan, dan rekomendasi tiap siswa.",
            icon: <IconCompass size={18} />,
          },
          {
            idx: "04",
            to: "/admin/users",
            title: "Kelola Pengguna",
            desc: "Atur akun, status aktif, peran, serta reset kata sandi pengguna.",
            icon: <IconUser size={18} />,
          },
        ]
      : [
          {
            idx: "01",
            to: "/assessments",
            title: "Asesmen Diagnostik",
            desc: "Kerjakan soal dan kumpulkan bukti penguasaan konsep.",
            icon: <IconBook size={18} />,
          },
          {
            idx: "02",
            to: "/learning-path",
            title: "Peta Pembelajaran",
            desc: "Lihat status kompetensi kurikulum dan prasyarat materi.",
            icon: <IconCompass size={18} />,
          },
          {
            idx: "03",
            to: "/progress",
            title: "Progres & Riwayat",
            desc: "Telusuri pertumbuhan penguasaan materi dan histori sesi.",
            icon: <IconChart size={18} />,
          },
          {
            idx: "04",
            to: "/profile",
            title: "Profil Saya",
            desc: "Kelola identitas akun dan preferensi pembelajaran.",
            icon: <IconUser size={18} />,
          },
        ];

    return (
      <PageContainer maxWidth="normal">
        <PageHeader
          badge={isAdmin ? "Ruang Pengelola" : `Selamat datang kembali, ${user?.name || "Peserta"}`}
          title="Navigasi Presisi untuk Penguasaan Konsep Belajar"
          description="Lanjutkan asesmen, tinjau peta prasyarat, atau pantau pertumbuhan penguasaan konsep berdasarkan bukti jawaban aktual."
          actions={
            isAdmin ? (
              <PrimaryButton
                size="lg"
                onClick={() => navigate("/admin/assessments")}
                iconRight={<IconArrowRight size={16} />}
              >
                Kelola Konten &amp; Bank Soal
              </PrimaryButton>
            ) : (
              <>
                <PrimaryButton
                  size="lg"
                  onClick={() => navigate("/assessments")}
                  iconRight={<IconArrowRight size={16} />}
                >
                  Mulai Asesmen
                </PrimaryButton>
                <OutlineButton
                  size="lg"
                  onClick={() => navigate("/dashboard")}
                  icon={<IconChart size={16} />}
                >
                  Dashboard Analitik
                </OutlineButton>
              </>
            )
          }
        />

        <section className="mt-10">
          <div className={cx("flex items-baseline justify-between border-b pb-3.5", HAIRLINE)}>
            <h2 className={cx("font-display text-[20px] font-medium", INK)}>Akses Cepat</h2>
            <span className={cx("font-mono text-[12px]", MUTED)}>04 modul</span>
          </div>
          <div className={cx("corner-ticks grid grid-cols-1 border-b border-l sm:grid-cols-2", HAIRLINE)}>
            {quickLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={cx(
                  "group flex min-h-[132px] flex-col justify-between gap-4 border-r border-t bg-cell p-6 transition-colors hover:bg-surface dark:bg-cell-dark dark:hover:bg-surface-dark",
                  HAIRLINE
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[12px] font-semibold text-accent">{item.idx}</span>
                  <span className={cx("transition-colors group-hover:text-accent", MUTED)}>
                    {item.icon}
                  </span>
                </div>
                <div>
                  <strong className={cx("flex items-center justify-between gap-2 font-display text-[17px] font-medium", INK)}>
                    <span>{item.title}</span>
                    <IconArrowRight size={15} className="icon-go-right shrink-0 text-accent" />
                  </strong>
                  <p className={cx("mt-1.5 text-[13.5px] leading-relaxed", MUTED)}>{item.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </PageContainer>
    );
  }

  // ── Derived Interactive View Data ──
  const activePersona = HERO_PERSONAS[heroPersona] || HERO_PERSONAS[0];
  const activeRadialIdx = hoveredBranch !== null ? hoveredBranch : selectedBranch;
  const activeRadialData =
    activeRadialIdx !== null ? RADIAL_BRANCHES[activeRadialIdx] : RADIAL_BRANCHES[3];

  const filteredLedgerRows = LEDGER_ROWS.filter((r) => {
    if (ledgerFilter === "gap") return r.isGap && !simulateRemediated;
    if (ledgerFilter === "ok") return !r.isGap || simulateRemediated;
    return true;
  });

  const currentPipeline = PIPELINE_STEPS[pipelineStep] || PIPELINE_STEPS[0];
  const currentProof = PROOF_NOTES[proofIdx] || PROOF_NOTES[0];
  const nodeById = Object.fromEntries(ASK_GRAPH_NODES.map((n) => [n.id, n]));
  const inspectedNode = nodeById[inspectedNodeId] || ASK_GRAPH_NODES[3];

  const activeTileIdx = hoveredTileIndex !== null ? hoveredTileIndex : lockedTileIndex;
  const activeTileData = activeTileIdx !== null ? CONNECTOR_TILES[activeTileIdx] : null;

  const radialHub = projected.radialHub || FALLBACK_RADIAL_HUB;
  const radialPts =
    projected.radial?.length === 6 ? projected.radial : FALLBACK_RADIAL_BRANCHES;
  const heroPts =
    projected.hero?.length === 3 ? projected.hero : FALLBACK_HERO_ANCHORS;

  const vhSafe = typeof window !== "undefined" ? Math.max(600, window.innerHeight) : 900;
  const toStageYPct = (viewportYPct) => {
    const px = (viewportYPct / 100) * vhSafe - 58;
    return clamp01(px / Math.max(1, vhSafe - 58)) * 100;
  };

  const textToneClass = isClimaxStage
    ? "text-white"
    : isDarkStage
    ? "text-[#ECEAE4]"
    : "text-[#141413]";

  return (
    <div
      ref={shellRef}
      className={cx("relative w-full", textToneClass)}
      style={{
        backgroundColor: isDark ? "#1A1A19" : "#ECEAE4",
      }}
    >
      {/* SINGLE PERSISTENT INTERACTIVE WEBGL 3D CANVAS (Raycaster + Cursor Ripple!) */}
      <ExperienceCanvas
        scrollStateRef={scrollStateRef}
        isDarkTheme={isDark}
        heroPersona={heroPersona}
        hoveredCluster={hoveredCluster}
        selectedBranch={selectedBranch}
        hoveredBranch={hoveredBranch}
        hoveredPipeLayer={hoveredPipeLayer}
        hoveredArchSlab={hoveredArchSlab}
        hoveredTileIndex={activeTileIdx}
        onProjectedAnchors={setProjected}
        onDirect3DHover={handleDirect3DHover}
        onDirect3DClick={handleDirect3DClick}
      />

      {/* RIGHT-EDGE CONTINUOUS NARRATIVE SCROLL SPINE */}
      <nav
        aria-label="Navigasi babak cerita"
        className="fixed right-3 top-1/2 z-[15] hidden -translate-y-1/2 flex-col items-end gap-2.5 xl:flex 2xl:right-5"
      >
        <div
          className={cx(
            "hidden font-mono text-[10px] uppercase tracking-[0.1em] transition-colors 2xl:block",
            isClimaxStage
              ? "text-white/85"
              : isDarkStage
              ? "text-[#A39F96]"
              : "text-[#63615C]"
          )}
        >
          {CHAPTER_NAV[activeChapterIdx]?.num} · {CHAPTER_NAV[activeChapterIdx]?.label}
        </div>
        <div className="relative flex flex-col items-center gap-2.5 py-1">
          <div
            className={cx(
              "pointer-events-none absolute bottom-1 top-1 w-px",
              isClimaxStage ? "bg-white/25" : isDarkStage ? "bg-white/15" : "bg-black/12"
            )}
            aria-hidden="true"
          >
            <div
              ref={spineFillRef}
              className={cx(
                "h-full w-full origin-top",
                isClimaxStage ? "bg-white" : isDarkStage ? "bg-[#7B8BFF]" : "bg-brand"
              )}
              style={{ transform: "scaleY(0.02)" }}
            />
          </div>

          {CHAPTER_NAV.map((ch, idx) => {
            const active = idx === activeChapterIdx;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => scrollToSection(ch.id, idx === 3 || idx === 5 ? 0.08 : 0.12)}
                title={`${ch.num} ${ch.label}`}
                aria-label={`Lompat ke babak ${ch.num}: ${ch.label}`}
                aria-current={active ? "step" : undefined}
                className="group relative flex h-4 w-4 items-center justify-center"
              >
                <span
                  className={cx(
                    "block rounded-full transition-all duration-200",
                    active
                      ? isClimaxStage
                        ? "h-2.5 w-2.5 bg-white ring-4 ring-white/25"
                        : isDarkStage
                        ? "h-2.5 w-2.5 bg-[#7B8BFF] ring-4 ring-[#7B8BFF]/25"
                        : "h-2.5 w-2.5 bg-brand ring-4 ring-brand/20"
                      : isClimaxStage
                      ? "h-1.5 w-1.5 bg-white/45 group-hover:bg-white"
                      : isDarkStage
                      ? "h-1.5 w-1.5 bg-white/30 group-hover:bg-white/80"
                      : "h-1.5 w-1.5 bg-black/25 group-hover:bg-brand"
                  )}
                />
              </button>
            );
          })}
        </div>
      </nav>

      {/* DOM Content Layer */}
      <div className="relative z-[2]">
        {/* ════════════════════════════════════════════════════════
            CHAPTER 1 — HERO: LIVE PERSONA SWITCHER + INTERACTIVE 3D CUBES
            ════════════════════════════════════════════════════════ */}
        <section ref={registerSection("hero")} className="relative lg:h-[146vh]">
          <div
            ref={registerStage("hero")}
            className="mx-auto flex min-h-[calc(100dvh-58px)] max-w-[1280px] flex-col justify-between px-5 pt-7 pb-7 will-change-transform md:px-8 md:pt-10 md:pb-8 lg:sticky lg:top-[58px] lg:h-[calc(100dvh-58px)] xl:px-10"
          >
            {/* Projected 3D->2D Floating Tooltip on direct 3D or card hover */}
            <AnimatePresence>
              {hoveredCluster !== null && heroPts[hoveredCluster] && (
                <motion.div
                  key={`${heroPersona}-${hoveredCluster}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.16, ease: EASE_INERTIAL }}
                  className="pointer-events-none fixed z-[8] hidden -translate-x-1/2 -translate-y-full lg:flex lg:flex-col lg:items-center"
                  style={{
                    left: `${heroPts[hoveredCluster].xPct}%`,
                    top: `${Math.max(22, heroPts[hoveredCluster].yPct - 11)}%`,
                  }}
                >
                  <div className="border border-brand bg-white/95 px-3 py-1.5 font-mono text-[10.5px] font-semibold tracking-[0.06em] text-[#141413] shadow-sm">
                    {activePersona.clusters[hoveredCluster].tooltip}
                  </div>
                  <span className="h-4 w-px bg-brand" />
                  <span className="h-2 w-2 rounded-full bg-brand" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Staircase Headline + Top-Right Blue-Rule Callout */}
            <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[1.35fr_0.65fr]">
              <h1 className="font-display text-[clamp(2.45rem,5.2vw,4.75rem)] font-medium leading-[0.95] tracking-[-0.04em]">
                <motion.span
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, ease: EASE_INERTIAL }}
                  className="block"
                >
                  Buat
                </motion.span>
                <motion.span
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.06, ease: EASE_INERTIAL }}
                  className="block md:pl-[10%]"
                >
                  data pemahaman
                </motion.span>
                <motion.span
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.12, ease: EASE_INERTIAL }}
                  className="block md:pl-[4%]"
                >
                  mudah dibaca
                  <HaloDot className="ml-2 mb-1" dark={isDarkStage} />
                </motion.span>
              </h1>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.18, ease: EASE_INERTIAL }}
                className={cx(
                  "flex flex-col gap-4 border-l-2 pl-5 lg:mt-2",
                  isDarkStage ? "border-[#7B8BFF]" : "border-brand"
                )}
              >
                <p className="text-[15.5px] font-medium leading-[1.5]">
                  Lihat konsep mana yang sudah kokoh dan mana yang rapuh — ditelusuri dari setiap jawaban sampai ke akar prasyaratnya.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <PrimaryButton
                    size="md"
                    onClick={() => navigate("/register")}
                    iconRight={<IconArrowRight size={15} />}
                  >
                    Mulai sekarang
                  </PrimaryButton>
                  <OutlineButton size="md" onClick={() => navigate("/login")}>
                    Masuk
                  </OutlineButton>
                </div>
              </motion.div>
            </div>

            {/* Interactive Persona Simulator + 3-Cluster Live Strip */}
            <div className="my-6 flex flex-1 flex-col justify-end gap-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 lg:ml-auto lg:w-[68%]">
                <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Simulasi profil siswa">
                  {HERO_PERSONAS.map((p) => {
                    const active = heroPersona === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setHeroPersona(p.id)}
                        className={cx(
                          "border px-2.5 py-1 font-mono text-[10.5px] font-semibold transition-colors",
                          active
                            ? isDarkStage
                              ? "border-[#7B8BFF] bg-[#7B8BFF] text-[#141413]"
                              : "border-brand bg-brand text-white"
                            : isDarkStage
                            ? "border-white/15 bg-[#1A1A19]/80 text-[#A39F96] hover:border-white/35"
                            : "border-black/15 bg-[#F6F4EF]/85 text-[#63615C] hover:border-black/35"
                        )}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>
                <span className="hidden items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] opacity-65 sm:inline-flex">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand" />
                  Sentuh / klik kubus 3D
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:ml-auto lg:w-[68%]">
                {activePersona.clusters.map((cl) => {
                  const isHov = hoveredCluster === cl.id;
                  return (
                    <button
                      key={cl.id}
                      type="button"
                      onMouseEnter={() => setHoveredCluster(cl.id)}
                      onMouseLeave={() => setHoveredCluster(null)}
                      onFocus={() => setHoveredCluster(cl.id)}
                      onBlur={() => setHoveredCluster(null)}
                      onClick={() => setHeroPersona((prev) => (prev + 1) % HERO_PERSONAS.length)}
                      className={cx(
                        "flex flex-col items-start gap-1 border px-3.5 py-2.5 text-left transition-all duration-200",
                        isHov
                          ? isDarkStage
                            ? "-translate-y-0.5 border-[#7B8BFF] bg-[#242422]/95"
                            : "-translate-y-0.5 border-brand bg-white/95 shadow-sm"
                          : isDarkStage
                          ? "border-white/15 bg-[#1A1A19]/78 hover:border-white/30"
                          : "border-black/12 bg-[#ECEAE4]/82 hover:border-black/28"
                      )}
                    >
                      <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.08em] opacity-70">
                        <span
                          className={cx(
                            "h-1.5 w-1.5 rounded-full",
                            isHov ? (isDarkStage ? "bg-[#7B8BFF]" : "bg-brand") : "bg-current"
                          )}
                        />
                        {cl.code}
                      </span>
                      <span className="font-display text-[14px] font-medium">{cl.label}</span>
                      <span className="font-mono text-[11px] font-semibold tabular-nums text-accent">
                        {cl.metric}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Safe-Margin Framing Labels (strictly single row on desktop) */}
            <div
              className={cx(
                "flex flex-wrap items-center justify-between gap-4 border-t pt-3.5 font-mono text-[11px] uppercase tracking-[0.08em]",
                isDarkStage ? "border-white/12 text-[#A39F96]" : "border-black/12 text-[#63615C]"
              )}
            >
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
                IN / 320+ BUTIR SOAL &amp; BUKTI JAWABAN
              </span>
              <span className="inline-flex items-center gap-2">
                OUT / 56 KONSEP &amp; AKAR PRASYARAT
                <span className="h-1.5 w-1.5 bg-brand" aria-hidden="true" />
              </span>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════
            CHAPTER 2 — RADIAL 6 PILLARS + INTERACTIVE CONCEPT INSPECTOR
            ════════════════════════════════════════════════════════ */}
        <section ref={registerSection("radial")} className="relative lg:h-[162vh]">
          <div
            ref={registerStage("radial")}
            className="relative mx-auto flex min-h-[85vh] max-w-[1280px] flex-col justify-between px-5 py-12 will-change-transform md:px-8 lg:sticky lg:top-[58px] lg:h-[calc(100dvh-58px)] lg:py-9 xl:px-10"
          >
            {/* 6 Live Curved Blue SVG Splines + Animated Data Pulses */}
            <svg
              viewBox="0 0 1000 600"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
              aria-hidden="true"
            >
              {radialPts.map((pt, i) => {
                const hx = radialHub.xPct * 10;
                const hy = toStageYPct(radialHub.yPct) * 6;
                const tx = pt.xPct * 10;
                const ty = toStageYPct(pt.yPct) * 6;
                const ctrlX = hx + (tx - hx) * 0.45;
                const ctrlY = Math.min(hy, ty) - 22;
                const d = `M ${hx} ${hy} Q ${ctrlX} ${ctrlY}, ${tx} ${ty}`;
                const active = activeRadialIdx === i;
                const dim = hoveredBranch !== null && hoveredBranch !== i;

                return (
                  <g key={i} style={{ opacity: dim ? 0.2 : 1, transition: "opacity 220ms ease" }}>
                    <path
                      ref={(el) => {
                        radialSplineRefs.current[i] = el;
                      }}
                      id={`radial-spline-${i}`}
                      d={d}
                      fill="none"
                      stroke={
                        active
                          ? isDarkStage
                            ? "#7B8BFF"
                            : "#0000FF"
                          : isDarkStage
                          ? "rgba(123,139,255,0.42)"
                          : "rgba(0,0,255,0.3)"
                      }
                      strokeWidth={active ? "2.5" : "1.2"}
                    />
                    <circle
                      r={active ? "4" : "2.4"}
                      fill={isDarkStage ? "#7B8BFF" : "#0000FF"}
                    >
                      <animateMotion
                        dur={active ? "1.25s" : `${2.5 + (i % 3) * 0.4}s`}
                        repeatCount="indefinite"
                        path={d}
                      />
                    </circle>
                  </g>
                );
              })}
              <circle
                cx={radialHub.xPct * 10}
                cy={toStageYPct(radialHub.yPct) * 6}
                r="5.5"
                fill={isDarkStage ? "#7B8BFF" : "#0000FF"}
              />
            </svg>

            <div className="relative z-[3] mx-auto max-w-3xl text-center">
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] opacity-65">
                02 · PEMETAAN KONSEP RADIAL · KLIK GUGUS 3D ATAU PILAR
              </span>
              <h2 className="mt-2.5 font-display text-[clamp(1.95rem,4vw,3.35rem)] font-medium leading-[1.04] tracking-[-0.03em]">
                Setiap jawaban terhubung ke{" "}
                <span className={isDarkStage ? "text-[#7B8BFF]" : "text-brand"}>
                  enam pilar kompetensi
                </span>
                .
              </h2>
            </div>

            {/* Breathing stage for 3D Radial Arc + Curved Blue Splines */}
            <div className="min-h-[190px] flex-1 md:min-h-[235px]" aria-hidden="true" />

            {/* Bottom Interactive Pillar Cards + Live Concept Breakdown Strip */}
            <div className="relative z-[3] flex flex-col gap-2.5">
              {/* Live Concept Breakdown Strip for Selected/Hovered Pillar */}
              {activeRadialData && (
                <div
                  className={cx(
                    "flex flex-wrap items-center justify-between gap-3 border px-4 py-2.5",
                    isDarkStage
                      ? "border-[#7B8BFF]/50 bg-[#242422]/95"
                      : "border-brand/40 bg-white/92"
                  )}
                >
                  <div className="flex items-center gap-2.5 font-mono text-[11.5px]">
                    <span className="h-2 w-2 rounded-full bg-brand" />
                    <span className="font-semibold">{activeRadialData.title}</span>
                    <span className="opacity-60">· Rata-rata Mastery</span>
                    <span className="font-semibold tabular-nums text-accent">
                      {activeRadialData.mastery}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {activeRadialData.concepts.map((c) => (
                      <span
                        key={c.name}
                        className={cx(
                          "inline-flex items-center gap-1.5 border px-2.5 py-0.5 font-mono text-[10.5px] tabular-nums",
                          c.state.includes("GAP")
                            ? "border-brand bg-brand text-white font-semibold"
                            : isDarkStage
                            ? "border-white/15 bg-[#1A1A19] text-[#ECEAE4]"
                            : "border-black/12 bg-[#F6F4EF] text-[#141413]"
                        )}
                      >
                        <span>{c.name}</span>
                        <span className="opacity-80">{c.pct}</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
                {RADIAL_BRANCHES.map((br) => {
                  const active = activeRadialIdx === br.id;
                  return (
                    <button
                      key={br.id}
                      type="button"
                      onClick={() => setSelectedBranch(br.id)}
                      onMouseEnter={() => setHoveredBranch(br.id)}
                      onMouseLeave={() => setHoveredBranch(null)}
                      onFocus={() => setHoveredBranch(br.id)}
                      onBlur={() => setHoveredBranch(null)}
                      className={cx(
                        "flex flex-col justify-between gap-1.5 border p-3 text-left transition-all duration-200",
                        active
                          ? isDarkStage
                            ? "-translate-y-0.5 border-[#7B8BFF] bg-[#242422]/95"
                            : "-translate-y-0.5 border-brand bg-white/95 shadow-sm"
                          : isDarkStage
                          ? "border-white/12 bg-[#1A1A19]/80 hover:border-white/30"
                          : "border-black/12 bg-[#F6F4EF]/88 hover:border-black/30"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10.5px] font-semibold tracking-[0.06em] opacity-70">
                          0{br.id + 1}
                        </span>
                        <span className="font-mono text-[11px] font-semibold tabular-nums text-accent">
                          {br.mastery}
                        </span>
                      </div>
                      <div>
                        <div className="font-mono text-[11px] font-semibold tracking-[0.04em]">
                          {br.title}
                        </div>
                        <div className="mt-0.5 text-[11.5px] opacity-70">{br.sub}</div>
                      </div>
                      <div className="border-t border-current/10 pt-1.5 font-mono text-[11px] tabular-nums opacity-80">
                        {br.metric}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════
            CHAPTER 3 — EVIDENCE LEDGER + LIVE REMEDIATION SIMULATOR
            ════════════════════════════════════════════════════════ */}
        <section
          ref={registerSection("ledger")}
          className="relative mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-24 xl:px-10"
        >
          <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] opacity-65">
                03 · REKAM BUKTI &amp; SIMULASI REMEDIASI
              </span>
              <h2 className="mt-3 font-display text-[clamp(2rem,4.2vw,3.5rem)] font-medium leading-[1.02] tracking-[-0.03em]">
                Setiap nilai punya alamat bukti
                <span className={isDarkStage ? "text-[#7B8BFF]" : "text-brand"}>.</span>
              </h2>
            </div>
            <p className="text-[15px] leading-relaxed opacity-75">
              Klik baris untuk mengaudit rekam jawaban server, atau aktifkan <strong>Simulasi Remediasi P1</strong> untuk melihat dampak perbaikan akar prasyarat ke konsep turunan.
            </p>
          </div>

          {/* Interactive Filter & Live Remediation Simulation Toolbar */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter status konsep">
              {[
                { key: "all", label: "Semua Konsep (5)" },
                { key: "gap", label: "Perlu Fokus" },
                { key: "ok", label: "Stabil / Terverifikasi" },
              ].map((f) => {
                const active = ledgerFilter === f.key;
                return (
                  <button
                    key={f.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setLedgerFilter(f.key)}
                    className={cx(
                      "border px-3 py-1.5 font-mono text-[11px] font-medium transition-colors",
                      active
                        ? isDarkStage
                          ? "border-[#7B8BFF] bg-[#7B8BFF]/15 text-[#7B8BFF]"
                          : "border-brand bg-brand/[0.08] text-brand font-semibold"
                        : isDarkStage
                        ? "border-white/15 text-[#A39F96] hover:border-white/30"
                        : "border-black/12 bg-white/60 text-[#63615C] hover:border-black/30"
                    )}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setSimulateRemediated((v) => !v)}
              aria-pressed={simulateRemediated}
              className={cx(
                "inline-flex min-h-[38px] items-center gap-2.5 border px-4 py-1.5 font-mono text-[11.5px] font-semibold transition-all",
                simulateRemediated
                  ? "border-brand bg-brand text-white shadow-sm"
                  : isDarkStage
                  ? "border-[#7B8BFF] bg-[#242422] text-[#7B8BFF] hover:bg-[#7B8BFF]/15"
                  : "border-brand bg-white text-brand hover:bg-brand/[0.06]"
              )}
            >
              <span
                className={cx(
                  "h-2 w-2 rounded-full",
                  simulateRemediated ? "bg-white" : "animate-pulse bg-brand"
                )}
              />
              {simulateRemediated
                ? "Status: Pasca-Remediasi P1 (Klik untuk Reset)"
                : "Simulasikan Remediasi P1 →"}
            </button>
          </div>

          <div
            className={cx(
              "corner-ticks mt-4 border",
              isDarkStage
                ? "border-white/15 bg-[#242422]/95"
                : "border-black/15 bg-[#F6F4EF]/95"
            )}
          >
            <div
              className={cx(
                "hidden grid-cols-[2.2fr_0.8fr_0.8fr_0.9fr_1.1fr_32px] items-center gap-4 border-b px-5 py-3 font-mono text-[11px] uppercase tracking-[0.08em] opacity-65 md:grid",
                isDarkStage ? "border-white/12" : "border-black/12"
              )}
            >
              <span>Konsep Kompetensi</span>
              <span>Mastery</span>
              <span>Bukti</span>
              <span>Keyakinan</span>
              <span>Status</span>
              <span />
            </div>

            <div className={cx("divide-y", isDarkStage ? "divide-white/12" : "divide-black/12")}>
              {filteredLedgerRows.length === 0 ? (
                <div className="px-5 py-8 text-center font-mono text-[12.5px] opacity-70">
                  Seluruh celah konsep P1 telah teratasi pada simulasi pasca-remediasi!
                </div>
              ) : (
                filteredLedgerRows.map((row) => {
                  const isOpen = expandedRow === row.id;
                  const dispScore = simulateRemediated ? row.remediatedScore : row.score;
                  const dispEv = simulateRemediated ? row.remediatedEvidence : row.evidence;
                  const dispConf = simulateRemediated ? row.remediatedConfidence : row.confidence;
                  const dispStatus = simulateRemediated ? row.remediatedStatus : row.status;
                  const dispIsGap = row.isGap && !simulateRemediated;

                  return (
                    <div key={row.id}>
                      <button
                        type="button"
                        onClick={() => setExpandedRow(isOpen ? null : row.id)}
                        aria-expanded={isOpen}
                        className={cx(
                          "grid w-full grid-cols-[1fr_auto] items-center gap-3 px-5 py-4 text-left transition-colors md:grid-cols-[2.2fr_0.8fr_0.8fr_0.9fr_1.1fr_32px]",
                          isOpen
                            ? isDarkStage
                              ? "border-l-2 border-l-[#7B8BFF] bg-[#7B8BFF]/10"
                              : "border-l-2 border-l-brand bg-brand/[0.06]"
                            : isDarkStage
                            ? "hover:bg-white/[0.03]"
                            : "hover:bg-black/[0.02]"
                        )}
                      >
                        <span className="font-display text-[15.5px] font-medium">{row.concept}</span>
                        <span
                          className={cx(
                            "font-mono text-[14px] font-semibold tabular-nums md:block",
                            simulateRemediated && row.isGap && "text-brand"
                          )}
                        >
                          {dispScore}
                        </span>
                        <span className="hidden font-mono text-[13px] tabular-nums opacity-75 md:block">
                          {dispEv}
                        </span>
                        <span className="hidden font-mono text-[13px] tabular-nums opacity-75 md:block">
                          {dispConf}
                        </span>
                        <span className="hidden md:block">
                          <span
                            className={cx(
                              "inline-block border px-2 py-0.5 font-mono text-[10.5px] font-semibold tracking-[0.04em]",
                              dispIsGap
                                ? isDarkStage
                                  ? "border-[#7B8BFF] bg-[#7B8BFF]/15 text-[#7B8BFF]"
                                  : "border-brand bg-brand/[0.08] text-brand"
                                : simulateRemediated && row.isGap
                                ? "border-brand bg-brand text-white"
                                : isDarkStage
                                ? "border-white/20 text-[#A39F96]"
                                : "border-black/15 text-[#63615C]"
                            )}
                          >
                            {dispStatus}
                          </span>
                        </span>
                        <span className="hidden justify-end md:flex">
                          <IconChevronDown
                            size={15}
                            className={cx("transition-transform duration-200", isOpen && "rotate-180")}
                          />
                        </span>
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.26, ease: EASE_INERTIAL }}
                            className="overflow-hidden"
                          >
                            <div
                              className={cx(
                                "border-t px-5 py-4",
                                isDarkStage
                                  ? "border-white/10 bg-[#1A1A19]/70"
                                  : "border-black/10 bg-white/80"
                              )}
                            >
                              <div className="mb-2.5 font-mono text-[10.5px] uppercase tracking-[0.08em] opacity-60">
                                Rekam Jawaban Asli (Server-Scored)
                              </div>
                              <div className="flex flex-col gap-2">
                                {row.records.map((rec) => {
                                  const res = simulateRemediated ? rec.remediatedResult : rec.result;
                                  return (
                                    <div
                                      key={rec.ref}
                                      className={cx(
                                        "flex flex-wrap items-center justify-between gap-3 border px-3.5 py-2.5 font-mono text-[12px]",
                                        isDarkStage ? "border-white/10" : "border-black/10"
                                      )}
                                    >
                                      <div className="flex items-center gap-3">
                                        <span className={isDarkStage ? "text-[#7B8BFF]" : "text-brand"}>
                                          {rec.ref}
                                        </span>
                                        <span className="font-sans text-[13px] font-medium">
                                          {rec.source}
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-3">
                                        <span className="border border-current/20 px-2 py-0.5 text-[10.5px] opacity-75">
                                          {rec.tag}
                                        </span>
                                        <span
                                          className={cx(
                                            "min-w-[96px] text-right font-semibold",
                                            res === "SALAH"
                                              ? isDarkStage
                                                ? "text-[#7B8BFF]"
                                                : "text-brand"
                                              : "opacity-80"
                                          )}
                                        >
                                          {res}
                                        </span>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════
            CHAPTER 4 — 5-STAGE PIPELINE + DIRECT 3D DRAWER SLICING
            ════════════════════════════════════════════════════════ */}
        <section ref={registerSection("pipeline")} className="relative lg:h-[225vh]">
          <div
            ref={registerStage("pipeline")}
            className="mx-auto flex min-h-[82vh] max-w-[1280px] flex-col justify-between px-5 py-14 will-change-transform md:px-8 lg:sticky lg:top-[58px] lg:h-[calc(100dvh-58px)] lg:py-11 xl:px-10"
          >
            <div className="grid flex-1 grid-cols-1 items-center gap-8 lg:grid-cols-2">
              <div className="hidden min-h-[340px] lg:block" aria-hidden="true" />

              <div className="flex flex-col gap-5">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.08em] opacity-65">
                    04 · SIKLUS 5 TAHAP · GESER KURSOR DI KUBUS 3D ATAU SCROLL
                  </span>
                  <h2 className="mt-3 font-display text-[clamp(2rem,4vw,3.35rem)] font-medium leading-[1.02] tracking-[-0.03em]">
                    Xolearn mulai saat nilai akhir berhenti
                    <span className={isDarkStage ? "text-[#7B8BFF]" : "text-brand"}>.</span>
                  </h2>
                </div>

                <div
                  className={cx(
                    "corner-ticks flex min-h-[220px] flex-col justify-between border p-6",
                    isDarkStage
                      ? "border-white/15 bg-[#242422]/92"
                      : "border-black/15 bg-[#F6F4EF]/94"
                  )}
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentPipeline.key}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: EASE_INERTIAL }}
                    >
                      <div className="flex items-center justify-between font-mono text-[12px]">
                        <span className={isDarkStage ? "font-semibold text-[#7B8BFF]" : "font-semibold text-brand"}>
                          TAHAP {currentPipeline.step} / 05
                        </span>
                        <span className="uppercase tracking-[0.06em] opacity-60">
                          {currentPipeline.label}
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-[22px] font-medium leading-snug">
                        {currentPipeline.title}
                      </h3>
                      <p className="mt-2.5 text-[14.5px] leading-relaxed opacity-75">
                        {currentPipeline.desc}
                      </p>
                    </motion.div>
                  </AnimatePresence>

                  {/* Quick step prev/next interactive buttons */}
                  <div className="mt-5 flex items-center justify-between border-t border-current/10 pt-3">
                    <span className="font-mono text-[10.5px] opacity-60">
                      Sentuh lapisan kubus di kiri untuk menarik laci tahap
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          handleSelectPipelineStep(
                            (pipelineStep - 1 + PIPELINE_STEPS.length) % PIPELINE_STEPS.length
                          )
                        }
                        aria-label="Tahap sebelumnya"
                        className="inline-flex h-8 w-8 items-center justify-center border border-current/20 transition-colors hover:border-brand hover:text-brand"
                      >
                        <IconArrowLeft size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleSelectPipelineStep((pipelineStep + 1) % PIPELINE_STEPS.length)
                        }
                        aria-label="Tahap berikutnya"
                        className="inline-flex h-8 w-8 items-center justify-center border border-current/20 transition-colors hover:border-brand hover:text-brand"
                      >
                        <IconArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 5-Stage Continuous Scroll-Filled Horizontal Blue Rail */}
            <div className="mt-6">
              <div className={cx("relative h-[2px] w-full", isDarkStage ? "bg-white/15" : "bg-black/12")}>
                <div
                  ref={pipelineBarRef}
                  className={cx("h-full w-full origin-left", isDarkStage ? "bg-[#7B8BFF]" : "bg-brand")}
                  style={{ transform: `scaleX(${((pipelineStep + 1) / PIPELINE_STEPS.length).toFixed(3)})` }}
                />
              </div>

              <div
                className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5"
                role="tablist"
                aria-label="Tahapan siklus diagnostik"
              >
                {PIPELINE_STEPS.map((st, idx) => {
                  const isActive = idx === pipelineStep;
                  const isDone = idx <= pipelineStep;
                  return (
                    <button
                      key={st.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onMouseEnter={() => {
                        setPipelineStep(idx);
                        setHoveredPipeLayer(idx + 1);
                      }}
                      onMouseLeave={() => setHoveredPipeLayer(null)}
                      onClick={() => handleSelectPipelineStep(idx)}
                      className="flex min-h-[44px] flex-col items-start gap-1.5 py-1 text-left"
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={cx(
                            "h-2 w-2 rounded-full transition-transform",
                            isDone
                              ? isDarkStage
                                ? "bg-[#7B8BFF]"
                                : "bg-brand"
                              : "bg-current opacity-25",
                            isActive && "scale-125"
                          )}
                        />
                        <span className="font-mono text-[11px] tabular-nums opacity-65">
                          {st.step}
                        </span>
                      </span>
                      <span className={cx("text-[14px] font-medium", isActive ? "opacity-100" : "opacity-60")}>
                        {st.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════
            CHAPTER 5 — "TANYA GRAF KONSEP" (8 Clickable SVG Nodes + Inspector)
            ════════════════════════════════════════════════════════ */}
        <section
          ref={registerSection("ask")}
          className="relative mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-24 xl:px-10"
        >
          <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] opacity-65">
                05 · SIMULASI PENELUSURAN GRAF INTERAKTIF
              </span>
              <h2 className="mt-3 font-display text-[clamp(2rem,4.2vw,3.5rem)] font-medium leading-[1.02] tracking-[-0.03em]">
                Tanya graf konsep
                <span className={isDarkStage ? "text-[#7B8BFF]" : "text-brand"}>.</span>
              </h2>
            </div>
            <p className="text-[15px] leading-relaxed opacity-75">
              Pilih skenario di kiri, atau <strong>klik langsung simpul mana pun di dalam graf</strong> sebelah kanan untuk menginspeksi bukti dan keterhubungannya.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-[0.95fr_1.05fr]">
            {/* Left Panel: Query Console + Streamed Answer + Clickable Citations */}
            <div
              className={cx(
                "corner-ticks flex flex-col justify-between border p-5 md:p-6",
                isDarkStage
                  ? "border-white/15 bg-[#242422]/95"
                  : "border-black/15 bg-[#F6F4EF]/95"
              )}
            >
              <div>
                <div className="flex items-center justify-between border-b border-current/12 pb-3 font-mono text-[11px] uppercase tracking-[0.08em] opacity-65">
                  <span>KONSOL DIAGNOSTIK</span>
                  <span>3 SKENARIO</span>
                </div>

                <div className="mt-4 flex flex-col gap-2">
                  {GRAPH_QUERIES.map((q) => {
                    const selected = q.id === selectedQueryId;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setSelectedQueryId(q.id)}
                        className={cx(
                          "flex min-h-[44px] items-center justify-between gap-3 border px-3.5 py-2.5 text-left text-[13.5px] font-medium transition-colors",
                          selected
                            ? isDarkStage
                              ? "border-[#7B8BFF] bg-[#7B8BFF]/15"
                              : "border-brand bg-brand/[0.07]"
                            : isDarkStage
                            ? "border-white/12 hover:border-white/30"
                            : "border-black/12 bg-white/60 hover:border-black/30"
                        )}
                      >
                        <span>{q.prompt}</span>
                        <IconArrowRight
                          size={14}
                          className={cx(
                            "shrink-0",
                            selected ? (isDarkStage ? "text-[#7B8BFF]" : "text-brand") : "opacity-40"
                          )}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                className={cx(
                  "mt-5 border-t pt-4",
                  isDarkStage ? "border-white/12" : "border-black/12"
                )}
              >
                <div className="flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[0.08em] opacity-60">
                  <span>JAWABAN BERBASIS BUKTI</span>
                  <span>KLIK SITASI</span>
                </div>
                <p className="mt-2 min-h-[82px] text-[14px] leading-relaxed">
                  {streamedAnswer}
                  {streamedAnswer.length < activeQuery.answer.length && (
                    <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-brand align-middle" />
                  )}
                </p>
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {activeQuery.citations.map((cit) => {
                    const isPinnedNode = inspectedNodeId === cit.nodeId;
                    return (
                      <button
                        key={cit.code}
                        type="button"
                        onClick={() => setInspectedNodeId(cit.nodeId)}
                        className={cx(
                          "border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors",
                          isPinnedNode
                            ? "border-brand bg-brand text-white"
                            : isDarkStage
                            ? "border-[#7B8BFF]/50 bg-[#7B8BFF]/12 text-[#7B8BFF] hover:border-[#7B8BFF]"
                            : "border-brand/40 bg-brand/[0.06] text-brand hover:border-brand"
                        )}
                      >
                        [{cit.code}]
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Panel: Interactive Clickable SVG Node-Link Graph + Live Node Inspector */}
            <div
              className={cx(
                "corner-ticks flex flex-col justify-between border p-5 md:p-6",
                isDarkStage
                  ? "border-white/15 bg-[#242422]/95"
                  : "border-black/15 bg-[#F6F4EF]/95"
              )}
            >
              <div className="flex items-center justify-between border-b border-current/12 pb-3 font-mono text-[11px]">
                <span className="uppercase tracking-[0.08em] opacity-65">
                  GRAF PRASYARAT · KLIK SIMPUL UNTUK INSPEKSI
                </span>
                <span
                  className={cx(
                    "inline-flex min-w-[78px] items-center justify-end gap-1.5 font-semibold tabular-nums",
                    isDarkStage ? "text-[#7B8BFF]" : "text-brand"
                  )}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {activeQuery.latency}
                </span>
              </div>

              <div className="flex flex-1 items-center justify-center py-3">
                <svg
                  viewBox="0 0 656 296"
                  className="h-auto w-full"
                  role="img"
                  aria-label="Graf penelusuran bukti ke akar konsep dan remediasi"
                >
                  {ASK_GRAPH_EDGES.map((edge) => {
                    const a = nodeById[edge.from];
                    const b = nodeById[edge.to];
                    const connectedToInspected =
                      edge.from === inspectedNodeId || edge.to === inspectedNodeId;
                    const isLit =
                      activeQuery.activeEdges.includes(edge.id) || connectedToInspected;
                    const cx1 = (a.x + b.x) / 2;
                    const d = `M ${a.x} ${a.y} C ${cx1} ${a.y}, ${cx1} ${b.y}, ${b.x} ${b.y}`;
                    return (
                      <g key={edge.id}>
                        <path
                          d={d}
                          fill="none"
                          stroke={isDarkStage ? "rgba(236,234,228,0.16)" : "rgba(20,20,19,0.14)"}
                          strokeWidth="1.2"
                        />
                        <motion.path
                          d={d}
                          fill="none"
                          stroke={isDarkStage ? "#7B8BFF" : "#0000FF"}
                          strokeWidth={connectedToInspected ? "2.5" : "1.8"}
                          initial={false}
                          animate={{ pathLength: isLit ? 1 : 0, opacity: isLit ? 1 : 0 }}
                          transition={{ duration: 0.4, ease: EASE_INERTIAL }}
                        />
                      </g>
                    );
                  })}

                  {ASK_GRAPH_NODES.map((node) => {
                    const isLit = activeQuery.activeNodes.includes(node.id);
                    const isInspected = inspectedNodeId === node.id;
                    return (
                      <g
                        key={node.id}
                        transform={`translate(${node.x}, ${node.y})`}
                        onClick={() => setInspectedNodeId(node.id)}
                        onMouseEnter={() => setInspectedNodeId(node.id)}
                        className="cursor-pointer"
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setInspectedNodeId(node.id);
                          }
                        }}
                      >
                        {isInspected && (
                          <rect
                            x="-71"
                            y="-26"
                            width="142"
                            height="52"
                            fill="none"
                            stroke={isDarkStage ? "#7B8BFF" : "#0000FF"}
                            strokeWidth="1.5"
                            strokeDasharray="4 3"
                          />
                        )}
                        <rect
                          x="-66"
                          y="-21"
                          width="132"
                          height="42"
                          fill={
                            isInspected
                              ? isDarkStage
                                ? "#1E2761"
                                : "#EBEFFF"
                              : isLit
                              ? isDarkStage
                                ? "#2D2D2A"
                                : "#FFFFFF"
                              : isDarkStage
                              ? "#1A1A19"
                              : "#ECEAE4"
                          }
                          stroke={
                            isInspected || isLit
                              ? isDarkStage
                                ? "#7B8BFF"
                                : "#0000FF"
                              : isDarkStage
                              ? "rgba(236,234,228,0.22)"
                              : "rgba(20,20,19,0.2)"
                          }
                          strokeWidth={isInspected ? "2.2" : isLit ? "1.5" : "1"}
                        />
                        <circle
                          cx="-54"
                          cy="0"
                          r={isInspected ? "4.2" : "3"}
                          fill={
                            isInspected || isLit
                              ? isDarkStage
                                ? "#7B8BFF"
                                : "#0000FF"
                              : isDarkStage
                              ? "rgba(236,234,228,0.35)"
                              : "rgba(20,20,19,0.28)"
                          }
                        />
                        <text
                          x="-44"
                          y="-4"
                          className="font-mono text-[8.5px]"
                          fill={isDarkStage ? "#A39F96" : "#63615C"}
                        >
                          {node.group}
                        </text>
                        <text
                          x="-44"
                          y="10"
                          className="font-sans text-[10.5px] font-semibold"
                          fill={isDarkStage ? "#ECEAE4" : "#141413"}
                        >
                          {node.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Live Inspected Node Telemetry Strip */}
              <div
                className={cx(
                  "flex flex-wrap items-center justify-between gap-2 border-t pt-3 font-mono text-[11.5px]",
                  isDarkStage ? "border-white/12" : "border-black/12"
                )}
              >
                <span className="inline-flex items-center gap-2 font-semibold text-accent">
                  <span className="h-2 w-2 rounded-full bg-current" />
                  [{inspectedNode.group}] {inspectedNode.label}
                </span>
                <span className="font-sans text-[12.5px] opacity-80">{inspectedNode.detail}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Smooth Dark-Transition Breathing Band */}
        <div className="h-[14vh]" aria-hidden="true" />

        {/* ════════════════════════════════════════════════════════
            CHAPTER 6A — DARK ARCHITECTURE (Direct 3D Slab Selection + Scrub)
            ════════════════════════════════════════════════════════ */}
        <section
          ref={registerSection("architecture")}
          className="relative border-t border-white/12 lg:h-[195vh]"
        >
          <div
            ref={registerStage("architecture")}
            className="mx-auto flex min-h-[82vh] max-w-[1280px] items-center px-5 py-16 will-change-transform md:px-8 lg:sticky lg:top-[58px] lg:h-[calc(100dvh-58px)] lg:py-12 xl:px-10"
          >
            <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#7B8BFF]">
                  06 · ARSITEKTUR DIAGNOSTIK · SENTUH LEMPENG 3D ATAU SCROLL
                </span>
                <h2 className="mt-3 font-display text-[clamp(2rem,4vw,3.4rem)] font-medium leading-[1.02] tracking-[-0.03em] text-[#ECEAE4]">
                  Tiga lapisan di balik setiap rekomendasi
                  <span className="text-[#7B8BFF]">.</span>
                </h2>
                <p className="mt-3.5 max-w-xl text-[15px] leading-relaxed text-[#A39F96]">
                  Arahkan kursor langsung ke lempeng kubus 3D di sebelah kanan atau klik daftar di bawah untuk memisahkan tiap lapisan mesin Xolearn.
                </p>

                <div className="mt-7 divide-y divide-white/12 border-y border-white/12">
                  {ARCH_PRIMITIVES.map((prim) => {
                    const active = archPrimitive === prim.id;
                    return (
                      <button
                        key={prim.id}
                        type="button"
                        onMouseEnter={() => {
                          setArchPrimitive(prim.id);
                          setHoveredArchSlab(prim.id);
                          scrollStateRef.current.archProgress = (prim.id + 0.5) / 3;
                        }}
                        onMouseLeave={() => setHoveredArchSlab(null)}
                        onClick={() => handleSelectArchPrimitive(prim.id)}
                        className={cx(
                          "flex w-full flex-col gap-1.5 py-4 text-left transition-all duration-200",
                          active
                            ? "border-l-2 border-l-[#7B8BFF] pl-4 opacity-100"
                            : "pl-0 opacity-50 hover:opacity-90"
                        )}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="flex items-center gap-3 font-display text-[19px] font-medium text-[#ECEAE4]">
                            <span className="font-mono text-[12px] text-[#7B8BFF]">{prim.index}</span>
                            {prim.name}
                          </span>
                          <span className="font-mono text-[10.5px] tracking-[0.06em] text-[#A39F96]">
                            {prim.tag}
                          </span>
                        </div>
                        <p className="text-[13.5px] leading-relaxed text-[#A39F96]">{prim.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="hidden min-h-[420px] lg:block" aria-hidden="true" />
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════
            CHAPTER 6B — STANDALONE EDITORIAL PROOF QUOTE
            ════════════════════════════════════════════════════════ */}
        <section
          ref={registerSection("proof")}
          className="relative mx-auto max-w-[1280px] border-t border-white/12 px-5 py-20 text-[#ECEAE4] md:px-8 md:py-24 xl:px-10"
        >
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#7B8BFF]">
                {currentProof.badge}
              </span>
              <AnimatePresence mode="wait">
                <motion.blockquote
                  key={currentProof.idx}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: EASE_INERTIAL }}
                  className="mt-4 font-display text-[clamp(1.4rem,2.6vw,2.15rem)] font-medium leading-[1.28] tracking-[-0.02em]"
                >
                  “{currentProof.quote}”
                </motion.blockquote>
              </AnimatePresence>
              <p className="mt-4 font-mono text-[12px] text-[#A39F96]">{currentProof.meta}</p>
            </div>

            <div className="flex items-center gap-3">
              <span className="min-w-[58px] font-mono text-[12.5px] tabular-nums text-[#A39F96]">
                {currentProof.idx}
              </span>
              <button
                type="button"
                onClick={() =>
                  setProofIdx((prev) => (prev - 1 + PROOF_NOTES.length) % PROOF_NOTES.length)
                }
                aria-label="Catatan sebelumnya"
                className="inline-flex h-11 w-11 items-center justify-center border border-white/20 text-[#ECEAE4] transition-colors hover:border-[#7B8BFF] hover:text-[#7B8BFF]"
              >
                <IconArrowLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => setProofIdx((prev) => (prev + 1) % PROOF_NOTES.length)}
                aria-label="Catatan berikutnya"
                className="inline-flex h-11 w-11 items-center justify-center border border-white/20 text-[#ECEAE4] transition-colors hover:border-[#7B8BFF] hover:text-[#7B8BFF]"
              >
                <IconArrowRight size={16} />
              </button>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════
            CHAPTER 7 — ECOSYSTEM MATRIX + CLICKABLE MODULE TELEMETRY
            ════════════════════════════════════════════════════════ */}
        <section
          ref={registerSection("connectors")}
          className="relative border-t border-white/12 text-[#ECEAE4] lg:h-[155vh]"
        >
          <div
            ref={registerStage("connectors")}
            className="mx-auto flex min-h-[85vh] max-w-[1280px] flex-col justify-between px-5 py-14 will-change-transform md:px-8 lg:sticky lg:top-[58px] lg:h-[calc(100dvh-58px)] lg:py-9 xl:px-10"
          >
            <div className="mx-auto max-w-2xl text-center">
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#7B8BFF]">
                07 · EKOSISTEM KURIKULUM &amp; MESIN EVALUASI · KLIK MODUL
              </span>
              <h2 className="mt-2.5 font-display text-[clamp(1.95rem,3.9vw,3.25rem)] font-medium leading-[1.04] tracking-[-0.03em]">
                Terhubung ke satu inti graf pembelajaran
                <span className="text-[#7B8BFF]">.</span>
              </h2>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {CONNECTOR_TILES.map((tile, idx) => {
                  const isAct = activeTileIdx === idx;
                  const isDim = activeTileIdx !== null && !isAct;
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => setLockedTileIndex((prev) => (prev === idx ? null : idx))}
                      onMouseEnter={() => setHoveredTileIndex(idx)}
                      onMouseLeave={() => setHoveredTileIndex(null)}
                      onFocus={() => setHoveredTileIndex(idx)}
                      onBlur={() => setHoveredTileIndex(null)}
                      className={cx(
                        "corner-ticks flex min-h-[84px] flex-col justify-between border p-3.5 text-left transition-all duration-200",
                        isAct
                          ? "-translate-y-0.5 border-[#7B8BFF] bg-[#2D2D2A]"
                          : "border-white/14 bg-[#242422]/90 hover:border-white/30",
                        isDim && "opacity-45"
                      )}
                    >
                      <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#A39F96]">
                        {tile.cat}
                      </span>
                      <span className="font-display text-[15px] font-medium text-[#ECEAE4]">
                        {tile.name}
                      </span>
                      <span className="font-mono text-[11px] text-[#7B8BFF]">{tile.stat}</span>
                    </button>
                  );
                })}
              </div>

              {/* Live Active Module Telemetry Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 border border-white/12 bg-[#242422]/85 px-4 py-2 font-mono text-[11.5px]">
                <span className="inline-flex items-center gap-2 text-[#7B8BFF]">
                  <span className="h-2 w-2 rounded-full bg-[#7B8BFF]" />
                  {activeTileData ? activeTileData.name : "8 Modul Aktif Tersinkron"}
                </span>
                <span className="font-sans text-[12.5px] text-[#A39F96]">
                  {activeTileData
                    ? activeTileData.telemetry
                    : "Arahkan atau klik modul di atas untuk memfokuskan aliran data ke inti 3D di bawah."}
                </span>
              </div>
            </div>

            {/* 8 Curved Blue Splines + Traveling Data Packets converging into 4x4x4 3D Core */}
            <div
              className="pointer-events-none relative mx-auto mt-2 h-[225px] w-full max-w-[1040px] flex-1 md:h-[260px]"
              aria-hidden="true"
            >
              <svg viewBox="0 0 1040 250" className="h-full w-full overflow-visible">
                {[110, 150, 360, 400, 640, 680, 890, 930].map((startX, i) => {
                  const colIdx = Math.floor(i / 2);
                  const rowIdx = i % 2;
                  const tileIdx = rowIdx * 4 + colIdx;
                  const isExact = activeTileIdx === tileIdx;
                  const lit = activeTileIdx === null || isExact;
                  const d = `M ${startX} 0 C ${startX} ${122 + rowIdx * 18}, 520 106, 520 218`;

                  return (
                    <g key={i} style={{ opacity: lit ? 1 : 0.14, transition: "opacity 220ms ease" }}>
                      <path
                        d={d}
                        fill="none"
                        stroke={isExact ? "#A5B0FF" : "#7B8BFF"}
                        strokeWidth={isExact ? "2.5" : "1.15"}
                      />
                      <circle r={isExact ? "4" : "2.3"} fill={isExact ? "#FFFFFF" : "#7B8BFF"}>
                        <animateMotion
                          dur={isExact ? "1.1s" : `${2.3 + (i % 4) * 0.4}s`}
                          repeatCount="indefinite"
                          path={d}
                        />
                      </circle>
                    </g>
                  );
                })}
                <circle cx="520" cy="220" r="4.5" fill="#7B8BFF" />
              </svg>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════
            CHAPTER 8 — FULL-BLEED #0000FF CONVERSION CLIMAX
            ════════════════════════════════════════════════════════ */}
        <section
          ref={registerSection("climax")}
          className="relative flex min-h-[84vh] flex-col items-center justify-center overflow-hidden bg-brand px-5 py-24 text-center text-white md:px-8 xl:px-10"
        >
          <div
            ref={climaxRingRef}
            className="pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[540px] rounded-full border border-white/18 will-change-transform md:h-[760px] md:w-[760px]"
            style={{ transform: "translate(-50%, -50%) scale(0.95)" }}
            aria-hidden="true"
          />

          <div className="relative mx-auto max-w-3xl">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-white/80">
              MULAI DIAGNOSIS PERTAMA
            </span>
            <h2 className="mt-5 font-display text-[clamp(2.5rem,5.8vw,5rem)] font-medium leading-[1.0] tracking-[-0.035em] text-white">
              Telusuri setiap konsep sampai ke akarnya.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-[15.5px] leading-relaxed text-white/85">
              Buat akun gratis, kerjakan satu asesmen singkat, dan lihat peta kesenjangan konsep Anda terbentuk secara langsung.
            </p>

            <div className="mx-auto mt-10 flex max-w-md flex-col gap-2.5 border border-white/40 bg-white/10 p-2 sm:flex-row">
              <button
                type="button"
                onClick={() => navigate("/register")}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 bg-[#141413] px-6 text-[14.5px] font-medium text-white transition-colors hover:bg-black"
              >
                <span>Buat Akun Gratis</span>
                <IconArrowRight size={15} />
              </button>
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="inline-flex min-h-[48px] items-center justify-center border border-white/60 bg-white px-6 text-[14.5px] font-medium text-[#141413] transition-colors hover:bg-white/90"
              >
                Masuk
              </button>
            </div>

            <p className="mt-6 font-mono text-[11.5px] text-white/80">
              Gratis untuk mulai · Penilaian sisi server · Peta prasyarat otomatis
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
