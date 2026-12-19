// ============================================================
// XOLEARN — Home Page (Sums Lab Architectural System · Framer Motion · #0000FF)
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

// Critically-damped physics (nol pantulan/overshoot, mendarat mantap ala Sums Lab)
const SPRING_CFG = { stiffness: 110, damping: 32, mass: 0.45 };
const EASE_OUT = [0.22, 1, 0.36, 1];

/* Angka KPI yang menggulir halus antar-step di Lineage Inspector */
function RollingBigNumber({ value }) {
  const numericMatch = /^(\d+)%$/.exec(String(value));
  const targetNum = numericMatch ? Number(numericMatch[1]) : null;
  const springVal = useSpring(targetNum ?? 72, { stiffness: 95, damping: 26, mass: 0.4 });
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

/* ── Data Scene 3: Scroll-Driven Lineage Inspector ── */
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

/* ── Data Scene 4: 5-Stage Living Graph & Captures ── */
const GRAPH_STAGES = [
  {
    key: "asesmen",
    label: "Asesmen",
    telemetry: "HTML · 12 SOAL · AKTIF",
    title: "Kerjakan asesmen diagnostik",
    desc: "Peserta menjawab soal terstruktur (pilihan ganda, pasangan konsep, dan analisis kode) tanpa bocornya kunci jawaban.",
    activeNodes: [0, 1],
    photo: {
      alt: "Tampilan memilih dan mengerjakan asesmen diagnostik",
      light: "/alur/kerjakan-asesmen.webp",
      dark: "/alur/kerjakan-asesmen-dark.webp",
    },
  },
  {
    key: "bukti",
    label: "Bukti",
    telemetry: "DOM · 14 BUKTI · TERCATAT",
    title: "Setiap jawaban menjadi bukti belajar",
    desc: "Penilaian dilakukan di sisi server lalu dicatat sebagai bukti permanen per konsep beserta pola kesalahannya.",
    activeNodes: [0, 1, 2],
    photo: {
      alt: "Tampilan analisis pola jawaban dan penguasaan konsep",
      light: "/alur/analisis-bukti.webp",
      dark: "/alur/analisis-bukti-dark.webp",
    },
  },
  {
    key: "peta",
    label: "Peta Gap",
    telemetry: "SCOPE · CELAH TERDETEKSI",
    title: "Deteksi celah penguasaan konsep",
    desc: "Sistem membedakan konsep yang sudah dikuasai, butuh verifikasi, atau sudah terkonfirmasi memiliki kesenjangan.",
    activeNodes: [1, 2, 3, 4],
    photo: {
      alt: "Tampilan peta kesenjangan konsep dan konsep prasyarat",
      light: "/alur/peta-kesenjangan.webp",
      dark: "/alur/peta-kesenjangan-dark.webp",
    },
  },
  {
    key: "prasyarat",
    label: "Prasyarat",
    telemetry: "PROMISES → SCOPE · RANTAI",
    title: "Telusuri sampai konsep prasyarat",
    desc: "Graf kurikulum menautkan topik lanjutan ke fondasi prasyaratnya agar latihan tidak salah sasaran.",
    activeNodes: [0, 2, 3, 4, 5],
    photo: {
      alt: "Tampilan peta kesenjangan konsep dan konsep prasyarat",
      light: "/alur/peta-kesenjangan.webp",
      dark: "/alur/peta-kesenjangan-dark.webp",
    },
  },
  {
    key: "verifikasi",
    label: "Verifikasi",
    telemetry: "6 KONSEP · TERVERIFIKASI",
    title: "Latih terarah & verifikasi ulang",
    desc: "Setelah latihan remediasi selesai, verifikasi mengukur ulang peningkatan penguasaan konsep secara objektif.",
    activeNodes: [0, 1, 2, 3, 4, 5],
    photo: {
      alt: "Tampilan latihan terarah dan pemantauan pertumbuhan",
      light: "/alur/latih-verifikasi.webp",
      dark: "/alur/latih-verifikasi-dark.webp",
    },
  },
];

const GRAPH_SATELLITES = [
  { id: 0, label: "HTML", x: 112, y: 62 },
  { id: 1, label: "CSS Layout", x: 508, y: 62 },
  { id: 2, label: "DOM", x: 84, y: 162 },
  { id: 3, label: "Scope", x: 536, y: 162 },
  { id: 4, label: "Promises", x: 130, y: 262 },
  { id: 5, label: "Async JS", x: 492, y: 262 },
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
  if (i < 84) return "progress";
  if (i < 94) return "gap";
  return "review";
});

/* ── Isometric Modular Cube Primitives ── */
function IsoCube({ x, y, size = 18, accent = false, dark = false }) {
  const w = size * 0.866;
  const h = size * 0.5;
  const topFill = accent ? "#0000FF" : dark ? "#E6E4DD" : "#F8F7F3";
  const leftFill = accent ? "#0000CC" : dark ? "#BEBBAF" : "#DFDDD6";
  const rightFill = accent ? "#000099" : dark ? "#918E86" : "#CBC8BF";
  const stroke = accent ? "#0000CC" : dark ? "#252524" : "#9C9991";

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

/* ════════════════════════════════════════════════════════════
   SCENE 1 — ARCHITECTURAL HERO (Clean, zero clipping, smooth scroll exit)
   ════════════════════════════════════════════════════════════ */
function HeroScene({ isDark, navigate }) {
  const containerRef = useRef(null);
  const [heroReticle, setHeroReticle] = useState(false);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });
  const smooth = useSpring(scrollYProgress, SPRING_CFG);

  // Subtle horizontal parallax on scroll (never clips or scrambles letters)
  const scatterShiftX = useTransform(smooth, [0, 0.85], [0, 72]);
  const midClusterX = useTransform(smooth, [0, 0.85], [0, 36]);
  const pathDraw = useTransform(smooth, [0, 0.6], [0.28, 1]);
  const rightClusterScale = useTransform(smooth, [0, 0.7], [0.97, 1.05]);

  const lineMuted = isDark ? "#41403E" : "#BDBAB3";
  const scattered = [
    { x: 64, y: 66, s: 12 },
    { x: 114, y: 112, s: 11 },
    { x: 156, y: 58, s: 13 },
    { x: 202, y: 130, s: 12 },
    { x: 255, y: 86, s: 13, accent: true },
    { x: 308, y: 136, s: 11 },
    { x: 364, y: 74, s: 13 },
    { x: 418, y: 118, s: 12 },
  ];

  return (
    <section
      ref={containerRef}
      className={cx("relative border-b bg-canvas dark:bg-canvas-dark", HAIRLINE)}
    >
      <div className="mx-auto flex min-h-[calc(100dvh-58px)] w-full max-w-[1280px] flex-col justify-between px-5 pt-10 pb-8 md:px-8 md:pt-14 md:pb-10 xl:px-10">
        {/* Top staggered headline + right #0000FF vertical-rule callout */}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.35fr_0.65fr]">
          <h1
            className={cx(
              "font-display text-[clamp(2.5rem,5.6vw,4.85rem)] font-medium leading-[0.95] tracking-[-0.035em]",
              INK
            )}
          >
            <motion.span
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: EASE_OUT }}
              className="block"
            >
              Buat data
            </motion.span>
            <motion.span
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
              className="block md:pl-[11%]"
            >
              pemahaman
            </motion.span>
            <motion.span
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16, ease: EASE_OUT }}
              className="block md:pl-[4%]"
            >
              mudah dibaca<span className="text-brand">.</span>
            </motion.span>
          </h1>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2, ease: EASE_OUT }}
            className="flex flex-col gap-5 border-l-2 border-brand pl-5 lg:mt-3"
          >
            <p className={cx("text-[15.5px] font-medium leading-[1.55]", INK)}>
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

        {/* Horizontal Isometric Cube Assembly Band */}
        <div className="my-6 md:my-8">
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

            <motion.path
              d="M 156 58 L 255 86 L 364 74 L 540 104 L 725 104"
              fill="none"
              stroke="#0000FF"
              strokeWidth="1.35"
              style={{ pathLength: pathDraw }}
            />
            <path
              d="M 114 112 L 202 130 L 308 136 L 418 118 L 540 104"
              fill="none"
              stroke={lineMuted}
              strokeWidth="1"
            />

            <motion.g style={{ x: scatterShiftX }}>
              {scattered.map((c, idx) => (
                <IsoCube key={idx} x={c.x} y={c.y} size={c.s} dark={isDark} accent={c.accent} />
              ))}
              <circle cx="255" cy="86" r="3.5" fill="#0000FF" />
            </motion.g>

            <motion.g style={{ x: midClusterX }}>
              <g transform="translate(525, 108)">
                <IsoCube x={-16} y={-8} size={13} dark={isDark} />
                <IsoCube x={16} y={-8} size={13} dark={isDark} />
                <IsoCube x={0} y={14} size={13} dark={isDark} accent />
                <IsoCube x={0} y={-20} size={13} dark={isDark} />
              </g>
              <circle cx="628" cy="104" r="3.5" fill="#0000FF" />
            </motion.g>

            {/* Right structured 3x3x3 mastery cube + hover reticle */}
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
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════════
   SCENE 2 — SINGLE CENTERED #0000FF THREAD + MISSION + 3x3x3 CUBE
   ════════════════════════════════════════════════════════════ */
function CubeNarrativeScene({ isDark }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 85%", "end 30%"],
  });
  const smooth = useSpring(scrollYProgress, SPRING_CFG);

  const cubeScale = useTransform(smooth, [0.15, 0.55, 0.95], [0.88, 1.05, 0.96]);
  const cubeY = useTransform(smooth, [0.1, 0.9], [16, -16]);

  return (
    <section ref={ref} className={cx("relative border-b bg-canvas dark:bg-canvas-dark", HAIRLINE)}>
      <div className="mx-auto max-w-[1280px] px-5 pb-20 md:px-8 md:pb-28 xl:px-10">
        {/* Continuous centered #0000FF vertical thread entering from Hero */}
        <div className="flex flex-col items-center" aria-hidden="true">
          <span className="h-16 w-px bg-brand md:h-24" />
          <span className="h-2.5 w-2.5 rounded-full bg-brand" />
        </div>

        {/* Centered Editorial Mission Statement */}
        <motion.p
          initial={{ opacity: 0.35, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: EASE_OUT }}
          className={cx(
            "mx-auto mt-10 max-w-3xl text-center font-display text-[clamp(1.6rem,3.3vw,2.6rem)] font-medium leading-[1.22] tracking-[-0.025em]",
            INK
          )}
        >
          Xolearn membangun{" "}
          <span className="text-brand">lapisan diagnostik</span> agar setiap siswa dan pengajar
          memahami akar penguasaan konsep di balik setiap nilai asesmen.
        </motion.p>

        {/* Centered vertical connector down to the 3x3x3 Cube */}
        <div className="my-10 flex flex-col items-center md:my-14" aria-hidden="true">
          <span className="h-14 w-px bg-brand md:h-20" />
          <span className="h-2 w-2 rounded-full bg-brand" />
        </div>

        {/* Symmetrical 3-column Cube Narrative */}
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-[1fr_auto_1fr] md:gap-12">
          <motion.p
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.55, ease: EASE_OUT }}
            className={cx("text-[18px] leading-[1.5] md:text-right md:text-[20px]", MUTED)}
          >
            Xolearn memetakan{" "}
            <strong className={cx("font-semibold", INK)}>penguasaan konsep secara utuh</strong>{" "}
            di seluruh level dan topik kurikulum
          </motion.p>

          <motion.div
            style={{ scale: cubeScale, y: cubeY }}
            className="mx-auto w-[190px] will-change-transform md:w-[225px]"
            aria-hidden="true"
          >
            <svg viewBox="0 0 220 200" className="h-auto w-full">
              <IsoCluster cx={110} cy={104} size={18} dark={isDark} accentCenter />
            </svg>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
            className={cx("text-[18px] leading-[1.5] md:text-[20px]", MUTED)}
          >
            dan menautkan setiap kesalahan kembali ke{" "}
            <strong className={cx("font-semibold", INK)}>prasyarat dan bukti jawaban</strong>{" "}
            di baliknya.
          </motion.p>
        </div>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════════
   SCENE 3 — PINNED LINEAGE INSPECTOR (Dead-level flat, 100% readable)
   ════════════════════════════════════════════════════════════ */
function LineageInspectorScene() {
  const containerRef = useRef(null);
  const [activeLineage, setActiveLineage] = useState(0);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });
  const smooth = useSpring(scrollYProgress, SPRING_CFG);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) return;
    const idx = Math.min(LINEAGE_STEPS.length - 1, Math.max(0, Math.floor(latest * LINEAGE_STEPS.length)));
    setActiveLineage((prev) => (prev === idx ? prev : idx));
  });

  const currentLineage = LINEAGE_STEPS[activeLineage] || LINEAGE_STEPS[0];

  return (
    <section ref={containerRef} className={cx("relative border-b bg-canvas dark:bg-canvas-dark lg:h-[250vh]", HAIRLINE)}>
      <div className="lg:sticky lg:top-[58px] lg:flex lg:min-h-[calc(100dvh-58px)] lg:items-center">
        <div className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 lg:py-8 xl:px-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2
              className={cx(
                "font-display text-[clamp(2rem,4.1vw,3.25rem)] font-medium leading-[1.02] tracking-[-0.03em]",
                INK
              )}
            >
              <span className="block">Setiap jawaban</span>
              <span className="block">
                punya alamat konsep<span className="text-brand">.</span>
              </span>
            </h2>
            <span className={cx("hidden font-mono text-[12px] lg:inline", MUTED)}>
              Gulir atau klik baris 1 → 5
            </span>
          </div>

          <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.45fr_0.55fr] lg:gap-10">
            {/* Dead-level Elevated Corner-Ticked Inspector Frame */}
            <div className={cx("corner-ticks border bg-surface dark:bg-surface-dark", HAIRLINE)}>
              {/* Top breadcrumb + continuous scroll progress bar */}
              <div className={cx("relative border-b px-4 py-2.5 font-mono text-[12px]", HAIRLINE, MUTED)}>
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate">{currentLineage.breadcrumb}</span>
                  <span className="shrink-0 font-semibold text-accent">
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
                {/* Left 5-step vertical trace list */}
                <div
                  className={cx("border-b md:border-b-0 md:border-r", HAIRLINE)}
                  role="tablist"
                  aria-label="Jalur penelusuran konsep"
                >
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
                            transition={{ duration: 0.24, ease: EASE_OUT }}
                            className="pointer-events-none absolute inset-0 border-l-2 border-l-brand bg-brand/[0.08] dark:bg-brand/20"
                            aria-hidden="true"
                          />
                        ) : null}
                        <span className="relative z-10 flex min-w-0 items-center gap-3">
                          <span
                            className={cx(
                              "font-mono text-[12px] font-semibold tabular-nums",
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

                {/* Right detail inspector pane */}
                <div className="flex flex-col justify-between p-5">
                  <div>
                    <div className={cx("font-mono text-[12px]", MUTED)}>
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
                  </div>

                  {/* 4-row raw evidence preview */}
                  <div className={cx("mt-5 border-t pt-4", HAIRLINE)}>
                    <div className="flex flex-col font-mono text-[12px]">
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
            </div>

            {/* Right narration sidebar — always 100% crisp & readable */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentLineage.step}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: EASE_OUT }}
                className="flex flex-col gap-3 lg:pt-2"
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
          </div>
        </div>
      </div>
    </section>
  );
}

/* ════════════════════════════════════════════════════════════
   SCENE 4 — PINNED LIVING CONCEPT GRAPH + EAGER PRELOADED CAPTURES
   ════════════════════════════════════════════════════════════ */
function LivingGraphScene({ isDark }) {
  const containerRef = useRef(null);
  const [activeGraphStage, setActiveGraphStage] = useState(0);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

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
      className={cx("relative border-b bg-cell dark:bg-cell-dark lg:h-[260vh]", HAIRLINE)}
    >
      <div className="lg:sticky lg:top-[58px] lg:flex lg:min-h-[calc(100dvh-58px)] lg:items-center">
        <div className="mx-auto w-full max-w-[1280px] px-5 py-16 md:px-8 lg:py-8 xl:px-10">
          {/* Clean staggered headline + right callout */}
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.25fr_0.75fr]">
            <h2
              className={cx(
                "font-display text-[clamp(1.85rem,4vw,3.3rem)] font-medium leading-[0.98] tracking-[-0.03em]",
                INK
              )}
            >
              <span className="block">Xolearn mulai</span>
              <span className="block md:pl-[8%]">
                saat nilai akhir berhenti<span className="text-brand">.</span>
              </span>
            </h2>
            <p className={cx("border-l-2 border-brand pl-4 text-[14.5px] leading-relaxed lg:mt-1", MUTED)}>
              Nilai ujian konvensional berhenti di persentase total. Xolearn menghubungkan seluruh konsep kurikulum menjadi satu graf prasyarat yang hidup.
            </p>
          </div>

          {/* Aligned 2-Column Visual Stage (Graph left + Eager Crossfade Capture right) */}
          <div className="mt-7 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-2 lg:gap-7">
            {/* Left: Radial Concept Graph with clean top bar (zero overlapping text!) */}
            <div className={cx("corner-ticks flex flex-col border bg-surface dark:bg-surface-dark", HAIRLINE)}>
              <div className={cx("flex items-center justify-between gap-2 border-b px-4 py-2.5 font-mono text-[11.5px]", HAIRLINE, MUTED)}>
                <span>KONSEP → 1 GRAF PRASYARAT</span>
                <span className="inline-flex items-center gap-1.5 font-semibold text-accent">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
                  {currentStage.telemetry}
                </span>
              </div>

              <div className="flex flex-1 items-center justify-center p-4 md:p-5">
                <svg
                  viewBox="0 0 620 315"
                  className="h-auto w-full"
                  role="img"
                  aria-label="Graf konsep kurikulum yang terhubung ke inti prasyarat"
                >
                  {/* Cross-cluster prerequisite edges (illuminate at stages 4-5) */}
                  <motion.line
                    x1={GRAPH_SATELLITES[0].x}
                    y1={GRAPH_SATELLITES[0].y}
                    x2={GRAPH_SATELLITES[2].x}
                    y2={GRAPH_SATELLITES[2].y}
                    stroke="#0000FF"
                    strokeWidth="1.1"
                    strokeDasharray="3 3"
                    initial={false}
                    animate={{ opacity: activeGraphStage >= 3 ? 0.7 : 0 }}
                    transition={{ duration: 0.3, ease: EASE_OUT }}
                  />
                  <motion.line
                    x1={GRAPH_SATELLITES[3].x}
                    y1={GRAPH_SATELLITES[3].y}
                    x2={GRAPH_SATELLITES[5].x}
                    y2={GRAPH_SATELLITES[5].y}
                    stroke="#0000FF"
                    strokeWidth="1.1"
                    strokeDasharray="3 3"
                    initial={false}
                    animate={{ opacity: activeGraphStage >= 3 ? 0.7 : 0 }}
                    transition={{ duration: 0.3, ease: EASE_OUT }}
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
                          strokeWidth="1.6"
                          initial={false}
                          animate={{ pathLength: isLit ? 1 : 0, opacity: isLit ? 1 : 0 }}
                          transition={{ duration: 0.32, ease: EASE_OUT }}
                        />
                        <motion.circle
                          cx={mx}
                          cy={my}
                          r="3.2"
                          fill="#0000FF"
                          initial={false}
                          animate={{ scale: isLit ? 1 : 0, opacity: isLit ? 1 : 0 }}
                          transition={{ duration: 0.22 }}
                        />
                        <IsoCube x={sat.x} y={sat.y} size={13} dark={isDark} accent={isLit} />
                        <text
                          x={sat.x}
                          y={sat.y + 28}
                          textAnchor="middle"
                          className="font-mono text-[11px] font-medium"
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
                </svg>
              </div>
            </div>

            {/* Right: Preloaded Eager Crossfading App Capture (NEVER blank gray!) */}
            <div className="flex flex-col gap-3">
              <div className={cx("corner-ticks flex flex-1 flex-col overflow-hidden border bg-surface dark:bg-surface-dark", HAIRLINE)}>
                <div className={cx("flex items-center justify-between border-b px-4 py-2.5 font-mono text-[11.5px]", HAIRLINE, MUTED)}>
                  <span>0{activeGraphStage + 1} / {currentStage.label}</span>
                  <span className="text-accent">tangkapan aplikasi</span>
                </div>
                <div className="relative aspect-[16/10] w-full flex-1 overflow-hidden bg-canvas dark:bg-canvas-dark">
                  {GRAPH_STAGES.map((stage, idx) => {
                    const src = isDark ? stage.photo.dark : stage.photo.light;
                    const isVisible = idx === activeGraphStage;
                    return (
                      <img
                        key={stage.key}
                        src={src}
                        alt={stage.photo.alt}
                        loading="eager"
                        decoding="sync"
                        aria-hidden={!isVisible}
                        className={cx(
                          "absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-300 ease-out",
                          isVisible ? "opacity-100" : "pointer-events-none opacity-0"
                        )}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="px-0.5">
                <h3 className={cx("font-display text-[17.5px] font-semibold", INK)}>
                  {currentStage.title}
                </h3>
                <p className={cx("mt-1 text-[13.5px] leading-relaxed", MUTED)}>
                  {currentStage.desc}
                </p>
              </div>
            </div>
          </div>

          {/* Bottom 5-Stage Horizontal #0000FF Progress Rail */}
          <div className="mt-7">
            <div className="relative h-[2px] w-full bg-hairline dark:bg-hairline-dark">
              <motion.div
                className="h-full origin-left bg-brand"
                animate={{ scaleX: stageFraction }}
                transition={{ duration: 0.3, ease: EASE_OUT }}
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
                    className="group flex flex-col items-start gap-2 py-1 text-left"
                  >
                    <span
                      className={cx(
                        "h-2 w-2 rounded-full transition-transform duration-200",
                        isDone ? "bg-brand" : "bg-rule dark:bg-rule-dark",
                        isActive && "scale-125"
                      )}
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
   SCENE 5 — CLEAN BRIDGE + HIGH-CONTRAST DARK ARCHITECTURAL SPINE
   ════════════════════════════════════════════════════════════ */
function DarkSpineScene({ spineRef }) {
  const { scrollYProgress: spineProgress } = useScroll({
    target: spineRef,
    offset: ["start 75%", "end 70%"],
  });
  const spineScale = useSpring(spineProgress, SPRING_CFG);

  return (
    <>
      {/* Clean, always-connected vertical thread bridge into Dark Band */}
      <div
        className="flex flex-col items-center bg-canvas py-12 dark:bg-canvas-dark"
        aria-hidden="true"
      >
        <span className="h-20 w-px bg-brand md:h-24" />
        <span className="h-2.5 w-2.5 rounded-full bg-brand" />
      </div>

      {/* Deep Matte Charcoal Architectural Band */}
      <section ref={spineRef} className="band-dark relative border-t border-hairline-dark">
        <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-24 xl:px-10">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-[0.38fr_0.62fr] md:items-end">
            <span className="font-mono text-[12px] font-semibold tracking-[0.04em] text-[#8E9BFF]">
              ARSITEKTUR &amp; TRANSPARANSI
            </span>
            <h2 className="font-display text-[clamp(1.9rem,4vw,3.15rem)] font-medium leading-[1.06] text-ink-dark">
              Setiap kesimpulan diagnostik punya sumber yang jelas<span className="text-brand">.</span>
            </h2>
          </div>

          <div className="relative mt-14">
            {/* Scroll-drawn central #0000FF data spine spanning full height */}
            <motion.div
              style={{ scaleY: spineScale }}
              className="pointer-events-none absolute top-0 bottom-0 left-1/2 hidden w-px -translate-x-1/2 origin-top bg-brand/80 lg:block"
              aria-hidden="true"
            />

            {/* Row 1: Kelebihan (Left) + Crisp 100-Cell Waffle Matrix (Right) */}
            <div className="grid grid-cols-1 items-start gap-10 pb-14 lg:grid-cols-2 lg:gap-20">
              <div>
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
              </div>

              <div className="corner-ticks border border-hairline-dark bg-[#242422] p-6">
                <div className="flex items-center justify-between gap-2 font-mono text-[11.5px] text-muted-dark">
                  <span>MATRIKS DISTRIBUSI KONSEP</span>
                  <span className="text-[#8E9BFF]">ILUSTRASI · 100 UNIT</span>
                </div>

                <div
                  className="mt-5 grid grid-cols-10 gap-1.5 sm:grid-cols-20"
                  aria-label="Ilustrasi matriks distribusi penguasaan konsep"
                >
                  {WAFFLE_CELLS.map((kind, i) => (
                    <span
                      key={i}
                      className={cx(
                        "block aspect-square border",
                        kind === "mastered"
                          ? "border-[#2B3BFF] bg-[#0000FF]"
                          : kind === "progress"
                          ? "border-[#5E6BFF] bg-[#3B4BFF]/60"
                          : kind === "gap"
                          ? "border-[#8E9BFF] bg-[#8E9BFF]/15"
                          : "border-[#6A6862] bg-transparent"
                      )}
                    />
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-hairline-dark pt-4 font-mono text-[11.5px] text-ink-dark/80">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 bg-[#0000FF]" /> Dikuasai
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 border border-[#5E6BFF] bg-[#3B4BFF]/60" /> Dilatih
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 border border-[#8E9BFF] bg-[#8E9BFF]/15" /> Celah aktif
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="inline-block h-2.5 w-2.5 border border-[#6A6862]" /> Belum dinilai
                  </span>
                </div>
              </div>
            </div>

            {/* Row 2: Directed Edge Cube Pair + Keterbatasan */}
            <div className="grid grid-cols-1 items-start gap-10 border-t border-hairline-dark pt-14 lg:grid-cols-2 lg:gap-20">
              <div className="corner-ticks border border-hairline-dark bg-[#242422] p-6">
                <div className="font-mono text-[11.5px] text-[#8E9BFF]">PRIMITIF · RELASI PRASYARAT</div>
                <svg viewBox="0 0 420 140" className="mt-4 h-auto w-full" aria-hidden="true">
                  <line
                    x1="110"
                    y1="74"
                    x2="310"
                    y2="74"
                    stroke="#0000FF"
                    strokeWidth="2"
                  />
                  <circle cx="175" cy="74" r="3.5" fill="#0000FF" />
                  <circle cx="245" cy="74" r="3.5" fill="#0000FF" />
                  <IsoCluster cx={95} cy={78} size={11} dark />
                  <IsoCluster cx={325} cy={78} size={11} dark accentCenter />
                </svg>
                <p className="mt-3 text-[13.5px] leading-relaxed text-muted-dark">
                  Pemahaman tidak berdiri sendiri. Setiap topik lanjutan bergantung pada penguasaan konsep dasarnya, sehingga remediasi menargetkan sisi yang paling menentukan.
                </p>
              </div>

              <div>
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
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/* ════════════════════════════════════════════════════════════
   SCENE 6 — FULL-BLEED #0000FF FINALE (100% visible, edge-to-edge)
   ════════════════════════════════════════════════════════════ */
function ClosingArcScene({ closingRef, navigate }) {
  const { scrollYProgress } = useScroll({
    target: closingRef,
    offset: ["start end", "end end"],
  });
  const smooth = useSpring(scrollYProgress, SPRING_CFG);
  const ringScale = useTransform(smooth, [0, 1], [0.75, 1.15]);

  return (
    <section
      ref={closingRef}
      className="relative overflow-hidden bg-brand text-white"
    >
      {/* Subtle architectural concentric rings scaling gently on scroll */}
      <motion.div
        style={{ scale: ringScale }}
        className="pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15 will-change-transform md:h-[760px] md:w-[760px]"
        aria-hidden="true"
      />
      <motion.div
        style={{ scale: ringScale }}
        className="pointer-events-none absolute left-1/2 top-1/2 h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/12 will-change-transform md:h-[480px] md:w-[480px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[1280px] px-5 py-24 text-center md:px-8 md:py-32 xl:px-10">
        <span className="inline-block font-mono text-[12px] font-semibold tracking-[0.08em] text-white/85">
          MULAI DIAGNOSIS PERTAMA
        </span>

        <h2 className="mx-auto mt-5 max-w-3xl font-display text-[clamp(2rem,4.5vw,3.55rem)] font-medium leading-[1.06] text-white">
          Telusuri setiap konsep sampai ke akarnya.
        </h2>

        <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-white/85">
          Buat akun, kerjakan satu asesmen singkat, dan lihat peta kesenjangan konsep Anda terbentuk secara langsung.
        </p>

        {/* Crisp corner-bracket CTA bar — guaranteed 100% visible */}
        <div className="mx-auto mt-9 max-w-md border border-white/40 bg-black/15 p-2.5">
          <div className="flex flex-col items-stretch justify-center gap-2.5 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => navigate("/register")}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-[2px] bg-white px-6 text-[14.5px] font-semibold text-brand transition-colors hover:bg-white/90"
            >
              <span>Buat Akun Gratis</span>
              <IconArrowRight size={15} />
            </button>
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="inline-flex min-h-[48px] items-center justify-center rounded-[2px] border border-white/55 bg-transparent px-6 text-[14.5px] font-semibold text-white transition-colors hover:border-white hover:bg-white/10"
            >
              Masuk
            </button>
          </div>
        </div>

        <p className="mx-auto mt-5 max-w-md font-mono text-[12px] text-white/80">
          Gratis untuk mulai · Peta kesenjangan langsung terbentuk setelah asesmen pertama.
        </p>
      </div>
    </section>
  );
}

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const { isDark } = useTheme();
  const { navigate } = useRouter();
  const { setNavbarState, resetNavbarState } = useNavbarControl();
  const spineRef = useRef(null);
  const closingRef = useRef(null);
  const isAdmin = Array.isArray(user?.roles) && user.roles.includes("ADMIN");

  // Smooth navbar tone adaptation when passing the dark section (never hides abruptly!)
  useEffect(() => {
    if (isAuthenticated) {
      resetNavbarState();
      return undefined;
    }

    let rafId = 0;
    const syncNavbar = () => {
      rafId = 0;
      const spineEl = spineRef.current;
      if (!spineEl) return;
      const spineRect = spineEl.getBoundingClientRect();
      if (spineRect.top <= 58) {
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

        <section className="mt-10">
          <div className={cx("flex items-baseline justify-between border-b pb-3.5", HAIRLINE)}>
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
      <DarkSpineScene spineRef={spineRef} />
      <ClosingArcScene closingRef={closingRef} navigate={navigate} />
    </div>
  );
}
