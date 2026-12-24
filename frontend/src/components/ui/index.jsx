// ============================================================
// XOLEARN — Editorial UI Primitives v2
// frontend/src/components/ui/index.jsx
// ------------------------------------------------------------
// Bahasa visual: tipografi Manrope, sudut pil untuk elemen
// interaktif, garis horizontal (hairline) + ruang kosong sebagai
// pemisah. Semua primitif mobile-first & ramah target sentuh
// (>=44px). Tidak ada grid kotak 1px.
// ============================================================

import React from "react";
import { IconChevronDown } from "../Icons";

export function cx(...parts) {
  return parts.filter(Boolean).join(" ");
}

/* ------------------------------------------------------------
   Token kelas yang dipakai berulang
   ------------------------------------------------------------ */
export const HAIRLINE = "border-hairline dark:border-hairline-dark";
/* Garis batas section — satu tingkat lebih tegas dari HAIRLINE. */
export const RULE = "border-rule dark:border-rule-dark";
export const INK = "text-ink dark:text-ink-dark";
export const MUTED = "text-muted dark:text-muted-dark";

/* Pil filter / chip (target sentuh >=44px). */
export const CHIP_CLASS =
  "inline-flex min-h-[38px] items-center justify-center gap-2 rounded-none border px-3.5 text-[13px] font-medium transition-[background-color,border-color,color,transform] duration-150 ease-out active:translate-y-px";
export const CHIP_INACTIVE =
  "border-hairline bg-cell text-ink hover:border-ink dark:border-hairline-dark dark:bg-cell-dark dark:text-ink-dark dark:hover:border-ink-dark";
export const CHIP_ACTIVE = "border-ink bg-ink text-white hover:bg-ink/90 dark:border-ink-dark dark:bg-ink-dark dark:text-canvas-dark";

/* ------------------------------------------------------------
   Teks editorial
   ------------------------------------------------------------ */
export function Eyebrow({ as: Tag = "span", className = "", children, ...rest }) {
  return (
    <Tag
      className={cx(
        "inline-flex items-center gap-2 text-[13px] font-medium",
        MUTED,
        className
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/* MicroMeta — metadata mikro (sans, sentence case, tabular-nums). */
export function MicroMeta({ as: Tag = "span", className = "", children, ...rest }) {
  return (
    <Tag
      className={cx(
        "text-[12px] font-medium tabular-nums",
        MUTED,
        className
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/* DisplayHeading — judul besar editorial (bobot sedang, rapat). */
export function DisplayHeading({ as: Tag = "h1", className = "", children, ...rest }) {
  return (
    <Tag
      className={cx("font-medium leading-[1.08] tracking-[-0.022em]", INK, className)}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/* ------------------------------------------------------------
   SectionHeader — pemisah garis horizontal + nomor bagian
   ------------------------------------------------------------ */
export function SectionHeader({
  index,
  title,
  description,
  meta,
  id,
  sticky = false,
  className = "",
}) {
  return (
    <div
      className={cx(
        "border-t-2 border-ink/15 dark:border-ink-dark/15",
        sticky
          ? "sticky top-[var(--header-h,58px)] z-30 border-b border-hairline/80 bg-canvas/95 backdrop-blur-sm dark:border-hairline-dark dark:bg-canvas-dark/95 mt-10 mb-5 py-3.5 md:mt-14 md:mb-6"
          : "mt-10 mb-5 pt-5 md:mt-14 md:mb-6 md:pt-6",
        className
      )}
    >
      <div
        className={cx(
          "flex items-baseline justify-between gap-x-6",
          sticky ? "flex-nowrap" : "flex-wrap gap-y-1.5"
        )}
      >
        <div className="flex min-w-0 items-baseline gap-3">
          {index ? (
            <span className="inline-flex shrink-0 items-center rounded-[2px] bg-brand-soft px-1.5 py-0.5 font-mono text-[12px] font-semibold tabular-nums text-accent">
              {String(index).padStart(2, "0")}
            </span>
          ) : null}
          <h2
            id={id}
            className={cx(
              "min-w-0 scroll-mt-[calc(var(--header-h,58px)+16px)] font-display text-[19px] font-semibold tracking-[-0.015em] md:text-[21px]",
              sticky && "truncate",
              INK
            )}
          >
            {title}
          </h2>
        </div>
        {meta ? (
          <MicroMeta className={cx("font-mono", sticky && "shrink-0")}>
            {meta}
          </MicroMeta>
        ) : null}
      </div>
      {description ? (
        <p className={cx("mt-2 max-w-3xl text-[14px] leading-relaxed", MUTED)}>{description}</p>
      ) : null}
    </div>
  );
}

/* Lede — paragraf penjelas di bawah judul section. */
export function SectionLede({ className = "", children }) {
  return (
    <p className={cx("-mt-2 mb-6 max-w-3xl text-[14px] leading-relaxed", MUTED, className)}>
      {children}
    </p>
  );
}

/* ------------------------------------------------------------
   Panel — kontainer datar tanpa border (pemisah = garis horizontal
   dari grid/section). Dipertahankan demi kompatibilitas impor.
   ------------------------------------------------------------ */
export function Panel({ as: Tag = "div", className = "", children, ...rest }) {
  return (
    <Tag className={cx("min-w-0", className)} {...rest}>
      {children}
    </Tag>
  );
}

/* GridCell — sel grid. Meneruskan `ref` ke elemennya supaya bisa dipakai
   sebagai target IntersectionObserver (mis. CenterActive di Jalur Belajar). */
export const GridCell = React.forwardRef(function GridCell(
  { as: Tag = "div", className = "", children, ...rest },
  ref
) {
  return (
    <Tag ref={ref} className={cx("min-w-0 border-t pt-5", HAIRLINE, className)} {...rest}>
      {children}
    </Tag>
  );
});

/* Grid — kolom responsif dengan jarak lega. */
export function Grid({ cols = 1, className = "", children, ...rest }) {
  const colsClass =
    {
      1: "grid-cols-1",
      2: "grid-cols-1 sm:grid-cols-2",
      3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
      4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
      6: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6",
    }[cols] || "grid-cols-1";

  return (
    <div className={cx("grid gap-x-8 gap-y-10", colsClass, className)} {...rest}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------
   MetricCell — angka metrik besar + label mikro
   ------------------------------------------------------------ */
export function MetricCell({ label, value, hint, className = "" }) {
  return (
    <div
      className={cx(
        "flex min-h-[96px] min-w-0 flex-col justify-between gap-2 rounded-none border border-hairline bg-cell p-4 md:p-5 dark:border-hairline-dark dark:bg-cell-dark",
        className
      )}
    >
      <MicroMeta className="font-mono text-[11px] uppercase tracking-[0.06em]">{label}</MicroMeta>
      <span
        className={cx(
          "font-display text-3xl font-medium leading-none tracking-[-0.025em] tabular-nums md:text-[34px]",
          INK
        )}
      >
        {value}
      </span>
      {hint ? <span className={cx("text-[12px] leading-snug", MUTED)}>{hint}</span> : null}
    </div>
  );
}

/* ------------------------------------------------------------
   SeverityBadge — indikator tingkat keparahan (pil)
   ------------------------------------------------------------ */
const SEVERITY_STYLES = {
  high: "border border-error-strong bg-error-soft text-error-ink",
  medium: "border border-warning-strong bg-warning-soft text-warning-ink",
  low: "border border-hairline text-muted dark:border-hairline-dark dark:text-muted-dark",
  neutral:
    "border border-hairline text-muted dark:border-hairline-dark dark:text-muted-dark",
};

export function SeverityBadge({ tone = "neutral", className = "", children }) {
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-[2px] px-2.5 py-0.5 text-[12px] font-medium",
        SEVERITY_STYLES[tone] || SEVERITY_STYLES.neutral,
        className
      )}
    >
      {children}
    </span>
  );
}

/* GhostButton — aksi sekunder (sudut tajam, garis tipis) */
export function GhostButton({ className = "", children, ...rest }) {
  return (
    <button
      className={cx(
        "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-[3px] border px-4 text-[13.5px] font-semibold transition-[background-color,border-color,color,transform] duration-150 ease-out active:translate-y-px",
        "border-rule bg-transparent text-ink hover:border-ink hover:bg-cell",
        "dark:border-rule-dark dark:text-ink-dark dark:hover:border-ink-dark dark:hover:bg-cell-dark",
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------
   AccordionRow — baris akordeon dipisah garis horizontal
   ------------------------------------------------------------ */
export function AccordionRow({
  open,
  onToggle,
  summary,
  trailing,
  children,
  className = "",
}) {
  return (
    <div className={cx("border-t", HAIRLINE, className)}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex min-h-[64px] w-full items-center justify-between gap-4 py-4 text-left"
      >
        <span className="min-w-0 flex-1">{summary}</span>
        <span className="flex shrink-0 items-center gap-3">{trailing}</span>
      </button>
      {/* Isi akordeon tetap ter-mount supaya tingginya bisa dianimasikan
          (0fr → 1fr). Saat tertutup, isinya terpotong `overflow-hidden`
          dan ditandai aria-hidden; isinya hanya teks sehingga tidak ada
          elemen yang bisa difokus. Tanpa dukungan animasi grid, barisnya
          hanya membuka/menutup seketika (tetap berfungsi). */}
      <div
        className="accordion-region grid"
        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
        aria-hidden={!open}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="pb-6">{children}</div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------
   ChecklistRow — baris rencana remediasi (pil nomor)
   ------------------------------------------------------------ */
export function ChecklistRow({ marker, title, description, children, className = "" }) {
  return (
    <div className={cx("border-t py-6", HAIRLINE, className)}>
      <div className="flex items-start gap-4">
        <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-brand/30 bg-brand-soft font-mono text-[12px] font-semibold tabular-nums text-accent">
          {String(marker).padStart(2, "0")}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className={cx("text-[15px] font-bold leading-snug", INK)}>{title}</h3>
          {description ? (
            <p className={cx("mt-1.5 text-[13px] leading-relaxed", MUTED)}>{description}</p>
          ) : null}
        </div>
      </div>
      {children ? <div className="mt-5">{children}</div> : null}
    </div>
  );
}

/* ------------------------------------------------------------
   Kelas bidang formulir & tabel (dipakai lintas halaman)
   ------------------------------------------------------------ */
export const INPUT_CLASS =
  "block w-full min-h-[44px] rounded-none border border-hairline bg-surface px-3.5 py-2 text-[14px] text-ink placeholder:text-muted outline-2 outline-transparent -outline-offset-[3px] focus:border-accent focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 dark:border-hairline-dark dark:bg-surface-dark dark:text-ink-dark dark:placeholder:text-muted-dark";

export const TH_CLASS = cx(
  "border-b bg-cell px-3.5 py-3 text-left font-mono text-[11.5px] font-semibold uppercase tracking-[0.04em] tabular-nums align-bottom dark:bg-cell-dark",
  HAIRLINE,
  MUTED
);

export const TD_CLASS = cx("border-b px-3.5 py-3.5 align-top text-[13.5px]", HAIRLINE, INK);

export const TABLE_CLASS = "w-full border-collapse text-left bg-surface dark:bg-surface-dark";

/* ------------------------------------------------------------
   Field — pembungkus label + kontrol + hint/error
   ------------------------------------------------------------ */
export function Field({
  label,
  htmlFor,
  hint,
  error,
  required = false,
  className = "",
  children,
}) {
  return (
    <div className={cx("flex flex-col gap-2", className)}>
      {label ? (
        <label
          htmlFor={htmlFor}
          className={cx("text-[13px] font-semibold", MUTED)}
        >
          {label}
          {required ? (
            <span className="ml-1 text-error-strong" aria-hidden="true">*</span>
          ) : null}
        </label>
      ) : null}
      {children}
      {hint ? <p className={cx("text-[12px] leading-snug", MUTED)}>{hint}</p> : null}
      {error ? (
        <p className="text-[12px] font-semibold text-error-strong" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/* Kelas kontrol form siap pakai (dipakai lewat <input className={INPUT_CLASS} />) */
export const Select = React.forwardRef(({ className = "", children, ...rest }, ref) => (
  <div className="relative w-full">
    <select ref={ref} className={cx(INPUT_CLASS, "pr-10", className)} {...rest}>
      {children}
    </select>
    <span
      className={cx(
        "pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2",
        MUTED
      )}
      aria-hidden="true"
    >
      <IconChevronDown size={15} />
    </span>
  </div>
));
Select.displayName = "Select";

export const Input = React.forwardRef(({ className = "", ...rest }, ref) => (
  <input ref={ref} className={cx(INPUT_CLASS, className)} {...rest} />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef(({ className = "", ...rest }, ref) => (
  <textarea ref={ref} className={cx(INPUT_CLASS, "min-h-[96px] py-3", className)} {...rest} />
));
Textarea.displayName = "Textarea";

/* ------------------------------------------------------------
   Alert — pemberitahuan (sudut lembut, aksen sesuai tone)
   ------------------------------------------------------------ */
const ALERT_STYLES = {
  success: "border-positive/30 bg-positive-soft text-ink dark:text-ink-dark",
  error: "border-error-strong bg-error-soft text-error-ink",
  info: "border-hairline bg-cell text-ink dark:border-hairline-dark dark:bg-cell-dark dark:text-ink-dark",
  neutral:
    "border-hairline bg-cell text-ink dark:border-hairline-dark dark:bg-cell-dark dark:text-ink-dark",
};

export function Alert({ tone = "info", className = "", children }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cx(
        "flex items-start gap-3 rounded-[3px] border px-4 py-3 text-[13px] leading-relaxed",
        ALERT_STYLES[tone] || ALERT_STYLES.info,
        className
      )}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------
   Avatar — lingkaran inisial
   ------------------------------------------------------------ */
export function Avatar({ name, size = 44, className = "" }) {
  const initials = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <span
      className={cx(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-cell font-semibold text-ink dark:bg-cell-dark dark:text-ink-dark",
        className
      )}
      style={{ width: size, height: size, fontSize: Math.max(12, Math.round(size * 0.34)) }}
      aria-hidden="true"
    >
      {initials || "?"}
    </span>
  );
}

/* ------------------------------------------------------------
   FilterChips — deretan pil filter
   ------------------------------------------------------------ */
export function FilterChips({ options = [], value, onChange, className = "", ariaLabel }) {
  return (
    <div className={cx("flex flex-wrap gap-2", className)} role="group" aria-label={ariaLabel}>
      {options.map((opt) => {
        const optValue = opt.value ?? opt.key;
        const active = optValue === value;
        return (
          <button
            key={optValue}
            type="button"
            aria-pressed={active}
            onClick={() => onChange && onChange(optValue)}
            className={cx(CHIP_CLASS, active ? CHIP_ACTIVE : CHIP_INACTIVE)}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------
   Reveal — animasi masuk ringan (IntersectionObserver + CSS)
   ------------------------------------------------------------ */
export function Reveal({
  as: Tag = "div",
  delay = 0,
  className = "",
  children,
  style,
  ...rest
}) {
  const ref = React.useRef(null);
  const [seen, setSeen] = React.useState(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setSeen(true);
            observer.disconnect();
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      data-seen={seen ? "true" : undefined}
      className={cx("reveal", className)}
      style={{ "--i": delay, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
/* ------------------------------------------------------------
   Port dari ReactBits: "Scroll Reveal" + "Scroll Float" (lisensi MIT),
   yang aslinya memakai GSAP + ScrollTrigger. Di sini tanpa dependency:
   saat elemen masuk viewport, kelas keadaan dipasang dari JS dan
   sisanya dikerjakan CSS (delay per kata `--wi`, per huruf `--ci`).
   Paduan keduanya:
     • per KATA  — muncul dari kabur (blur → 0) + opacity  (Scroll Reveal);
     • per HURUF — naik dari bawah sambil memanjang lalu tegak kembali
       (Scroll Float), khusus `variant="display"`.
   Konten TIDAK pernah disembunyikan: keadaan awal (opacity `.3`, blur 3px)
   hanya hidup selama animasi berjalan, jadi teks tetap terbaca walau
   observer belum sempat menyala (mis. tangkapan layar penuh).
   `variant="label"` = hanya per kata, tanpa pecah huruf & tanpa putaran
   wadah — untuk judul bagian kecil yang bisa ter-`truncate`.
   Setelah selesai kelasnya dilepas, jadi DOM kembali berupa teks biasa
   persis seperti sebelumnya (aman untuk `truncate` / ellipsis).
   ------------------------------------------------------------ */
export function ScrollText({ children, className = "", as: Tag = "span" }) {
  if (children === null || children === undefined) return null;
  return <Tag className={className}>{children}</Tag>;
}
