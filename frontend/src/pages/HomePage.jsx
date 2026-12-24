// ============================================================
// XOLEARN — Minimalist 5-Chapter Tactile 3D Landing Experience
// frontend/src/pages/HomePage.jsx
// ------------------------------------------------------------
// 5 babak inti yang bersih, lega, dan membiarkan objek 3D menjadi
// antarmuka utama (tanpa tumpukan kartu/badge berlebih):
// 1. Hero 3D           — Judul staircase + kubus 3D interaktif lega
// 2. Peta Radial       — 6 gugus 3D + spline biru + label mikro proyeksi
// 3. Demo Diagnostik   — Tanya Graf 8 simpul interaktif yang ringkas
// 4. Arsitektur Gelap  — 3 lempeng 3D meledak halus di ruang #1A1A19
// 5. Klimaks #0000FF   — Penutup biru bersih dengan fokus CTA tunggal
// ============================================================

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useNavbarControl } from "../context/NavbarContext";
import { Link, useRouter } from "../context/RouterContext";
import ExperienceCanvas from "../scene/ExperienceCanvas";
import {
  HERO_CLUSTERS,
  RADIAL_BRANCHES,
  GRAPH_QUERIES,
  ASK_GRAPH_NODES,
  ASK_GRAPH_EDGES,
  ARCH_PRIMITIVES,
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

const FALLBACK_RADIAL_HUB = { xPct: 50, yPct: 54 };
const FALLBACK_RADIAL_BRANCHES = [
  { id: 0, xPct: 19, yPct: 56 },
  { id: 1, xPct: 27, yPct: 66 },
  { id: 2, xPct: 41, yPct: 71 },
  { id: 3, xPct: 59, yPct: 71 },
  { id: 4, xPct: 73, yPct: 66 },
  { id: 5, xPct: 81, yPct: 56 },
];
const FALLBACK_HERO_ANCHORS = [
  { id: 0, xPct: 45, yPct: 51 },
  { id: 1, xPct: 64, yPct: 48 },
  { id: 2, xPct: 83, yPct: 51 },
];

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const { isDark } = useTheme();
  const { navigate } = useRouter();
  const { setNavbarState, resetNavbarState } = useNavbarControl();

  const isAdmin = Array.isArray(user?.roles) && user.roles.includes("ADMIN");

  const [isDarkStage, setIsDarkStage] = useState(isDark);
  const [isClimaxStage, setIsClimaxStage] = useState(false);

  // Pure 3D-driven interactive states
  const [heroVariant, setHeroVariant] = useState(0);
  const [hoveredCluster, setHoveredCluster] = useState(null);
  const [hoveredBranch, setHoveredBranch] = useState(null);
  const [selectedBranch, setSelectedBranch] = useState(null);

  // Ask-the-Graph state
  const [selectedQueryId, setSelectedQueryId] = useState(GRAPH_QUERIES[0].id);
  const [inspectedNodeId, setInspectedNodeId] = useState("scope");
  const [streamedAnswer, setStreamedAnswer] = useState(GRAPH_QUERIES[0].answer);

  // Dark Architecture 3-slab state
  const [archPrimitive, setArchPrimitive] = useState(0);
  const [hoveredArchSlab, setHoveredArchSlab] = useState(null);

  const [projected, setProjected] = useState({
    hero: FALLBACK_HERO_ANCHORS,
    radialHub: FALLBACK_RADIAL_HUB,
    radial: FALLBACK_RADIAL_BRANCHES,
  });

  const scrollStateRef = useRef({
    formA: "hero",
    formB: "hero",
    blend: 0,
    heroProgress: 0,
    radialBloom: 1,
    archProgress: 0,
    darkBlend: 0,
  });

  const shellRef = useRef(null);
  const sectionRefs = useRef({});
  const stageRefs = useRef({});
  const radialSplineRefs = useRef([]);
  const climaxRingRef = useRef(null);

  const registerSection = (key) => (el) => {
    sectionRefs.current[key] = el;
  };
  const registerStage = (key) => (el) => {
    stageRefs.current[key] = el;
  };

  // Direct WebGL 3D Raycast Hover & Click
  const handleDirect3DHover = useCallback((cid) => {
    if (cid === null) {
      setHoveredCluster(null);
      setHoveredBranch(null);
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
      if (cid >= 0 && cid <= 2) setHoveredCluster(cid);
      setHeroVariant((v) => (v + 1) % 3);
    } else if (core === "radial" && cid >= 0 && cid <= 5) {
      setSelectedBranch((prev) => (prev === cid ? null : cid));
    } else if (core === "architecture" && cid >= 200 && cid <= 202) {
      const slab = cid - 200;
      setArchPrimitive(slab);
      scrollStateRef.current.archProgress = (slab + 0.5) / 3;
    }
  }, []);

  // Concise streaming answer in Ask-the-Graph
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
      pos += 8;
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
    window.scrollTo({ top: Math.max(0, topAbs + scrollable * fraction), behavior: "smooth" });
  }, []);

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

  // ── Continuous 60 FPS Scroll Controller across 5 Core Chapters ──
  useEffect(() => {
    if (isAuthenticated) {
      resetNavbarState();
      return undefined;
    }

    let rafId = 0;
    let prevNavTone = "";
    let prevDarkFlag = null;
    let prevClimaxFlag = null;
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

      const sHero = measureStage(sectionRefs.current.hero, vh);
      const sRadial = measureStage(sectionRefs.current.radial, vh);
      const sAsk = measureStage(sectionRefs.current.ask, vh);
      const sArch = measureStage(sectionRefs.current.architecture, vh);
      const sClimax = measureStage(sectionRefs.current.climax, vh);

      // Continuous RGB Theme Interpolation (#ECEAE4 -> #1A1A19 -> #0000FF)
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
        const ringScale = 0.9 + sClimax.enter * 0.14;
        climaxRingRef.current.style.transform = `translate(-50%, -50%) scale(${ringScale.toFixed(3)})`;
      }

      const st = scrollStateRef.current;
      st.darkBlend = darkBlend;

      if (!isDesktop) {
        ["hero", "radial", "architecture"].forEach((k) => setStageVisual(k, 1, 0));
        const checks = [sHero.top, sRadial.top, sAsk.top, sArch.top, sClimax.top];
        let idx = 0;
        for (let i = 0; i < checks.length; i++) {
          if (checks[i] <= vh * 0.48) idx = i;
        }
        const mobileForms = ["hero", "radial", "void", "architecture", "void"];
        st.formA = mobileForms[idx] || "void";
        st.formB = st.formA;
        st.blend = 0;
        st.heroProgress = 0;
        st.radialBloom = 1;
        return;
      }

      // Desktop Pinned Choreography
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

      const archIn = clamp01((sArch.enter - 0.62) / 0.36);
      const archOut = 1 - clamp01((sArch.p - 0.84) / 0.14);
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

      // 3D Morphing Timeline across 5 Core Chapters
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
      } else if (sArch.enter < 0.54) {
        // Chapter 3: Ask-the-Graph workspace (clean canvas)
        st.formA = "void";
        st.formB = "void";
        st.blend = 0;
      } else if (sArch.leave < 0.98) {
        // Chapter 4: Dark 3-Slab Architecture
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
      } else {
        // Chapter 5: #0000FF Climax
        st.formA = "void";
        st.formB = "void";
        st.blend = 0;
      }
      void sAsk;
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

  // ── Unauthenticated Minimalist 5-Chapter View ──
  const activeRadialIdx = hoveredBranch !== null ? hoveredBranch : selectedBranch;
  const nodeById = Object.fromEntries(ASK_GRAPH_NODES.map((n) => [n.id, n]));
  const inspectedNode = nodeById[inspectedNodeId] || ASK_GRAPH_NODES[3];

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
      {/* SINGLE PERSISTENT INTERACTIVE WEBGL 3D CANVAS */}
      <ExperienceCanvas
        scrollStateRef={scrollStateRef}
        isDarkTheme={isDark}
        heroPersona={heroVariant}
        hoveredCluster={hoveredCluster}
        selectedBranch={selectedBranch}
        hoveredBranch={hoveredBranch}
        hoveredArchSlab={hoveredArchSlab}
        onProjectedAnchors={setProjected}
        onDirect3DHover={handleDirect3DHover}
        onDirect3DClick={handleDirect3DClick}
      />

      <div className="relative z-[2]">
        {/* ════════════════════════════════════════════════════════
            CHAPTER 1 — HERO 3D (Pure Open Space, Zero Cards/Tabs)
            ════════════════════════════════════════════════════════ */}
        <section ref={registerSection("hero")} className="relative lg:h-[142vh]">
          <div
            ref={registerStage("hero")}
            className="mx-auto flex min-h-[calc(100dvh-58px)] max-w-[1280px] flex-col justify-between px-5 pt-9 pb-7 will-change-transform md:px-8 md:pt-12 md:pb-8 lg:sticky lg:top-[58px] lg:h-[calc(100dvh-58px)] xl:px-10"
          >
            {/* Whisper Projected 3D Tooltip — ONLY appears when cursor touches a 3D monolith */}
            <AnimatePresence>
              {hoveredCluster !== null && heroPts[hoveredCluster] && (
                <motion.div
                  key={hoveredCluster}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.16, ease: EASE_INERTIAL }}
                  className="pointer-events-none fixed z-[8] hidden -translate-x-1/2 -translate-y-full lg:flex lg:flex-col lg:items-center"
                  style={{
                    left: `${heroPts[hoveredCluster].xPct}%`,
                    top: `${Math.max(22, heroPts[hoveredCluster].yPct - 8)}%`,
                  }}
                >
                  <div
                    className={cx(
                      "border px-3 py-1 font-mono text-[10.5px] font-medium tracking-[0.06em]",
                      isDarkStage
                        ? "border-[#7B8BFF] bg-[#1A1A19]/95 text-[#ECEAE4]"
                        : "border-brand bg-white/95 text-[#141413]"
                    )}
                  >
                    {HERO_CLUSTERS[hoveredCluster].label} · {HERO_CLUSTERS[hoveredCluster].metric}
                  </div>
                  <span className={cx("h-4 w-px", isDarkStage ? "bg-[#7B8BFF]" : "bg-brand")} />
                  <span className={cx("h-1.5 w-1.5 rounded-full", isDarkStage ? "bg-[#7B8BFF]" : "bg-brand")} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Staircase Headline + Minimal Top-Right Callout */}
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.35fr_0.65fr]">
              <h1 className="font-display text-[clamp(2.6rem,5.5vw,5rem)] font-medium leading-[0.95] tracking-[-0.04em]">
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
                  "flex flex-col gap-5 border-l-2 pl-5 lg:mt-3",
                  isDarkStage ? "border-[#7B8BFF]" : "border-brand"
                )}
              >
                <p className="text-[15.5px] leading-[1.52] opacity-85">
                  Lihat konsep mana yang sudah kokoh dan mana yang rapuh — ditelusuri dari setiap jawaban sampai ke akar prasyaratnya.
                </p>
                <div className="flex items-center gap-5">
                  <PrimaryButton
                    size="md"
                    onClick={() => navigate("/register")}
                    iconRight={<IconArrowRight size={15} />}
                  >
                    Mulai sekarang
                  </PrimaryButton>
                  <button
                    type="button"
                    onClick={() => navigate("/login")}
                    className="text-[14px] font-medium opacity-75 transition-opacity hover:opacity-100"
                  >
                    Masuk
                  </button>
                </div>
              </motion.div>
            </div>

            {/* Pure Generous Negative Space so the 3D Cubes Command Full Attention */}
            <div className="min-h-[250px] flex-1" aria-hidden="true" />

            {/* Quiet Hairline Framing Footer */}
            <div
              className={cx(
                "flex flex-wrap items-center justify-between gap-4 border-t pt-3.5 font-mono text-[10.5px] uppercase tracking-[0.08em]",
                isDarkStage ? "border-white/12 text-[#A39F96]" : "border-black/12 text-[#63615C]"
              )}
            >
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
                IN / 320+ BUKTI JAWABAN
              </span>
              <span className="inline-flex items-center gap-2">
                OUT / 56 KONSEP PRASYARAT
                <span className="h-1.5 w-1.5 bg-brand" aria-hidden="true" />
              </span>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════
            CHAPTER 2 — RADIAL 6 PILLARS (3D + Splines + Projected Micro-Labels)
            ════════════════════════════════════════════════════════ */}
        <section ref={registerSection("radial")} className="relative lg:h-[155vh]">
          <div
            ref={registerStage("radial")}
            className="relative mx-auto flex min-h-[82vh] max-w-[1280px] flex-col justify-between px-5 py-14 will-change-transform md:px-8 lg:sticky lg:top-[58px] lg:h-[calc(100dvh-58px)] lg:py-12 xl:px-10"
          >
            {/* 6 Curved Blue SVG Splines + Traveling Pulse Dots */}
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
                const dim = activeRadialIdx !== null && !active;

                return (
                  <g key={i} style={{ opacity: dim ? 0.18 : 1, transition: "opacity 220ms ease" }}>
                    <path
                      ref={(el) => {
                        radialSplineRefs.current[i] = el;
                      }}
                      d={d}
                      fill="none"
                      stroke={
                        active
                          ? isDarkStage
                            ? "#7B8BFF"
                            : "#0000FF"
                          : isDarkStage
                          ? "rgba(123,139,255,0.4)"
                          : "rgba(0,0,255,0.28)"
                      }
                      strokeWidth={active ? "2.4" : "1.15"}
                    />
                    <circle
                      r={active ? "3.8" : "2.3"}
                      fill={isDarkStage ? "#7B8BFF" : "#0000FF"}
                    >
                      <animateMotion
                        dur={active ? "1.3s" : `${2.6 + (i % 3) * 0.4}s`}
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
                r="5"
                fill={isDarkStage ? "#7B8BFF" : "#0000FF"}
              />
            </svg>

            {/* Centered Clean Display Headline (Zero Clutter) */}
            <div className="relative z-[3] mx-auto max-w-3xl text-center">
              <h2 className="font-display text-[clamp(2rem,4.1vw,3.4rem)] font-medium leading-[1.05] tracking-[-0.03em]">
                Setiap jawaban terhubung ke{" "}
                <span className={isDarkStage ? "text-[#7B8BFF]" : "text-brand"}>
                  enam pilar kompetensi
                </span>
                .
              </h2>
            </div>

            {/* Projected Borderless Micro-Labels directly anchored beneath each 3D Cluster (Desktop) */}
            <div className="relative hidden flex-1 lg:block">
              {RADIAL_BRANCHES.map((br, i) => {
                const pt = radialPts[i] || FALLBACK_RADIAL_BRANCHES[i];
                const active = activeRadialIdx === i;
                const dim = activeRadialIdx !== null && !active;
                const stageY = toStageYPct(pt.yPct);

                return (
                  <button
                    key={br.id}
                    type="button"
                    onMouseEnter={() => setHoveredBranch(i)}
                    onMouseLeave={() => setHoveredBranch(null)}
                    onFocus={() => setHoveredBranch(i)}
                    onBlur={() => setHoveredBranch(null)}
                    onClick={() => setSelectedBranch((prev) => (prev === i ? null : i))}
                    className={cx(
                      "absolute -translate-x-1/2 text-center transition-opacity duration-200",
                      dim ? "opacity-35" : "opacity-100"
                    )}
                    style={{
                      left: `${pt.xPct}%`,
                      top: `${Math.min(89, stageY + 13)}%`,
                    }}
                  >
                    <span className="block font-mono text-[10.5px] font-semibold tracking-[0.06em]">
                      {br.title}{" "}
                      <span className={isDarkStage ? "text-[#7B8BFF]" : "text-brand"}>
                        {br.mastery}
                      </span>
                    </span>
                    {active && (
                      <span className="mt-0.5 block font-mono text-[10px] opacity-75">
                        {br.status}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Mobile/Tablet Fallback: Quiet Borderless 2x3 Micro-Captions (No Boxes) */}
            <div className="mt-64 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-current/12 pt-5 sm:grid-cols-3 lg:hidden">
              {RADIAL_BRANCHES.map((br) => (
                <div key={br.id} className="font-mono text-[11px]">
                  <div className="font-semibold">
                    {br.title} <span className="text-accent">{br.mastery}</span>
                  </div>
                  <div className="mt-0.5 text-[10.5px] opacity-65">{br.status}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════
            CHAPTER 3 — DIAGNOSTIC DEMO: TANYA GRAF KONSEP
            ════════════════════════════════════════════════════════ */}
        <section
          ref={registerSection("ask")}
          className="relative mx-auto max-w-[1280px] px-5 py-24 md:px-8 md:py-32 xl:px-10"
        >
          <div className="max-w-2xl">
            <h2 className="font-display text-[clamp(2rem,4.1vw,3.4rem)] font-medium leading-[1.04] tracking-[-0.03em]">
              Telusuri sampai ke akar masalah
              <span className={isDarkStage ? "text-[#7B8BFF]" : "text-brand"}>.</span>
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-[0.92fr_1.08fr]">
            {/* Left: Clean Prompt Selector + Streamed Cited Answer */}
            <div
              className={cx(
                "flex flex-col justify-between border p-5 md:p-6",
                isDarkStage
                  ? "border-white/14 bg-[#242422]/95"
                  : "border-black/12 bg-[#F6F4EF]/95"
              )}
            >
              <div className="flex flex-col gap-2">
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
                            : "border-brand bg-brand/[0.06]"
                          : isDarkStage
                          ? "border-white/10 hover:border-white/25"
                          : "border-black/10 bg-white/60 hover:border-black/25"
                      )}
                    >
                      <span>{q.prompt}</span>
                      <IconArrowRight
                        size={14}
                        className={cx(
                          "shrink-0",
                          selected ? (isDarkStage ? "text-[#7B8BFF]" : "text-brand") : "opacity-35"
                        )}
                      />
                    </button>
                  );
                })}
              </div>

              <div
                className={cx(
                  "mt-6 border-t pt-4",
                  isDarkStage ? "border-white/12" : "border-black/12"
                )}
              >
                <p className="min-h-[76px] text-[14px] leading-relaxed">
                  {streamedAnswer}
                </p>
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {activeQuery.citations.map((cit) => {
                    const isPinned = inspectedNodeId === cit.nodeId;
                    return (
                      <button
                        key={cit.code}
                        type="button"
                        onClick={() => setInspectedNodeId(cit.nodeId)}
                        className={cx(
                          "border px-2.5 py-0.5 font-mono text-[11px] font-semibold transition-colors",
                          isPinned
                            ? "border-brand bg-brand text-white"
                            : isDarkStage
                            ? "border-[#7B8BFF]/45 text-[#7B8BFF] hover:border-[#7B8BFF]"
                            : "border-brand/40 text-brand hover:border-brand"
                        )}
                      >
                        [{cit.code}]
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Interactive 8-Node SVG Graph */}
            <div
              className={cx(
                "flex flex-col justify-between border p-5 md:p-6",
                isDarkStage
                  ? "border-white/14 bg-[#242422]/95"
                  : "border-black/12 bg-[#F6F4EF]/95"
              )}
            >
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="opacity-60">{inspectedNode.label} · {inspectedNode.detail}</span>
                <span
                  className={cx(
                    "shrink-0 font-semibold tabular-nums",
                    isDarkStage ? "text-[#7B8BFF]" : "text-brand"
                  )}
                >
                  {activeQuery.latency}
                </span>
              </div>

              <div className="flex flex-1 items-center justify-center pt-4">
                <svg
                  viewBox="0 0 656 296"
                  className="h-auto w-full"
                  role="img"
                  aria-label="Graf penelusuran bukti ke akar konsep dan remediasi"
                >
                  {ASK_GRAPH_EDGES.map((edge) => {
                    const a = nodeById[edge.from];
                    const b = nodeById[edge.to];
                    const connected =
                      edge.from === inspectedNodeId || edge.to === inspectedNodeId;
                    const isLit =
                      activeQuery.activeEdges.includes(edge.id) || connected;
                    const cx1 = (a.x + b.x) / 2;
                    const d = `M ${a.x} ${a.y} C ${cx1} ${a.y}, ${cx1} ${b.y}, ${b.x} ${b.y}`;
                    return (
                      <g key={edge.id}>
                        <path
                          d={d}
                          fill="none"
                          stroke={isDarkStage ? "rgba(236,234,228,0.15)" : "rgba(20,20,19,0.13)"}
                          strokeWidth="1.2"
                        />
                        <motion.path
                          d={d}
                          fill="none"
                          stroke={isDarkStage ? "#7B8BFF" : "#0000FF"}
                          strokeWidth={connected ? "2.4" : "1.8"}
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
                      >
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
                              ? "rgba(236,234,228,0.2)"
                              : "rgba(20,20,19,0.18)"
                          }
                          strokeWidth={isInspected ? "2" : isLit ? "1.4" : "1"}
                        />
                        <circle
                          cx="-54"
                          cy="0"
                          r={isInspected ? "4" : "3"}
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
            </div>
          </div>
        </section>

        {/* Smooth Dark-Transition Breathing Space */}
        <div className="h-[14vh]" aria-hidden="true" />

        {/* ════════════════════════════════════════════════════════
            CHAPTER 4 — DARK ARCHITECTURE 3D (3 Exploded Slabs)
            ════════════════════════════════════════════════════════ */}
        <section
          ref={registerSection("architecture")}
          className="relative border-t border-white/10 lg:h-[182vh]"
        >
          <div
            ref={registerStage("architecture")}
            className="mx-auto flex min-h-[82vh] max-w-[1280px] items-center px-5 py-16 will-change-transform md:px-8 lg:sticky lg:top-[58px] lg:h-[calc(100dvh-58px)] lg:py-12 xl:px-10"
          >
            <div className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-[0.95fr_1.05fr]">
              <div>
                <h2 className="font-display text-[clamp(2rem,4vw,3.4rem)] font-medium leading-[1.04] tracking-[-0.03em] text-[#ECEAE4]">
                  Tiga lapisan di balik setiap diagnosis
                  <span className="text-[#7B8BFF]">.</span>
                </h2>

                <div className="mt-8 divide-y divide-white/12 border-y border-white/12">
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
                          "flex w-full flex-col gap-1.5 py-5 text-left transition-all duration-200",
                          active
                            ? "border-l-2 border-l-[#7B8BFF] pl-4 opacity-100"
                            : "pl-0 opacity-45 hover:opacity-85"
                        )}
                      >
                        <span className="flex items-center gap-3 font-display text-[19px] font-medium text-[#ECEAE4]">
                          <span className="font-mono text-[12px] text-[#7B8BFF]">{prim.index}</span>
                          {prim.name}
                        </span>
                        <p className="text-[14px] leading-relaxed text-[#A39F96]">{prim.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Generous open space on right for the 3 interactive 3D slabs */}
              <div className="hidden min-h-[420px] lg:block" aria-hidden="true" />
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════
            CHAPTER 5 — FULL-BLEED #0000FF CONVERSION CLIMAX
            ════════════════════════════════════════════════════════ */}
        <section
          ref={registerSection("climax")}
          className="relative flex min-h-[82vh] flex-col items-center justify-center overflow-hidden bg-brand px-5 py-24 text-center text-white md:px-8 xl:px-10"
        >
          <div
            ref={climaxRingRef}
            className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] rounded-full border border-white/15 will-change-transform md:h-[720px] md:w-[720px]"
            style={{ transform: "translate(-50%, -50%) scale(0.95)" }}
            aria-hidden="true"
          />

          <div className="relative mx-auto max-w-3xl">
            <h2 className="font-display text-[clamp(2.5rem,5.8vw,5rem)] font-medium leading-[1.0] tracking-[-0.035em] text-white">
              Telusuri setiap konsep sampai ke akarnya.
            </h2>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate("/register")}
                className="inline-flex min-h-[48px] items-center justify-center gap-2.5 bg-[#141413] px-7 text-[14.5px] font-medium text-white transition-colors hover:bg-black"
              >
                <span>Buat Akun Gratis</span>
                <IconArrowRight size={15} />
              </button>
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="inline-flex min-h-[48px] items-center justify-center bg-white px-7 text-[14.5px] font-medium text-[#141413] transition-colors hover:bg-white/90"
              >
                Masuk
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
