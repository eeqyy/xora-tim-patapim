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
        "border-b pb-8 md:pb-10",
        RULE,
        className
      )}
    >
      {badge
        ? typeof badge === "string"
          ? <Eyebrow className="font-mono text-[12px] text-accent">{badge}</Eyebrow>
          : badge
        : null}
      {title ? (
        <DisplayHeading
          className={cx("max-w-4xl text-display leading-[1.02]", badge ? "mt-3" : "")}
        >
          {title}
        </DisplayHeading>
      ) : null}
      {description ? (
        <p
          className={cx("mt-5 max-w-2xl text-[15px] leading-relaxed md:text-[16px]", MUTED)}
        >
          {description}
        </p>
      ) : null}
      {actions ? (
        <div className="mt-7 flex flex-wrap items-center gap-3">{actions}</div>
      ) : null}
    </header>
  );
}
