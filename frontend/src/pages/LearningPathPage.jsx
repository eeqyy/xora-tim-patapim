// ============================================================
// XOLEARN — Interactive Learning Path Page (Jalur Belajar)
// Editorial Grid System · Flat · Token-driven
// frontend/src/pages/LearningPathPage.jsx
// ------------------------------------------------------------
// Struktur editorial bernomor:
//   01 / FILTER MATERI           -> chips kesiapan + reset
//   ·  Inspector konsep (id="concept-inspector")
//   02 / STRUKTUR LEVEL & TOPIK  -> band level + grid topik/konsep
//
// Logika data (state, useEffect, API, handler, URL, teks) tidak berubah.
// ============================================================

import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { subjectsApi, learningPathApi } from "../services/api";
import { useRouter } from "../context/RouterContext";
import {
  PageContainer,
  PageHeader,
  GlassPanel,
  Grid,
  GridCell,
  SectionHeader,
  StatusBadge,
  ProgressBar,
  PrimaryButton,
  OutlineButton,
  EmptyState,
  LoadingState,
  SkeletonPage,
  ErrorState,
  MicroMeta,
  HAIRLINE,
  RULE,
  CHIP_CLASS,
  CHIP_ACTIVE,
  CHIP_INACTIVE,
  INK,
  MUTED,
  cx,
} from "../components";
import {
  IconArrowRight,
  IconRefresh,
  IconChart,
  IconLock,
} from "../components/Icons";
import Dialog from "../components/Dialog";

const FILTER_OPTIONS = [
  { key: "ALL", label: "Semua Materi" },
  { key: "READY", label: "Siap Dipelajari" },
  { key: "NEEDS_PRACTICE", label: "Perlu Penguatan" },
  { key: "MASTERED", label: "Sudah Dikuasai" },
  { key: "LOCKED", label: "Menunggu Prasyarat" },
];

// Kerangka CTA kontekstual (editorial, flat).
const ACTION_BOX = cx(
  "flex flex-col gap-3 border-t pt-4 md:flex-row md:items-center md:justify-between",
  HAIRLINE
);

// Garis batas antar-materi: pakai RULE (lebih tegas dari hairline) dan
// menyala biru saat kursor berada di blok materinya. Kelas `rule-lit`
// dipakai untuk penyalaan lewat gulir di HP (lihat CenterActive + index.css).
const LEVEL_RULE = cx(
  "border-t rule-lit transition-colors duration-200 ease-out motion-reduce:transition-none",
  RULE,
  "group-hover/level:border-brand"
);

// Di HP / perangkat tanpa hover, garis menyala mengikuti gulir: materi yang
// berada di tengah layar yang menyala. Di desktop tetap oleh hover.
const CENTER_QUERY = "(max-width: 767px), (hover: none)";

/* CenterActive — memasang kelas `is-lit` pada dirinya saat berada di tengah
   layar. Gaya nyalanya ada di index.css (`.is-lit .rule-lit` dan
   `.is-lit.cell-line::before`). Bisa dipakai lewat `as={GridCell}` karena
   GridCell meneruskan ref-nya. */
function CenterActive({ as: Tag = "div", className = "", children, ...rest }) {
  const ref = useRef(null);
  const [lit, setLit] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (!window.matchMedia(CENTER_QUERY).matches) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => setLit(entry.isIntersecting));
      },
      { rootMargin: "-50% 0px -50% 0px", threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={cx(className, lit && "is-lit")} {...rest}>
      {children}
    </Tag>
  );
}

// Indikator titik status konsep -> token warna (presentasi saja).
function conceptDotTone(concept) {
  if (concept.is_locked) return "bg-muted dark:bg-muted-dark";
  if (concept.is_mastered) return "bg-ink dark:bg-ink-dark";
  const s = String(concept.learning_status || "").toUpperCase();
  if (s === "CONFIRMED_GAP" || s === "POSSIBLE_GAP" || s === "IN_PRACTICE") {
    return "bg-brand";
  }
  return "bg-muted dark:bg-muted-dark";
}

export default function LearningPathPage() {
  const { navigate } = useRouter();
  const [subjects, setSubjects] = useState([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState(null);
  const [learningPath, setLearningPath] = useState(null);
  const [selectedConcept, setSelectedConcept] = useState(null);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isLoadingSubjects, setIsLoadingSubjects] = useState(true);
  const [isLoadingPath, setIsLoadingPath] = useState(false);
  const [error, setError] = useState(null);

  // 1. Fetch available subjects
  const fetchSubjects = useCallback(async () => {
    setIsLoadingSubjects(true);
    setError(null);
    try {
      const res = await subjectsApi.getAll();
      const list = Array.isArray(res?.data) ? res.data : [];
      setSubjects(list);

      // Auto-select first subject if none selected
      if (list.length > 0) {
        setSelectedSubjectId((prev) => prev || list[0].id);
      }
    } catch (err) {
      setError(err.message || "Gagal memuat daftar mata pelajaran.");
    } finally {
      setIsLoadingSubjects(false);
    }
  }, []);

  useEffect(() => {
    fetchSubjects();
  }, [fetchSubjects]);

  // 2. Fetch learning path when selectedSubjectId changes
  const fetchPath = useCallback(async (subjectId) => {
    if (!subjectId) return;
    setIsLoadingPath(true);
    setError(null);
    setSelectedConcept(null);
    try {
      const res = await learningPathApi.getPath(subjectId);
      setLearningPath(res?.data || null);
    } catch (err) {
      setError(err.message || "Gagal memuat alur belajar.");
      setLearningPath(null);
    } finally {
      setIsLoadingPath(false);
    }
  }, []);

  useEffect(() => {
    if (selectedSubjectId) {
      fetchPath(selectedSubjectId);
    }
  }, [selectedSubjectId, fetchPath]);

  // Filter helper predicate
  const matchesFilter = useCallback((concept) => {
    if (statusFilter === "ALL") return true;
    if (statusFilter === "READY") return !concept.is_locked && !concept.is_mastered;
    if (statusFilter === "NEEDS_PRACTICE") {
      return ["CONFIRMED_GAP", "POSSIBLE_GAP", "IN_PRACTICE"].includes(concept.learning_status);
    }
    if (statusFilter === "MASTERED") return concept.is_mastered === true;
    if (statusFilter === "LOCKED") return concept.is_locked === true;
    return true;
  }, [statusFilter]);

  // Filter counts across the entire subject
  const filterCounts = useMemo(() => {
    if (!learningPath?.levels) {
      return { all: 0, ready: 0, needsPractice: 0, mastered: 0, locked: 0 };
    }
    let all = 0;
    let ready = 0;
    let needsPractice = 0;
    let mastered = 0;
    let locked = 0;

    for (const lvl of learningPath.levels) {
      for (const topic of lvl.topics || []) {
        for (const c of topic.concepts || []) {
          all++;
          if (c.is_mastered) mastered++;
          if (c.is_locked) locked++;
          if (!c.is_locked && !c.is_mastered) ready++;
          if (["CONFIRMED_GAP", "POSSIBLE_GAP", "IN_PRACTICE"].includes(c.learning_status)) {
            needsPractice++;
          }
        }
      }
    }

    return { all, ready, needsPractice, mastered, locked };
  }, [learningPath]);

  // Total matching concepts under active filter
  const totalMatchingConcepts = useMemo(() => {
    if (!learningPath?.levels) return 0;
    let count = 0;
    for (const lvl of learningPath.levels) {
      for (const topic of lvl.topics || []) {
        for (const c of topic.concepts || []) {
          if (matchesFilter(c)) count++;
        }
      }
    }
    return count;
  }, [learningPath, matchesFilter]);

  const handleSelectSubject = (id) => {
    if (id !== selectedSubjectId) {
      setSelectedSubjectId(id);
    }
  };

  // Find concept by id for prerequisite click jumps
  const findConceptById = (conceptId) => {
    if (!learningPath?.levels) return null;
    for (const lvl of learningPath.levels) {
      for (const topic of lvl.topics || []) {
        for (const c of topic.concepts || []) {
          if (c.id === conceptId) return { ...c, topicName: topic.name, levelName: lvl.name };
        }
      }
    }
    return null;
  };

  const handlePrerequisiteClick = (prereqId) => {
    const found = findConceptById(prereqId);
    if (found) {
      setSelectedConcept(found);
    }
  };

  const handleSelectConcept = (concept, topicName, levelName) => {
    setSelectedConcept({
      ...concept,
      topicName,
      levelName,
    });
  };

  // Friendly status formatter for concept inspector
  const getConceptStatusInfo = (concept) => {
    if (!concept) return { title: "-", desc: "-", badgeStatus: "NOT_ASSESSED" };
    if (concept.is_locked) {
      return {
        title: "Terkunci",
        desc: "Prasyarat belum lengkap",
        badgeStatus: "LOCKED",
      };
    }
    if (concept.is_mastered) {
      return {
        title: "Sudah Dikuasai",
        desc: "Kompetensi tercapai (≥70%)",
        badgeStatus: "MASTERED",
      };
    }
    if (concept.learning_status === "IN_PRACTICE") {
      return {
        title: "Sedang Dilatih",
        desc: "Sesi latihan aktif",
        badgeStatus: "IN_PRACTICE",
      };
    }
    if (concept.learning_status === "CONFIRMED_GAP") {
      return {
        title: "Perlu Penguatan",
        desc: "Kesenjangan pemahaman terkonfirmasi",
        badgeStatus: "CONFIRMED_GAP",
      };
    }
    if (concept.learning_status === "POSSIBLE_GAP") {
      return {
        title: "Perlu Verifikasi",
        desc: "Akar kendala memerlukan verifikasi",
        badgeStatus: "POSSIBLE_GAP",
      };
    }
    if (!concept.is_assessed) {
      return {
        title: "Belum Dinilai",
        desc: "Siap mengikuti asesmen awal",
        badgeStatus: "NOT_ASSESSED",
      };
    }
    return {
      title: "Siap Dipelajari",
      desc: "Prasyarat terpenuhi, siap dievaluasi",
      badgeStatus: "NOT_ASSESSED",
    };
  };

  // Action CTA generator for selected concept
  const renderConceptAction = (concept) => {
    if (!concept) return null;

    if (concept.is_locked) {
      const unsatisfied = (concept.prerequisites || []).filter((p) => !p.satisfied);
      return (
        <div className={ACTION_BOX}>
          <div>
            <p className={cx("text-sm font-bold", INK)}>Materi Masih Terkunci</p>
            <p className={cx("mt-1 text-[12px] leading-relaxed", MUTED)}>
              Selesaikan materi prasyarat terlebih dahulu untuk membuka materi ini.
            </p>
          </div>
          {unsatisfied.length > 0 && (
            <OutlineButton
              size="sm"
              onClick={() => handlePrerequisiteClick(unsatisfied[0].id)}
              iconRight={<IconArrowRight size={14} />}
            >
              Fokus ke: {unsatisfied[0].name}
            </OutlineButton>
          )}
        </div>
      );
    }

    if (concept.active_action) {
      const act = concept.active_action;
      return (
        <div className={ACTION_BOX}>
          <div>
            <p className={cx("text-sm font-bold", INK)}>Latihan Remediasi Aktif:</p>
            <p className={cx("mt-1 text-[12px] leading-relaxed", MUTED)}>
              {act.action_type === "PREREQUISITE_PRACTICE"
                ? "Latihan penguatan konsep prasyarat direkomendasikan untuk memperkuat pondasi."
                : "Latihan terarah (Targeted Practice) tersedia untuk konsep ini."}
            </p>
          </div>
          <PrimaryButton
            size="sm"
            onClick={() => navigate(`/practice/${act.id}`)}
            iconRight={<IconArrowRight size={14} />}
          >
            Lanjutkan Latihan
          </PrimaryButton>
        </div>
      );
    }

    if (concept.learning_status === "POSSIBLE_GAP" && concept.active_diagnostic) {
      return (
        <div className={ACTION_BOX}>
          <div>
            <p className={cx("text-sm font-bold", INK)}>Verifikasi Diagnostik Diperlukan:</p>
            <p className={cx("mt-1 text-[12px] leading-relaxed", MUTED)}>
              Terdapat hipotesis akar kendala belajar yang perlu dibuktikan melalui verifikasi singkat.
            </p>
          </div>
          <PrimaryButton
            size="sm"
            onClick={() => navigate(`/verification/${concept.active_diagnostic.id}`)}
            iconRight={<IconArrowRight size={14} />}
          >
            Mulai Verifikasi
          </PrimaryButton>
        </div>
      );
    }

    if (concept.learning_status === "IN_PRACTICE" && concept.assessment_id) {
      return (
        <div className={ACTION_BOX}>
          <div>
            <p className={cx("text-sm font-bold", INK)}>Siap untuk Uji Ulang (Re-assessment):</p>
            <p className={cx("mt-1 text-[12px] leading-relaxed", MUTED)}>
              Ukur peningkatan penguasaan materi setelah menyelesaikan sesi latihan terarah.
            </p>
          </div>
          <PrimaryButton
            size="sm"
            onClick={() => navigate(`/reassess/${concept.assessment_id}`)}
            iconRight={<IconArrowRight size={14} />}
          >
            Mulai Uji Ulang
          </PrimaryButton>
        </div>
      );
    }

    if (concept.assessment_id) {
      return (
        <div className={ACTION_BOX}>
          <div>
            <p className={cx("text-sm font-bold", INK)}>Asesmen Tersedia:</p>
            <p className={cx("mt-1 text-[12px] leading-relaxed", MUTED)}>
              {concept.is_assessed
                ? "Evaluasi ulang pemahaman Anda terhadap konsep materi ini."
                : "Ikuti asesmen diagnostik untuk membangun profil penguasaan konsep awal."}
            </p>
          </div>
          <PrimaryButton
            size="sm"
            onClick={() => navigate(`/assessments/${concept.assessment_id}`)}
            iconRight={<IconArrowRight size={14} />}
          >
            {concept.is_assessed ? "Uji Ulang Konsep" : "Mulai Asesmen"}
          </PrimaryButton>
        </div>
      );
    }

    return (
      <div className={ACTION_BOX}>
        <div>
          <p className={cx("text-sm font-bold", INK)}>Asesmen Pembelajaran</p>
          <p className={cx("mt-1 text-[12px] leading-relaxed", MUTED)}>
            Buka daftar asesmen untuk menguji pemahaman konsep pada mata pelajaran ini.
          </p>
        </div>
        <OutlineButton
          size="sm"
          onClick={() => navigate("/assessments")}
          iconRight={<IconArrowRight size={14} />}
        >
          Lihat Daftar Asesmen
        </OutlineButton>
      </div>
    );
  };

  if (isLoadingSubjects) {
    return (
      <PageContainer maxWidth="normal">
        <SkeletonPage />
      </PageContainer>
    );
  }

  const selectedStatusInfo = selectedConcept ? getConceptStatusInfo(selectedConcept) : null;
  const currentFilterLabel = FILTER_OPTIONS.find((f) => f.key === statusFilter)?.label || "Semua Materi";

  const chipInactive = CHIP_INACTIVE;
  const chipActive = CHIP_ACTIVE;

  return (
    <PageContainer maxWidth="normal">
      {/* 1. Header & Subject Selector */}
      <PageHeader
        badge="Struktur Pembelajaran"
        title="Jalur Belajar"
        description="Pahami susunan topik, relasi prasyarat antar-materi, dan tentukan materi yang siap dipelajari berikutnya."
        actions={
          <>
            <OutlineButton
              size="sm"
              onClick={() => (selectedSubjectId ? fetchPath(selectedSubjectId) : fetchSubjects())}
              icon={<IconRefresh size={14} />}
            >
              Segarkan
            </OutlineButton>
            <PrimaryButton
              size="sm"
              onClick={() => navigate("/progress")}
              iconRight={<IconChart size={14} />}
            >
              Lihat Riwayat &amp; Progres
            </PrimaryButton>
          </>
        }
      />

      {/* Unified Filter Toolbar (Mata Pelajaran + Kesiapan) */}
      {subjects.length === 0 ? (
        <EmptyState
          title="Belum Ada Mata Pelajaran"
          description="Belum ada data mata pelajaran yang tersedia di database."
        />
      ) : (
        <GlassPanel variant="subtle" className="mt-6 flex flex-col gap-4 p-4 md:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <MicroMeta className="mr-1 font-mono">Subjek:</MicroMeta>
              {subjects.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSelectSubject(s.id)}
                  className={cx(
                    CHIP_CLASS,
                    selectedSubjectId === s.id ? chipActive : chipInactive
                  )}
                >
                  {s.name}
                </button>
              ))}
            </div>
            {statusFilter !== "ALL" && (
              <button
                type="button"
                className="text-[13px] font-semibold text-accent hover:underline"
                onClick={() => setStatusFilter("ALL")}
              >
                Reset filter
              </button>
            )}
          </div>

          {!isLoadingPath && learningPath && (
            <div className={cx("flex flex-wrap items-center gap-2 border-t pt-3.5", HAIRLINE)}>
              <MicroMeta className="mr-1 font-mono">Kesiapan:</MicroMeta>
              {FILTER_OPTIONS.map((opt) => {
                const count =
                  opt.key === "ALL"
                    ? filterCounts.all
                    : opt.key === "READY"
                    ? filterCounts.ready
                    : opt.key === "NEEDS_PRACTICE"
                    ? filterCounts.needsPractice
                    : opt.key === "MASTERED"
                    ? filterCounts.mastered
                    : filterCounts.locked;

                return (
                  <button
                    key={opt.key}
                    type="button"
                    className={cx(
                      CHIP_CLASS,
                      statusFilter === opt.key ? chipActive : chipInactive
                    )}
                    onClick={() => setStatusFilter(opt.key)}
                  >
                    {opt.label} ({count})
                  </button>
                );
              })}
            </div>
          )}
        </GlassPanel>
      )}

      {/* Error Alert */}
      {error && (
        <ErrorState
          title="Gagal Memuat Alur Belajar"
          message={error}
          onRetry={() => (selectedSubjectId ? fetchPath(selectedSubjectId) : fetchSubjects())}
        />
      )}

      {/* Path Loading */}
      {isLoadingPath && (
        <LoadingState message="Memuat detail peta penguasaan belajar..." />
      )}

      {/* Concept Detail Inspector Dialog (tidak melompatkan posisi scroll!) */}
      <Dialog
        open={Boolean(selectedConcept)}
        onClose={() => setSelectedConcept(null)}
        title={selectedConcept?.name}
        description={
          selectedConcept
            ? `${selectedConcept.levelName || "Level"} › ${selectedConcept.topicName || "Topik"}`
            : undefined
        }
        className="max-w-2xl"
        footer={
          <OutlineButton size="sm" onClick={() => setSelectedConcept(null)}>
            Tutup
          </OutlineButton>
        }
      >
        {selectedConcept && (
          <div id="concept-inspector" className="mt-4 flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge
                status={selectedStatusInfo.badgeStatus}
                label={selectedStatusInfo.title}
                dot
              />
              <span className={cx("text-[12.5px]", MUTED)}>{selectedStatusInfo.desc}</span>
            </div>

            {selectedConcept.description && (
              <p className={cx("text-[13.5px] leading-relaxed", MUTED)}>
                {selectedConcept.description}
              </p>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-[3px] bg-cell p-3.5 dark:bg-cell-dark">
                <MicroMeta>Penguasaan</MicroMeta>
                <p className={cx("mt-1 font-display text-2xl font-semibold tabular-nums", INK)}>
                  {selectedConcept.mastery_score !== null
                    ? `${selectedConcept.mastery_score}%`
                    : "Belum Dinilai"}
                </p>
                {selectedConcept.mastery_score !== null && (
                  <ProgressBar
                    value={Math.min(100, Math.max(0, selectedConcept.mastery_score))}
                    showPercent={false}
                    size="sm"
                    variant={
                      selectedConcept.mastery_score >= 70
                        ? "primary"
                        : selectedConcept.mastery_score >= 40
                        ? "warning"
                        : "error"
                    }
                    className="mt-2"
                  />
                )}
              </div>

              <div className="rounded-[3px] bg-cell p-3.5 dark:bg-cell-dark">
                <MicroMeta>Bukti Asesmen</MicroMeta>
                <p className={cx("mt-1 font-display text-2xl font-semibold tabular-nums", INK)}>
                  {selectedConcept.evidence_count || 0} bukti
                </p>
                <p className={cx("mt-1 text-[12px]", MUTED)}>
                  {selectedConcept.evidence_confidence !== null
                    ? `Keyakinan ${selectedConcept.evidence_confidence}%`
                    : "Belum ada keyakinan"}
                </p>
              </div>

              <div className="rounded-[3px] bg-cell p-3.5 dark:bg-cell-dark">
                <MicroMeta>Prasyarat</MicroMeta>
                <p className={cx("mt-1 font-display text-2xl font-semibold tabular-nums", INK)}>
                  {selectedConcept.prerequisites?.length || 0} konsep
                </p>
                <p className={cx("mt-1 text-[12px]", MUTED)}>
                  {selectedConcept.prerequisites?.length ? "Klik prasyarat di bawah" : "Materi pondasi"}
                </p>
              </div>
            </div>

            {/* Prerequisites Chain */}
            <div className={cx("border-t pt-4", HAIRLINE)}>
              <h4 className={cx("text-[13.5px] font-bold", INK)}>Relasi Prasyarat</h4>
              {!selectedConcept.prerequisites || selectedConcept.prerequisites.length === 0 ? (
                <p className={cx("mt-1.5 text-[13px] leading-relaxed", MUTED)}>
                  Materi pondasi dasar, tidak membutuhkan materi prasyarat sebelumnya.
                </p>
              ) : (
                <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {selectedConcept.prerequisites.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className={cx(
                        "flex min-h-[44px] flex-col gap-1.5 rounded-[3px] border p-3 text-left transition-colors",
                        p.satisfied
                          ? "border-positive/30 bg-positive-soft/40 hover:bg-positive-soft/70"
                          : "border-hairline bg-cell hover:border-ink/40 dark:border-hairline-dark dark:bg-cell-dark"
                      )}
                      onClick={() => handlePrerequisiteClick(p.id)}
                    >
                      <div className="flex w-full items-start justify-between gap-2">
                        <span className={cx("text-[13.5px] font-semibold", INK)}>{p.name}</span>
                        <StatusBadge
                          variant={p.satisfied ? "success" : "error"}
                          label={p.satisfied ? "Terpenuhi" : "Belum"}
                        />
                      </div>
                      <span className={cx("text-[12px] tabular-nums", MUTED)}>
                        Penguasaan: {p.mastery_score !== null ? `${p.mastery_score}%` : "Belum Dinilai"} · Target ≥70%
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {renderConceptAction(selectedConcept)}
          </div>
        )}
      </Dialog>

      {/* 2. Path Content */}
      {!isLoadingPath && learningPath && (
        <>
          {/* 3. Levels & Topics Hierarchy */}
          {!learningPath.levels || learningPath.levels.length === 0 ? (
            <EmptyState
              title="Belum Ada Level Pembelajaran"
              description="Belum ada tingkat materi yang terdaftar pada mata pelajaran ini."
            />
          ) : totalMatchingConcepts === 0 ? (
            <EmptyState
              title="Tidak Ada Materi yang Cocok"
              description={`Tidak ditemukan materi untuk filter "${currentFilterLabel}". Silakan pilih kategori filter lain atau tampilkan semua materi.`}
              action={
                <PrimaryButton onClick={() => setStatusFilter("ALL")}>
                  Tampilkan Semua Materi
                </PrimaryButton>
              }
            />
          ) : (
            <>
              <SectionHeader
                id="levels"
                index="1"
                title="Struktur Level &amp; Topik"
                description="Klik konsep mana saja untuk melihat detail penguasaan, relasi prasyarat, dan langkah belajar tanpa menggeser halaman."
                meta={`${learningPath.levels.length} tingkat`}
              />

              <div className="flex flex-col gap-6">
                {learningPath.levels.map((level, lvlIdx) => {
                  const levelMatchingCount = (level.topics || []).reduce(
                    (acc, t) => acc + (t.concepts || []).filter(matchesFilter).length,
                    0
                  );

                  if (levelMatchingCount === 0 && statusFilter !== "ALL") {
                    return null;
                  }

                  return (
                    <GlassPanel
                      key={level.id}
                      variant="elevated"
                      className="p-5 md:p-6"
                    >
                      {/* Level Header */}
                      <div className={cx("flex flex-wrap items-start justify-between gap-3 border-b pb-4", HAIRLINE)}>
                        <div className="min-w-0">
                          <span className="font-mono text-[12px] font-semibold text-accent">
                            TINGKAT {String(level.order_index ?? lvlIdx + 1).padStart(2, "0")}
                          </span>
                          <h3 className={cx("mt-1 font-display text-[19px] font-semibold leading-snug md:text-[21px]", INK)}>
                            {level.name}
                          </h3>
                          {level.description && (
                            <p className={cx("mt-1 max-w-2xl text-[13.5px] leading-relaxed", MUTED)}>
                              {level.description}
                            </p>
                          )}
                        </div>
                        <StatusBadge status={level.difficulty} />
                      </div>

                      {/* Topics under Level */}
                      {!level.topics || level.topics.length === 0 ? (
                        <p className={cx("mt-4 text-[13.5px]", MUTED)}>
                          Belum ada topik pada tingkat ini.
                        </p>
                      ) : (
                        <Grid cols={2} className="mt-5 gap-x-8 gap-y-6">
                          {level.topics.map((topic, topIdx) => {
                            const matchingConcepts = (topic.concepts || []).filter(matchesFilter);

                            if (matchingConcepts.length === 0 && statusFilter !== "ALL") {
                              return null;
                            }

                            return (
                              <div
                                key={topic.id}
                                className={cx(
                                  "flex flex-col gap-3 border-t pt-4",
                                  HAIRLINE
                                )}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <h4 className={cx("text-[15px] font-semibold leading-snug", INK)}>
                                      <span className="mr-1.5 font-mono text-[12px] text-accent">
                                        {String(topIdx + 1).padStart(2, "0")}
                                      </span>
                                      {topic.name}
                                    </h4>
                                    {topic.description && (
                                      <p className={cx("mt-1 text-[12.5px] leading-relaxed", MUTED)}>
                                        {topic.description}
                                      </p>
                                    )}
                                  </div>
                                  <MicroMeta className="shrink-0 font-mono">
                                    {matchingConcepts.length}/{(topic.concepts || []).length}
                                  </MicroMeta>
                                </div>

                                {!topic.concepts || topic.concepts.length === 0 ? (
                                  <p className={cx("text-[12.5px]", MUTED)}>
                                    Belum ada materi terhubung.
                                  </p>
                                ) : matchingConcepts.length === 0 ? (
                                  <p className={cx("text-[12.5px] italic", MUTED)}>
                                    Tidak ada materi yang sesuai filter.
                                  </p>
                                ) : (
                                  <div className="flex flex-wrap gap-2">
                                    {matchingConcepts.map((concept) => {
                                      const isSelected = selectedConcept?.id === concept.id;
                                      const locked = concept.is_locked === true;
                                      const dotTone = conceptDotTone(concept);

                                      return (
                                        <button
                                          key={concept.id}
                                          type="button"
                                          onClick={() =>
                                            handleSelectConcept(concept, topic.name, level.name)
                                          }
                                          className={cx(
                                            "inline-flex min-h-[36px] max-w-full items-center gap-2 rounded-none border px-3 py-1.5 text-left transition-colors",
                                            isSelected
                                              ? "border-brand bg-brand-soft"
                                              : locked
                                              ? "border-transparent bg-canvas/80 opacity-70 dark:bg-canvas-dark/70"
                                              : "border-hairline bg-surface hover:border-ink/40 dark:border-hairline-dark dark:bg-surface-dark dark:hover:border-ink-dark/40"
                                          )}
                                          title={`Klik untuk melihat detail: ${concept.name}`}
                                        >
                                          <span
                                            className={cx("h-1.5 w-1.5 shrink-0 rounded-full", dotTone)}
                                            aria-hidden="true"
                                          />
                                          <span className={cx("truncate text-[13px] font-medium", locked ? MUTED : INK)}>
                                            {concept.name}
                                          </span>
                                          {locked ? (
                                            <IconLock size={12} className="shrink-0 text-muted dark:text-muted-dark" />
                                          ) : concept.mastery_score !== null ? (
                                            <span className={cx("shrink-0 font-mono text-[11.5px] font-semibold tabular-nums", MUTED)}>
                                              {concept.mastery_score}%
                                            </span>
                                          ) : null}
                                        </button>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </Grid>
                      )}
                    </GlassPanel>
                  );
                })}
              </div>
            </>
          )}
        </>
      )}
    </PageContainer>
  );
}
