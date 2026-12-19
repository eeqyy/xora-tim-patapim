// ============================================================
// XOLEARN — Panel / GlassPanel (Editorial System v2)
// frontend/src/components/GlassPanel.jsx
// ------------------------------------------------------------
// Nama `GlassPanel` dipertahankan demi kompatibilitas impor.
// Varian default = kontainer transparan (pemisah memakai garis
// horizontal). Varian surface (elevated/subtle/highlight)
// memakai sudut pil besar + latar lembut, tanpa border kotak.
// ============================================================

import { cx } from "./ui";

const VARIANT_CLASSES = {
  default: "",
  elevated:
    "rounded-[4px] border border-hairline bg-surface shadow-[0_1px_2px_rgba(28,27,26,0.05)] dark:border-hairline-dark dark:bg-surface-dark dark:shadow-none",
  subtle:
    "rounded-[4px] border border-hairline/80 bg-cell dark:border-hairline-dark dark:bg-cell-dark",
  highlight:
    "rounded-[4px] border border-hairline bg-highlight dark:border-hairline-dark",
  brand:
    "rounded-[4px] border border-hairline border-l-[3px] border-l-brand bg-surface shadow-[0_1px_2px_rgba(28,27,26,0.05)] dark:border-hairline-dark dark:border-l-brand dark:bg-surface-dark dark:shadow-none",
  interactive:
    "rounded-[4px] border border-hairline bg-surface cursor-pointer transition-[border-color,background-color] duration-150 hover:border-ink/45 dark:border-hairline-dark dark:bg-surface-dark dark:hover:border-ink-dark/45",
};

export default function GlassPanel({
  children,
  variant = "default",
  className = "",
  onClick,
  ...props
}) {
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.default;

  return (
    <div
      className={cx("min-w-0", variantClass, className)}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick(e);
              }
            }
          : undefined
      }
      {...props}
    >
      {children}
    </div>
  );
}
