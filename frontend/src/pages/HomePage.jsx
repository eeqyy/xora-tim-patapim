// ============================================================
// XOLEARN — Home Page (Architectural Grid · Sums Lab inspired)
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

const OVERVIEW = [
  {
    index: "01",
    title: "Diagnosis, bukan sekadar nilai",
    desc: "Asesmen memetakan konsep mana yang sudah kokoh dan mana yang masih rapuh, bukan berhenti di satu angka akhir.",
  },
  {
    index: "02",
    title: "Jawaban sebagai bukti",
    desc: "Setiap respons disimpan sebagai bukti penguasaan konsep sehingga gambaran kemampuan lebih jujur dan terukur.",
  },
  {
    index: "03",
    title: "Remedi yang terarah",
    desc: "Kesenjangan ditelusuri sampai konsep prasyaratnya, lalu disusun menjadi langkah latihan yang spesifik.",
  },
];

const TRACE_NODES = [
  {
    code: "01 / ASESMEN",
    title: "Async JavaScript",
    meta: "3 jawaban keliru · akurasi 55%",
    state: "observed",
  },
  {
    code: "02 / PRASYARAT",
    title: "Promises & Callback",
    meta: "indikasi celah konsep terdeteksi",
    state: "linked",
  },
  {
    code: "03 / AKAR MASALAH",
    title: "Scope & Execution Flow",
    meta: "rekomendasi: latihan terarah prasyarat",
    state: "root",
  },
];

const WORKFLOW = [
  {
    marker: "01",
    title: "Kerjakan asesmen",
    desc: "Pilih asesmen diagnostik dan jawab soal sesuai kemampuan sebenarnya.",
    alt: "Tampilan memilih dan mengerjakan asesmen diagnostik",
    light: { src: "/alur/kerjakan-asesmen.webp", w: 1039, h: 616 },
    dark: { src: "/alur/kerjakan-asesmen-dark.webp", w: 895, h: 592 },
  },
  {
    marker: "02",
    title: "Analisis bukti",
    desc: "Sistem membaca pola jawaban untuk menilai penguasaan tiap konsep.",
    alt: "Tampilan analisis pola jawaban dan penguasaan konsep",
    light: { src: "/alur/analisis-bukti.webp", w: 1004, h: 625 },
    dark: { src: "/alur/analisis-bukti-dark.webp", w: 938, h: 594 },
  },
  {
    marker: "03",
    title: "Terima peta kesenjangan",
    desc: "Lihat konsep yang perlu diperkuat sampai ke prasyaratnya, lengkap dengan saran langkah.",
    alt: "Tampilan peta kesenjangan konsep dan konsep prasyarat",
    light: { src: "/alur/peta-kesenjangan.webp", w: 800, h: 529 },
    dark: { src: "/alur/peta-kesenjangan-dark.webp", w: 896, h: 521 },
  },
  {
    marker: "04",
    title: "Latih & verifikasi",
    desc: "Kerjakan latihan terarah, verifikasi ulang, lalu pantau pertumbuhannya.",
    alt: "Tampilan latihan terarah dan pemantauan pertumbuhan",
    light: { src: "/alur/latih-verifikasi.webp", w: 929, h: 607 },
    dark: { src: "/alur/latih-verifikasi-dark.webp", w: 892, h: 591 },
  },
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

function StepPhoto({ step, isDark, eager = false }) {
  const photo = isDark ? step.dark : step.light;
  return (
    <img
      src={photo.src}
      width={photo.w}
      height={photo.h}
      alt={step.alt}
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
  const [activeStep, setActiveStep] = useState(0);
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
          <div className={cx("grid grid-cols-1 border-b border-l sm:grid-cols-2", HAIRLINE)}>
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

  const currentStep = WORKFLOW[activeStep] || WORKFLOW[0];

  return (
    <div className="w-full">
      {/* ── BAND 1: HERO (Warm Stone Canvas) ─────────────────────── */}
      <section className={cx("border-b", HAIRLINE)}>
        <div className="mx-auto max-w-[1280px] px-5 py-14 md:px-8 md:py-20 xl:px-10 xl:py-24">
          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
            {/* Hero Left: Architectural Display Type */}
            <div className="flex flex-col">
              <span className="inline-flex items-center gap-2 font-mono text-[12px] font-medium text-accent">
                <span className="inline-block h-2 w-2 bg-brand" aria-hidden="true" />
                Evidence-Based Learning Diagnostic
              </span>

              <h1
                className={cx(
                  "mt-5 font-display text-[clamp(2.4rem,5.5vw,4.35rem)] font-medium leading-[0.98] tracking-[-0.03em]",
                  INK
                )}
              >
                Setiap jawaban ditelusuri sampai akar konsepnya.
              </h1>

              <p className={cx("mt-6 max-w-[50ch] text-[16px] leading-[1.6] md:text-[17px]", MUTED)}>
                Xolearn memetakan kesenjangan pemahaman dari setiap jawaban asesmen, melacak konsep prasyarat yang rapuh, dan menyusun latihan remediasi yang tepat sasaran.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <PrimaryButton
                  size="lg"
                  onClick={() => navigate("/register")}
                  iconRight={<IconArrowRight size={16} />}
                >
                  Mulai Sekarang
                </PrimaryButton>
                <OutlineButton size="lg" onClick={() => navigate("/login")}>
                  Masuk ke Akun
                </OutlineButton>
              </div>
            </div>

            {/* Hero Right: Sums Lab-inspired Propagation Trace Frame */}
            <div
              className={cx(
                "rounded-[3px] border bg-cell dark:bg-cell-dark",
                HAIRLINE
              )}
              aria-label="Ilustrasi alur pelacakan akar masalah konsep"
            >
              <div className={cx("flex items-center justify-between border-b px-5 py-3 font-mono text-[12px]", HAIRLINE)}>
                <span className={INK}>xolearn.trace</span>
                <span className="text-accent">root-cause path</span>
              </div>

              <div className="p-6">
                <div className="relative flex flex-col">
                  {TRACE_NODES.map((node, i) => {
                    const isRoot = node.state === "root";
                    return (
                      <div key={node.code} className="relative flex gap-4 pb-6 last:pb-0">
                        {/* Vertical thread */}
                        {i < TRACE_NODES.length - 1 ? (
                          <span
                            className="absolute left-[7px] top-4 bottom-0 w-px bg-hairline dark:bg-hairline-dark"
                            aria-hidden="true"
                          />
                        ) : null}

                        {/* Circular stepper node */}
                        <span
                          className={cx(
                            "relative z-10 mt-1 h-[15px] w-[15px] shrink-0 rounded-full border-2",
                            isRoot
                              ? "border-brand bg-brand"
                              : "border-rule bg-cell dark:border-rule-dark dark:bg-cell-dark"
                          )}
                          aria-hidden="true"
                        />

                        {/* Node block */}
                        <div
                          className={cx(
                            "min-w-0 flex-1 rounded-[2px] border px-4 py-3",
                            isRoot
                              ? "border-brand bg-brand-soft/60 dark:bg-brand-soft"
                              : cx("bg-canvas dark:bg-canvas-dark", HAIRLINE)
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={cx(
                                "font-mono text-[11px] font-semibold",
                                isRoot ? "text-accent" : MUTED
                              )}
                            >
                              {node.code}
                            </span>
                            {isRoot ? (
                              <span className="rounded-[2px] bg-brand px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
                                Terkonfirmasi
                              </span>
                            ) : null}
                          </div>
                          <p className={cx("mt-1 font-display text-[16px] font-semibold", INK)}>
                            {node.title}
                          </p>
                          <p className={cx("mt-0.5 text-[13px]", MUTED)}>{node.meta}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── BAND 2: PRINSIP INTI (3-Column Swiss Hairline Grid) ──── */}
      <section className={cx("border-b", HAIRLINE)}>
        <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-8 md:py-24 xl:px-10">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-[0.4fr_0.6fr] md:items-end">
            <span className="font-mono text-[12px] font-semibold text-accent">01 · Ikhtisar</span>
            <h2 className={cx("font-display text-[clamp(1.9rem,3.6vw,3rem)] font-medium leading-[1.06]", INK)}>
              Bukan hanya tahu berapa nilainya, tetapi konsep mana yang patah.
            </h2>
          </div>

          <div className={cx("mt-12 grid grid-cols-1 border-t md:grid-cols-3 md:divide-x", HAIRLINE, "divide-y md:divide-y-0 divide-hairline dark:divide-hairline-dark")}>
            {OVERVIEW.map((item) => (
              <div key={item.index} className="flex flex-col gap-3 py-8 md:px-8 md:first:pl-0 md:last:pr-0">
                <span className="font-mono text-[12px] font-semibold text-accent">{item.index}</span>
                <h3 className={cx("font-display text-[20px] font-semibold leading-snug", INK)}>
                  {item.title}
                </h3>
                <p className={cx("text-[14.5px] leading-relaxed", MUTED)}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── BAND 3: ALUR KERJA (Elevated Paper Surface + Interactive Stepper) */}
      <section className={cx("border-b bg-cell dark:bg-cell-dark", HAIRLINE)}>
        <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-8 md:py-24 xl:px-10">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-[0.4fr_0.6fr] md:items-end">
            <span className="font-mono text-[12px] font-semibold text-accent">02 · Alur Kerja</span>
            <div>
              <h2 className={cx("font-display text-[clamp(1.9rem,3.6vw,3rem)] font-medium leading-[1.06]", INK)}>
                Empat tahap berurutan dari bukti sampai tuntas.
              </h2>
              <p className={cx("mt-4 max-w-[56ch] text-[15px] leading-relaxed", MUTED)}>
                Setiap sesi asesmen menutup satu celah pemahaman sebelum peserta melangkah ke konsep berikutnya.
              </p>
            </div>
          </div>

          {/* Desktop interactive stepper + large framed capture */}
          <div className="mt-12 grid grid-cols-1 items-start gap-8 lg:grid-cols-[0.42fr_0.58fr] lg:gap-12">
            <div className={cx("flex flex-col border-t", HAIRLINE)} role="tablist" aria-label="Tahapan alur kerja Xolearn">
              {WORKFLOW.map((step, idx) => {
                const isActive = idx === activeStep;
                return (
                  <button
                    key={step.marker}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveStep(idx)}
                    className={cx(
                      "group flex w-full items-start gap-4 border-b py-5 text-left transition-colors",
                      HAIRLINE,
                      isActive ? "bg-canvas/70 px-4 dark:bg-canvas-dark/60" : "px-2 hover:bg-canvas/40 dark:hover:bg-canvas-dark/30"
                    )}
                  >
                    <span
                      className={cx(
                        "mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full transition-colors",
                        isActive ? "bg-brand" : "bg-rule dark:bg-rule-dark"
                      )}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2.5">
                        <span className={cx("font-mono text-[12px] font-semibold", isActive ? "text-accent" : MUTED)}>
                          {step.marker}
                        </span>
                        <span className={cx("font-display text-[18px] font-semibold", INK)}>
                          {step.title}
                        </span>
                      </div>
                      <p className={cx("mt-1.5 text-[14px] leading-relaxed", MUTED)}>
                        {step.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className={cx("overflow-hidden rounded-[3px] border bg-canvas dark:bg-canvas-dark", HAIRLINE)}>
              <div className={cx("flex items-center justify-between border-b px-4 py-2.5 font-mono text-[12px]", HAIRLINE, MUTED)}>
                <span>{currentStep.marker} / {currentStep.title}</span>
                <span className="text-accent">tangkapan aplikasi</span>
              </div>
              <StepPhoto step={currentStep} isDark={isDark} eager={activeStep === 0} />
            </div>
          </div>
        </div>
      </section>

      {/* ── BAND 4: KELEBIHAN & KETERBATASAN (Sums Lab Dark Charcoal Band) ── */}
      <section className="band-dark border-b border-hairline-dark">
        <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-8 md:py-24 xl:px-10">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-[0.4fr_0.6fr] md:items-end">
            <span className="font-mono text-[12px] font-semibold text-accent">03 · Transparansi</span>
            <div>
              <h2 className="font-display text-[clamp(1.9rem,3.6vw,3rem)] font-medium leading-[1.06] text-ink-dark">
                Kelebihan dan batas sistem yang perlu diketahui.
              </h2>
              <p className="mt-4 max-w-[56ch] text-[15px] leading-relaxed text-muted-dark">
                Xolearn bekerja sebagai instrumen diagnostik berbasis bukti, bukan pengganti pertimbangan pengajar.
              </p>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-10 border-t border-hairline-dark pt-10 md:grid-cols-2 md:gap-12">
            <div>
              <h3 className="flex items-center gap-2 font-display text-[18px] font-semibold text-ink-dark">
                <span className="text-positive-strong">
                  <IconCheck size={17} />
                </span>
                Kelebihan
              </h3>
              <ul className="mt-4 divide-y divide-hairline-dark border-t border-hairline-dark">
                {STRENGTHS.map((text) => (
                  <li key={text} className="flex items-start gap-3 py-4 text-[14px] leading-relaxed text-ink-dark/90">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-brand" aria-hidden="true" />
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="flex items-center gap-2 font-display text-[18px] font-semibold text-ink-dark">
                <span className="text-warning-strong">
                  <IconAlertTriangle size={17} />
                </span>
                Keterbatasan
              </h3>
              <ul className="mt-4 divide-y divide-hairline-dark border-t border-hairline-dark">
                {LIMITATIONS.map((text) => (
                  <li key={text} className="flex items-start gap-3 py-4 text-[14px] leading-relaxed text-muted-dark">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-rule-dark" aria-hidden="true" />
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── BAND 5: CLOSING CTA (Dark Band + #0000FF Architectural Frame) ── */}
      <section className="band-dark">
        <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-8 md:py-24 xl:px-10">
          <div className="border border-hairline-dark border-l-4 border-l-brand bg-cell-dark p-8 md:p-12">
            <span className="font-mono text-[12px] font-semibold text-accent">04 · Mulai Gratis</span>
            <h2 className="mt-4 max-w-3xl font-display text-[clamp(1.9rem,4vw,3.1rem)] font-medium leading-[1.06] text-ink-dark">
              Buat akun, kerjakan satu asesmen, dan lihat peta kesenjangan Anda.
            </h2>
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-muted-dark">
              Tidak perlu menyiapkan apa pun. Setelah masuk, Anda langsung bisa mengerjakan asesmen pertama dan menerima rekomendasi belajar terarah.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <PrimaryButton
                size="lg"
                onClick={() => navigate("/register")}
                iconRight={<IconArrowRight size={16} />}
              >
                Buat Akun
              </PrimaryButton>
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="inline-flex min-h-[50px] items-center justify-center rounded-[3px] border border-rule-dark px-6 text-[14.5px] font-semibold text-ink-dark transition-colors hover:border-ink-dark hover:bg-canvas-dark"
              >
                Masuk ke Akun
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
