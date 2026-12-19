// ============================================================
// XOLEARN — Home Page (Sums Lab Architectural Rhythm · #0000FF)
// frontend/src/pages/HomePage.jsx
// ============================================================

import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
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

/* ── Data Scene 3: Interactive Lineage Inspector (frame_04) ── */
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

/* ── Data Scene 4: 5-Stage Living Graph & Captures (frame_06) ── */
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

/* 100-cell illustrative concept distribution matrix (frame_09 aesthetic) */
const WAFFLE_CELLS = Array.from({ length: 100 }, (_, i) => {
  if (i < 64) return "mastered";
  if (i < 86) return "progress";
  if (i < 96) return "gap";
  return "review";
});

/* ── Isometric Cube SVG Helper (Sums Lab modular voxel aesthetic) ── */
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

/* 3x3x3 Isometric Modular Block */
function IsoCluster({ cx: originX, cy: originY, size = 14, dark = false, accentCenter = false }) {
  const coords = [];
  for (let z = 0; z < 3; z++) {
    for (let x = 0; x < 3; x++) {
      for (let y = 0; y < 3; y++) {
        // Draw visible shell cubes in back-to-front painter's order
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

/* Scene 1 Hero Horizontal Propagation SVG (scattered cubes -> structured grid) */
function HeroPropagationGraphic({ isDark }) {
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
    <svg
      viewBox="0 0 920 210"
      className="h-auto w-full"
      role="img"
      aria-label="Diagram alur pemetaan jawaban tersebar menjadi struktur penguasaan konsep"
    >
      {/* Subtle architectural baseline grid */}
      <line x1="20" y1="105" x2="900" y2="105" stroke={lineMuted} strokeWidth="0.75" strokeDasharray="3 4" />

      {/* Connecting electric #0000FF trace lines from scattered inputs to structured output */}
      <path d="M 148 58 L 245 88 L 355 74 L 540 105 L 725 105" fill="none" stroke="#0000FF" strokeWidth="1.2" />
      <path d="M 108 112 L 192 132 L 298 140 L 410 120 L 540 105" fill="none" stroke={lineMuted} strokeWidth="1" />
      <path d="M 58 66 L 245 88" fill="none" stroke={lineMuted} strokeWidth="1" />

      {/* Midpoint signal dots */}
      <circle cx="245" cy="88" r="3.5" fill="#0000FF" />
      <circle cx="475" cy="94" r="3" fill="#0000FF" />
      <circle cx="628" cy="105" r="3.5" fill="#0000FF" />

      {/* Left: scattered raw answers / evidence cubes */}
      {scattered.map((c, idx) => (
        <IsoCube key={idx} x={c.x} y={c.y} size={c.s} dark={isDark} accent={c.accent} />
      ))}

      {/* Center: intermediate mapped cluster */}
      <g transform="translate(525, 110)">
        <IsoCube x={-16} y={-8} size={13} dark={isDark} />
        <IsoCube x={16} y={-8} size={13} dark={isDark} />
        <IsoCube x={0} y={14} size={13} dark={isDark} accent />
        <IsoCube x={0} y={-20} size={13} dark={isDark} />
      </g>

      {/* Right: structured 3x3x3 concept mastery cube */}
      <IsoCluster cx={760} cy={104} size={15} dark={isDark} accentCenter />
    </svg>
  );
}

/* Blue vertical thread bridge (Sums Lab's signature motif in #0000FF) */
function BlueThread({ heightClass = "h-24" }) {
  return (
    <div className="flex flex-col items-center" aria-hidden="true">
      <span className={cx("w-px bg-brand", heightClass)} />
      <span className="h-2.5 w-2.5 rounded-full bg-brand" />
    </div>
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

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const { isDark } = useTheme();
  const { navigate } = useRouter();
  const [activeLineage, setActiveLineage] = useState(4); // default step 5/5 like frame_04
  const [activeGraphStage, setActiveGraphStage] = useState(2); // default stage 3 ("Peta Gap")
  const isAdmin = Array.isArray(user?.roles) && user.roles.includes("ADMIN");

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
                  "group flex min-h-[132px] flex-col justify-between gap-4 border-r border-t bg-cell p-6 transition-colors hover:bg-canvas dark:bg-cell-dark dark:hover:bg-canvas-dark",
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

  const currentLineage = LINEAGE_STEPS[activeLineage] || LINEAGE_STEPS[4];
  const currentStage = GRAPH_STAGES[activeGraphStage] || GRAPH_STAGES[0];
  const stageProgressPercent = (activeGraphStage / (GRAPH_STAGES.length - 1)) * 100;

  return (
    <div className="w-full">
      {/* ════════════════════════════════════════════════════════════
          SCENE 1 — STAGGERED HERO + CUBE PROPAGATION (frame_01)
          ════════════════════════════════════════════════════════════ */}
      <section className={cx("border-b", HAIRLINE)}>
        <div className="mx-auto max-w-[1280px] px-5 pt-12 pb-10 md:px-8 md:pt-16 md:pb-14 xl:px-10">
          {/* Top staggered headline + right #0000FF vertical-rule callout */}
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.35fr_0.65fr]">
            <h1
              className={cx(
                "font-display text-[clamp(2.6rem,6.2vw,5.25rem)] font-medium leading-[0.94] tracking-[-0.035em]",
                INK
              )}
            >
              <span className="block">Buat data</span>
              <span className="block md:pl-[12%]">pemahaman</span>
              <span className="block md:pl-[4%]">
                mudah dibaca<span className="text-brand">.</span>
              </span>
            </h1>

            <div className="flex flex-col gap-5 border-l-2 border-brand pl-5 lg:mt-4">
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
            </div>
          </div>

          {/* Horizontal Isometric Cube Assembly Band */}
          <div className="mt-10 md:mt-14">
            <HeroPropagationGraphic isDark={isDark} />
          </div>

          {/* Bottom IN / OUT metadata rail */}
          <div className={cx("mt-4 flex flex-wrap items-center justify-between gap-4 border-t pt-4 font-mono text-[11.5px]", HAIRLINE, MUTED)}>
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

      {/* ════════════════════════════════════════════════════════════
          SCENE 2 — BLUE THREAD + FLANKED CUBE NARRATIVE (frame_02–03)
          ════════════════════════════════════════════════════════════ */}
      <section className={cx("border-b", HAIRLINE)}>
        <div className="mx-auto max-w-[1280px] px-5 pb-20 md:px-8 md:pb-28 xl:px-10">
          <BlueThread heightClass="h-20 md:h-28" />

          <div className="mt-8 grid grid-cols-1 items-center gap-10 md:grid-cols-[1fr_auto_1fr] md:gap-12">
            <p className={cx("text-[18px] leading-[1.5] md:text-right md:text-[21px]", MUTED)}>
              Xolearn memetakan{" "}
              <strong className={cx("font-semibold", INK)}>penguasaan konsep secara utuh</strong>{" "}
              di seluruh level dan topik kurikulum
            </p>

            <div className="cube-float mx-auto w-[170px] md:w-[200px]" aria-hidden="true">
              <svg viewBox="0 0 200 180" className="h-auto w-full">
                <IsoCluster cx={100} cy={92} size={18} dark={isDark} accentCenter />
              </svg>
            </div>

            <p className={cx("text-[18px] leading-[1.5] md:text-[21px]", MUTED)}>
              dan menautkan setiap kesalahan kembali ke{" "}
              <strong className={cx("font-semibold", INK)}>prasyarat dan bukti jawaban</strong>{" "}
              di baliknya.
            </p>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          SCENE 3 — INTERACTIVE LINEAGE INSPECTOR (frame_04)
          ════════════════════════════════════════════════════════════ */}
      <section className={cx("border-b", HAIRLINE)}>
        <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-8 md:py-24 xl:px-10">
          <h2
            className={cx(
              "font-display text-[clamp(2rem,4.4vw,3.5rem)] font-medium leading-[1.02] tracking-[-0.03em]",
              INK
            )}
          >
            <span className="block">Setiap jawaban</span>
            <span className="block">
              punya alamat konsep<span className="text-brand">.</span>
            </span>
          </h2>

          <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.45fr_0.55fr] lg:gap-10">
            {/* Flat 0px Architectural Frame with 4 Corner Bracket Ticks */}
            <div className={cx("corner-ticks border bg-cell dark:bg-cell-dark", HAIRLINE)}>
              {/* Top breadcrumb */}
              <div className={cx("flex items-center justify-between gap-3 border-b px-4 py-2.5 font-mono text-[11.5px]", HAIRLINE, MUTED)}>
                <span className="truncate">{currentLineage.breadcrumb}</span>
                <span className="shrink-0 text-accent">klik baris untuk telusuri</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[0.44fr_0.56fr]">
                {/* Left 5-step vertical trace list */}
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
                          "flex min-h-[52px] w-full items-center justify-between gap-3 border-b border-l-2 px-4 py-3 text-left transition-colors last:border-b-0",
                          HAIRLINE,
                          isActive
                            ? "border-l-brand bg-brand/[0.07] dark:bg-brand/20"
                            : "border-l-transparent hover:bg-canvas/70 dark:hover:bg-canvas-dark/60"
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-3">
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
                            "shrink-0 font-mono text-[12px] font-semibold tabular-nums",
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
                    <div className={cx("font-mono text-[11.5px]", MUTED)}>{currentLineage.eyebrow}</div>
                    <div className={cx("mt-2 font-display text-[36px] font-medium leading-none tabular-nums md:text-[42px]", INK)}>
                      {currentLineage.bigNum}
                    </div>

                    {/* 2x3 metadata grid */}
                    <div className={cx("mt-5 grid grid-cols-3 gap-x-4 gap-y-3 border-t pt-4", HAIRLINE)}>
                      {currentLineage.meta.map((m) => (
                        <div key={m.k} className="min-w-0">
                          <div className={cx("font-mono text-[10px]", MUTED)}>{m.k}</div>
                          <div className={cx("mt-0.5 truncate text-[12.5px] font-semibold", INK)}>{m.v}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 4-row raw evidence preview */}
                  <div className={cx("mt-5 border-t pt-4", HAIRLINE)}>
                    <div className="flex flex-col font-mono text-[11.5px]">
                      {EVIDENCE_ROWS.map((row, rIdx) => {
                        const isHi = rIdx === currentLineage.activeRow;
                        return (
                          <div
                            key={row.id}
                            className={cx(
                              "grid grid-cols-[28px_1fr_auto_auto] items-center gap-3 border-l-2 px-2.5 py-1.5",
                              isHi
                                ? "border-l-brand bg-brand/[0.08] text-ink dark:bg-brand/20 dark:text-ink-dark"
                                : "border-l-transparent text-muted dark:text-muted-dark"
                            )}
                          >
                            <span className="tabular-nums opacity-70">{row.id}</span>
                            <span className="truncate font-sans text-[12px] font-medium">{row.concept}</span>
                            <span className={cx("text-[10.5px] font-semibold", isHi ? "text-accent" : "")}>{row.result}</span>
                            <span className="tabular-nums">{row.score}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right narration sidebar (1/5 .. 5/5) */}
            <div className="flex flex-col gap-3 lg:pt-4">
              <span className="font-mono text-[13px] font-semibold text-accent">
                {currentLineage.step} / {LINEAGE_STEPS.length}
              </span>
              <h3 className={cx("font-display text-[22px] font-semibold leading-snug", INK)}>
                {currentLineage.narrativeTitle}
              </h3>
              <p className={cx("text-[14.5px] leading-relaxed", MUTED)}>
                {currentLineage.narrativeBody}
              </p>
              <div className={cx("mt-3 border-t pt-4 font-mono text-[11.5px]", HAIRLINE, MUTED)}>
                Ilustrasi alur pelacakan konsep dari hasil asesmen Xolearn.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          SCENE 4 — LIVING CONCEPT GRAPH + 5-STAGE RAIL (frame_06)
          ════════════════════════════════════════════════════════════ */}
      <section className={cx("border-b bg-cell dark:bg-cell-dark", HAIRLINE)}>
        <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-8 md:py-24 xl:px-10">
          {/* Staggered headline + right callout */}
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.25fr_0.75fr]">
            <h2
              className={cx(
                "font-display text-[clamp(2rem,4.6vw,3.75rem)] font-medium leading-[0.98] tracking-[-0.03em]",
                INK
              )}
            >
              <span className="block">Xolearn mulai</span>
              <span className="block md:pl-[10%]">
                saat nilai akhir berhenti<span className="text-brand">.</span>
              </span>
            </h2>
            <p className={cx("border-l-2 border-brand pl-4 text-[14.5px] leading-relaxed lg:mt-2", MUTED)}>
              Nilai ujian konvensional berhenti di persentase total. Xolearn menghubungkan seluruh konsep kurikulum menjadi satu graf prasyarat yang hidup.
            </p>
          </div>

          {/* Graph + Live App Screenshot Pair */}
          <div className="mt-12 grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
            {/* Left: Radial Concept Graph with rotated vertical side tag */}
            <div className={cx("relative border bg-canvas p-4 dark:bg-canvas-dark md:p-6", HAIRLINE)}>
              <span
                className={cx(
                  "pointer-events-none absolute left-2 top-1/2 hidden -translate-y-1/2 -rotate-90 font-mono text-[10px] tracking-[0.12em] md:block",
                  MUTED
                )}
                aria-hidden="true"
              >
                KONSEP → 1 GRAF PRASYARAT
              </span>

              <svg
                viewBox="0 0 620 330"
                className="h-auto w-full md:pl-4"
                role="img"
                aria-label="Graf konsep kurikulum yang terhubung ke inti prasyarat"
              >
                {GRAPH_SATELLITES.map((sat) => {
                  const isLit = currentStage.activeNodes.includes(sat.id);
                  const mx = (310 + sat.x) / 2;
                  const my = (165 + sat.y) / 2;
                  return (
                    <g key={sat.id}>
                      <line
                        x1="310"
                        y1="165"
                        x2={sat.x}
                        y2={sat.y}
                        stroke={isLit ? "#0000FF" : isDark ? "#41403E" : "#BDBAB3"}
                        strokeWidth={isLit ? "1.4" : "0.9"}
                      />
                      {isLit ? <circle cx={mx} cy={my} r="3" fill="#0000FF" /> : null}
                      <IsoCube x={sat.x} y={sat.y} size={13} dark={isDark} accent={isLit} />
                      <text
                        x={sat.x}
                        y={sat.y + 28}
                        textAnchor="middle"
                        className="fill-current font-mono text-[11px]"
                        style={{ fill: isLit ? (isDark ? "#E2E0D9" : "#1E1D1C") : (isDark ? "#9F9C95" : "#6A6966") }}
                      >
                        {sat.label}
                      </text>
                    </g>
                  );
                })}
                {/* Central 3x3x3 hub */}
                <IsoCluster cx={310} cy={172} size={15} dark={isDark} accentCenter />
              </svg>
            </div>

            {/* Right: Crisp Corner-Ticked Real Product Capture */}
            <div className="flex flex-col gap-4">
              <div className={cx("corner-ticks overflow-hidden border bg-canvas dark:bg-canvas-dark", HAIRLINE)}>
                <div className={cx("flex items-center justify-between border-b px-4 py-2 font-mono text-[11.5px]", HAIRLINE, MUTED)}>
                  <span>0{activeGraphStage + 1} / {currentStage.label}</span>
                  <span className="text-accent">tangkapan aplikasi</span>
                </div>
                <StepPhoto photo={currentStage.photo} isDark={isDark} eager={activeGraphStage === 0} />
              </div>
              <div className="px-1">
                <h3 className={cx("font-display text-[19px] font-semibold", INK)}>{currentStage.title}</h3>
                <p className={cx("mt-1 text-[14px] leading-relaxed", MUTED)}>{currentStage.desc}</p>
              </div>
            </div>
          </div>

          {/* Bottom 5-Stage Horizontal #0000FF Progress Rail (frame_06) */}
          <div className="mt-12">
            <div className="relative h-[2px] w-full bg-hairline dark:bg-hairline-dark">
              <div
                className="h-full origin-left bg-brand transition-transform duration-300 motion-reduce:transition-none"
                style={{ transform: `scaleX(${stageProgressPercent / 100})` }}
              />
            </div>

            <div className="mt-4 grid grid-cols-5 gap-2" role="tablist" aria-label="Tahapan siklus diagnostik">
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
                    className="group flex flex-col items-start gap-2 py-2 text-left"
                  >
                    <span
                      className={cx(
                        "rounded-full transition-transform",
                        isActive
                          ? "h-3 w-3 bg-brand"
                          : isDone
                          ? "h-2 w-2 bg-brand/70"
                          : "h-2 w-2 bg-rule dark:bg-rule-dark"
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
      </section>

      {/* ════════════════════════════════════════════════════════════
          SCENE 5 — BLUE THREAD BRIDGE -> DARK DATA SPINE (frame_07–09)
          ════════════════════════════════════════════════════════════ */}
      <div className="flex flex-col items-center bg-canvas py-10 dark:bg-canvas-dark" aria-hidden="true">
        <BlueThread heightClass="h-24 md:h-32" />
      </div>

      <section className="band-dark border-t border-hairline-dark">
        <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-8 md:py-28 xl:px-10">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-[0.4fr_0.6fr] md:items-end">
            <span className="font-mono text-[12px] font-semibold text-accent">
              ARSITEKTUR &amp; TRANSPARANSI
            </span>
            <h2 className="font-display text-[clamp(2rem,4.2vw,3.25rem)] font-medium leading-[1.04] text-ink-dark">
              Setiap kesimpulan diagnostik punya sumber yang jelas<span className="text-brand">.</span>
            </h2>
          </div>

          {/* Central Vertical #0000FF Spine Grid (frame_09) */}
          <div className="relative mt-16">
            {/* Desktop central blue vertical spine */}
            <div
              className="pointer-events-none absolute top-0 bottom-0 left-1/2 hidden w-px -translate-x-1/2 bg-brand/70 lg:block"
              aria-hidden="true"
            />

            {/* Row 1: Kelebihan (Left) + 100-Cell Concept Matrix (Right) */}
            <div className="grid grid-cols-1 items-start gap-12 pb-16 lg:grid-cols-2 lg:gap-20">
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

              <div className="corner-ticks border border-hairline-dark bg-cell-dark p-6">
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-muted-dark">
                  <span>MATRIKS DISTRIBUSI KONSEP</span>
                  <span className="text-accent">ILUSTRASI · 100 UNIT</span>
                </div>

                {/* 20x5 Waffle Matrix (frame_09 style in #0000FF) */}
                <div
                  className="mt-5 grid grid-cols-10 gap-1.5 sm:grid-cols-20"
                  aria-label="Ilustrasi matriks distribusi penguasaan konsep"
                >
                  {WAFFLE_CELLS.map((kind, i) => (
                    <span
                      key={i}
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
              </div>
            </div>

            {/* Row 2: Directed Edge Concept Visual (Left) + Keterbatasan (Right) */}
            <div className="grid grid-cols-1 items-start gap-12 border-t border-hairline-dark pt-16 lg:grid-cols-2 lg:gap-20">
              <div className="corner-ticks border border-hairline-dark bg-cell-dark p-6">
                <div className="font-mono text-[11px] text-accent">PRIMITIF · RELASI PRASYARAT</div>
                <svg viewBox="0 0 420 140" className="mt-4 h-auto w-full" aria-hidden="true">
                  <line x1="110" y1="74" x2="310" y2="74" stroke="#0000FF" strokeWidth="1.8" />
                  <circle cx="170" cy="74" r="3.5" fill="#0000FF" />
                  <circle cx="250" cy="74" r="3.5" fill="#0000FF" />
                  <IsoCluster cx={95} cy={78} size={11} dark />
                  <IsoCluster cx={325} cy={78} size={11} dark accentCenter />
                </svg>
                <p className="mt-3 text-[13.5px] leading-relaxed text-muted-dark">
                  Pemahaman tidak berdiri sendiri — setiap topik lanjutan bergantung pada penguasaan konsep dasarnya. Remediasi menargetkan sisi yang paling menentukan.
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

      {/* ════════════════════════════════════════════════════════════
          SCENE 6 — BOLD #0000FF GEOMETRIC ARC CLOSING CTA (frame_10)
          ════════════════════════════════════════════════════════════ */}
      <section className="band-dark relative overflow-hidden border-t border-hairline-dark">
        {/* Bold electric #0000FF rising arc motif echoing frame_10 */}
        <div
          className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[520px] -translate-x-1/2 -translate-y-[58%] rounded-full bg-brand md:h-[680px] md:w-[680px]"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-[1280px] px-5 py-24 text-center md:px-8 md:py-32 xl:px-10">
          <span className="font-mono text-[12px] font-semibold text-white/90">
            MULAI DIAGNOSIS PERTAMA
          </span>
          <h2 className="mx-auto mt-5 max-w-3xl font-display text-[clamp(2rem,4.5vw,3.5rem)] font-medium leading-[1.04] text-white">
            Buat akun, kerjakan satu asesmen, dan lihat peta kesenjangan Anda.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-ink-dark/80">
            Tidak perlu menyiapkan apa pun. Hasil penilaian langsung memetakan konsep yang perlu diperkuat.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <PrimaryButton
              size="lg"
              onClick={() => navigate("/register")}
              iconRight={<IconArrowRight size={16} />}
            >
              Buat Akun Gratis
            </PrimaryButton>
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="inline-flex min-h-[50px] items-center justify-center rounded-[3px] border border-ink-dark/40 bg-canvas-dark/70 px-6 text-[14.5px] font-semibold text-ink-dark transition-colors hover:border-ink-dark hover:bg-canvas-dark"
            >
              Masuk ke Akun
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
