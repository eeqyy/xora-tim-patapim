// ============================================================
// XOLEARN — Assessment Discovery & List Page (Asesmen)
// Editorial Grid System · Flat · Token-driven
// frontend/src/pages/AssessmentListPage.jsx
// ------------------------------------------------------------
// Struktur editorial bernomor:
//   01 / ALUR TINGKAT PEMBELAJARAN -> grid progres 3 tahap
//   02 / ASESMEN TINGKAT KEMAHIRAN -> grid kartu asesmen inti
//   03 / ASESMEN PENGUATAN TERARAH -> grid remedial (kondisional)
//   04 / BANK LATIHAN PER TOPIK   -> filter + grid latihan topik
//
// Logika data (state, useEffect, API, handler, URL, teks) tidak berubah.
// ============================================================

import { useEffect, useState, useMemo } from "react";
import { assessmentsApi } from "../services/api";
import { useRouter } from "../context/RouterContext";
import {
  PageContainer,
  PageHeader,
  Grid,
  GridCell,
  SectionHeader,
  GlassPanel,
  StatusBadge,
  SeverityBadge,
  PrimaryButton,
  OutlineButton,
  Button,
  LoadingState,
  ErrorState,
  EmptyState,
  MicroMeta,
  HAIRLINE,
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
  IconLock,
  IconCompass,
  IconTarget,
} from "../components/Icons";

const CORE_LEVEL_CONFIGS = [
  {
    difficulty: "EASY",
    order: 1,
    levelName: "Tingkat Dasar",
    defaultTitle: "Asesmen Diagnostik Campuran — Tingkat Dasar",
    desc: "Fondasi web: HTML, CSS, dan JavaScript dasar.",
  },
  {
    difficulty: "MEDIUM",
    order: 2,
    levelName: "Tingkat Menengah",
    defaultTitle: "Asesmen Campuran — Tingkat Menengah",
    desc: "Logika pemrograman & interaktivitas web menengah.",
  },
  {
    difficulty: "HARD",
    order: 3,
    levelName: "Tingkat Lanjut",
    defaultTitle: "Asesmen Campuran — Tingkat Lanjut",
    desc: "Arsitektur frontend, state, dan optimasi performa.",
  },
];

export default function AssessmentListPage() {
  const { navigate } = useRouter();
  const [assessments, setAssessments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMaterialFilter, setSelectedMaterialFilter] = useState("ALL");

  const fetchAssessments = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await assessmentsApi.getAll();
      setAssessments(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      setError(err.message || "Gagal memuat daftar asesmen pembelajaran.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAssessments();
  }, []);

  // Compute learner's overall progression across levels
  const levelProgression = useMemo(() => {
    const easyAssessments = assessments.filter(
      (a) => (a.difficulty || a.level_difficulty || "EASY").toUpperCase() === "EASY"
    );
    const mediumAssessments = assessments.filter(
      (a) => (a.difficulty || a.level_difficulty || "").toUpperCase() === "MEDIUM"
    );
    const hardAssessments = assessments.filter(
      (a) => (a.difficulty || a.level_difficulty || "").toUpperCase() === "HARD"
    );

    const easyPassed = easyAssessments.some((a) => a.learner_status?.is_passed);
    const mediumPassed = mediumAssessments.some((a) => a.learner_status?.is_passed);
    const hardPassed = hardAssessments.some((a) => a.learner_status?.is_passed);

    return {
      easy: { passed: easyPassed, unlocked: true },
      medium: { passed: mediumPassed, unlocked: easyPassed },
      hard: { passed: hardPassed, unlocked: mediumPassed },
    };
  }, [assessments]);

  // Map canonical core assessments per level
  const coreLevelAssessments = useMemo(() => {
    return CORE_LEVEL_CONFIGS.map((cfg) => {
      const mixedItem = assessments.find(
        (a) =>
          a.type === "MIXED" &&
          (a.difficulty || a.level_difficulty || "EASY").toUpperCase() === cfg.difficulty
      );
      return {
        ...cfg,
        assessment: mixedItem || null,
      };
    });
  }, [assessments]);

  // Asesmen inti (MIXED) yang benar-benar tersedia — dipakai untuk
  // menentukan tampilan empty state bila semua level kosong.
  const coreAvailable = useMemo(
    () => coreLevelAssessments.filter((c) => c.assessment),
    [coreLevelAssessments]
  );

  // Recommended remedial assessments: only shown if relevant to learner's gap analysis or active
  const recommendedRemedials = useMemo(() => {
    const practiceItems = assessments.filter(
      (a) => a.type === "PRACTICE" || a.type === "REASSESSMENT"
    );

    const activeOrRecommended = practiceItems.filter(
      (a) =>
        a.learner_status?.is_recommended === true ||
        a.learner_status?.access_status === "IN_PROGRESS" ||
        a.learner_status?.access_status === "NEEDS_PRACTICE"
    );

    // Deduplicate by assessment ID
    const seenIds = new Set();
    const deduped = [];
    for (const item of activeOrRecommended) {
      if (!seenIds.has(item.id)) {
        seenIds.add(item.id);
        deduped.push(item);
      }
    }
    return deduped;
  }, [assessments]);

  // All topic practice assessments (14 specific topics across HTML, CSS, JavaScript)
  const allTopicPractices = useMemo(() => {
    const list = assessments.filter((a) => a.type === "PRACTICE" || a.type === "REASSESSMENT");
    const seen = new Set();
    const result = [];
    for (const a of list) {
      if (!seen.has(a.id)) {
        seen.add(a.id);
        result.push(a);
      }
    }
    return result;
  }, [assessments]);

  const detectPracticeMaterial = (practice) => {
    const haystack = `${practice.title || ""} ${practice.topic_name || ""} ${
      Array.isArray(practice.covered_topics) ? practice.covered_topics.join(" ") : ""
    }`.toUpperCase();
    if (
      /\b(CSS|FLEXBOX|BOX MODEL|RESPONSIVE|GRID|SELECTOR|POSITION|STYLING|LAYOUT|MEDIA QUERY)\b/.test(
        haystack
      )
    ) {
      return "CSS";
    }
    if (
      /\b(JAVASCRIPT|JS|DOM|ASYNC|PROMISE|SCOPE|CLOSURE|ARRAY|OBJECT|EVENT|FUNCTION|VARIABLE|HOISTING|FETCH|ES6|STATE|API)\b/.test(
        haystack
      )
    ) {
      return "JavaScript";
    }
    return "HTML";
  };

  const filteredTopicPractices = useMemo(() => {
    if (selectedMaterialFilter === "ALL") return allTopicPractices;
    return allTopicPractices.filter((a) => {
      const detected = detectPracticeMaterial(a).toUpperCase();
      return detected === selectedMaterialFilter.toUpperCase();
    });
  }, [allTopicPractices, selectedMaterialFilter]);

  // Standard CTA renderer
  const renderAssessmentCta = (item, isLocked) => {
    if (isLocked) {
      return (
        <Button disabled variant="outline" fullWidth icon={<IconLock size={15} />}>
          Belum Tersedia
        </Button>
      );
    }

    const accessStatus = item.learner_status?.access_status || "AVAILABLE";
    const isPractice = item.type === "PRACTICE" || item.type === "REASSESSMENT";

    if (accessStatus === "IN_PROGRESS") {
      return (
        <PrimaryButton
          fullWidth
          onClick={() => navigate(`/assessments/${item.id}`)}
          iconRight={<IconArrowRight size={16} />}
        >
          {isPractice ? "Lanjutkan Latihan" : "Lanjutkan Asesmen"}
        </PrimaryButton>
      );
    }

    if (accessStatus === "PASSED") {
      if (isPractice) {
        return (
          <OutlineButton
            fullWidth
            size="sm"
            onClick={() => navigate(`/assessments/${item.id}`)}
            iconRight={<IconArrowRight size={15} />}
          >
            Ulangi Latihan
          </OutlineButton>
        );
      }
      const resultTarget = item.learner_status?.latest_attempt_id
        ? `/assessments/result/${item.learner_status.latest_attempt_id}`
        : `/assessments/${item.id}`;
      return (
        <OutlineButton
          fullWidth
          size="sm"
          onClick={() => navigate(resultTarget)}
          iconRight={<IconArrowRight size={15} />}
        >
          Lihat Hasil
        </OutlineButton>
      );
    }

    if (accessStatus === "NEEDS_PRACTICE") {
      if (isPractice) {
        return (
          <OutlineButton
            fullWidth
            size="sm"
            onClick={() => navigate(`/assessments/${item.id}`)}
            iconRight={<IconArrowRight size={15} />}
          >
            Ulangi Latihan
          </OutlineButton>
        );
      }
      return (
        <PrimaryButton
          fullWidth
          size="sm"
          onClick={() => navigate(`/assessments/${item.id}`)}
          iconRight={<IconArrowRight size={15} />}
        >
          Ulangi Asesmen
        </PrimaryButton>
      );
    }

    // Default AVAILABLE: Primary untuk Core/Remedial, Outline untuk Bank Latihan agar fokus jelas
    if (isPractice) {
      return (
        <OutlineButton
          fullWidth
          size="sm"
          onClick={() => navigate(`/assessments/${item.id}`)}
          iconRight={<IconArrowRight size={15} />}
        >
          Mulai Latihan
        </OutlineButton>
      );
    }

    return (
      <PrimaryButton
        fullWidth
        size="sm"
        onClick={() => navigate(`/assessments/${item.id}`)}
        iconRight={<IconArrowRight size={15} />}
      >
        Mulai Asesmen
      </PrimaryButton>
    );
  };

  const chipInactive = CHIP_INACTIVE;

  return (
    <PageContainer maxWidth="normal">
      <PageHeader
        badge="Evaluasi Pemahaman"
        title="Asesmen"
        description="Evaluasi terstruktur untuk mengukur pemahaman materi web development secara bertahap."
        actions={
          <>
            <OutlineButton
              size="sm"
              onClick={fetchAssessments}
              icon={<IconRefresh size={14} />}
            >
              Segarkan
            </OutlineButton>
            <PrimaryButton
              size="sm"
              onClick={() => navigate("/learning-path")}
              iconRight={<IconCompass size={14} />}
            >
              Jalur Belajar
            </PrimaryButton>
          </>
        }
      />

      {/* Alur progres 3 tahap ringkas (stepper) */}
      <GlassPanel
        variant="subtle"
        className="mt-6 grid grid-cols-1 divide-y divide-hairline sm:grid-cols-3 sm:divide-x sm:divide-y-0 dark:divide-hairline-dark"
        aria-label="Alur Tingkat Pembelajaran"
      >
        {[
          {
            step: "01",
            name: "Tingkat Dasar",
            passed: levelProgression.easy.passed,
            unlocked: true,
          },
          {
            step: "02",
            name: "Tingkat Menengah",
            passed: levelProgression.medium.passed,
            unlocked: levelProgression.medium.unlocked,
          },
          {
            step: "03",
            name: "Tingkat Lanjut",
            passed: levelProgression.hard.passed,
            unlocked: levelProgression.hard.unlocked,
          },
        ].map((st) => (
          <div key={st.step} className="flex items-center justify-between gap-3 px-4 py-3.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="font-mono text-[12px] font-semibold text-accent">{st.step}</span>
              <span className={cx("truncate text-[13.5px] font-semibold", INK)}>{st.name}</span>
            </div>
            <StatusBadge
              variant={st.passed ? "success" : st.unlocked ? "primary" : "neutral"}
              label={st.passed ? "Lulus" : st.unlocked ? "Terbuka" : "Terkunci"}
              dot={st.passed}
            />
          </div>
        ))}
      </GlassPanel>

      {/* Loading & Error States */}
      {isLoading && (
        <LoadingState message="Memuat instrumen asesmen pembelajaran..." />
      )}

      {error && !isLoading && (
        <ErrorState
          title="Gagal Memuat Asesmen"
          message={error}
          onRetry={fetchAssessments}
        />
      )}

      {/* 01 — Asesmen Tingkat Kemahiran */}
      {!isLoading && !error && (
        <>
          <SectionHeader
            id="core"
            index="1"
            title="Asesmen Tingkat Kemahiran"
            description="Instrumen asesmen inti untuk memetakan penguasaan HTML, CSS, dan JavaScript secara bertahap."
            meta={`${coreAvailable.length} tingkat`}
          />
          {coreAvailable.length === 0 ? (
            <EmptyState
              title="Belum Ada Asesmen Inti untuk Level Ini"
              description="Belum ada asesmen inti yang tersedia untuk level ini. Mulai dari Bank Latihan Per Topik atau telusuri Jalur Belajar terlebih dahulu."
              action={
                <>
                  <PrimaryButton
                    onClick={() =>
                      document.getElementById("bank")?.scrollIntoView({ behavior: "smooth" })
                    }
                    iconRight={<IconArrowRight size={16} />}
                  >
                    Bank Latihan Per Topik
                  </PrimaryButton>
                  <OutlineButton
                    onClick={() => navigate("/learning-path")}
                    icon={<IconCompass size={15} />}
                  >
                    Jalur Belajar
                  </OutlineButton>
                </>
              }
            />
          ) : (
            <Grid cols={3} className="gap-5">
            {coreAvailable.map((cfg) => {
              const item = cfg.assessment;
              if (!item) return null;

              const isLocked = item.learner_status?.is_locked === true;
              const accessStatus = item.learner_status?.access_status || "AVAILABLE";
              const coveredTopics = Array.isArray(item.covered_topics) && item.covered_topics.length > 0
                ? item.covered_topics
                : ["HTML", "CSS", "JavaScript"];

              return (
                <GlassPanel
                  key={item.id}
                  variant={isLocked ? "subtle" : "elevated"}
                  className={cx("flex flex-col gap-4 p-5", isLocked && "opacity-75")}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[12px] font-semibold text-accent">
                      {cfg.levelName}
                    </span>
                    <StatusBadge status={accessStatus} />
                  </div>

                  <div>
                    <h3 className={cx("text-[16px] font-bold leading-snug tracking-tight", INK)}>
                      {item.title}
                    </h3>
                    <p className={cx("mt-1.5 text-[13px] leading-relaxed", MUTED)}>
                      Cakupan: {coveredTopics.join(", ")}
                    </p>
                  </div>

                  <div className={cx("flex items-center justify-between border-t pt-3 font-mono text-[12px]", HAIRLINE)}>
                    <span className={MUTED}>{item.question_count || 30} soal</span>
                    {item.learner_status?.best_score !== null && item.learner_status?.best_score !== undefined ? (
                      <span
                        className={cx(
                          "font-semibold tabular-nums",
                          item.learner_status.is_passed ? "text-positive-strong" : "text-accent"
                        )}
                      >
                        Terbaik {Math.round(item.learner_status.best_score)}%
                      </span>
                    ) : (
                      <span className={MUTED}>Belum dikerjakan</span>
                    )}
                  </div>

                  {isLocked && (
                    <div
                      className={cx(
                        "flex items-start gap-2 rounded-[3px] border bg-canvas/70 p-3 text-[12px] leading-relaxed dark:bg-canvas-dark/70",
                        HAIRLINE,
                        MUTED
                      )}
                    >
                      <IconLock size={14} className="mt-0.5 shrink-0" />
                      <span>
                        {item.learner_status?.lock_reason ||
                          "Selesaikan tingkat sebelumnya terlebih dahulu."}
                      </span>
                    </div>
                  )}

                  <div className="mt-auto pt-1">
                    {renderAssessmentCta(item, isLocked)}
                  </div>
                </GlassPanel>
              );
            })}
            </Grid>
          )}

          {/* 02 — Asesmen Penguatan Terarah (Only shown if recommended) */}
          {recommendedRemedials.length > 0 && (
            <>
              <SectionHeader
                id="remedial"
                index="2"
                title="Asesmen Penguatan Terarah"
                description="Latihan khusus untuk memperkuat materi yang terdeteksi masih perlu ditingkatkan."
                meta={`${recommendedRemedials.length} rekomendasi`}
              />

              <Grid cols={3} className="gap-5">
                {recommendedRemedials.map((rem) => {
                  const accessStatus = rem.learner_status?.access_status || "AVAILABLE";
                  const coveredTopics = Array.isArray(rem.covered_topics) && rem.covered_topics.length > 0
                    ? rem.covered_topics
                    : ["Materi Penguatan"];

                  return (
                    <GlassPanel key={rem.id} variant="brand" className="flex flex-col gap-3.5 p-5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[12px] font-semibold text-accent">
                          <IconTarget size={14} /> Penguatan
                        </span>
                        <StatusBadge status={accessStatus} />
                      </div>

                      <div>
                        <h3 className={cx("text-[16px] font-bold leading-snug tracking-tight", INK)}>
                          {rem.title}
                        </h3>
                        <p className={cx("mt-1 text-[13px]", MUTED)}>
                          Fokus: {coveredTopics.join(", ")}
                        </p>
                      </div>

                      {rem.learner_status?.recommendation_reason && (
                        <p className={cx("rounded-[3px] bg-cell p-3 text-[12.5px] leading-relaxed dark:bg-cell-dark", MUTED)}>
                          {rem.learner_status.recommendation_reason}
                        </p>
                      )}

                      <div className={cx("flex items-center justify-between border-t pt-3 font-mono text-[12px]", HAIRLINE)}>
                        <span className={MUTED}>{rem.question_count || 20} soal</span>
                        {rem.learner_status?.best_score !== null && rem.learner_status?.best_score !== undefined ? (
                          <span className={cx("font-semibold tabular-nums", INK)}>
                            Terakhir {Math.round(rem.learner_status.best_score)}%
                          </span>
                        ) : null}
                      </div>

                      <div className="mt-auto pt-1">
                        {renderAssessmentCta(rem, false)}
                      </div>
                    </GlassPanel>
                  );
                })}
              </Grid>
            </>
          )}

          {/* Bank Latihan Per Topik */}
          <SectionHeader
            id="bank"
            index={recommendedRemedials.length > 0 ? "3" : "2"}
            title="Bank Latihan Per Topik"
            description="Latihan 20 soal adaptif dengan potongan kode untuk mengasah topik spesifik."
            meta={`${filteredTopicPractices.length} modul`}
          />

          <GlassPanel variant="subtle" className="mb-6 flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <span className={cx("font-mono text-[12px]", MUTED)}>Filter materi:</span>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter materi">
              {[
                { key: "ALL", label: "Semua Topik" },
                { key: "HTML", label: "HTML" },
                { key: "CSS", label: "CSS" },
                { key: "JAVASCRIPT", label: "JavaScript" },
              ].map((chip) => {
                const isActive = selectedMaterialFilter === chip.key;
                return (
                  <button
                    key={chip.key}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedMaterialFilter(chip.key)}
                    className={cx(
                      CHIP_CLASS,
                      isActive ? CHIP_ACTIVE : chipInactive
                    )}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </GlassPanel>

          <Grid cols={3} className="gap-5">
            {filteredTopicPractices.map((practice) => {
                const accessStatus = practice.learner_status?.access_status || "AVAILABLE";
                const difficulty = (practice.difficulty || "MEDIUM").toUpperCase();
                const diffLabel = {
                  EASY: "Mudah",
                  MEDIUM: "Menengah",
                  HARD: "Sulit",
                }[difficulty] || "Menengah";

                const materialName = detectPracticeMaterial(practice);

                return (
                  <GlassPanel key={practice.id} variant="elevated" className="flex flex-col gap-3.5 p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className={cx("font-mono text-[12px] font-semibold", MUTED)}>
                        {materialName} · {diffLabel}
                      </span>
                      <StatusBadge status={accessStatus} />
                    </div>

                    <h3 className={cx("text-[15.5px] font-bold leading-snug tracking-tight", INK)}>
                      {practice.title}
                    </h3>

                    <div className={cx("flex items-center justify-between border-t pt-3 font-mono text-[12px]", HAIRLINE)}>
                      <span className={MUTED}>{practice.question_count || 20} soal</span>
                      {practice.learner_status?.best_score !== null && practice.learner_status?.best_score !== undefined ? (
                        <span
                          className={cx(
                            "font-semibold tabular-nums",
                            practice.learner_status.is_passed ? "text-positive-strong" : "text-accent"
                          )}
                        >
                          Terbaik {Math.round(practice.learner_status.best_score)}%
                        </span>
                      ) : (
                        <span className={MUTED}>Siap dikerjakan</span>
                      )}
                    </div>

                    <div className="mt-auto pt-1">
                      {renderAssessmentCta(practice, false)}
                    </div>
                  </GlassPanel>
                );
              })}
            </Grid>
        </>
      )}
    </PageContainer>
  );
}
