// ============================================================
// XOLEARN — Tactile 3D Diagnostic Graph Landing Experience
// frontend/src/pages/HomePage.jsx
// ------------------------------------------------------------
// Mengadopsi fondasi arsitektural Sums Lab:
// - 1 kanvas WebGL 3D persisten (ExperienceCanvas · 320 kubus)
// - 8 babak terkoreografi (Warm Cream #ECEAE4 -> Deep Charcoal #1A1A19 -> Blue #0000FF)
// - Geometri biner tajam 0px + dot 50% + hairline transparan
// - Karakter warna biru Xolearn (#0000FF / #7B8BFF di gelap)
// ============================================================

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useNavbarControl } from "../context/NavbarContext";
import { Link, useRouter } from "../context/RouterContext";
import ExperienceCanvas from "../scene/ExperienceCanvas";
import {
  HERO_CLUSTERS,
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

/* Signature HaloDot (#0000FF dot + radial pulsing ring) */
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

/* Continuous vertical blue tether divider between chapters */
function BlueTether({ dark = false, heightClass = "h-20 md:h-24" }) {
  return (
    <div className="pointer-events-none flex flex-col items-center py-6" aria-hidden="true">
      <span className={cx("w-px", heightClass, dark ? "bg-[#7B8BFF]/70" : "bg-brand/70")} />
      <HaloDot dark={dark} />
    </div>
  );
}

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const { isDark } = useTheme();
  const { navigate } = useRouter();
  const { setNavbarState, resetNavbarState } = useNavbarControl();

  const isAdmin = Array.isArray(user?.roles) && user.roles.includes("ADMIN");

  // Active chapter & interactive demo state driving the single WebGL Canvas
  const [activeChapter, setActiveChapter] = useState("hero");
  const [hoveredCluster, setHoveredCluster] = useState(null);
  const [hoveredBranch, setHoveredBranch] = useState(null);
  const [expandedRow, setExpandedRow] = useState("scope");
  const [pipelineStep, setPipelineStep] = useState(0);
  const [selectedQueryId, setSelectedQueryId] = useState(GRAPH_QUERIES[0].id);
  const [archPrimitive, setArchPrimitive] = useState(0);
  const [proofIdx, setProofIdx] = useState(0);
  const [hoveredTileIndex, setHoveredTileIndex] = useState(null);
  const [projected, setProjected] = useState({ hero: [], radial: [] });

  const chapterRefs = useRef({});
  const registerRef = (name) => (el) => {
    chapterRefs.current[name] = el;
  };

  // Detect active chapter by scroll midpoint + sync Navbar theme tone seamlessly
  useEffect(() => {
    if (isAuthenticated) {
      resetNavbarState();
      return undefined;
    }

    const order = [
      "hero",
      "radial",
      "ledger",
      "pipeline",
      "ask",
      "architecture",
      "connectors",
      "climax",
    ];

    let rafId = 0;
    const updateActive = () => {
      rafId = 0;
      const mid = window.innerHeight * 0.45;
      let current = "hero";
      for (const key of order) {
        const el = chapterRefs.current[key];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= mid) {
          current = key;
        }
      }
      setActiveChapter((prev) => (prev === current ? prev : current));

      // Keep navbar legible (>=4.5:1) across Warm Cream, Deep Charcoal, and Electric Blue
      if (current === "climax") {
        setNavbarState({ hidden: false, tone: "blue" });
      } else if (current === "architecture" || current === "connectors") {
        setNavbarState({ hidden: false, tone: "dark" });
      } else {
        setNavbarState({ hidden: false, tone: "auto" });
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateActive);
    };

    updateActive();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      resetNavbarState();
    };
  }, [isAuthenticated, setNavbarState, resetNavbarState]);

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

  // ── Unauthenticated 8-Chapter Tactile 3D Blue Experience ──
  const activeQuery = GRAPH_QUERIES.find((q) => q.id === selectedQueryId) || GRAPH_QUERIES[0];
  const currentPipeline = PIPELINE_STEPS[pipelineStep] || PIPELINE_STEPS[0];
  const currentProof = PROOF_NOTES[proofIdx] || PROOF_NOTES[0];

  const isDarkStage =
    isDark || activeChapter === "architecture" || activeChapter === "connectors";
  const isClimaxStage = activeChapter === "climax";

  const shellBgClass = isClimaxStage
    ? "bg-brand text-white"
    : isDarkStage
    ? "bg-[#1A1A19] text-[#ECEAE4]"
    : "bg-[#ECEAE4] text-[#141413]";

  const nodeById = Object.fromEntries(ASK_GRAPH_NODES.map((n) => [n.id, n]));

  return (
    <div className={cx("relative w-full transition-colors duration-700 ease-out", shellBgClass)}>
      {/* SINGLE PERSISTENT WEBGL 3D CANVAS (Master Spec §1 & §5) */}
      <ExperienceCanvas
        chapter={activeChapter}
        isDarkTheme={isDark}
        hoveredCluster={hoveredCluster}
        hoveredBranch={hoveredBranch}
        pipelineStep={pipelineStep}
        archPrimitive={archPrimitive}
        hoveredTileIndex={hoveredTileIndex}
        onProjectedAnchors={setProjected}
      />

      {/* DOM Content Layer sitting cleanly above persistent WebGL Canvas */}
      <div className="relative z-[2]">
        {/* ════════════════════════════════════════════════════════
            CHAPTER 1 — HERO: CHAOS TO ORDER (Staircase + 3D Clusters)
            ════════════════════════════════════════════════════════ */}
        <section
          ref={registerRef("hero")}
          className="relative mx-auto flex min-h-[calc(100dvh-58px)] max-w-[1280px] flex-col justify-between px-5 pt-8 pb-8 md:px-8 md:pt-12 md:pb-10 xl:px-10"
        >
          {/* Staircase Headline + Top-Right Blue-Rule Callout */}
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.35fr_0.65fr]">
            <h1 className="font-display text-[clamp(2.5rem,5.4vw,4.9rem)] font-medium leading-[0.95] tracking-[-0.04em]">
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
              <p className="text-[16px] font-medium leading-[1.52]">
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

          {/* Interactive 3-Cluster Hover Strip synced to live 3D WebGL cubes */}
          <div className="my-10 flex flex-1 flex-col justify-end md:my-14">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:ml-auto lg:w-[68%]">
              {HERO_CLUSTERS.map((cl) => {
                const isHov = hoveredCluster === cl.id;
                return (
                  <button
                    key={cl.id}
                    type="button"
                    onMouseEnter={() => setHoveredCluster(cl.id)}
                    onMouseLeave={() => setHoveredCluster(null)}
                    onFocus={() => setHoveredCluster(cl.id)}
                    onBlur={() => setHoveredCluster(null)}
                    className={cx(
                      "flex flex-col items-start gap-1 border px-3.5 py-3 text-left transition-colors duration-200",
                      isHov
                        ? isDarkStage
                          ? "border-[#7B8BFF] bg-[#242422]/95"
                          : "border-brand bg-white/90"
                        : isDarkStage
                        ? "border-white/15 bg-[#1A1A19]/75 hover:border-white/30"
                        : "border-black/12 bg-[#ECEAE4]/75 hover:border-black/25"
                    )}
                  >
                    <span className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.08em] opacity-70">
                      <span
                        className={cx(
                          "h-1.5 w-1.5 rounded-full",
                          isHov ? (isDarkStage ? "bg-[#7B8BFF]" : "bg-brand") : "bg-current"
                        )}
                      />
                      {cl.code}
                    </span>
                    <span className="font-display text-[14px] font-medium">{cl.label}</span>
                    <span className="font-mono text-[11px] tabular-nums opacity-75">
                      {cl.metric}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Safe-Margin Framing Labels */}
          <div
            className={cx(
              "flex flex-wrap items-center justify-between gap-4 border-t pt-4 font-mono text-[11px] uppercase tracking-[0.08em]",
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
        </section>

        <BlueTether dark={isDarkStage} />

        {/* ════════════════════════════════════════════════════════
            CHAPTER 2 — RADIAL CONCEPT GRAPH (6 Orbital Branches)
            ════════════════════════════════════════════════════════ */}
        <section
          ref={registerRef("radial")}
          className="relative mx-auto flex min-h-[88vh] max-w-[1280px] flex-col justify-between px-5 py-16 md:px-8 md:py-24 xl:px-10"
        >
          <div className="mx-auto max-w-3xl text-center">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] opacity-65">
              02 · PEMETAAN KONSEP RADIAL
            </span>
            <h2 className="mt-3 font-display text-[clamp(2rem,4.2vw,3.6rem)] font-medium leading-[1.04] tracking-[-0.03em]">
              Setiap jawaban terhubung ke{" "}
              <span className={isDarkStage ? "text-[#7B8BFF]" : "text-brand"}>
                enam pilar kompetensi
              </span>
              .
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-[15.5px] leading-relaxed opacity-75">
              Arahkan kursor pada cabang kurikulum di bawah untuk menyorot gugus konsep 3D dan melihat sebaran bukti penguasaannya.
            </p>
          </div>

          {/* Spacer allowing 3D radial clusters to breathe cleanly in center */}
          <div className="h-[220px] md:h-[290px]" aria-hidden="true" />

          {/* 6 Interactive Branch Cards with fixed tabular metrics */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {RADIAL_BRANCHES.map((br) => {
              const active = hoveredBranch === br.id;
              return (
                <button
                  key={br.id}
                  type="button"
                  onMouseEnter={() => setHoveredBranch(br.id)}
                  onMouseLeave={() => setHoveredBranch(null)}
                  onFocus={() => setHoveredBranch(br.id)}
                  onBlur={() => setHoveredBranch(null)}
                  className={cx(
                    "flex flex-col justify-between gap-2 border p-3.5 text-left transition-colors duration-200",
                    active
                      ? isDarkStage
                        ? "border-[#7B8BFF] bg-[#242422]/95"
                        : "border-brand bg-white/95"
                      : isDarkStage
                      ? "border-white/12 bg-[#1A1A19]/80 hover:border-white/30"
                      : "border-black/12 bg-[#F6F4EF]/85 hover:border-black/30"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10.5px] font-semibold tracking-[0.06em] opacity-70">
                      0{br.id + 1}
                    </span>
                    <span
                      className={cx(
                        "h-2 w-2 rounded-full transition-transform",
                        active
                          ? isDarkStage
                            ? "scale-125 bg-[#7B8BFF]"
                            : "scale-125 bg-brand"
                          : "bg-current opacity-25"
                      )}
                    />
                  </div>
                  <div>
                    <div className="font-mono text-[11px] font-semibold tracking-[0.04em]">
                      {br.title}
                    </div>
                    <div className="mt-1 text-[12px] opacity-70">{br.sub}</div>
                  </div>
                  <div className="border-t border-current/10 pt-2 font-mono text-[11.5px] font-semibold tabular-nums">
                    {br.metric}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <BlueTether dark={isDarkStage} heightClass="h-14 md:h-20" />

        {/* ════════════════════════════════════════════════════════
            CHAPTER 3 — EVIDENCE & CONCEPT RESOLUTION LEDGER
            ════════════════════════════════════════════════════════ */}
        <section
          ref={registerRef("ledger")}
          className="relative mx-auto max-w-[1280px] px-5 py-16 md:px-8 md:py-24 xl:px-10"
        >
          <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] opacity-65">
                03 · REKAM BUKTI &amp; RESOLUSI KONSEP
              </span>
              <h2 className="mt-3 font-display text-[clamp(2rem,4.2vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.03em]">
                Setiap nilai punya alamat bukti<span className={isDarkStage ? "text-[#7B8BFF]" : "text-brand"}>.</span>
              </h2>
            </div>
            <p className="text-[15px] leading-relaxed opacity-75">
              Klik baris konsep mana saja untuk membuka rekam jawaban asli dari server, pola kesalahan, dan tingkat keyakinan diagnosis.
            </p>
          </div>

          {/* Sharp 0px Corner-Ticked Editorial Table (CLS = 0, fixed columns, tabular-nums) */}
          <div
            className={cx(
              "corner-ticks mt-10 border",
              isDarkStage
                ? "border-white/15 bg-[#242422]/95"
                : "border-black/15 bg-[#F6F4EF]/95"
            )}
          >
            {/* Header Row */}
            <div
              className={cx(
                "hidden grid-cols-[2.2fr_0.8fr_0.8fr_0.9fr_1fr_32px] items-center gap-4 border-b px-5 py-3 font-mono text-[11px] uppercase tracking-[0.08em] opacity-65 md:grid",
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

            {/* Expandable Concept Rows */}
            <div className={cx("divide-y", isDarkStage ? "divide-white/12" : "divide-black/12")}>
              {LEDGER_ROWS.map((row) => {
                const isOpen = expandedRow === row.id;
                return (
                  <div key={row.id}>
                    <button
                      type="button"
                      onClick={() => setExpandedRow(isOpen ? null : row.id)}
                      aria-expanded={isOpen}
                      className={cx(
                        "grid w-full grid-cols-[1fr_auto] items-center gap-3 px-5 py-4 text-left transition-colors md:grid-cols-[2.2fr_0.8fr_0.8fr_0.9fr_1fr_32px]",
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
                      <span className="font-mono text-[14px] font-semibold tabular-nums md:block">
                        {row.score}
                      </span>
                      <span className="hidden font-mono text-[13px] tabular-nums opacity-75 md:block">
                        {row.evidence}
                      </span>
                      <span className="hidden font-mono text-[13px] tabular-nums opacity-75 md:block">
                        {row.confidence}
                      </span>
                      <span className="hidden md:block">
                        <span
                          className={cx(
                            "inline-block border px-2 py-0.5 font-mono text-[10.5px] font-medium tracking-[0.04em]",
                            row.isGap
                              ? isDarkStage
                                ? "border-[#7B8BFF]/60 text-[#7B8BFF]"
                                : "border-brand/50 text-brand"
                              : isDarkStage
                              ? "border-white/20 text-[#A39F96]"
                              : "border-black/15 text-[#63615C]"
                          )}
                        >
                          {row.status}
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
                          transition={{ duration: 0.28, ease: EASE_INERTIAL }}
                          className="overflow-hidden"
                        >
                          <div
                            className={cx(
                              "border-t px-5 py-4",
                              isDarkStage
                                ? "border-white/10 bg-[#1A1A19]/70"
                                : "border-black/10 bg-white/75"
                            )}
                          >
                            <div className="mb-2.5 font-mono text-[10.5px] uppercase tracking-[0.08em] opacity-60">
                              Rekam Jawaban Asli (Server-Scored)
                            </div>
                            <div className="flex flex-col gap-2">
                              {row.records.map((rec) => (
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
                                        "w-14 text-right font-semibold",
                                        rec.result === "SALAH"
                                          ? isDarkStage
                                            ? "text-[#7B8BFF]"
                                            : "text-brand"
                                          : "opacity-75"
                                      )}
                                    >
                                      {rec.result}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <BlueTether dark={isDarkStage} heightClass="h-14 md:h-20" />

        {/* ════════════════════════════════════════════════════════
            CHAPTER 4 — 5-STAGE DIAGNOSTIC PIPELINE (3D Core + Rail)
            ════════════════════════════════════════════════════════ */}
        <section
          ref={registerRef("pipeline")}
          className="relative mx-auto flex min-h-[85vh] max-w-[1280px] flex-col justify-between px-5 py-16 md:px-8 md:py-24 xl:px-10"
        >
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2">
            {/* Left space reserved for the 3D WebGL 6x6x6 slicing core */}
            <div className="hidden min-h-[340px] lg:block" aria-hidden="true" />

            {/* Right editorial stage panel */}
            <div className="flex flex-col gap-6">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] opacity-65">
                  04 · SIKLUS DIAGNOSTIK 5 TAHAP
                </span>
                <h2 className="mt-3 font-display text-[clamp(2rem,4vw,3.4rem)] font-medium leading-[1.02] tracking-[-0.03em]">
                  Xolearn mulai saat nilai akhir berhenti
                  <span className={isDarkStage ? "text-[#7B8BFF]" : "text-brand"}>.</span>
                </h2>
              </div>

              <div
                className={cx(
                  "corner-ticks border p-6",
                  isDarkStage
                    ? "border-white/15 bg-[#242422]/90"
                    : "border-black/15 bg-[#F6F4EF]/92"
                )}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentPipeline.key}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.24, ease: EASE_INERTIAL }}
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
              </div>
            </div>
          </div>

          {/* 5-Stage Interactive Horizontal Blue Rail */}
          <div className="mt-12">
            <div className={cx("relative h-[2px] w-full", isDarkStage ? "bg-white/15" : "bg-black/12")}>
              <motion.div
                className={cx("h-full origin-left", isDarkStage ? "bg-[#7B8BFF]" : "bg-brand")}
                animate={{ scaleX: (pipelineStep + 1) / PIPELINE_STEPS.length }}
                transition={{ duration: 0.35, ease: EASE_INERTIAL }}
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
                    onClick={() => setPipelineStep(idx)}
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
        </section>

        <BlueTether dark={isDarkStage} heightClass="h-14 md:h-20" />

        {/* ════════════════════════════════════════════════════════
            CHAPTER 5 — "TANYA GRAF KONSEP" INTERACTIVE DEMO
            ════════════════════════════════════════════════════════ */}
        <section
          ref={registerRef("ask")}
          className="relative mx-auto max-w-[1280px] px-5 py-16 md:px-8 md:py-24 xl:px-10"
        >
          <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] opacity-65">
                05 · SIMULASI PENELUSURAN GRAF
              </span>
              <h2 className="mt-3 font-display text-[clamp(2rem,4.2vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.03em]">
                Tanya graf konsep<span className={isDarkStage ? "text-[#7B8BFF]" : "text-brand"}>.</span>
              </h2>
            </div>
            <p className="text-[15px] leading-relaxed opacity-75">
              Pilih pertanyaan diagnostik di sisi kiri untuk melihat bagaimana Xolearn menelusuri simpul bukti hingga menghasilkan rekomendasi terarah.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-[0.95fr_1.05fr]">
            {/* Left Panel: Query Console */}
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

              {/* Cited Answer Output */}
              <div
                className={cx(
                  "mt-5 border-t pt-4",
                  isDarkStage ? "border-white/12" : "border-black/12"
                )}
              >
                <div className="font-mono text-[10.5px] uppercase tracking-[0.08em] opacity-60">
                  JAWABAN BERBASIS BUKTI
                </div>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeQuery.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.22, ease: EASE_INERTIAL }}
                  >
                    <p className="mt-2 text-[14px] leading-relaxed">{activeQuery.answer}</p>
                    <div className="mt-3.5 flex flex-wrap gap-2">
                      {activeQuery.citations.map((cit) => (
                        <span
                          key={cit}
                          className={cx(
                            "border px-2 py-0.5 font-mono text-[11px] font-semibold",
                            isDarkStage
                              ? "border-[#7B8BFF]/50 bg-[#7B8BFF]/12 text-[#7B8BFF]"
                              : "border-brand/40 bg-brand/[0.06] text-brand"
                          )}
                        >
                          [{cit}]
                        </span>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Right Panel: Live Interactive SVG Node-Link Graph + Fixed Latency Chip */}
            <div
              className={cx(
                "corner-ticks flex flex-col border p-5 md:p-6",
                isDarkStage
                  ? "border-white/15 bg-[#242422]/95"
                  : "border-black/15 bg-[#F6F4EF]/95"
              )}
            >
              <div className="flex items-center justify-between border-b border-current/12 pb-3 font-mono text-[11px]">
                <span className="uppercase tracking-[0.08em] opacity-65">
                  GRAF PRASYARAT · 8 SIMPUL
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
                    const isLit = activeQuery.activeEdges.includes(edge.id);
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
                          strokeWidth="2"
                          initial={false}
                          animate={{ pathLength: isLit ? 1 : 0, opacity: isLit ? 1 : 0 }}
                          transition={{ duration: 0.45, ease: EASE_INERTIAL }}
                        />
                      </g>
                    );
                  })}

                  {ASK_GRAPH_NODES.map((node) => {
                    const isLit = activeQuery.activeNodes.includes(node.id);
                    return (
                      <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                        <rect
                          x="-66"
                          y="-21"
                          width="132"
                          height="42"
                          fill={
                            isLit
                              ? isDarkStage
                                ? "#2D2D2A"
                                : "#FFFFFF"
                              : isDarkStage
                              ? "#1A1A19"
                              : "#ECEAE4"
                          }
                          stroke={
                            isLit
                              ? isDarkStage
                                ? "#7B8BFF"
                                : "#0000FF"
                              : isDarkStage
                              ? "rgba(236,234,228,0.2)"
                              : "rgba(20,20,19,0.18)"
                          }
                          strokeWidth={isLit ? "1.5" : "1"}
                        />
                        <circle
                          cx="-54"
                          cy="0"
                          r="3"
                          fill={
                            isLit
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

        {/* ════════════════════════════════════════════════════════
            CHAPTER 6 — DARK ARCHITECTURE & PROOF (3 Exploded 3D Slabs)
            ════════════════════════════════════════════════════════ */}
        <section
          ref={registerRef("architecture")}
          className="relative mx-auto min-h-[92vh] max-w-[1280px] border-t border-white/12 px-5 py-20 md:px-8 md:py-28 xl:px-10"
        >
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#7B8BFF]">
                06 · ARSITEKTUR DIAGNOSTIK
              </span>
              <h2 className="mt-3 font-display text-[clamp(2rem,4.2vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.03em]">
                Tiga lapisan di balik setiap rekomendasi<span className="text-[#7B8BFF]">.</span>
              </h2>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#A39F96]">
                Pilih lapisan di bawah untuk mengisolasi lempeng 3D di sebelah kanan dan melihat bagaimana data mentah berubah menjadi langkah belajar terarah.
              </p>

              {/* 3 Interactive Primitives synced to 3D WebGL Slabs */}
              <div className="mt-8 divide-y divide-white/12 border-y border-white/12">
                {ARCH_PRIMITIVES.map((prim) => {
                  const active = archPrimitive === prim.id;
                  return (
                    <button
                      key={prim.id}
                      type="button"
                      onMouseEnter={() => setArchPrimitive(prim.id)}
                      onClick={() => setArchPrimitive(prim.id)}
                      className={cx(
                        "flex w-full flex-col gap-2 py-5 text-left transition-colors",
                        active ? "border-l-2 border-l-[#7B8BFF] pl-4" : "pl-0 opacity-65 hover:opacity-100"
                      )}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-3 font-display text-[20px] font-medium">
                          <span className="font-mono text-[12px] text-[#7B8BFF]">{prim.index}</span>
                          {prim.name}
                        </span>
                        <span className="font-mono text-[10.5px] tracking-[0.06em] text-[#A39F96]">
                          {prim.tag}
                        </span>
                      </div>
                      <p className="text-[14px] leading-relaxed text-[#A39F96]">{prim.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right space reserved cleanly for the 3 exploded 3D WebGL slabs */}
            <div className="hidden min-h-[400px] lg:block" aria-hidden="true" />
          </div>

          {/* Minimal Editorial Proof & Transparency Carousel (01 / 04) */}
          <div className="mt-20 border-t border-white/12 pt-14">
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
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════
            CHAPTER 7 — CURRICULUM & ENGINE MATRIX (Dark + 4x4x4 Core)
            ════════════════════════════════════════════════════════ */}
        <section
          ref={registerRef("connectors")}
          className="relative mx-auto flex min-h-[88vh] max-w-[1280px] flex-col justify-between border-t border-white/12 px-5 py-20 md:px-8 md:py-24 xl:px-10"
        >
          <div className="mx-auto max-w-2xl text-center">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#7B8BFF]">
              07 · EKOSISTEM KURIKULUM &amp; MESIN EVALUASI
            </span>
            <h2 className="mt-3 font-display text-[clamp(2rem,4.1vw,3.4rem)] font-medium leading-[1.04] tracking-[-0.03em]">
              Terhubung ke satu inti graf pembelajaran<span className="text-[#7B8BFF]">.</span>
            </h2>
          </div>

          {/* 2x4 Monochrome Integration Matrix */}
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {CONNECTOR_TILES.map((tile, idx) => {
              const isHov = hoveredTileIndex === idx;
              const isDim = hoveredTileIndex !== null && !isHov;
              return (
                <button
                  key={tile.id}
                  type="button"
                  onMouseEnter={() => setHoveredTileIndex(idx)}
                  onMouseLeave={() => setHoveredTileIndex(null)}
                  onFocus={() => setHoveredTileIndex(idx)}
                  onBlur={() => setHoveredTileIndex(null)}
                  className={cx(
                    "corner-ticks flex min-h-[96px] flex-col justify-between border p-4 text-left transition-all duration-200",
                    isHov
                      ? "border-[#7B8BFF] bg-[#2D2D2A]"
                      : "border-white/14 bg-[#242422]/90 hover:border-white/30",
                    isDim && "opacity-45"
                  )}
                >
                  <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#A39F96]">
                    {tile.cat}
                  </span>
                  <span className="font-display text-[15.5px] font-medium text-[#ECEAE4]">
                    {tile.name}
                  </span>
                  <span className="font-mono text-[11px] text-[#7B8BFF]">{tile.stat}</span>
                </button>
              );
            })}
          </div>

          {/* Curved Blue Splines funneling down into the rotating 4x4x4 3D WebGL core */}
          <div className="pointer-events-none relative mx-auto mt-4 h-[250px] w-full max-w-[960px] md:h-[290px]" aria-hidden="true">
            <svg viewBox="0 0 960 250" className="h-full w-full overflow-visible">
              {[120, 360, 600, 840].map((startX, i) => {
                const lit =
                  hoveredTileIndex === null ||
                  hoveredTileIndex % 4 === i;
                return (
                  <path
                    key={i}
                    d={`M ${startX} 0 C ${startX} 135, 480 115, 480 218`}
                    fill="none"
                    stroke={lit ? "#7B8BFF" : "rgba(236,234,228,0.16)"}
                    strokeWidth={hoveredTileIndex !== null && lit ? "2.2" : "1.2"}
                    style={{ transition: "stroke 220ms ease, stroke-width 220ms ease" }}
                  />
                );
              })}
              <circle cx="480" cy="222" r="4" fill="#7B8BFF" />
            </svg>
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════
            CHAPTER 8 — FULL-BLEED #0000FF CONVERSION CLIMAX
            ════════════════════════════════════════════════════════ */}
        <section
          ref={registerRef("climax")}
          className="relative flex min-h-[78vh] flex-col items-center justify-center overflow-hidden bg-brand px-5 py-24 text-center text-white md:px-8 xl:px-10"
        >
          {/* Subtle architectural concentric ring backdrop */}
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15 md:h-[760px] md:w-[760px]"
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

            {/* Minimal sharp white conversion bar (Master Spec §7 Ch8) */}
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
