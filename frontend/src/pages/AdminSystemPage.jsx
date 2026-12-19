// ============================================================
// XOLEARN — Admin: Kesehatan Sistem & Data — Editorial Grid System
// frontend/src/pages/AdminSystemPage.jsx
// ============================================================
// Memantau status database, statistik data, aktivitas terbaru
// (learning_events & audit_logs), dan ringkasan analytics.
//
// Aktivitas disajikan sebagai baris akordeon (buka satu per satu)
// supaya ringkas di HP; tabel angka memakai kelas `table-cards`
// sehingga berubah jadi daftar kartu di layar sempit.
// Hanya bisa dibuka lewat AdminRoute (role ADMIN).
// ============================================================

import { useEffect, useState } from "react";
import { adminSystemApi } from "../services/api";
import { useToast } from "../context/ToastContext";
import {
  PageContainer,
  PageHeader,
  Grid,
  GridCell,
  SectionHeader,
  GlassPanel,
  StatCard,
  StatusBadge,
  SecondaryButton,
  AccordionRow,
  SkeletonSummary,
  SkeletonTable,
  EmptyState,
  Alert,
  AnimatedContent,
  MicroMeta,
  TABLE_CLASS,
  TH_CLASS,
  TD_CLASS,
  HAIRLINE,
  INK,
  MUTED,
  cx,
} from "../components";

function formatDateTime(value) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString("id-ID");
  } catch {
    return String(value);
  }
}

function formatUptime(seconds) {
  const s = Number(seconds) || 0;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}j ${m}m`;
  if (m > 0) return `${m}m ${sec}s`;
  return `${sec}s`;
}

const ACTION_LABELS = {
  CREATE: "Buat",
  UPDATE: "Ubah",
  DELETE: "Hapus",
  PUBLISH: "Terbitkan",
  ARCHIVE: "Arsipkan",
  LOGIN: "Masuk",
  LOGOUT: "Keluar",
  VERIFY: "Verifikasi",
};

const VALUE_CLASS = cx("text-sm font-bold", INK);
const DT_CLASS = cx("text-[12px] font-semibold", MUTED);
const DD_CLASS = cx("text-[13px] font-semibold", INK);

export default function AdminSystemPage() {
  const toast = useToast();

  const [health, setHealth] = useState(null);
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [activity, setActivity] = useState({ events: [], audits: [] });

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openKey, setOpenKey] = useState(null);
  const [logTab, setLogTab] = useState("events");

  const loadAll = async ({ manual = false } = {}) => {
    setIsLoading(true);
    setError(null);
    try {
      const [healthRes, statsRes, analyticsRes, activityRes] = await Promise.all([
        adminSystemApi.getHealth(),
        adminSystemApi.getStats(),
        adminSystemApi.getAnalytics(),
        adminSystemApi.getActivity({ limit: 10 }),
      ]);
      setHealth(healthRes?.data || null);
      setStats(statsRes?.data || null);
      setAnalytics(analyticsRes?.data || null);
      setActivity({
        events: activityRes?.data?.events || [],
        audits: activityRes?.data?.audits || [],
      });
      if (manual) toast.success("Data sistem dimuat ulang.");
    } catch (err) {
      setError(err.message || "Gagal memuat data pemantauan sistem.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleRow = (key) => setOpenKey((prev) => (prev === key ? null : key));

  const summary = analytics?.summary || {};
  const topGaps = analytics?.top_gap_concepts || [];
  const initialLoading = isLoading && !health;

  return (
    <PageContainer>
      <PageHeader
        badge="ADMIN"
        title="Kesehatan Sistem"
        description="Status database, statistik data, aktivitas terbaru, dan ringkasan analytics platform Xolearn."
        actions={
          <SecondaryButton
            size="sm"
            onClick={() => loadAll({ manual: true })}
            disabled={isLoading}
          >
            {isLoading ? "Memuat..." : "Muat Ulang"}
          </SecondaryButton>
        }
      />

      {error && (
        <Alert tone="error" className="mt-8">
          {error}
        </Alert>
      )}

      {initialLoading && (
        <>
          <SkeletonSummary className="mt-8" />
          <SkeletonTable rows={4} columns={4} className="mt-10" />
        </>
      )}

      {health && (
        <GlassPanel
          variant="elevated"
          className="mt-6 grid grid-cols-2 gap-4 p-4 sm:grid-cols-3 lg:grid-cols-5"
        >
          <div className="flex flex-col gap-1.5">
            <MicroMeta>Database</MicroMeta>
            <StatusBadge
              status={health.database === "connected" ? "ACTIVE" : "SUSPENDED"}
              label={health.database === "connected" ? "Terhubung" : "Terputus"}
              variant={health.database === "connected" ? "success" : "error"}
              dot
              className="self-start"
            />
          </div>
          <div className="flex flex-col gap-1">
            <MicroMeta>Latensi DB</MicroMeta>
            <span className={VALUE_CLASS}>
              {health.db_latency_ms != null ? `${health.db_latency_ms} ms` : "—"}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <MicroMeta>Uptime</MicroMeta>
            <span className={VALUE_CLASS}>{formatUptime(health.uptime_seconds)}</span>
          </div>
          <div className="flex flex-col gap-1">
            <MicroMeta>Node.js</MicroMeta>
            <span className={VALUE_CLASS}>{health.node_version || "—"}</span>
          </div>
          <div className="col-span-2 flex flex-col gap-1 sm:col-span-1">
            <MicroMeta>Terakhir Dicek</MicroMeta>
            <span className={VALUE_CLASS}>{formatDateTime(health.timestamp)}</span>
          </div>
        </GlassPanel>
      )}

      {(stats || analytics) && (
        <>
          <SectionHeader
            id="overview"
            index="1"
            title="Ringkasan Platform"
            description="Metrik utama pengguna, bank materi, dan progres diagnostik secara menyeluruh."
          />
          <AnimatedContent>
            {/* 4 Hero KPI tiles */}
            <Grid cols={4} className="gap-4">
              <StatCard
                label="Total Pengguna"
                value={stats?.total_users ?? "—"}
                secondary={stats ? `${stats.active_users} aktif · ${stats.active_sessions} sesi` : undefined}
              />
              <StatCard
                label="Bank Soal Aktif"
                value={stats?.active_questions ?? "—"}
                secondary={stats ? `${stats.concepts} konsep · ${stats.assessments} asesmen` : undefined}
              />
              <StatCard
                label="Rata-rata Mastery"
                value={summary.average_mastery != null ? `${summary.average_mastery}%` : "—"}
                secondary={`${summary.learners_tracked ?? 0} learner terlacak`}
                variant="info"
              />
              <StatCard
                label="Gap Aktif"
                value={summary.total_active_gaps ?? 0}
                secondary={`${summary.total_mastered_concepts ?? 0} konsep dikuasai`}
                variant="error"
              />
            </Grid>

            {/* 3 Grouped breakdown cards */}
            <Grid cols={3} className="mt-5 gap-5">
              {stats && (
                <GlassPanel variant="elevated" className="p-5">
                  <h3 className={cx("font-display text-[15px] font-semibold", INK)}>Pengguna</h3>
                  <dl className={cx("mt-3 divide-y divide-hairline/70 dark:divide-hairline-dark")}>
                    {[
                      ["Aktif", stats.active_users],
                      ["Nonaktif", stats.inactive_users],
                      ["Suspend", stats.suspended_users],
                      ["Admin", stats.admin_users],
                      ["Sesi Aktif", stats.active_sessions],
                    ].map(([k, v]) => (
                      <div key={k} className="flex items-center justify-between py-2 text-[13.5px]">
                        <dt className={MUTED}>{k}</dt>
                        <dd className={cx("font-mono font-semibold tabular-nums", INK)}>{v ?? 0}</dd>
                      </div>
                    ))}
                  </dl>
                </GlassPanel>
              )}

              {stats && (
                <GlassPanel variant="elevated" className="p-5">
                  <h3 className={cx("font-display text-[15px] font-semibold", INK)}>Konten &amp; Aktivitas</h3>
                  <dl className={cx("mt-3 divide-y divide-hairline/70 dark:divide-hairline-dark")}>
                    {[
                      ["Subjek", `${stats.subjects} (${stats.published_subjects} terbit)`],
                      ["Level / Topik", `${stats.levels} level · ${stats.topics} topik`],
                      ["Pengerjaan", `${stats.attempts} (${stats.completed_attempts} selesai)`],
                      ["Event Belajar", stats.learning_events],
                      ["Audit Log", stats.audit_logs],
                    ].map(([k, v]) => (
                      <div key={k} className="flex items-center justify-between py-2 text-[13.5px]">
                        <dt className={MUTED}>{k}</dt>
                        <dd className={cx("font-mono font-semibold tabular-nums", INK)}>{v ?? 0}</dd>
                      </div>
                    ))}
                  </dl>
                </GlassPanel>
              )}

              {analytics && (
                <GlassPanel variant="elevated" className="p-5">
                  <h3 className={cx("font-display text-[15px] font-semibold", INK)}>Analytics Pembelajaran</h3>
                  <dl className={cx("mt-3 divide-y divide-hairline/70 dark:divide-hairline-dark")}>
                    {[
                      ["Learner Terlacak", summary.learners_tracked ?? 0],
                      ["Konsep Dikuasai", summary.total_mastered_concepts ?? 0],
                      ["Gap Aktif", summary.total_active_gaps ?? 0],
                      ["Aksi Selesai", summary.total_completed_actions ?? 0],
                      ["Total Waktu Belajar", `${summary.total_learning_minutes ?? 0} mnt`],
                    ].map(([k, v]) => (
                      <div key={k} className="flex items-center justify-between py-2 text-[13.5px]">
                        <dt className={MUTED}>{k}</dt>
                        <dd className={cx("font-mono font-semibold tabular-nums", INK)}>{v}</dd>
                      </div>
                    ))}
                  </dl>
                </GlassPanel>
              )}
            </Grid>
          </AnimatedContent>
        </>
      )}

      {analytics && (
        <>
          <SectionHeader
            id="top-gaps"
            index="2"
            title="Konsep dengan Gap Terbanyak"
            meta={topGaps.length ? `${topGaps.length} konsep` : undefined}
          />
          <AnimatedContent>
            {topGaps.length === 0 ? (
              <EmptyState
                title="Belum Ada Data Analytics"
                description="Belum ada data analytics konsep. Data akan terisi seiring peserta mengerjakan asesmen."
              />
            ) : (
              <div
                className={cx("table-cards overflow-x-auto rounded-[4px] border", HAIRLINE)}
              >
                <table className={TABLE_CLASS}>
                  <thead>
                    <tr>
                      <th scope="col" className={TH_CLASS}>
                        Konsep
                      </th>
                      <th scope="col" className={TH_CLASS}>
                        Jumlah Gap
                      </th>
                      <th scope="col" className={TH_CLASS}>
                        Jumlah Error
                      </th>
                      <th scope="col" className={TH_CLASS}>
                        Rata-rata Mastery
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {topGaps.map((g) => (
                      <tr key={g.concept_name} className="hover:bg-cell/60 dark:hover:bg-cell-dark/60">
                        <th scope="row" className={cx(TD_CLASS, "font-semibold")}>
                          {g.concept_name}
                        </th>
                        <td className={cx(TD_CLASS, "font-mono tabular-nums")} data-label="Jumlah Gap">
                          {g.gap_count}
                        </td>
                        <td className={cx(TD_CLASS, "font-mono tabular-nums")} data-label="Jumlah Error">
                          {g.error_count}
                        </td>
                        <td className={cx(TD_CLASS, "font-mono tabular-nums")} data-label="Rata-rata Mastery">
                          {g.average_mastery ?? "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </AnimatedContent>
        </>
      )}

      <SectionHeader
        id="activity"
        index="3"
        title="Aktivitas &amp; Audit Terbaru"
        description="Log aktivitas pembelajaran dan catatan perubahan sistem terkini."
      />
      <AnimatedContent>
        <div className={cx("mb-4 flex gap-6 border-b", HAIRLINE)} role="tablist">
          {[
            { key: "events", label: `Event Belajar (${activity.events.length})` },
            { key: "audits", label: `Audit Log (${activity.audits.length})` },
          ].map((t) => {
            const active = logTab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setLogTab(t.key)}
                className={cx(
                  "-mb-px border-b-2 pb-3 text-[14px] font-semibold transition-colors",
                  active
                    ? "border-brand text-ink dark:text-ink-dark"
                    : "border-transparent text-muted hover:text-ink dark:text-muted-dark dark:hover:text-ink-dark"
                )}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {logTab === "events" ? (
          activity.events.length === 0 ? (
            <EmptyState title="Belum Ada Event Belajar" description="Belum ada event belajar." />
          ) : (
            <GlassPanel variant="elevated" className="px-5 py-1 [&>*:first-child]:border-t-0">
              {activity.events.map((ev) => (
                <AccordionRow
                  key={ev.id}
                  open={openKey === `ev-${ev.id}`}
                  onToggle={() => toggleRow(`ev-${ev.id}`)}
                  summary={
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className={cx("text-[14px] font-semibold", INK)}>{ev.event_type}</span>
                      <span className={cx("text-[12px]", MUTED)}>
                        {formatDateTime(ev.occurred_at)}
                      </span>
                    </span>
                  }
                  trailing={<MicroMeta>{ev.actor_name || "—"}</MicroMeta>}
                >
                  <dl className="grid grid-cols-1 gap-4 rounded-[3px] bg-cell p-4 sm:grid-cols-3 dark:bg-cell-dark">
                    <div className="flex flex-col gap-1">
                      <dt className={DT_CLASS}>Pelaku</dt>
                      <dd className={DD_CLASS}>{ev.actor_name || "—"}</dd>
                    </div>
                    <div className="flex flex-col gap-1">
                      <dt className={DT_CLASS}>Entitas</dt>
                      <dd className={DD_CLASS}>{ev.entity_type || "—"}</dd>
                    </div>
                    <div className="flex flex-col gap-1">
                      <dt className={DT_CLASS}>Waktu</dt>
                      <dd className={DD_CLASS}>{formatDateTime(ev.occurred_at)}</dd>
                    </div>
                  </dl>
                </AccordionRow>
              ))}
            </GlassPanel>
          )
        ) : activity.audits.length === 0 ? (
          <EmptyState title="Belum Ada Catatan Audit" description="Belum ada catatan audit." />
        ) : (
          <GlassPanel variant="elevated" className="px-5 py-1 [&>*:first-child]:border-t-0">
            {activity.audits.map((a) => (
              <AccordionRow
                key={a.id}
                open={openKey === `au-${a.id}`}
                onToggle={() => toggleRow(`au-${a.id}`)}
                summary={
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className={cx("text-[14px] font-semibold", INK)}>
                      {ACTION_LABELS[a.action] || a.action}
                    </span>
                    <span className={cx("text-[12px]", MUTED)}>
                      {formatDateTime(a.occurred_at)}
                    </span>
                  </span>
                }
                trailing={<MicroMeta>{a.actor_name || "—"}</MicroMeta>}
              >
                <dl className="grid grid-cols-1 gap-4 rounded-[3px] bg-cell p-4 sm:grid-cols-2 dark:bg-cell-dark">
                  <div className="flex flex-col gap-1">
                    <dt className={DT_CLASS}>Pelaku</dt>
                    <dd className={DD_CLASS}>{a.actor_name || "—"}</dd>
                  </div>
                  <div className="flex flex-col gap-1">
                    <dt className={DT_CLASS}>Tipe pelaku</dt>
                    <dd className={DD_CLASS}>{a.actor_type || "—"}</dd>
                  </div>
                  <div className="flex flex-col gap-1">
                    <dt className={DT_CLASS}>Entitas</dt>
                    <dd className={DD_CLASS}>{a.entity_type || "—"}</dd>
                  </div>
                  <div className="flex flex-col gap-1">
                    <dt className={DT_CLASS}>Waktu</dt>
                    <dd className={DD_CLASS}>{formatDateTime(a.occurred_at)}</dd>
                  </div>
                </dl>
              </AccordionRow>
            ))}
          </GlassPanel>
        )}
      </AnimatedContent>
    </PageContainer>
  );
}
