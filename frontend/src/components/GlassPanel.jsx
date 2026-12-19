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
  elevated: "rounded-[3px] border border-hairline bg-cell dark:border-hairline-dark dark:bg-cell-dark",
  subtle: "rounded-[3px] border border-hairline bg-cell dark:border-hairline-dark dark:bg-cell-dark",
  highlight: "rounded-[3px] border border-hairline bg-highlight dark:border-hairline-dark",
  brand: "rounded-[3px] border border-hairline border-l-2 border-l-brand bg-cell dark:border-hairline-dark dark:border-l-brand dark:bg-cell-dark",
  interactive:
    "rounded-[3px] border border-hairline cursor-pointer transition-colors duration-150 hover:bg-cell dark:border-hairline-dark dark:hover:bg-cell-dark",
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
