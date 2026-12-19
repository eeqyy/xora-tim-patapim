// ============================================================
// XOLEARN — PageHeader (Editorial System v2)
// frontend/src/components/PageHeader.jsx
// ------------------------------------------------------------
// Band judul halaman: eyebrow, judul display besar, lede, aksi.
// Dipisahkan dari konten oleh satu garis horizontal.
// ============================================================

import { Eyebrow, DisplayHeading, MUTED, RULE, cx } from "./ui";

export default function PageHeader({
  badge,
  title,
  description,
  actions,
  className = "",
}) {
  return (
    <header
      className={cx(
        "border-b pb-6 md:pb-8",
        RULE,
        className
      )}
    >
      {badge
        ? typeof badge === "string"
          ? <Eyebrow className="font-mono text-[12px] tracking-[0.04em] text-accent">{badge}</Eyebrow>
          : badge
        : null}
      {title ? (
        <DisplayHeading
          className={cx(
            "max-w-4xl text-[clamp(1.65rem,3.2vw,2.45rem)] font-semibold leading-[1.12]",
            badge ? "mt-2.5" : ""
          )}
        >
          {title}
        </DisplayHeading>
      ) : null}
      {description ? (
        <p
          className={cx("mt-3.5 max-w-2xl text-[14.5px] leading-relaxed md:text-[15.5px]", MUTED)}
        >
          {description}
        </p>
      ) : null}
      {actions ? (
        <div className="mt-5 flex flex-wrap items-center gap-3">{actions}</div>
      ) : null}
    </header>
  );
}
