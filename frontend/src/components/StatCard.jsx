// ============================================================
// XOLEARN — StatCard (Editorial System v2)
// frontend/src/components/StatCard.jsx
// ------------------------------------------------------------
// Sel metrik: label mikro, angka besar, keterangan kecil.
// Dipisahkan oleh garis horizontal (border-t), tanpa kotak.
// ============================================================

import { MicroMeta, INK, MUTED, cx, HAIRLINE } from "./ui";

export default function StatCard({
  label,
  value,
  secondary,
  variant = "default", // "default" | "success" | "warning" | "error" | "info" | "neutral"
  className = "",
  style,
  ...props
}) {
  const valueAccent =
    variant === "error" || variant === "warning" || variant === "success";

  return (
    <div
      className={cx(
        "flex min-h-[96px] min-w-0 flex-col justify-between gap-2 rounded-none border border-hairline bg-cell p-4 md:p-5 dark:border-hairline-dark dark:bg-cell-dark",
        className
      )}
      style={style}
      {...props}
    >
      <MicroMeta className="font-mono text-[11px] uppercase tracking-[0.06em]">{label}</MicroMeta>
      <span
        className={cx(
          "font-display text-3xl font-medium leading-none tracking-[-0.025em] tabular-nums md:text-[34px]",
          valueAccent
            ? variant === "warning"
              ? "text-warning-strong"
              : variant === "success"
                ? "text-positive-strong"
                : "text-error-strong"
            : INK
        )}
      >
        {value}
      </span>
      {secondary ? (
        <span className={cx("text-[12px] leading-snug", MUTED)}>{secondary}</span>
      ) : null}
    </div>
  );
}
