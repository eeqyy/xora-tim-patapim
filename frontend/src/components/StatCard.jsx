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
        "flex min-h-[104px] min-w-0 flex-col justify-between gap-2.5 rounded-[4px] border border-hairline bg-surface p-4 md:p-5 dark:border-hairline-dark dark:bg-surface-dark",
        className
      )}
      style={style}
      {...props}
    >
      <MicroMeta className="font-mono text-[11.5px] tracking-[0.02em]">{label}</MicroMeta>
      <span
        className={cx(
          "font-display text-3xl font-semibold leading-none tracking-[-0.025em] tabular-nums md:text-[34px]",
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
        <span className={cx("text-[12.5px] leading-snug", MUTED)}>{secondary}</span>
      ) : null}
    </div>
  );
}
