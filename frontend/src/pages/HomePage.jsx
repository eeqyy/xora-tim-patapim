// ============================================================
// XOLEARN — Home Page (Sums Lab Scroll Choreography · Framer Motion · #0000FF)
// frontend/src/pages/HomePage.jsx
// ============================================================

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValueEvent,
  AnimatePresence,
} from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useNavbarControl } from "../context/NavbarContext";
import { Link, useRouter } from "../context/RouterContext";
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
  IconCheck,
  IconAlertTriangle,
} from "../components/Icons";

// Critically-damped physics (damping ratio > 1, nol pantulan/overshoot ala Sums Lab)
const SPRING_CFG = { stiffness: 105, damping: 32, mass: 0.45 };
const EASE_OUT = [0.22, 1, 0.36, 1];
const HERO_SCATTER_CHARS = "mudah dibaca".split("");

/* Angka KPI yang menggulir mulus antar-step di Lineage Inspector */
function RollingBigNumber({ value }) {
  const numericMatch = /^(\d+)%$/.exec(String(value));
  const targetNum = numericMatch ? Number(numericMatch[1]) : null;
  const springVal = useSpring(targetNum ?? 72, { stiffness: 90, damping: 24, mass: 0.4 });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (targetNum === null) {
      setDisplay(value);
      return;
    }
    springVal.set(targetNum);
  }, [targetNum, value, springVal]);

  useMotionValueEvent(springVal, "change", (latest) => {
    if (targetNum !== null) {
      setDisplay(`${Math.round(latest)}%`);
    }
  });

  return <>{display}</>;
}

/* Per-karakter zero-gravity scatter saat hero digulir keluar (GPU transform-only) */
function ScatterChar({ ch, index, smooth }) {
  const yDrift = -14 - ((index * 17) % 34);
  const rotDrift = index % 2 === 0 ? -4 - (index % 5) : 3 + (index % 5);
  const y = useTransform(smooth, [0.18, 0.82], [0, yDrift]);
  const rotate = useTransform(smooth, [0.18, 0.82], [0, rotDrift]);
  const opacity = useTransform(smooth, [0.42, 0.9], [1, 0.15]);

  if (ch === " ") {
    return <span className="inline-block w-[0.26em]" aria-hidden="true">&nbsp;</span>;
  }

  return (
    <motion.span
      style={{ y, rotate, opacity }}
      className="inline-block will-change-transform"
    >
      {ch}
    </motion.span>
  );
}

/* ── Data Scene 3: Scroll-Driven Lineage Inspector (frame_04) ── */
const LINEAGE_STEPS = [
  {
    step: 1,
    name: "Web Development",
    value: "72%",
    breadcrumb: "Web Development",
    eyebrow: "kurikulum · tingkat penguasaan",
    bigNum: "72%",
    narrativeTitle: "Dimulai dari gambaran besar subjek",
    narrativeBody:
      "Skor rata-rata memberi sinyal awal, tetapi belum menjelaskan konsep spesifik mana yang menyebabkan kesalahan berulang.",
    meta: [
      { k: "SUBJEK", v: "Web Dev" },
      { k: "LEVEL", v: "5 tingkat" },
      { k: "TOPIK", v: "19 topik" },
      { k: "KONSEP", v: "56 konsep" },
      { k: "STATUS", v: "Aktif" },
      { k: "SUMBER", v: "Bukti riil" },
    ],
    activeRow: 0,
  },
  {
    step: 2,
    name: "Async JavaScript",
    value: "55%",
    breadcrumb: "Web Development / Async JavaScript",
    eyebrow: "topik · asesmen diagnostik",
    bigNum: "55%",
    narrativeTitle: "Menyempit ke topik yang rapuh",
    narrativeBody:
      "Sistem memisahkan topik yang sudah kokoh dari topik yang di bawah standar kelulusan berdasarkan bobot jawaban.",
    meta: [
      { k: "TOPIK", v: "Async JS" },
      { k: "TINGKAT", v: "Lanjut" },
      { k: "STATUS", v: "Celah" },
      { k: "KKM", v: "70%" },
      { k: "DIJAWAB", v: "20 soal" },
      { k: "ARAH", v: "Telusuri" },
    ],
    activeRow: 1,
  },
  {
    step: 3,
    name: "Promises & Flow",
    value: "48%",
    breadcrumb: "Web Development / Async JavaScript / Promises",
    eyebrow: "prasyarat · relasi konsep",
    bigNum: "48%",
    narrativeTitle: "Melacak ke konsep prasyarat terkait",
    narrativeBody:
      "Alih-alih langsung mengulang soal acak, Xolearn mengecek apakah fondasi prasyarat di bawahnya ikut bermasalah.",
    meta: [
      { k: "KONSEP", v: "Promises" },
      { k: "PERAN", v: "Prasyarat" },
      { k: "STATUS", v: "Verifikasi" },
      { k: "KEYAKINAN", v: "82%" },
      { k: "BUKTI", v: "5 butir" },
      { k: "POLA", v: "Urutan async" },
    ],
    activeRow: 2,
  },
  {
    step: 4,
    name: "Execution Scope",
    value: "35%",
    breadcrumb: "Web Development / Async JS / Promises / Scope",
    eyebrow: "akar masalah · terkonfirmasi",
    bigNum: "35%",
    narrativeTitle: "Akar kendala ditemukan secara pasti",
    narrativeBody:
      "Kesenjangan pada closure & alur eksekusi menjadi pemicu kegagalan di topik lanjutan. Inilah titik remediasi paling efektif.",
    meta: [
      { k: "AKAR", v: "Scope" },
      { k: "STATUS", v: "Terkonfirmasi" },
      { k: "PRIORITAS", v: "P1" },
      { k: "KEYAKINAN", v: "91%" },
      { k: "BUKTI", v: "4 butir" },
      { k: "REMEDI", v: "Latihan P1" },
    ],
    activeRow: 2,
  },
  {
    step: 5,
    name: "bukti_soal_14",
    value: "SALAH",
    breadcrumb: "Web Development / Async JS / Promises / Scope / bukti_soal_14",
    eyebrow: "evidence · baris #14 (server-scored)",
    bigNum: "0 / 10",
    narrativeTitle: "Setiap diagnosis merujuk bukti asli",
    narrativeBody:
      "Semua kesimpulan diagnostik dapat dilacak balik hingga jawaban asli peserta yang dinilai langsung di sisi server.",
    meta: [
      { k: "ID BUKTI", v: "EV-014" },
      { k: "TIPE", v: "Kode / MCQ" },
      { k: "PILIHAN", v: "Opsi C" },
      { k: "KUNCI", v: "Server-side" },
      { k: "WAKTU", v: "14 detik" },
      { k: "AUDIT", v: "Immutable" },
    ],
    activeRow: 3,
  },
];

const EVIDENCE_ROWS = [
  { id: "11", concept: "HTML Semantics", result: "BENAR", score: "100%" },
  { id: "12", concept: "Async JavaScript", result: "SALAH", score: "55%" },
  { id: "13", concept: "Promises & Scope", result: "SALAH", score: "35%" },
  { id: "14", concept: "Execution Scope", result: "AKAR GAP", score: "0 / 10" },
];

/* ── Data Scene 4: 5-Stage Living Graph & Captures (frame_05–06) ── */
const GRAPH_STAGES = [
  {
    key: "asesmen",
    label: "Asesmen",
    title: "Kerjakan asesmen diagnostik",
    desc: "Peserta menjawab soal terstruktur (pilihan ganda, pasangan konsep, dan analisis kode) tanpa bocornya kunci jawaban.",
    activeNodes: [0, 1],
    photo: {
      alt: "Tampilan memilih dan mengerjakan asesmen diagnostik",
      light: { src: "/alur/kerjakan-asesmen.webp", w: 1039, h: 616 },
      dark: { src: "/alur/kerjakan-asesmen-dark.webp", w: 895, h: 592 },
    },
  },
  {
    key: "bukti",
    label: "Bukti",
    title: "Setiap jawaban menjadi bukti belajar",
    desc: "Penilaian dilakukan di sisi server lalu dicatat sebagai bukti permanen per konsep beserta pola kesalahannya.",
    activeNodes: [0, 1, 2],
    photo: {
      alt: "Tampilan analisis pola jawaban dan penguasaan konsep",
      light: { src: "/alur/analisis-bukti.webp", w: 1004, h: 625 },
      dark: { src: "/alur/analisis-bukti-dark.webp", w: 938, h: 594 },
    },
  },
  {
    key: "peta",
    label: "Peta Gap",
    title: "Deteksi celah penguasaan konsep",
    desc: "Sistem membedakan konsep yang sudah dikuasai, butuh verifikasi, atau sudah terkonfirmasi memiliki kesenjangan.",
    activeNodes: [1, 2, 3, 4],
    photo: {
      alt: "Tampilan peta kesenjangan konsep dan konsep prasyarat",
      light: { src: "/alur/peta-kesenjangan.webp", w: 800, h: 529 },
      dark: { src: "/alur/peta-kesenjangan-dark.webp", w: 896, h: 521 },
    },
  },
  {
    key: "prasyarat",
    label: "Prasyarat",
    title: "Telusuri sampai konsep prasyarat",
    desc: "Graf kurikulum menautkan topik lanjutan ke fondasi prasyaratnya agar latihan tidak salah sasaran.",
    activeNodes: [0, 2, 3, 4, 5],
    photo: {
      alt: "Tampilan peta kesenjangan konsep dan konsep prasyarat",
      light: { src: "/alur/peta-kesenjangan.webp", w: 800, h: 529 },
      dark: { src: "/alur/peta-kesenjangan-dark.webp", w: 896, h: 521 },
    },
  },
  {
    key: "verifikasi",
    label: "Verifikasi",
    title: "Latih terarah & verifikasi ulang",
    desc: "Setelah latihan remediasi selesai, verifikasi mengukur ulang peningkatan penguasaan konsep secara objektif.",
    activeNodes: [0, 1, 2, 3, 4, 5],
    photo: {
      alt: "Tampilan latihan terarah dan pemantauan pertumbuhan",
      light: { src: "/alur/latih-verifikasi.webp", w: 929, h: 607 },
      dark: { src: "/alur/latih-verifikasi-dark.webp", w: 892, h: 591 },
    },
  },
];

const GRAPH_SATELLITES = [
  { id: 0, label: "HTML", x: 110, y: 66 },
  { id: 1, label: "CSS Layout", x: 520, y: 62 },
  { id: 2, label: "DOM", x: 78, y: 175 },
  { id: 3, label: "Scope", x: 545, y: 175 },
  { id: 4, label: "Promises", x: 135, y: 276 },
  { id: 5, label: "Async JS", x: 505, y: 276 },
];

const STRENGTHS = [
  "Menemukan akar masalah sampai konsep prasyarat, bukan berhenti di nilai total.",
  "Rekomendasi belajar menyesuaikan kesenjangan tiap pengguna.",
  "Progres dinilai dari bukti jawaban nyata dan riwayat sesi, jadi lebih objektif.",
  "Peta pembelajaran menunjukkan urutan materi sesuai kesiapan kognitif.",
  "Pengajar dan pengelola punya ruang untuk mengatur bank soal dan memantau siswa.",
];

const LIMITATIONS = [
  "Kualitas diagnosis bergantung pada mutu soal yang disusun pengajar.",
  "Bukan pengganti penilaian resmi atau ujian akhir.",
  "Saran belajar bersifat rekomendasi; keputusan akhir tetap pada pengajar.",
  "Materi yang bisa didiagnosis sebatas yang tersedia di bank soal.",
  "Memerlukan koneksi internet; belum tersedia mode luring.",
];

const WAFFLE_CELLS = Array.from({ length: 100 }, (_, i) => {
  if (i < 64) return "mastered";
  if (i < 86) return "progress";
  if (i < 96) return "gap";
  return "review";
});

/* ── Isometric Modular Cube Primitives ── */
function IsoCube({ x, y, size = 18, accent = false, dark = false }) {
  const w = size * 0.866;
  const h = size * 0.5;
  const topFill = accent ? "#0000FF" : dark ? "#E2E0D9" : "#F5F4F0";
  const leftFill = accent ? "#0000CC" : dark ? "#B8B5AD" : "#DDDAD3";
  const rightFill = accent ? "#000099" : dark ? "#8C8982" : "#C9C6BE";
  const stroke = accent ? "#0000CC" : dark ? "#272625" : "#9E9B94";

  return (
    <g transform={`translate(${x}, ${y})`}>
      <polygon
        points={`0,${-size} ${w},${-h} 0,0 ${-w},${-h}`}
        fill={topFill}
        stroke={stroke}
        strokeWidth="0.7"
      />
      <polygon
        points={`${-w},${-h} 0,0 0,${size} ${-w},${h}`}
        fill={leftFill}
        stroke={stroke}
        strokeWidth="0.7"
      />
      <polygon
        points={`${w},${-h} 0,0 0,${size} ${w},${h}`}
        fill={rightFill}
        stroke={stroke}
        strokeWidth="0.7"
      />
    </g>
  );
}

function IsoCluster({ cx: originX, cy: originY, size = 14, dark = false, accentCenter = false }) {
  const coords = [];
  for (let z = 0; z < 3; z++) {
    for (let x = 0; x < 3; x++) {
      for (let y = 0; y < 3; y++) {
        if (x === 1 && y === 1 && z === 1) continue;
        const isoX = originX + (x - y) * size * 0.88;
        const isoY = originY + (x + y) * size * 0.5 - z * size * 0.96;
        const isTopFront = x === 2 && y === 2 && z === 2;
        coords.push({ isoX, isoY, depth: x + y + z * 0.1, isTopFront });
      }
    }
  }
  coords.sort((a, b) => a.depth - b.depth);

  return (
    <g>
      {coords.map((c, idx) => (
        <IsoCube
          key={idx}
          x={c.isoX}
          y={c.isoY}
          size={size}
          dark={dark}
          accent={accentCenter && c.isTopFront}
        />
      ))}
    </g>
  );
}

function StepPhoto({ photo, isDark, eager = false }) {
  const srcObj = isDark ? photo.dark : photo.light;
  return (
    <img
      src={srcObj.src}
      width={srcObj.w}
      height={srcObj.h}
      alt={photo.alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      className="block h-auto w-full"
    />
  );
}

/* ════════════════════════════════════════════════════════════
   SCENE 1 — SCROLL-CHOREOGRAPHED HERO (frame_01 -> frame_02)
   ════════════════════════════════════════════════════════════ */
function HeroScene({ isDark, navigate }) {
  const containerRef = useRef(null);
  const [heroReticle, setHeroReticle] = useState(false);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });
  const smooth = useSpring(scrollYProgress, SPRING_CFG);

  // Staggered headline splits apart gently on scroll exit (frame_02)
  const line1X = useTransform(smooth, [0, 0.75], [0, -44]);
  const line2X = useTransform(smooth, [0, 0.75], [0, 48]);
  const heroFade = useTransform(smooth, [0.58, 0.98], [1, 0.1]);

  // Scattered left cubes converge rightward into the structured cluster
  const scatterShiftX = useTransform(smooth, [0, 0.7], [0, 110]);
  const midClusterX = useTransform(smooth, [0, 0.7], [0, 55]);
  const pathDraw = useTransform(smooth, [0, 0.55], [0.22, 1]);
  const rightClusterScale = useTransform(smooth, [0, 0.65], [0.96, 1.07]);

  // Titik periode #0000FF lepas ke bawah menarik benang vertikal (damped lag)
  const dotDropY = useTransform(smooth, [0.12, 0.86], [0, 96]);
  const exitThreadScale = useTransform(smooth, [0.24, 0.9], [0, 1]);
  const exitDotOpacity = useTransform(smooth, [0.45, 0.85], [0, 1]);

  const lineMuted = isDark ? "#41403E" : "#BDBAB3";
  const scattered = [
    { x: 58, y: 66, s: 12 },
    { x: 108, y: 112, s: 11 },
    { x: 148, y: 58, s: 13 },
    { x: 192, y: 132, s: 12 },
    { x: 245, y: 88, s: 13, accent: true },
    { x: 298, y: 140, s: 11 },
    { x: 355, y: 74, s: 13 },
    { x: 410, y: 120, s: 12 },
  ];

  return (
    <section ref={containerRef} className={cx("relative border-b lg:h-[175vh]", HAIRLINE)}>
      <div className="lg:sticky lg:top-[58px] lg:flex lg:h-[calc(100dvh-58px)] lg:flex-col lg:justify-between">
        <motion.div
          style={{ opacity: heroFade }}
          className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col justify-between px-5 pt-10 pb-8 md:px-8 md:pt-14 md:pb-10 xl:px-10"
        >
          {/* Top staggered headline + right #0000FF vertical-rule callout */}
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.35fr_0.65fr]">
            <h1
              className={cx(
                "font-display text-[clamp(2.55rem,6vw,5.1rem)] font-medium leading-[0.94] tracking-[-0.035em]",
                INK
              )}
            >
              <motion.span
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: EASE_OUT }}
                style={{ x: line1X }}
                className="block will-change-transform"
              >
                Buat data
              </motion.span>
              <motion.span
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.08, ease: EASE_OUT }}
                style={{ x: line2X }}
                className="block will-change-transform md:pl-[12%]"
              >
                pemahaman
              </motion.span>
              <motion.span
                initial={{ opacity: 0, y: 32 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.16, ease: EASE_OUT }}
                className="block md:pl-[4%]"
              >
                <span className="sr-only">mudah dibaca.</span>
                <span aria-hidden="true">
                  {HERO_SCATTER_CHARS.map((ch, idx) => (
                    <ScatterChar key={idx} ch={ch} index={idx} smooth={smooth} />
                  ))}
                  <motion.span
                    style={{ y: dotDropY }}
                    className="relative inline-block text-brand will-change-transform"
                  >
                    .
                    <motion.span
                      animate={{ scale: [1, 1.9, 1], opacity: [0.45, 0, 0.45] }}
                      transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
                      className="pointer-events-none absolute left-1/2 bottom-[0.18em] h-4 w-4 -translate-x-1/2 rounded-full border border-brand/60"
                    />
                  </motion.span>
                </span>
              </motion.span>
            </h1>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.22, ease: EASE_OUT }}
              className="flex flex-col gap-5 border-l-2 border-brand pl-5 lg:mt-3"
            >
              <p className={cx("text-[15.5px] leading-[1.55] font-medium", INK)}>
                Lihat konsep mana yang sudah kokoh dan mana yang rapuh, ditelusuri dari setiap jawaban sampai ke akar prasyaratnya.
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

          {/* Horizontal Scroll-Driven Isometric Cube Assembly Band */}
          <div className="relative my-6 md:my-8">
            <svg
              viewBox="0 0 920 205"
              className="h-auto w-full"
              role="img"
              aria-label="Diagram alur pemetaan jawaban tersebar menjadi struktur penguasaan konsep"
            >
              <line
                x1="20"
                y1="104"
                x2="900"
                y2="104"
                stroke={lineMuted}
                strokeWidth="0.75"
                strokeDasharray="3 4"
              />

              {/* Animated #0000FF trace line drawing left-to-right */}
              <motion.path
                d="M 148 58 L 245 88 L 355 74 L 540 104 L 725 104"
                fill="none"
                stroke="#0000FF"
                strokeWidth="1.35"
                style={{ pathLength: pathDraw }}
              />
              <path
                d="M 108 112 L 192 132 L 298 140 L 410 120 L 540 104"
                fill="none"
                stroke={lineMuted}
                strokeWidth="1"
              />

              {/* Scattered cubes converging right as you scroll */}
              <motion.g style={{ x: scatterShiftX }}>
                {scattered.map((c, idx) => (
                  <IsoCube key={idx} x={c.x} y={c.y} size={c.s} dark={isDark} accent={c.accent} />
                ))}
                <circle cx="245" cy="88" r="3.5" fill="#0000FF" />
              </motion.g>

              {/* Intermediate mapped cluster */}
              <motion.g style={{ x: midClusterX }}>
                <g transform="translate(525, 108)">
                  <IsoCube x={-16} y={-8} size={13} dark={isDark} />
                  <IsoCube x={16} y={-8} size={13} dark={isDark} />
                  <IsoCube x={0} y={14} size={13} dark={isDark} accent />
                  <IsoCube x={0} y={-20} size={13} dark={isDark} />
                </g>
                <circle cx="628" cy="104" r="3.5" fill="#0000FF" />
              </motion.g>

              {/* Right structured 3x3x3 mastery cube + interactive hover reticle ala t07 */}
              <motion.g
                style={{ scale: rightClusterScale, transformOrigin: "760px 104px" }}
                onMouseEnter={() => setHeroReticle(true)}
                onMouseLeave={() => setHeroReticle(false)}
                className="cursor-pointer"
              >
                <rect x="695" y="28" width="130" height="148" fill="transparent" />
                <IsoCluster cx={760} cy={104} size={15} dark={isDark} accentCenter />
                <g
                  style={{ opacity: heroReticle ? 1 : 0.45, transition: "opacity 220ms ease-out" }}
                  stroke="#0000FF"
                  strokeWidth="1.4"
                  fill="none"
                >
                  <path d="M 702 44 L 702 34 L 712 34" />
                  <path d="M 818 44 L 818 34 L 808 34" />
                  <path d="M 702 158 L 702 168 L 712 168" />
                  <path d="M 818 158 L 818 168 L 808 168" />
                </g>
                <g
                  style={{
                    opacity: heroReticle ? 1 : 0,
                    transform: heroReticle ? "translateY(0px)" : "translateY(4px)",
                    transition: "opacity 200ms ease-out, transform 200ms ease-out",
                  }}
                >
                  <rect
                    x="676"
                    y="6"
                    width="168"
                    height="22"
                    rx="2"
                    fill={isDark ? "#2A2A28" : "#F8F7F3"}
                    stroke="#0000FF"
                    strokeWidth="0.9"
                  />
                  <rect x="684" y="14" width="6" height="6" fill="#0000FF" />
                  <text
                    x="696"
                    y="20.5"
                    className="font-mono text-[9.5px] font-semibold"
                    fill={isDark ? "#E6E4DD" : "#1C1B1A"}
                  >
                    WEB DEV · 56 KONSEP · AKTIF
                  </text>
                </g>
              </motion.g>
            </svg>
          </div>

          {/* Bottom IN / OUT metadata rail */}
          <div
            className={cx(
              "flex flex-wrap items-center justify-between gap-4 border-t pt-3.5 font-mono text-[11.5px]",
              HAIRLINE,
              MUTED
            )}
          >
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
              <span>IN / JAWABAN &amp; BUKTI ASESMEN</span>
            </div>
            <div className="flex items-center gap-2">
              <span>OUT / AKAR KONSEP &amp; REMEDIASI</span>
              <span className="h-1.5 w-1.5 bg-brand" aria-hidden="true" />
            </div>
          </div>
        </motion.div>

        {/* Scroll-grown #0000FF thread extending down out of hero (desktop) */}
        <div
          className="pointer-events-none absolute bottom-0 left-1/2 hidden -translate-x-1/2 flex-col items-center lg:flex"
          aria-hidden="true"
        >
          <motion.span
            style={{ scaleY: exitThreadScale }}
            className="h-16 w-px origin-top bg-brand"
          />
          <motion.span
            style={{ opacity: exitDotOpacity }}
            className="h-2.5 w-2.5 -translate-y-1 rounded-full bg-brand"
          />
        </div>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════════
   SCENE 2 — MISSION REVEAL + BREATHING CORRIDOR + 6-POLYCUBE EXPLOSION
   ════════════════════════════════════════════════════════════ */
function CubeNarrativeScene({ isDark }) {
  const missionRef = useRef(null);
  const ref = useRef(null);

  const { scrollYProgress: missionProg } = useScroll({
    target: missionRef,
    offset: ["start 85%", "center 45%"],
  });
  const missionSmooth = useSpring(missionProg, SPRING_CFG);
  const missionInkOpacity = useTransform(missionSmooth, [0.1, 0.85], [0.28, 1]);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const smooth = useSpring(scrollYProgress, SPRING_CFG);

  const threadTop = useTransform(smooth, [0.04, 0.38], [0, 1]);
  const threadBottom = useTransform(smooth, [0.64, 0.94], [0, 1]);
  const cubeScale = useTransform(smooth, [0.1, 0.45, 0.72], [0.8, 1.04, 0.82]);
  const cubeOpacity = useTransform(smooth, [0.5, 0.66], [1, 0.14]);
  const explosionOpacity = useTransform(smooth, [0.46, 0.68], [0, 1]);
  const explosionSpread = useTransform(smooth, [0.46, 0.82], [0.15, 1]);
  const leftX = useTransform(smooth, [0.16, 0.42], [-36, 0]);
  const leftOpacity = useTransform(smooth, [0.16, 0.4], [0, 1]);
  const rightX = useTransform(smooth, [0.24, 0.5], [36, 0]);
  const rightOpacity = useTransform(smooth, [0.24, 0.48], [0, 1]);

  // 6 polycube radial arc offsets (t13 -> t14)
  const polyArc = [
    { dx: -155, dy: 72 },
    { dx: -95, dy: 102 },
    { dx: -32, dy: 116 },
    { dx: 34, dy: 116 },
    { dx: 96, dy: 102 },
    { dx: 155, dy: 72 },
  ];

  return (
    <>
      {/* Editorial Mission Beat + Breathing-Room Exhale Corridor (t09 -> t11) */}
      <section ref={missionRef} className={cx("relative border-b py-24 md:py-36", HAIRLINE)}>
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-12 px-5 md:grid-cols-[1.35fr_0.65fr] md:px-8 xl:px-10">
          <motion.p
            style={{ opacity: missionInkOpacity }}
            className={cx(
              "font-display text-[clamp(1.65rem,3.4vw,2.75rem)] font-medium leading-[1.2] tracking-[-0.025em]",
              INK
            )}
          >
            Xolearn membangun{" "}
            <span className="text-brand">lapisan diagnostik</span> agar setiap siswa dan pengajar
            memahami akar penguasaan konsep di balik setiap nilai asesmen.
          </motion.p>
          <div className="hidden flex-col items-center justify-center md:flex" aria-hidden="true">
            <motion.span
              style={{ scaleY: missionSmooth }}
              className="h-36 w-px origin-top bg-brand"
            />
            <span className="h-2.5 w-2.5 rounded-full bg-brand" />
          </div>
        </div>
      </section>

      <section ref={ref} className={cx("relative border-b lg:h-[195vh]", HAIRLINE)}>
        <div className="lg:sticky lg:top-[58px] lg:flex lg:h-[calc(100dvh-58px)] lg:flex-col lg:justify-between">
          {/* Top growing blue thread */}
          <div className="flex flex-col items-center" aria-hidden="true">
            <motion.span
              style={{ scaleY: threadTop }}
              className="h-14 w-px origin-top bg-brand md:h-20"
            />
            <span className="h-2.5 w-2.5 rounded-full bg-brand" />
          </div>

          {/* Center flanked cube -> 6-polycube radial tether explosion */}
          <div className="mx-auto w-full max-w-[1280px] px-5 py-8 md:px-8 xl:px-10">
            <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-[1fr_auto_1fr] md:gap-10">
              <motion.p
                style={{ x: leftX, opacity: leftOpacity }}
                className={cx("text-[18px] leading-[1.48] will-change-transform md:text-right md:text-[21px]", MUTED)}
              >
                Xolearn memetakan{" "}
                <strong className={cx("font-semibold", INK)}>penguasaan konsep secara utuh</strong>{" "}
                di seluruh level dan topik kurikulum
              </motion.p>

              <div className="relative mx-auto w-[280px] md:w-[340px]" aria-hidden="true">
                <svg viewBox="0 0 380 210" className="h-auto w-full overflow-visible">
                  {/* Solid 3x3x3 cube docking phase */}
                  <motion.g
                    style={{ scale: cubeScale, opacity: cubeOpacity, transformOrigin: "190px 104px" }}
                  >
                    <IsoCluster cx={190} cy={104} size={15} dark={isDark} accentCenter />
                  </motion.g>

                  {/* 6-polycube radial tether explosion (t14) */}
                  <motion.g
                    style={{
                      opacity: explosionOpacity,
                      scale: explosionSpread,
                      transformOrigin: "190px 30px",
                    }}
                  >
                    <circle cx="190" cy="30" r="4.5" fill="#0000FF" />
                    {polyArc.map((p, idx) => {
                      const tx = 190 + p.dx;
                      const ty = 30 + p.dy;
                      const mx1 = 190 + p.dx * 0.45;
                      const my1 = 30 + p.dy * 0.45;
                      const mx2 = 190 + p.dx * 0.72;
                      const my2 = 30 + p.dy * 0.72;
                      return (
                        <g key={idx}>
                          <line
                            x1="190"
                            y1="30"
                            x2={tx}
                            y2={ty}
                            stroke="#0000FF"
                            strokeWidth="1.2"
                          />
                          <circle cx={mx1} cy={my1} r="2" fill="#0000FF" />
                          <circle cx={mx2} cy={my2} r="2" fill="#0000FF" />
                          <IsoCube x={tx} y={ty + 8} size={11} dark={isDark} accent={idx === 2} />
                          <IsoCube x={tx + 10} y={ty + 14} size={11} dark={isDark} />
                        </g>
                      );
                    })}
                  </motion.g>
                </svg>
              </div>

              <motion.p
                style={{ x: rightX, opacity: rightOpacity }}
                className={cx("text-[18px] leading-[1.48] will-change-transform md:text-[21px]", MUTED)}
              >
                dan menautkan setiap kesalahan kembali ke{" "}
                <strong className={cx("font-semibold", INK)}>prasyarat dan bukti jawaban</strong>{" "}
                di baliknya.
              </motion.p>
            </div>
          </div>

          {/* Bottom growing blue thread bridging into Scene 3 */}
          <div className="flex flex-col items-center" aria-hidden="true">
            <motion.span
              style={{ scaleY: threadBottom }}
              className="h-14 w-px origin-top bg-brand md:h-20"
            />
          </div>
        </div>
      </section>
    </>
  );
}

/* ════════════════════════════════════════════════════════════
   SCENE 3 — SCROLL-PINNED LINEAGE INSPECTOR (frame_04)
   ════════════════════════════════════════════════════════════ */
function LineageInspectorScene() {
  const containerRef = useRef(null);
  const [activeLineage, setActiveLineage] = useState(0);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });
  const smooth = useSpring(scrollYProgress, SPRING_CFG);

  // Sequenced architectural settle (t15 -> t16): kartu meluruskan sudut dulu, baru kolom kanan muncul
  const cardRotateZ = useTransform(smooth, [0, 0.14], [-3.2, 0]);
  const cardScale = useTransform(smooth, [0, 0.14], [0.96, 1]);
  const sideOpacity = useTransform(smooth, [0.08, 0.2], [0.2, 1]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) return;
    const idx = Math.min(LINEAGE_STEPS.length - 1, Math.max(0, Math.floor(latest * LINEAGE_STEPS.length)));
    setActiveLineage((prev) => (prev === idx ? prev : idx));
  });

  const currentLineage = LINEAGE_STEPS[activeLineage] || LINEAGE_STEPS[0];

  return (
    <section ref={containerRef} className={cx("relative border-b lg:h-[290vh]", HAIRLINE)}>
      <div className="lg:sticky lg:top-[58px] lg:flex lg:h-[calc(100dvh-58px)] lg:items-center">
        <div className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 lg:py-8 xl:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55, ease: EASE_OUT }}
              className={cx(
                "font-display text-[clamp(2rem,4.2vw,3.4rem)] font-medium leading-[1.02] tracking-[-0.03em]",
                INK
              )}
            >
              <span className="block">Setiap jawaban</span>
              <span className="block">
                punya alamat konsep<span className="text-brand">.</span>
              </span>
            </motion.h2>
            <span className={cx("hidden font-mono text-[12px] lg:inline", MUTED)}>
              Gulir untuk menelusuri 1 → 5
            </span>
          </div>

          <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.45fr_0.55fr] lg:gap-10">
            {/* Elevated Corner-Ticked Inspector Frame with critically damped un-tilt */}
            <motion.div
              style={{ rotate: cardRotateZ, scale: cardScale }}
              className={cx("corner-ticks border bg-surface will-change-transform dark:bg-surface-dark", HAIRLINE)}
            >
              {/* Top breadcrumb + continuous scroll progress bar */}
              <div className={cx("relative border-b px-4 py-2.5 font-mono text-[11.5px]", HAIRLINE, MUTED)}>
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate">{currentLineage.breadcrumb}</span>
                  <span className="shrink-0 text-accent">
                    {currentLineage.step} / {LINEAGE_STEPS.length}
                  </span>
                </div>
                <motion.div
                  style={{ scaleX: smooth }}
                  className="absolute inset-x-0 bottom-0 hidden h-[2px] origin-left bg-brand lg:block"
                  aria-hidden="true"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[0.44fr_0.56fr]">
                {/* Left 5-step vertical trace list with sliding Framer layoutId bar */}
                <div className={cx("border-b md:border-b-0 md:border-r", HAIRLINE)} role="tablist" aria-label="Jalur penelusuran konsep">
                  {LINEAGE_STEPS.map((item, idx) => {
                    const isActive = idx === activeLineage;
                    return (
                      <button
                        key={item.step}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveLineage(idx)}
                        className={cx(
                          "relative flex min-h-[52px] w-full items-center justify-between gap-3 border-b px-4 py-3 text-left transition-colors last:border-b-0",
                          HAIRLINE
                        )}
                      >
                        {isActive ? (
                          <motion.span
                            layoutId="lineageActiveBg"
                            transition={{ duration: 0.26, ease: EASE_OUT }}
                            className="pointer-events-none absolute inset-0 border-l-2 border-l-brand bg-brand/[0.08] dark:bg-brand/20"
                            aria-hidden="true"
                          />
                        ) : null}
                        <span className="relative z-10 flex min-w-0 items-center gap-3">
                          <span
                            className={cx(
                              "font-mono text-[11px] font-semibold tabular-nums",
                              isActive ? "text-accent" : MUTED
                            )}
                          >
                            {item.step}
                          </span>
                          <span
                            className={cx(
                              "truncate text-[13.5px] font-semibold",
                              isActive ? INK : MUTED
                            )}
                          >
                            {item.name}
                          </span>
                        </span>
                        <span
                          className={cx(
                            "relative z-10 shrink-0 font-mono text-[12px] font-semibold tabular-nums",
                            isActive ? "text-accent" : MUTED
                          )}
                        >
                          {item.value}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Right detail inspector pane with AnimatePresence */}
                <div className="flex flex-col justify-between p-5">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentLineage.step}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.22, ease: EASE_OUT }}
                    >
                      <div className={cx("font-mono text-[11.5px]", MUTED)}>
                        {currentLineage.eyebrow}
                      </div>
                      <div
                        className={cx(
                          "mt-2 font-display text-[36px] font-medium leading-none tabular-nums md:text-[42px]",
                          INK
                        )}
                      >
                        <RollingBigNumber value={currentLineage.bigNum} />
                      </div>

                      <div className={cx("mt-5 grid grid-cols-3 gap-x-4 gap-y-3 border-t pt-4", HAIRLINE)}>
                        {currentLineage.meta.map((m) => (
                          <div key={m.k} className="min-w-0">
                            <div className={cx("font-mono text-[11px]", MUTED)}>{m.k}</div>
                            <div className={cx("mt-0.5 truncate text-[12.5px] font-semibold", INK)}>
                              {m.v}
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {/* 4-row raw evidence preview */}
                  <div className={cx("mt-5 border-t pt-4", HAIRLINE)}>
                    <div className="flex flex-col font-mono text-[11.5px]">
                      {EVIDENCE_ROWS.map((row, rIdx) => {
                        const isHi = rIdx === currentLineage.activeRow;
                        return (
                          <div
                            key={row.id}
                            className={cx(
                              "relative grid grid-cols-[28px_1fr_auto_auto] items-center gap-3 px-2.5 py-1.5 transition-colors",
                              isHi ? "text-ink dark:text-ink-dark" : "text-muted dark:text-muted-dark"
                            )}
                          >
                            {isHi ? (
                              <motion.span
                                layoutId="evidenceActiveRow"
                                transition={{ duration: 0.24, ease: EASE_OUT }}
                                className="pointer-events-none absolute inset-0 border-l-2 border-l-brand bg-brand/[0.08] dark:bg-brand/20"
                                aria-hidden="true"
                              />
                            ) : null}
                            <span className="relative z-10 tabular-nums opacity-70">{row.id}</span>
                            <span className="relative z-10 truncate font-sans text-[12.5px] font-medium">
                              {row.concept}
                            </span>
                            <span className={cx("relative z-10 text-[11px] font-semibold", isHi ? "text-accent" : "")}>
                              {row.result}
                            </span>
                            <span className="relative z-10 tabular-nums">{row.score}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right narration sidebar (sequenced fade after card settles) */}
            <motion.div style={{ opacity: sideOpacity }}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentLineage.step}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: EASE_OUT }}
                  className="flex flex-col gap-3 lg:pt-4"
                >
                  <span className="font-mono text-[13px] font-semibold text-accent">
                    {currentLineage.step} / {LINEAGE_STEPS.length}
                  </span>
                  <h3 className={cx("font-display text-[22px] font-semibold leading-snug", INK)}>
                    {currentLineage.narrativeTitle}
                  </h3>
                  <p className={cx("text-[14.5px] leading-relaxed", MUTED)}>
                    {currentLineage.narrativeBody}
                  </p>
                  <div className={cx("mt-3 border-t pt-4 font-mono text-[12px]", HAIRLINE, MUTED)}>
                    Ilustrasi alur pelacakan konsep dari hasil asesmen Xolearn.
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════════
   SCENE 4 — PINNED LIVING CONCEPT GRAPH + 5-STAGE RAIL (frame_05–06)
   ════════════════════════════════════════════════════════════ */
function LivingGraphScene({ isDark }) {
  const containerRef = useRef(null);
  const [activeGraphStage, setActiveGraphStage] = useState(0);
  const [hudIdx, setHudIdx] = useState(0);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });
  const smooth = useSpring(scrollYProgress, SPRING_CFG);

  // Autonomous live telemetry cycle saat scroll berhenti (ala COUPA -> SVB -> STRIPE t25-t27)
  useEffect(() => {
    const id = window.setInterval(() => {
      setHudIdx((prev) => (prev + 1) % 3);
    }, 3200);
    return () => window.clearInterval(id);
  }, []);

  const HUD_NODES = [
    { sat: 0, tag: "HTML · 12 SOAL · LIVE" },
    { sat: 2, tag: "DOM · 14 SOAL · LIVE" },
    { sat: 3, tag: "SCOPE · AKAR GAP" },
  ];
  const currentHud = HUD_NODES[hudIdx];
  const hudSat = GRAPH_SATELLITES[currentHud.sat];

  // Headline convergence on entry (frame_05 -> frame_06)
  const headLeftX = useTransform(smooth, [0, 0.16], [-32, 0]);
  const headRightX = useTransform(smooth, [0, 0.16], [36, 0]);
  const stemScale = useTransform(smooth, [0, 0.14], [1, 0]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) return;
    const idx = Math.min(GRAPH_STAGES.length - 1, Math.max(0, Math.floor(latest * GRAPH_STAGES.length)));
    setActiveGraphStage((prev) => (prev === idx ? prev : idx));
  });

  const currentStage = GRAPH_STAGES[activeGraphStage] || GRAPH_STAGES[0];
  const stageFraction = activeGraphStage / (GRAPH_STAGES.length - 1);

  return (
    <section
      ref={containerRef}
      className={cx("relative border-b bg-cell dark:bg-cell-dark lg:h-[300vh]", HAIRLINE)}
    >
      <div className="lg:sticky lg:top-[58px] lg:flex lg:h-[calc(100dvh-58px)] lg:items-center">
        <div className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 lg:py-8 xl:px-10">
          {/* Converging staggered headline + retracting vertical thread -> dot */}
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.25fr_0.75fr]">
            <h2
              className={cx(
                "font-display text-[clamp(1.9rem,4.4vw,3.55rem)] font-medium leading-[0.98] tracking-[-0.03em]",
                INK
              )}
            >
              <motion.span style={{ x: headLeftX }} className="block will-change-transform">
                Xolearn mulai
              </motion.span>
              <motion.span style={{ x: headRightX }} className="block will-change-transform md:pl-[10%]">
                saat nilai akhir berhenti
                <span className="relative inline-block text-brand">
                  .
                  <motion.span
                    style={{ scaleY: stemScale }}
                    className="pointer-events-none absolute bottom-[0.38em] left-1/2 hidden h-20 w-px -translate-x-1/2 origin-bottom bg-brand lg:block"
                    aria-hidden="true"
                  />
                </span>
              </motion.span>
            </h2>
            <p className={cx("border-l-2 border-brand pl-4 text-[14.5px] leading-relaxed lg:mt-1", MUTED)}>
              Nilai ujian konvensional berhenti di persentase total. Xolearn menghubungkan seluruh konsep kurikulum menjadi satu graf prasyarat yang hidup.
            </p>
          </div>

          {/* Radial Concept Graph + Corner-Ticked App Capture */}
          <div className="mt-8 grid grid-cols-1 items-center gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
            <div className={cx("relative border bg-surface p-4 dark:bg-surface-dark md:p-5", HAIRLINE)}>
              <span
                className={cx(
                  "pointer-events-none absolute left-2 top-1/2 hidden -translate-y-1/2 -rotate-90 font-mono text-[10.5px] tracking-[0.12em] md:block",
                  MUTED
                )}
                aria-hidden="true"
              >
                KONSEP → 1 GRAF PRASYARAT
              </span>

              <svg
                viewBox="0 0 620 325"
                className="h-auto w-full md:pl-4"
                role="img"
                aria-label="Graf konsep kurikulum yang terhubung ke inti prasyarat"
              >
                {/* Cross-cluster prerequisite edges (illuminate at stages 3-4) */}
                <motion.line
                  x1={GRAPH_SATELLITES[0].x}
                  y1={GRAPH_SATELLITES[0].y}
                  x2={GRAPH_SATELLITES[2].x}
                  y2={GRAPH_SATELLITES[2].y}
                  stroke="#0000FF"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                  initial={false}
                  animate={{ opacity: activeGraphStage >= 3 ? 0.65 : 0 }}
                  transition={{ duration: 0.35, ease: EASE_OUT }}
                />
                <motion.line
                  x1={GRAPH_SATELLITES[3].x}
                  y1={GRAPH_SATELLITES[3].y}
                  x2={GRAPH_SATELLITES[5].x}
                  y2={GRAPH_SATELLITES[5].y}
                  stroke="#0000FF"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                  initial={false}
                  animate={{ opacity: activeGraphStage >= 3 ? 0.65 : 0 }}
                  transition={{ duration: 0.35, ease: EASE_OUT }}
                />

                {GRAPH_SATELLITES.map((sat) => {
                  const isLit = currentStage.activeNodes.includes(sat.id);
                  const mx = (310 + sat.x) / 2;
                  const my = (162 + sat.y) / 2;
                  return (
                    <g key={sat.id}>
                      <line
                        x1="310"
                        y1="162"
                        x2={sat.x}
                        y2={sat.y}
                        stroke={isDark ? "#383836" : "#C7C4BE"}
                        strokeWidth="0.9"
                      />
                      <motion.line
                        x1="310"
                        y1="162"
                        x2={sat.x}
                        y2={sat.y}
                        stroke="#0000FF"
                        strokeWidth="1.5"
                        initial={false}
                        animate={{ pathLength: isLit ? 1 : 0, opacity: isLit ? 1 : 0 }}
                        transition={{ duration: 0.35, ease: EASE_OUT }}
                      />
                      <motion.circle
                        cx={mx}
                        cy={my}
                        r="3.2"
                        fill="#0000FF"
                        initial={false}
                        animate={{ scale: isLit ? 1 : 0, opacity: isLit ? 1 : 0 }}
                        transition={{ duration: 0.25 }}
                      />
                      <IsoCube x={sat.x} y={sat.y} size={13} dark={isDark} accent={isLit} />
                      <text
                        x={sat.x}
                        y={sat.y + 28}
                        textAnchor="middle"
                        className="font-mono text-[11px]"
                        style={{
                          fill: isLit
                            ? isDark
                              ? "#E6E4DD"
                              : "#1C1B1A"
                            : isDark
                            ? "#A6A39B"
                            : "#585753",
                        }}
                      >
                        {sat.label}
                      </text>
                    </g>
                  );
                })}
                <IsoCluster cx={310} cy={170} size={15} dark={isDark} accentCenter />

                {/* Autonomous live HUD telemetry pill cycling across active nodes */}
                <g
                  transform={`translate(${hudSat.x > 310 ? hudSat.x - 156 : hudSat.x - 16}, ${Math.max(8, hudSat.y - 42)})`}
                  style={{ transition: "transform 450ms cubic-bezier(0.22, 1, 0.36, 1)" }}
                >
                  <rect
                    width="152"
                    height="21"
                    rx="2"
                    fill={isDark ? "#232321" : "#EFEEEA"}
                    stroke="#0000FF"
                    strokeWidth="0.9"
                  />
                  <rect x="7" y="7.5" width="5.5" height="5.5" fill="#0000FF" />
                  <text
                    x="18"
                    y="14"
                    className="font-mono text-[9.5px] font-semibold"
                    fill={isDark ? "#E6E4DD" : "#1C1B1A"}
                  >
                    {currentHud.tag}
                  </text>
                </g>
              </svg>
            </div>

            <div className="flex flex-col gap-3">
              <div className={cx("corner-ticks overflow-hidden border bg-canvas dark:bg-canvas-dark", HAIRLINE)}>
                <div className={cx("flex items-center justify-between border-b px-4 py-2 font-mono text-[11.5px]", HAIRLINE, MUTED)}>
                  <span>0{activeGraphStage + 1} / {currentStage.label}</span>
                  <span className="text-accent">tangkapan aplikasi</span>
                </div>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStage.key}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22 }}
                  >
                    <StepPhoto photo={currentStage.photo} isDark={isDark} eager={activeGraphStage === 0} />
                  </motion.div>
                </AnimatePresence>
              </div>
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStage.key}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="px-1"
                >
                  <h3 className={cx("font-display text-[18px] font-semibold", INK)}>
                    {currentStage.title}
                  </h3>
                  <p className={cx("mt-1 text-[13.5px] leading-relaxed", MUTED)}>
                    {currentStage.desc}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Bottom 5-Stage Horizontal #0000FF Progress Rail */}
          <div className="mt-8">
            <div className="relative h-[2px] w-full bg-hairline dark:bg-hairline-dark">
              <motion.div
                className="h-full origin-left bg-brand"
                animate={{ scaleX: stageFraction }}
                transition={{ duration: 0.35, ease: EASE_OUT }}
              />
            </div>

            <div className="mt-3 grid grid-cols-5 gap-2" role="tablist" aria-label="Tahapan siklus diagnostik">
              {GRAPH_STAGES.map((stage, idx) => {
                const isActive = idx === activeGraphStage;
                const isDone = idx <= activeGraphStage;
                return (
                  <button
                    key={stage.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveGraphStage(idx)}
                    className="group flex flex-col items-start gap-2 py-1.5 text-left"
                  >
                    <motion.span
                      animate={{
                        scale: isActive ? 1.45 : 1,
                        backgroundColor: isDone ? "#0000FF" : isDark ? "#545350" : "#9E9B94",
                      }}
                      transition={{ duration: 0.2 }}
                      className="h-2 w-2 rounded-full"
                      aria-hidden="true"
                    />
                    <span
                      className={cx(
                        "text-[12.5px] font-semibold md:text-[13.5px]",
                        isActive ? INK : MUTED
                      )}
                    >
                      {stage.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════════
   SCENE 5 — ELASTIC BEZIER LIGHT→DARK CURTAIN + DARK SPINE (t33–t47)
   ════════════════════════════════════════════════════════════ */
function DarkSpineScene({ bridgeRef, spineRef }) {
  const { scrollYProgress: bridgeProgress } = useScroll({
    target: bridgeRef,
    offset: ["start end", "end start"],
  });
  const bridgeSmooth = useSpring(bridgeProgress, SPRING_CFG);
  const bridgeScale = useTransform(bridgeSmooth, [0.05, 0.72], [0.08, 1]);
  const ringScale = useTransform(bridgeSmooth, [0.25, 0.85], [0.4, 1.85]);
  const ringOpacity = useTransform(bridgeSmooth, [0.25, 0.55, 0.88], [0, 0.28, 0]);

  // Kurva SVG Bezier elastis: cekung ke bawah (ditekan titik #0000FF) -> kubah ke atas -> datar
  const curtainPath = useTransform(bridgeSmooth, (v) => {
    const t = Math.max(0, Math.min(1, (v - 0.15) / 0.65));
    const edgeY = 92 * (1 - t);
    const ctrlY = t < 0.5 ? 148 - t * 280 : Math.max(0, 8 * (1 - (t - 0.5) * 2));
    return `M 0 ${edgeY.toFixed(1)} Q 720 ${ctrlY.toFixed(1)} 1440 ${edgeY.toFixed(1)} L 1440 160 L 0 160 Z`;
  });

  const { scrollYProgress: spineProgress } = useScroll({
    target: spineRef,
    offset: ["start 75%", "end 70%"],
  });
  const spineScale = useSpring(spineProgress, SPRING_CFG);

  return (
    <>
      {/* Empty Breathing Corridor + Elastic Bezier Light-to-Dark Horizon Curtain (t33 -> t34) */}
      <div
        ref={bridgeRef}
        className="relative flex h-[52vh] min-h-[300px] flex-col items-center justify-between overflow-hidden bg-canvas dark:bg-canvas-dark"
        aria-hidden="true"
      >
        {/* Growing #0000FF thread + bullseye concentric rings */}
        <div className="relative z-10 flex flex-col items-center pt-6">
          <motion.span
            style={{ scaleY: bridgeScale }}
            className="h-36 w-px origin-top bg-brand md:h-48"
          />
          <div className="relative flex items-center justify-center">
            <motion.span
              style={{ scale: ringScale, opacity: ringOpacity }}
              className="pointer-events-none absolute h-28 w-28 rounded-full border border-ink-dark/35"
            />
            <motion.span
              style={{ scale: ringScale, opacity: ringOpacity }}
              className="pointer-events-none absolute h-52 w-52 rounded-full border border-ink-dark/20"
            />
            <span className="relative h-3 w-3 rounded-full bg-brand" />
          </div>
        </div>

        {/* Elastic SVG Bezier Horizon Membrane */}
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="pointer-events-none block h-28 w-full md:h-36"
        >
          <motion.path d={curtainPath} fill="#191918" />
        </svg>
      </div>

      {/* Deep Matte Charcoal Architectural Band (frame_08 & frame_09) */}
      <section ref={spineRef} className="band-dark relative">
        <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-28 xl:px-10">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-[0.4fr_0.6fr] md:items-end">
            <span className="font-mono text-[12px] font-semibold text-accent">
              ARSITEKTUR &amp; TRANSPARANSI
            </span>
            <motion.h2
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.6, ease: EASE_OUT }}
              className="font-display text-[clamp(2rem,4.2vw,3.25rem)] font-medium leading-[1.04] text-ink-dark"
            >
              Setiap kesimpulan diagnostik punya sumber yang jelas<span className="text-brand">.</span>
            </motion.h2>
          </div>

          <div className="relative mt-16">
            {/* Scroll-drawn central #0000FF data spine */}
            <motion.div
              style={{ scaleY: spineScale }}
              className="pointer-events-none absolute top-0 bottom-0 left-1/2 hidden w-px -translate-x-1/2 origin-top bg-brand lg:block"
              aria-hidden="true"
            />

            {/* Row 1: Kelebihan (Left) + Animated 100-Cell Waffle Matrix (Right) */}
            <div className="grid grid-cols-1 items-start gap-12 pb-16 lg:grid-cols-2 lg:gap-20">
              <motion.div
                initial={{ opacity: 0, x: -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, ease: EASE_OUT }}
              >
                <div className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-brand" aria-hidden="true" />
                  <h3 className="flex items-center gap-2 font-display text-[20px] font-semibold text-ink-dark">
                    <IconCheck size={17} className="text-positive-strong" />
                    Kelebihan Sistem
                  </h3>
                </div>
                <ul className="mt-5 divide-y divide-hairline-dark border-t border-hairline-dark">
                  {STRENGTHS.map((text) => (
                    <li key={text} className="py-4 text-[14px] leading-relaxed text-ink-dark/90">
                      {text}
                    </li>
                  ))}
                </ul>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.55, ease: EASE_OUT }}
                className="corner-ticks border border-hairline-dark bg-cell-dark p-6"
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-muted-dark">
                  <span>MATRIKS DISTRIBUSI KONSEP</span>
                  <span className="text-accent">ILUSTRASI · 100 UNIT</span>
                </div>

                <div
                  className="mt-5 grid grid-cols-10 gap-1.5 sm:grid-cols-20"
                  aria-label="Ilustrasi matriks distribusi penguasaan konsep"
                >
                  {WAFFLE_CELLS.map((kind, i) => (
                    <motion.span
                      key={i}
                      initial={{ opacity: 0, scale: 0.5 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.25, delay: Math.min(0.6, i * 0.005) }}
                      className={cx(
                        "aspect-square block border",
                        kind === "mastered"
                          ? "border-brand bg-brand"
                          : kind === "progress"
                          ? "border-brand/60 bg-brand/35"
                          : kind === "gap"
                          ? "border-brand/80 bg-transparent"
                          : "border-rule-dark bg-transparent"
                      )}
                    />
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-hairline-dark pt-4 font-mono text-[11px] text-muted-dark">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 bg-brand" /> Dikuasai
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 border border-brand/60 bg-brand/35" /> Dilatih
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 border border-brand/80" /> Celah aktif
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 border border-rule-dark" /> Belum dinilai
                  </span>
                </div>
              </motion.div>
            </div>

            {/* Row 2: Directed Edge Cube Pair (frame_08) + Keterbatasan */}
            <div className="grid grid-cols-1 items-start gap-12 border-t border-hairline-dark pt-16 lg:grid-cols-2 lg:gap-20">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.55, ease: EASE_OUT }}
                className="corner-ticks border border-hairline-dark bg-cell-dark p-6"
              >
                <div className="font-mono text-[11px] text-accent">PRIMITIF · RELASI PRASYARAT</div>
                <svg viewBox="0 0 420 140" className="mt-4 h-auto w-full" aria-hidden="true">
                  <motion.line
                    x1="110"
                    y1="74"
                    x2="310"
                    y2="74"
                    stroke="#0000FF"
                    strokeWidth="2"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true, amount: 0.5 }}
                    transition={{ duration: 0.8, ease: EASE_OUT }}
                  />
                  <motion.circle
                    cx="175"
                    cy="74"
                    r="3.5"
                    fill="#0000FF"
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.35 }}
                  />
                  <motion.circle
                    cx="245"
                    cy="74"
                    r="3.5"
                    fill="#0000FF"
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.55 }}
                  />
                  <IsoCluster cx={95} cy={78} size={11} dark />
                  <IsoCluster cx={325} cy={78} size={11} dark accentCenter />
                </svg>
                <p className="mt-3 text-[13.5px] leading-relaxed text-muted-dark">
                  Pemahaman tidak berdiri sendiri. Setiap topik lanjutan bergantung pada penguasaan konsep dasarnya, sehingga remediasi menargetkan sisi yang paling menentukan.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
              >
                <div className="flex items-center gap-2.5">
                  <span className="h-2 w-2 rounded-full bg-rule-dark" aria-hidden="true" />
                  <h3 className="flex items-center gap-2 font-display text-[20px] font-semibold text-ink-dark">
                    <IconAlertTriangle size={17} className="text-warning-strong" />
                    Keterbatasan yang Perlu Diketahui
                  </h3>
                </div>
                <ul className="mt-5 divide-y divide-hairline-dark border-t border-hairline-dark">
                  {LIMITATIONS.map((text) => (
                    <li key={text} className="py-4 text-[14px] leading-relaxed text-muted-dark">
                      {text}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/* ════════════════════════════════════════════════════════════
   SCENE 6 — #0000FF RADIAL PORTAL + SINGLE-AXIS ARCHITECTURAL UNFOLD (t48–t50)
   ════════════════════════════════════════════════════════════ */
function ClosingArcScene({ closingRef, navigate }) {
  const { scrollYProgress } = useScroll({
    target: closingRef,
    offset: ["start end", "end end"],
  });
  const smooth = useSpring(scrollYProgress, SPRING_CFG);
  const portalScale = useTransform(smooth, [0.05, 0.85], [0.18, 2.35]);

  return (
    <section
      ref={closingRef}
      className="band-dark relative overflow-hidden border-t border-hairline-dark"
    >
      {/* Expanding #0000FF radial portal flooding the closing canvas */}
      <motion.div
        style={{ scale: portalScale }}
        className="pointer-events-none absolute left-1/2 top-0 h-[560px] w-[560px] -translate-x-1/2 -translate-y-[38%] rounded-full bg-brand will-change-transform md:h-[780px] md:w-[780px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[1280px] px-5 py-28 text-center md:px-8 md:py-36 xl:px-10">
        <motion.span
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.45 }}
          transition={{ duration: 0.45, ease: EASE_OUT }}
          className="inline-block font-mono text-[12px] font-semibold tracking-[0.06em] text-white/90"
        >
          MULAI DIAGNOSIS PERTAMA
        </motion.span>

        {/* Masked horizontal clip baseline reveal (ala w4b_04 -> w4b_05) */}
        <h2 className="mx-auto mt-5 max-w-3xl font-display text-[clamp(2rem,4.5vw,3.55rem)] font-medium leading-[1.04] text-white">
          <span className="block overflow-hidden pb-1">
            <motion.span
              initial={{ y: "100%" }}
              whileInView={{ y: "0%" }}
              viewport={{ once: true, amount: 0.45 }}
              transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
              className="block will-change-transform"
            >
              Telusuri setiap konsep
            </motion.span>
          </span>
          <span className="block overflow-hidden pb-1">
            <motion.span
              initial={{ y: "100%" }}
              whileInView={{ y: "0%" }}
              viewport={{ once: true, amount: 0.45 }}
              transition={{ duration: 0.55, delay: 0.18, ease: EASE_OUT }}
              className="block will-change-transform"
            >
              sampai ke akarnya.
            </motion.span>
          </span>
        </h2>

        {/* Architectural Single-Axis Unfold: hairline X -> bracket box Y -> CTA content (w4b_05 -> w4b_10) */}
        <div className="mx-auto mt-9 max-w-lg">
          <motion.div
            initial={{ scaleX: 0, opacity: 0.6 }}
            whileInView={{ scaleX: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.45, delay: 0.28, ease: EASE_OUT }}
            className="mx-auto h-px w-full origin-center bg-white/80"
            aria-hidden="true"
          />

          <motion.div
            initial={{ scaleY: 0, opacity: 0 }}
            whileInView={{ scaleY: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.42, delay: 0.52, ease: EASE_OUT }}
            className="origin-top border border-t-0 border-white/45 bg-black/15 p-3 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.35, delay: 0.78, ease: EASE_OUT }}
              className="flex flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:items-center"
            >
              <button
                type="button"
                onClick={() => navigate("/register")}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-[2px] bg-white px-6 text-[14.5px] font-semibold text-brand transition-colors hover:bg-white/90"
              >
                <span>Buat Akun Gratis</span>
                <IconArrowRight size={16} />
              </button>
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="inline-flex min-h-[48px] items-center justify-center rounded-[2px] border border-white/50 bg-transparent px-6 text-[14.5px] font-semibold text-white transition-colors hover:border-white hover:bg-white/10"
              >
                Masuk
              </button>
            </motion.div>
          </motion.div>
        </div>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.45, delay: 0.9, ease: EASE_OUT }}
          className="mx-auto mt-6 max-w-md font-mono text-[12px] leading-relaxed text-white/85"
        >
          Gratis untuk mulai · Peta kesenjangan langsung terbentuk setelah asesmen pertama.
        </motion.p>
      </div>
    </section>
  );
}

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const { isDark } = useTheme();
  const { navigate } = useRouter();
  const { setNavbarState, resetNavbarState } = useNavbarControl();
  const bridgeRef = useRef(null);
  const spineRef = useRef(null);
  const closingRef = useRef(null);
  const isAdmin = Array.isArray(user?.roles) && user.roles.includes("ADMIN");

  // Navbar Politeness: sembunyikan otomatis di transisi tirai gelap & portal penutup,
  // dan adaptasi ke tone gelap selama berada di DarkSpineScene (ala Sums Lab t34–t50)
  useEffect(() => {
    if (isAuthenticated) {
      resetNavbarState();
      return undefined;
    }

    let rafId = 0;
    const syncNavbar = () => {
      rafId = 0;
      const bridgeEl = bridgeRef.current;
      const spineEl = spineRef.current;
      const closingEl = closingRef.current;
      if (!bridgeEl || !spineEl || !closingEl) return;

      const vh = window.innerHeight || 800;
      const bridgeRect = bridgeEl.getBoundingClientRect();
      const spineRect = spineEl.getBoundingClientRect();
      const closingRect = closingEl.getBoundingClientRect();

      if (closingRect.top < vh * 0.48) {
        setNavbarState({ hidden: true, tone: "dark" });
      } else if (bridgeRect.top < 110 && spineRect.top > 56) {
        setNavbarState({ hidden: true, tone: "auto" });
      } else if (spineRect.top <= 58) {
        setNavbarState({ hidden: false, tone: "dark" });
      } else {
        setNavbarState({ hidden: false, tone: "auto" });
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(syncNavbar);
    };

    syncNavbar();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      resetNavbarState();
    };
  }, [isAuthenticated, setNavbarState, resetNavbarState]);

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

        <section className="mt-12">
          <div className={cx("flex items-baseline justify-between border-b pb-4", HAIRLINE)}>
            <h2 className={cx("font-display text-[20px] font-semibold", INK)}>Akses Cepat</h2>
            <span className={cx("font-mono text-[12px]", MUTED)}>04 modul</span>
          </div>
          <div className={cx("corner-ticks grid grid-cols-1 border-b border-l sm:grid-cols-2", HAIRLINE)}>
            {quickLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={cx(
                  "group flex min-h-[132px] flex-col justify-between gap-4 border-r border-t bg-surface p-6 transition-colors hover:bg-cell dark:bg-surface-dark dark:hover:bg-cell-dark",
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
                  <strong className={cx("flex items-center justify-between gap-2 font-display text-[17px] font-semibold", INK)}>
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

  return (
    <div className="w-full">
      <HeroScene isDark={isDark} navigate={navigate} />
      <CubeNarrativeScene isDark={isDark} />
      <LineageInspectorScene />
      <LivingGraphScene isDark={isDark} />
      <DarkSpineScene bridgeRef={bridgeRef} spineRef={spineRef} />
      <ClosingArcScene closingRef={closingRef} navigate={navigate} />
    </div>
  );
}
