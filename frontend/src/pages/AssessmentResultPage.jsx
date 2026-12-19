// ============================================================
// XOLEARN — Assessment Result & Diagnostic Breakdown Page
// Editorial Grid System · Flat · Hairline grid
// frontend/src/pages/AssessmentResultPage.jsx
// ============================================================

import { useEffect, useState } from "react";
import { assessmentsApi, recommendationsApi } from "../services/api";
import { useRouter } from "../context/RouterContext";
import {
  PageContainer,
  PageHeader,
  GlassPanel,
  Grid,
  GridCell,
  StatCard,
  StatusBadge,
  SectionHeader,
  SectionLede,
  AccordionRow,
  MicroMeta,
  Alert,
  EmptyState,
  ProgressBar,
  PrimaryButton,
  OutlineButton,
  LoadingState,
  ErrorState,
  cx,
  HAIRLINE,
  INK,
  MUTED,
} from "../components";
import {
  IconArrowRight,
  IconArrowLeft,
  IconCheck,
  IconAlertTriangle,
  IconInfo,
  IconRefresh,
  IconCompass,
  IconChart,
  IconChevronDown,
} from "../components/Icons";

function formatErrorPattern(rawPattern) {
  if (!rawPattern) return "Belum terdeteksi pola galat spesifik";
  const str = String(rawPattern).trim();
  if (str.startsWith("WRONG_OPTION:")) {
    const parts = str.replace("WRONG_OPTION:", "").split(";");
    const sel = parts.find((p) => p.startsWith("selected="))?.replace("selected=", "") || "";
    const exp = parts.find((p) => p.startsWith("expected="))?.replace("expected=", "") || "";
    return `Kekeliruan memilih opsi jawaban (${sel || "?"} dipilih, seharusnya ${exp || "?"})`;
  }
  if (str === "DRAG_DROP_MISMATCH") {
    return "Pencocokan relasi belum tepat pada pasangan elemen";
  }
  if (str === "DRAG_DROP_NO_KEY") {
    return "Elemen belum terpasang lengkap pada slot yang disediakan";
  }
  if (str === "NO_ANSWER") {
    return "Pertanyaan dilewati tanpa jawaban";
  }
  if (str.includes("SYNTAX") || str.includes("CODE")) {
    return "Kesalahan sintaks atau struktur logika kode program";
  }
  if (str.includes("KEYWORD") || str.includes("MISSING")) {
    return "Penjelasan belum memuat kata kunci konseptual yang diharapkan";
  }
  return str;
}

function getGapStatusBadge(gapStatus) {
  switch (gapStatus) {
    case "MASTERED":
      return { text: "Dikuasai", variant: "success" };
    case "NO_GAP":
      return { text: "Kompeten (Tidak Ada Gap)", variant: "success" };
    case "POSSIBLE_GAP":
      return { text: "Indikasi Gap", variant: "warning" };
    case "VERIFICATION":
      return { text: "Tahap Verifikasi", variant: "info" };
    case "CONFIRMED":
      return { text: "Akar Masalah Terkonfirmasi", variant: "error" };
    case "REJECTED":
      return { text: "Dugaan Gugur", variant: "neutral" };
    case "INCONCLUSIVE":
      return { text: "Belum Konklusif", variant: "neutral" };
    case "IN_PRACTICE":
      return { text: "Sedang Remediasi", variant: "info" };
    case "RESOLVED":
      return { text: "Telah Teratasi", variant: "success" };
    case "INSUFFICIENT_EVIDENCE":
    default:
      return { text: "Bukti Terbatas (< 3)", variant: "neutral" };
  }
}

function getDiagnosticStatusBadge(status) {
  switch (status) {
    case "HYPOTHESIS":
      return { text: "Dugaan Awal (Hipotesis)", variant: "primary" };
    case "PENDING":
      return { text: "Menunggu Analisis", variant: "neutral" };
    case "VERIFICATION":
      return { text: "Dalam Tahap Verifikasi", variant: "info" };
    case "CONFIRMED":
      return { text: "Akar Masalah Terkonfirmasi", variant: "error" };
    case "VERIFIED":
      return { text: "Terverifikasi", variant: "info" };
    case "REJECTED":
      return { text: "Dugaan Gugur (Prasyarat Aman)", variant: "success" };
    case "INCONCLUSIVE":
      return { text: "Belum Konklusif", variant: "neutral" };
    default:
      return { text: status || "Belum Dinilai", variant: "neutral" };
  }
}

function getActionTypeLabel(actionType) {
  switch (actionType) {
    case "RUN_DIAGNOSTIC":
      return "Verifikasi Diagnosis Prasyarat";
    case "PREREQUISITE_PRACTICE":
      return "Remediasi Konsep Prasyarat";
    case "TARGETED_PRACTICE":
      return "Latihan Terarah Konsep Utama";
    case "COLLECT_MORE_EVIDENCE":
      return "Kumpulkan Lebih Banyak Bukti";
    case "ADVANCE":
      return "Lanjut ke Materi Berikutnya";
    default:
      return actionType || "Tindakan Pembelajaran";
  }
}

export default function AssessmentResultPage({ attemptId }) {
  const { navigate } = useRouter();
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isStartingAction, setIsStartingAction] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [isRetryingAi, setIsRetryingAi] = useState(false);
  const [aiRetryMessage, setAiRetryMessage] = useState(null);
  const [activeTab, setActiveTab] = useState("summary");
  const [openConceptId, setOpenConceptId] = useState(null);

  const handleRetryAi = async () => {
    if (!attemptId || isRetryingAi) return;
    setIsRetryingAi(true);
    setAiRetryMessage(null);
    try {
      const res = await assessmentsApi.retryGapAnalysis(attemptId);
      if (res?.data?.attempt) {
        setResult(res.data.attempt);
        setAiRetryMessage("Analisis AI berhasil diperbarui.");
      }
    } catch (err) {
      setAiRetryMessage(err.message || "Gagal memperbarui analisis AI.");
    } finally {
      setIsRetryingAi(false);
    }
  };

  const handleStartAction = async (action) => {
    if (!action || isStartingAction) return;
    setIsStartingAction(true);
    setActionError(null);
    try {
      if (action.action_type === "RUN_DIAGNOSTIC") {
        if (action.id) {
          const res = await recommendationsApi.start(action.id);
          const diagId = res?.data?.diagnosticId || action.diagnostic_id;
          if (diagId) {
            navigate(`/verification/${diagId}`);
            return;
          }
        }
        if (action.diagnostic_id) {
          navigate(`/verification/${action.diagnostic_id}`);
          return;
        }
      }

      if (action.action_type === "PREREQUISITE_PRACTICE" || action.action_type === "TARGETED_PRACTICE") {
        if (action.id) {
          const res = await recommendationsApi.start(action.id);
          const actId = res?.data?.actionId || action.id;
          navigate(`/practice/${actId}`);
          return;
        }
      }

      if (action.assessment_id) {
        navigate(`/assessments/${action.assessment_id}`);
        return;
      }

      navigate("/assessments");
    } catch (err) {
      console.error("Gagal menjalankan next best action:", err);
      setActionError(err.message || "Gagal memulai sesi rekomendasi. Silakan coba lagi.");
    } finally {
      setIsStartingAction(false);
    }
  };

  const handleStartReassessment = async (asmtId) => {
    if (!asmtId || isStartingAction) return;
    setIsStartingAction(true);
    setActionError(null);
    try {
      await assessmentsApi.reassess(asmtId);
      navigate(`/reassess/${asmtId}`);
    } catch (err) {
      console.error("Gagal memulai re-assessment:", err);
      setActionError(err.message || "Gagal memulai sesi re-assessment. Silakan coba lagi.");
    } finally {
      setIsStartingAction(false);
    }
  };

  useEffect(() => {
    async function fetchResult() {
      if (!attemptId) return;
      setIsLoading(true);
      setError(null);
      try {
        const res = await assessmentsApi.getAttempt(attemptId);
        if (!res?.data) {
          throw new Error("Data hasil attempt tidak ditemukan.");
        }
        setResult(res.data);
      } catch (err) {
        setError(err.message || "Gagal memuat hasil asesmen.");
      } finally {
        setIsLoading(false);
      }
    }

    fetchResult();
  }, [attemptId]);

  if (isLoading) {
    return (
      <PageContainer maxWidth="normal">
        <LoadingState message="Memuat rekapitulasi performa dan analisis diagnostik..." />
      </PageContainer>
    );
  }

  if (error || !result) {
    return (
      <PageContainer maxWidth="normal">
        <ErrorState
          title="Hasil Asesmen Tidak Tersedia"
          message={error || "Hasil asesmen tidak dapat ditampilkan."}
          onRetry={() => navigate("/assessments")}
          retryLabel="Kembali ke Daftar Asesmen"
        />
      </PageContainer>
    );
  }

  const scoreNum = Math.round(Number(result.score) || 0);
  const passingScoreNum = Math.round(Number(result.passing_score) || 70);
  const isPassed = result.passed ?? result.is_passed ?? (scoreNum >= passingScoreNum);

  const concepts = Array.isArray(result.concepts) ? result.concepts : [];
  const diagnostics = Array.isArray(result.diagnostics) ? result.diagnostics : [];
  const nextAction = result.next_action || null;

  // AI status helpers — distinguish real AI, deterministic fallback, and no analysis
  const aiStatus = result.ai_status || "NONE";
  const isFallback = result.ai_analysis?.is_fallback === true;
  const aiLabel = aiStatus === "COMPLETED" && !isFallback
    ? "AI Sungguhan Aktif"
    : aiStatus === "COMPLETED" && isFallback
    ? "Fallback Deterministik"
    : aiStatus === "FAILED"
    ? "AI Offline — Fallback Aktif"
    : "Belum Dianalisis";
  const aiBadgeVariant = aiStatus === "COMPLETED" && !isFallback
    ? "primary"
    : aiStatus === "FAILED" || isFallback
    ? "warning"
    : "neutral";

  // Unanswered count — prefer backend field, fallback to calculation
  const totalQ = Number(result.total_questions) || 0;
  const answeredQ = Number(result.answered_count) || 0;
  const unansweredQ = result.unanswered_count != null
    ? Number(result.unanswered_count)
    : Math.max(0, totalQ - answeredQ);

  return (
    <PageContainer maxWidth="normal">
      <PageHeader
        badge="Rekapitulasi Pembelajaran"
        title={result.assessment_title || "Hasil Asesmen"}
        description={
          <>
            Mata Pelajaran: <strong className={cx("font-bold", INK)}>{result.subject_name}</strong>
          </>
        }
      />

      {/* Context Banners for Verification / Practice Sittings */}
      {result.verification_context && (
        <Alert tone="success" className="mt-5">
          <strong className={cx("font-bold", INK)}>Sesi Verifikasi Selesai:</strong> Asesmen ini menguji pemahaman konsep prasyarat{" "}
          <em>"{result.verification_context.candidate_root_cause_name}"</em> untuk memverifikasi akar masalah pada konsep{" "}
          <em>"{result.verification_context.concept_name}"</em>.
        </Alert>
      )}

      {result.action_context && (
        <Alert tone="success" className="mt-5">
          <strong className={cx("font-bold", INK)}>Sesi Latihan Remediasi Selesai:</strong> Asesmen ini ditujukan untuk memperkuat penguasaan konsep{" "}
          <em>"{result.action_context.concept_name}"</em>.
        </Alert>
      )}

      {/* Primary Attempt Score Band */}
      <GlassPanel
        variant="elevated"
        className="mt-6 flex flex-col gap-5 p-5 md:flex-row md:items-end md:justify-between md:p-6"
      >
        <div className="flex flex-col gap-1.5">
          <MicroMeta>Skor Attempt</MicroMeta>
          <span
            className={cx(
              "font-display text-4xl font-semibold leading-none tracking-tight tabular-nums md:text-5xl",
              isPassed ? INK : "text-accent"
            )}
          >
            {scoreNum}%
          </span>
        </div>

        <div className="flex flex-col items-start gap-2 md:items-end">
          <StatusBadge
            variant={isPassed ? "success" : "error"}
            label={isPassed ? "LULUS STANDAR KKM" : "BELUM MEMENUHI KKM"}
            dot
          />
          <p className={cx("text-[13px]", MUTED)}>
            Standar Kelulusan Minimum (KKM): <strong className={cx("font-bold", INK)}>{passingScoreNum}%</strong>
          </p>
        </div>
      </GlassPanel>

      {/* Quantitative Metrics Grid */}
      <Grid cols={4} className="mt-4 gap-4">
        <StatCard
          label="Total Soal"
          value={totalQ || result.total_questions}
        />
        <StatCard
          label="Jawaban Benar"
          value={result.correct_count ?? 0}
          variant="success"
        />
        <StatCard
          label="Jawaban Salah"
          value={result.incorrect_count ?? 0}
          variant="error"
        />
        <StatCard
          label={unansweredQ > 0 ? "Tidak Dijawab" : "Status"}
          value={unansweredQ > 0 ? unansweredQ : (isPassed ? "Lulus" : "Belum Lulus")}
          variant={unansweredQ > 0 ? "warning" : (isPassed ? "success" : "error")}
        />
      </Grid>

      {/* Promoted Actionable Next Step Landmark (menggabungkan Next Action + Remedial + Re-Assessment) */}
      {(nextAction || result.remedial_recommendation || (result.reassessment_eligible && result.reassessment_assessment_id)) && (
        <GlassPanel variant="brand" className="mt-6 p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[12px] font-semibold uppercase tracking-[0.04em] text-accent">
              Langkah Berikutnya yang Disarankan
            </span>
            {nextAction ? (
              <StatusBadge variant="primary" label={`Prioritas #${nextAction.priority || 1}`} />
            ) : null}
          </div>

          {nextAction ? (
            <div className="mt-3">
              <MicroMeta>{getActionTypeLabel(nextAction.action_type)}</MicroMeta>
              <h2 className={cx("mt-1 font-display text-[19px] font-semibold leading-snug", INK)}>
                Target Fokus: {nextAction.concept_name || "Konsep Terkait"}
              </h2>
              <p className={cx("mt-1.5 max-w-3xl text-[14px] leading-relaxed", MUTED)}>
                {nextAction.reason}
              </p>

              {actionError && (
                <Alert tone="error" className="mt-3">
                  <span className="shrink-0"><IconAlertTriangle size={16} /></span>
                  <span>{actionError}</span>
                </Alert>
              )}

              <div className="mt-4 flex flex-wrap items-center gap-3">
                {nextAction.action_type === "RUN_DIAGNOSTIC" && (
                  <PrimaryButton
                    disabled={isStartingAction}
                    loading={isStartingAction}
                    onClick={() => handleStartAction(nextAction)}
                    iconRight={<IconArrowRight size={16} />}
                  >
                    Mulai Verifikasi Diagnosis
                  </PrimaryButton>
                )}
                {nextAction.action_type === "PREREQUISITE_PRACTICE" && (
                  <PrimaryButton
                    disabled={isStartingAction}
                    loading={isStartingAction}
                    onClick={() => handleStartAction(nextAction)}
                    iconRight={<IconArrowRight size={16} />}
                  >
                    Mulai Remediasi Prasyarat
                  </PrimaryButton>
                )}
                {nextAction.action_type === "TARGETED_PRACTICE" && (
                  <PrimaryButton
                    disabled={isStartingAction}
                    loading={isStartingAction}
                    onClick={() => handleStartAction(nextAction)}
                    iconRight={<IconArrowRight size={16} />}
                  >
                    Mulai Latihan Terarah
                  </PrimaryButton>
                )}
                {(nextAction.action_type === "COLLECT_MORE_EVIDENCE" || nextAction.action_type === "ADVANCE") && (
                  <PrimaryButton
                    disabled={isStartingAction}
                    loading={isStartingAction}
                    onClick={() => handleStartAction(nextAction)}
                    iconRight={<IconArrowRight size={16} />}
                  >
                    Mulai Sesi Latihan
                  </PrimaryButton>
                )}
                {result.remedial_recommendation && (
                  <OutlineButton
                    onClick={() => navigate(`/assessments/${result.remedial_recommendation.assessment_id}`)}
                    iconRight={<IconArrowRight size={15} />}
                  >
                    Remedial {result.primary_gap?.material || "Fokus"}
                  </OutlineButton>
                )}
                {result.reassessment_eligible && result.reassessment_assessment_id && (
                  <OutlineButton
                    disabled={isStartingAction}
                    onClick={() => handleStartReassessment(result.reassessment_assessment_id)}
                    iconRight={<IconArrowRight size={15} />}
                  >
                    Mulai Re-Assessment
                  </OutlineButton>
                )}
              </div>
            </div>
          ) : result.remedial_recommendation ? (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <h2 className={cx("font-display text-[18px] font-semibold", INK)}>
                  {result.remedial_recommendation.title}
                </h2>
                <p className={cx("mt-1 text-[13.5px]", MUTED)}>
                  {result.remedial_recommendation.reason}
                </p>
              </div>
              <PrimaryButton
                onClick={() => navigate(`/assessments/${result.remedial_recommendation.assessment_id}`)}
                iconRight={<IconArrowRight size={16} />}
              >
                Mulai Remedial {result.primary_gap?.material || ""}
              </PrimaryButton>
            </div>
          ) : (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className={cx("font-display text-[18px] font-semibold", INK)}>
                  Siap Menguji Ulang Pemahaman (Re-Assessment)?
                </h2>
                <p className={cx("mt-1 text-[13.5px]", MUTED)}>
                  Ambil sesi re-assessment untuk membuktikan peningkatan pemahaman Anda.
                </p>
              </div>
              <PrimaryButton
                disabled={isStartingAction}
                onClick={() => handleStartReassessment(result.reassessment_assessment_id)}
                iconRight={<IconArrowRight size={16} />}
              >
                Mulai Re-Assessment
              </PrimaryButton>
            </div>
          )}
        </GlassPanel>
      )}

      {/* 3-Tab Analytical Navigation */}
      <div className={cx("mt-10 flex flex-wrap gap-6 border-b", HAIRLINE)} role="tablist" aria-label="Rincian hasil asesmen">
        {[
          { key: "summary", label: "Ringkasan & Insight AI" },
          { key: "concepts", label: `Rincian Konsep (${concepts.length})` },
          { key: "diagnostics", label: `Akar Masalah (${diagnostics.length})` },
        ].map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.key)}
              className={cx(
                "-mb-px border-b-2 pb-3 text-[14.5px] font-semibold transition-colors",
                isActive
                  ? "border-brand text-ink dark:text-ink-dark"
                  : "border-transparent text-muted hover:text-ink dark:text-muted-dark dark:hover:text-ink-dark"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: RINGKASAN & INSIGHT AI */}
      {activeTab === "summary" && (
        <div className="mt-6 flex flex-col gap-8">
          {/* AI Analysis Card */}
          {result.ai_analysis && (
            <GlassPanel variant="elevated" className="p-5 md:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className={cx("font-display text-[18px] font-semibold", INK)}>
                  Analisis Gap &amp; Insight Pembelajaran
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge variant={aiBadgeVariant} label={aiLabel} />
                  {aiStatus === "FAILED" && (
                    <OutlineButton
                      size="sm"
                      loading={isRetryingAi}
                      disabled={isRetryingAi}
                      onClick={handleRetryAi}
                      icon={<IconRefresh size={14} />}
                    >
                      Coba Ulang AI
                    </OutlineButton>
                  )}
                </div>
              </div>

              {(isFallback || aiStatus === "FAILED") && (
                <Alert tone="info" className="mt-4">
                  <span className="shrink-0 text-accent"><IconAlertTriangle size={15} /></span>
                  <span>
                    {result.ai_analysis?.notice ||
                      "Analisis dihasilkan oleh engine deterministik berbasis data tersimpan."}
                  </span>
                </Alert>
              )}

              {aiRetryMessage && (
                <Alert tone="info" className="mt-4">
                  <span className="shrink-0 text-accent"><IconInfo size={16} /></span>
                  <span>{aiRetryMessage}</span>
                </Alert>
              )}

              <div className={cx("mt-4 space-y-2.5 text-[14px] leading-relaxed", INK)}>
                <p className="font-medium">{result.ai_analysis.summary}</p>
                {result.ai_analysis.gap_explanation && (
                  <p className={MUTED}>
                    <strong className={cx("font-semibold", INK)}>Evaluasi Gap:</strong> {result.ai_analysis.gap_explanation}
                  </p>
                )}
                {result.ai_analysis.study_advice && (
                  <p className={MUTED}>
                    <strong className={cx("font-semibold", INK)}>Saran Pembelajaran:</strong> {result.ai_analysis.study_advice}
                  </p>
                )}
              </div>

              {Array.isArray(result.ai_analysis.strengths) && result.ai_analysis.strengths.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {result.ai_analysis.strengths.map((str, idx) => (
                    <span
                      key={idx}
                      className={cx("inline-flex items-center rounded-[3px] border bg-cell px-2.5 py-1 text-[12px] font-semibold dark:bg-cell-dark", HAIRLINE, INK)}
                    >
                      {str}
                    </span>
                  ))}
                </div>
              )}
            </GlassPanel>
          )}

          {/* Primary Gap Highlight */}
          {result.primary_gap && (
            <GlassPanel variant="subtle" className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={cx("inline-flex items-center gap-2 font-display text-[16px] font-semibold", INK)}>
                  <IconAlertTriangle size={17} className="text-accent" />
                  Titik Kesenjangan Utama: {result.primary_gap.material}
                </span>
                <StatusBadge
                  variant={result.primary_gap.confidence === "HIGH" ? "error" : "warning"}
                  label={`Kepastian: ${result.primary_gap.confidence || "MEDIUM"}`}
                />
              </div>
              <p className={cx("mt-2 text-[13.5px] leading-relaxed", MUTED)}>
                Akurasi materi <strong className={INK}>{result.primary_gap.material}</strong> tercatat{" "}
                <strong className={INK}>{Math.round(result.primary_gap.score_percent)}%</strong> ({result.primary_gap.correct_count} dari {result.primary_gap.total_questions} soal benar).
              </p>
            </GlassPanel>
          )}

          {/* Performa Berbasis Materi Utama */}
          {result.material_scores && Object.keys(result.material_scores).length > 0 && (
            <div>
              <h3 className={cx("mb-4 font-display text-[17px] font-semibold", INK)}>
                Performa per Materi Utama
              </h3>
              <Grid cols={3} className="gap-4">
                {Object.entries(result.material_scores).map(([mat, data]) => {
                  const score = Math.round(data.score_percent ?? (data.total > 0 ? (data.correct / data.total) * 100 : 0));
                  const isLimited = data.sample_status === "DATA_TERBATAS" || data.total < 3;
                  let badgeVariant = "error";
                  let badgeLabel = "Perlu Penguatan";
                  if (isLimited) {
                    badgeVariant = "neutral";
                    badgeLabel = "Data Terbatas";
                  } else if (score >= 85) {
                    badgeVariant = "success";
                    badgeLabel = "Menguasai";
                  } else if (score >= 70) {
                    badgeVariant = "info";
                    badgeLabel = "Berkembang";
                  }

                  return (
                    <GlassPanel key={mat} variant="elevated" className="flex flex-col gap-3 p-5">
                      <div className="flex items-start justify-between gap-2">
                        <strong className={cx("text-[15px] font-bold leading-snug", INK)}>
                          {mat === "BELUM_TERPETAKAN" ? "Materi Lain" : mat}
                        </strong>
                        <StatusBadge variant={badgeVariant} label={badgeLabel} />
                      </div>
                      <div className="flex items-baseline gap-2.5">
                        <span className={cx("font-display text-3xl font-semibold tabular-nums", INK)}>{score}%</span>
                        <span className={cx("text-[12.5px]", MUTED)}>
                          {data.correct || 0}/{data.total || 0} benar
                        </span>
                      </div>
                      <ProgressBar value={score} showPercent={false} variant={score >= 70 ? "success" : "error"} />
                      <span className={cx("text-[12px] leading-snug", MUTED)}>
                        {isLimited
                          ? `Sampel ${data.total} soal belum cukup untuk kesimpulan definitif.`
                          : `Terverifikasi dari ${data.total} soal.`}
                      </span>
                    </GlassPanel>
                  );
                })}
              </Grid>
            </div>
          )}

          {/* Distribusi Pemahaman per Topik */}
          {Array.isArray(result.topic_scores) && result.topic_scores.length > 0 && (
            <div>
              <h3 className={cx("mb-4 font-display text-[17px] font-semibold", INK)}>
                Distribusi per Topik ({result.topic_scores.length})
              </h3>
              <Grid cols={3} className="gap-4">
                {result.topic_scores.map((ts, idx) => {
                  const tScore = Math.round(ts.score_percent ?? (ts.total > 0 ? (ts.correct / ts.total) * 100 : 0));
                  const isLimited = ts.total < 3;
                  let tBadgeVariant = "error";
                  let tBadgeLabel = "Perlu Penguatan";
                  if (isLimited) {
                    tBadgeVariant = "neutral";
                    tBadgeLabel = "Data Terbatas";
                  } else if (tScore >= 85) {
                    tBadgeVariant = "success";
                    tBadgeLabel = "Menguasai";
                  } else if (tScore >= 70) {
                    tBadgeVariant = "info";
                    tBadgeLabel = "Berkembang";
                  }

                  return (
                    <GlassPanel key={idx} variant="elevated" className="flex flex-col gap-2.5 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <strong className={cx("text-[14px] font-semibold leading-snug", INK)}>
                          {ts.topic_name}
                        </strong>
                        <StatusBadge variant={tBadgeVariant} label={tBadgeLabel} />
                      </div>
                      <div className={cx("flex items-baseline justify-between text-[12.5px]", MUTED)}>
                        <span>{ts.correct || 0}/{ts.total || 0} benar</span>
                        <strong className={cx("font-mono text-[16px] font-bold tabular-nums", INK)}>{tScore}%</strong>
                      </div>
                    </GlassPanel>
                  );
                })}
              </Grid>
            </div>
          )}

          {/* Evaluasi Komparatif Re-Assessment */}
          {result.comparison?.is_comparable && (
            <GlassPanel variant="elevated" className="p-5 md:p-6">
              <h3 className={cx("font-display text-[17px] font-semibold", INK)}>
                Perbandingan terhadap Attempt Sebelumnya
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-[3px] bg-cell p-4 dark:bg-cell-dark">
                  <MicroMeta>Skor Sebelumnya</MicroMeta>
                  <span className={cx("mt-1 block font-display text-3xl font-semibold tabular-nums", MUTED)}>
                    {result.comparison.previous_score ?? 0}%
                  </span>
                </div>
                <div className="rounded-[3px] bg-cell p-4 dark:bg-cell-dark">
                  <MicroMeta>Skor Saat Ini</MicroMeta>
                  <span className={cx("mt-1 block font-display text-3xl font-semibold tabular-nums", INK)}>
                    {result.comparison.current_score ?? 0}%
                  </span>
                </div>
                <div className="rounded-[3px] bg-cell p-4 dark:bg-cell-dark">
                  <MicroMeta>Selisih Skor</MicroMeta>
                  <span
                    className={cx(
                      "mt-1 block font-display text-3xl font-semibold tabular-nums",
                      result.comparison.score_difference >= 0 ? "text-positive-strong" : "text-accent"
                    )}
                  >
                    {result.comparison.score_difference > 0 ? `+${result.comparison.score_difference}%` : `${result.comparison.score_difference}%`}
                  </span>
                </div>
              </div>
            </GlassPanel>
          )}
        </div>
      )}

      {/* TAB 2: RINCIAN KONSEP (Expandable Accordions — clean & scannable) */}
      {activeTab === "concepts" && (
        <div className="mt-6">
          {concepts.length === 0 ? (
            <EmptyState
              title="Belum ada data konsep granular yang dipetakan pada soal asesmen ini."
              description=""
            />
          ) : (
            <GlassPanel variant="elevated" className="px-5 py-1 [&>*:first-child]:border-t-0">
              {concepts.map((concept) => {
                const gapBadge = getGapStatusBadge(concept.gap_status);
                const hasEnoughEvidence = concept.evidence_count >= 3;
                const isOpen = openConceptId === concept.concept_id;
                const attemptPct = concept.attempt_score != null ? Math.round(concept.attempt_score) : null;
                const masteryPct = concept.mastery_score != null ? Math.round(concept.mastery_score) : null;

                return (
                  <AccordionRow
                    key={concept.concept_id}
                    open={isOpen}
                    onToggle={() => setOpenConceptId((prev) => (prev === concept.concept_id ? null : concept.concept_id))}
                    summary={
                      <span className="flex min-w-0 flex-col gap-1">
                        <span className={cx("truncate text-[15px] font-semibold", INK)}>
                          {concept.concept_name}
                        </span>
                        <MicroMeta>
                          Benar {concept.correct_count}/{concept.total_questions} soal · {concept.evidence_count} bukti
                        </MicroMeta>
                      </span>
                    }
                    trailing={
                      <>
                        <StatusBadge variant={gapBadge.variant} label={gapBadge.text} />
                        <span className={cx("hidden font-mono text-[14px] font-semibold tabular-nums sm:inline", INK)}>
                          {attemptPct != null ? `${attemptPct}%` : "—"}
                        </span>
                        <IconChevronDown
                          size={16}
                          className={cx("transition-transform", isOpen && "rotate-180")}
                        />
                      </>
                    }
                  >
                    <div className="grid grid-cols-1 gap-4 rounded-[3px] border border-hairline/70 bg-cell p-4 sm:grid-cols-3 dark:border-hairline-dark dark:bg-cell-dark">
                      <div>
                        <MicroMeta>Skor Attempt Ini</MicroMeta>
                        <p className={cx("mt-1 font-display text-xl font-semibold tabular-nums", INK)}>
                          {attemptPct != null ? `${attemptPct}%` : "N/A"}
                        </p>
                      </div>
                      <div>
                        <MicroMeta>Mastery Akumulatif</MicroMeta>
                        <p className={cx("mt-1 font-display text-xl font-semibold tabular-nums", INK)}>
                          {masteryPct != null ? `${masteryPct}%` : "Belum Dinilai"}
                        </p>
                      </div>
                      <div>
                        <MicroMeta>Confidence Bukti</MicroMeta>
                        <p className={cx("mt-1 font-display text-xl font-semibold tabular-nums", INK)}>
                          {concept.evidence_confidence != null ? `${Math.round(concept.evidence_confidence)}%` : "0%"}
                        </p>
                      </div>
                    </div>

                    {!hasEnoughEvidence && (
                      <p className={cx("mt-3 flex items-start gap-2 text-[12.5px] leading-relaxed", MUTED)}>
                        <IconInfo size={15} className="mt-0.5 shrink-0 text-accent" />
                        <span>
                          <strong className={INK}>Bukti terbatas ({concept.evidence_count}/3):</strong> Diperlukan minimal 3 bukti asesmen untuk validasi definitif.
                        </span>
                      </p>
                    )}

                    <div className="mt-3 text-[13px] leading-relaxed">
                      <MicroMeta>Pola Galat Terdeteksi: </MicroMeta>
                      <span className={INK}>{formatErrorPattern(concept.primary_error_pattern)}</span>
                    </div>
                  </AccordionRow>
                );
              })}
            </GlassPanel>
          )}
        </div>
      )}

      {/* TAB 3: DIAGNOSIS AKAR MASALAH */}
      {activeTab === "diagnostics" && (
        <div className="mt-6 flex flex-col gap-4">
          {diagnostics.length === 0 ? (
            <GlassPanel variant="elevated" className="flex items-start gap-3 p-5 md:p-6">
              <span className="shrink-0 text-positive-strong"><IconCheck size={20} /></span>
              <div className="min-w-0">
                <h3 className={cx("text-[15px] font-bold", INK)}>Tidak Terdeteksi Kesenjangan Pemahaman Signifikan</h3>
                <p className={cx("mt-1 text-[13.5px] leading-relaxed", MUTED)}>
                  Seluruh konsep yang diuji berada di atas ambang batas kesenjangan, atau bukti pemahaman Anda telah mencukupi standar kompetensi.
                </p>
              </div>
            </GlassPanel>
          ) : (
            diagnostics.map((diag) => {
              const effectiveStatus = diag.verification_result || diag.diagnostic_status;
              const statusBadge = getDiagnosticStatusBadge(effectiveStatus);
              const isHypothesis = effectiveStatus === "HYPOTHESIS";
              const isConfirmed = effectiveStatus === "CONFIRMED";
              const isRejected = effectiveStatus === "REJECTED";
              const isInconclusive = effectiveStatus === "INCONCLUSIVE";

              return (
                <GlassPanel key={diag.id} variant="elevated" className="p-5 md:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <MicroMeta>Konsep Terkendala</MicroMeta>
                      <h3 className={cx("mt-0.5 font-display text-[17px] font-semibold", INK)}>
                        {diag.concept_name}
                      </h3>
                    </div>
                    <StatusBadge variant={statusBadge.variant} label={statusBadge.text} />
                  </div>

                  <div className="mt-4 space-y-3">
                    {diag.candidate_root_cause_name ? (
                      <div className="rounded-[3px] bg-cell p-3.5 dark:bg-cell-dark">
                        <MicroMeta>Dugaan Akar Masalah (Prasyarat)</MicroMeta>
                        <p className={cx("mt-1 text-[14.5px] font-bold", INK)}>{diag.candidate_root_cause_name}</p>
                        <p className={cx("mt-1 text-[12.5px] leading-relaxed", MUTED)}>
                          Mastery prasyarat tercatat{" "}
                          <strong className={INK}>
                            {diag.candidate_mastery_score != null ? `${Math.round(diag.candidate_mastery_score)}%` : "0%"}
                          </strong>{" "}
                          (di bawah standar 70%).
                        </p>
                      </div>
                    ) : (
                      <p className={cx("text-[13.5px] leading-relaxed", MUTED)}>
                        Konsep ini tidak memiliki prasyarat lanjutan. Kesenjangan berada langsung pada materi konsep ini.
                      </p>
                    )}

                    <p className={cx("text-[13px] leading-relaxed", INK)}>
                      {isHypothesis && (
                        <>
                          <strong>Status Hipotesis:</strong> Ini adalah dugaan analitis sistem. Diperlukan sesi verifikasi prasyarat untuk memastikannya.
                        </>
                      )}
                      {isConfirmed && (
                        <>
                          <strong>Akar Masalah Terkonfirmasi:</strong> Terbukti dari pengerjaan soal prasyarat. Remediasi diprioritaskan pada konsep prasyarat tersebut.
                        </>
                      )}
                      {isRejected && (
                        <>
                          <strong>Dugaan Gugur:</strong> Prasyarat sudah dikuasai dengan baik. Kesenjangan ada pada konsep target itu sendiri.
                        </>
                      )}
                      {isInconclusive && (
                        <>
                          <strong>Belum Konklusif:</strong> Bukti verifikasi belum cukup kuat. Dianjurkan memperbanyak latihan.
                        </>
                      )}
                    </p>
                  </div>
                </GlassPanel>
              );
            })
          )}
        </div>
      )}

      {/* Footer Actions */}
      <div className={cx("mt-10 flex flex-wrap items-center justify-between gap-3 border-t pt-5", HAIRLINE)}>
        <OutlineButton
          onClick={() => navigate("/assessments")}
          icon={<IconArrowLeft size={16} />}
        >
          Daftar Asesmen
        </OutlineButton>
        <div className="flex flex-wrap items-center gap-3">
          <OutlineButton
            onClick={() => navigate("/progress")}
            icon={<IconChart size={16} />}
          >
            Lihat Riwayat &amp; Progres
          </OutlineButton>
          <OutlineButton
            onClick={() => navigate("/learning-path")}
            iconRight={<IconCompass size={16} />}
          >
            Peta Pembelajaran
          </OutlineButton>
        </div>
      </div>
    </PageContainer>
  );
}
