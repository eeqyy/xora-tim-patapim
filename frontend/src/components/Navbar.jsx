// ============================================================
// XOLEARN — Sticky Header Bar (Editorial System v2)
// frontend/src/components/Navbar.jsx
// ------------------------------------------------------------
// Mobile-first: header 2 tingkat (baris 1 logo + toggle tema,
// baris 2 pemilih konteks Kelas/Siswa). Tautan navigasi pada
// layar < 768px disajikan lewat drawer dari kanan.
// Sudut pil untuk semua elemen interaktif.
// ============================================================

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useDashboardFilter } from "../context/DashboardFilterContext";
import { useRouter, Link } from "../context/RouterContext";
import { useNavbarControl } from "../context/NavbarContext";
import { IconSun, IconMoon, IconChevronDown } from "./Icons";
import { MicroMeta, HAIRLINE, cx } from "./ui";

const ADMIN_MENU = [
  { to: "/admin", label: "Panel Admin", match: (p) => p === "/admin" || p === "/admin/" },
  { to: "/dashboard", label: "Analitik Siswa", match: (p) => p === "/dashboard" },
  { to: "/admin/assessments", label: "Kelola Asesmen", match: (p) => p.startsWith("/admin/assessments") },
  { to: "/admin/users", label: "Pengguna", match: (p) => p.startsWith("/admin/users") },
  { to: "/admin/ai", label: "AI & Model", match: (p) => p.startsWith("/admin/ai") },
  { to: "/admin/system", label: "Sistem", match: (p) => p.startsWith("/admin/system") },
];

const navLinkClass = (active) =>
  cx(
    "relative flex min-h-[40px] items-center gap-2 px-3 text-[13.5px] font-semibold transition-colors",
    active
      ? "text-ink dark:text-ink-dark"
      : "text-muted hover:text-ink dark:text-muted-dark dark:hover:text-ink-dark"
  );

const drawerLinkClass = (active) =>
  cx(
    "mx-3 my-0.5 flex min-h-[48px] items-center rounded-[3px] px-3.5 text-[14px] font-semibold transition-colors",
    active
      ? "bg-cell text-accent dark:bg-cell-dark"
      : "text-ink hover:bg-cell dark:text-ink-dark dark:hover:bg-cell-dark"
  );

const iconButtonClass =
  "inline-flex h-10 w-10 items-center justify-center rounded-[3px] text-muted transition-colors hover:bg-cell hover:text-ink dark:text-muted-dark dark:hover:bg-cell-dark dark:hover:text-ink-dark";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { currentPath } = useRouter();
  const { hidden: navHidden, tone: navTone, resetNavbarState } = useNavbarControl();

  const isAdmin = Array.isArray(user?.roles) && user.roles.includes("ADMIN");

  const [adminOpen, setAdminOpen] = useState(false);
  const adminRef = React.useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const drawerRef = React.useRef(null);
  const hamburgerRef = React.useRef(null);
  const headerRef = React.useRef(null);

  // Publikasikan tinggi <header> aktual sebagai CSS var `--header-h`.
  // SectionHeader (sticky) & BottomNav membacanya agar offset scroll
  // selalu pas — termasuk saat ContextPicker menambah satu baris di
  // /dashboard. ResizeObserver hanya menulis var (tidak memicu layout
  // yang mengubah tinggi header).
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return undefined;
    const apply = () => {
      const h = el.getBoundingClientRect().height;
      if (h > 0) {
        document.documentElement.style.setProperty("--header-h", `${Math.round(h)}px`);
      }
    };
    apply();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", apply);
      return () => window.removeEventListener("resize", apply);
    }
    const ro = new ResizeObserver(apply);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Tutup dropdown & drawer setiap kali berpindah halaman, dan pulihkan navbar.
  useEffect(() => {
    setAdminOpen(false);
    setMenuOpen(false);
    if (currentPath !== "/") {
      resetNavbarState();
    }
  }, [currentPath, resetNavbarState]);

  // Tutup dropdown admin saat klik di luar / Escape.
  useEffect(() => {
    if (!adminOpen) return undefined;
    const handleClickOutside = (e) => {
      if (adminRef.current && !adminRef.current.contains(e.target)) setAdminOpen(false);
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setAdminOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [adminOpen]);

  // Tutup drawer dengan Escape.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  // Saat drawer terbuka: kunci scroll, trap fokus Tab/Shift+Tab, kembalikan fokus.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const drawer = drawerRef.current;
    const focusables = drawer
      ? Array.from(drawer.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'))
      : [];
    if (focusables[0]) focusables[0].focus();

    const handleTrap = (e) => {
      if (e.key !== "Tab" || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleTrap);
    return () => {
      document.removeEventListener("keydown", handleTrap);
      document.body.style.overflow = previousOverflow;
      if (hamburgerRef.current) hamburgerRef.current.focus();
    };
  }, [menuOpen]);

  // Tutup drawer bila melewati breakpoint desktop.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = (e) => {
      if (e.matches) setMenuOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const closeMenu = () => setMenuOpen(false);
  const handleLogout = () => {
    setMenuOpen(false);
    logout();
  };

  const isEffectivelyHidden = navHidden && !menuOpen && !adminOpen && currentPath === "/";
  const isForcedDark = navTone === "dark" && currentPath === "/";
  const isForcedBlue = navTone === "blue" && currentPath === "/";

  return (
    <header
      ref={headerRef}
      data-nav-tone={isForcedBlue ? "blue" : isForcedDark ? "dark" : undefined}
      className={cx(
        "sticky top-0 z-50 border-b transition-[transform,opacity,background-color,border-color,color] duration-500 ease-out will-change-transform",
        isForcedBlue
          ? "border-white/20 bg-brand text-white"
          : isForcedDark
          ? "band-dark border-hairline-dark bg-[#1A1A19]/95 text-[#ECEAE4] backdrop-blur-sm"
          : "border-hairline bg-canvas/95 backdrop-blur-sm dark:border-hairline-dark dark:bg-canvas-dark/95",
        isEffectivelyHidden && "-translate-y-full opacity-0 pointer-events-none"
      )}
    >
      <div className="mx-auto flex min-h-[58px] max-w-[1280px] items-center gap-3 px-5 py-1.5 md:px-8 xl:px-10">
        {/* Logo — XOLEARN | LAB style */}
        <Link
          to="/"
          className="mr-6 flex min-h-[44px] shrink-0 items-center gap-2 font-display text-[15px] font-semibold tracking-[0.02em] text-ink dark:text-ink-dark"
        >
          <span>XOLEARN</span>
          <span className="h-3.5 w-px bg-rule dark:bg-rule-dark" aria-hidden="true" />
          <span className="font-mono text-[12px] font-medium text-muted dark:text-muted-dark">LAB</span>
        </Link>

        {/* Navigasi desktop */}
        <nav className="hidden items-center gap-2 md:flex" aria-label="Navigasi utama">
          <Link to="/" className={navLinkClass(currentPath === "/")}>
            {currentPath === "/" ? (
              <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
            ) : null}
            Beranda
          </Link>

          {isAuthenticated ? (
            <>
              {!isAdmin && (
                <Link to="/dashboard" className={navLinkClass(currentPath === "/dashboard")}>
                  {currentPath === "/dashboard" ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
                  ) : null}
                  Dashboard
                </Link>
              )}
              <Link
                to="/learning-path"
                className={navLinkClass(currentPath === "/learning-path")}
              >
                {currentPath === "/learning-path" ? (
                  <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
                ) : null}
                Learning Path
              </Link>
              <Link to="/assessments" className={navLinkClass(currentPath === "/assessments")}>
                {currentPath === "/assessments" ? (
                  <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
                ) : null}
                Asesmen
              </Link>

              {isAdmin && (
                <div className="relative flex items-center" ref={adminRef}>
                  {/* Tombol ini sengaja dibedakan dari tautan lain: kotak biru
                      penuh. Ikonnya duduk di kotak bersumbu tetap (h-4 w-4)
                      sehingga posisinya tidak bergeser; penanda "geser" cukup
                      zoom halus saat kursor mendekat — tanpa animasi memutar. */}
                  <button
                    type="button"
                    className={cx(
                      "inline-flex min-h-[40px] items-center gap-2 rounded-[3px] bg-brand px-3.5 text-[13px] font-semibold text-white",
                      "transition-colors duration-150 hover:bg-brand-hover",
                      adminOpen && "bg-brand-hover"
                    )}
                    aria-expanded={adminOpen}
                    aria-haspopup="true"
                    onClick={() => setAdminOpen((v) => !v)}
                  >
                    Menu Admin
                    <span
                      className="inline-flex h-4 w-4 shrink-0 items-center justify-center"
                      aria-hidden="true"
                    >
                      <IconChevronDown size={14} />
                    </span>
                  </button>
                  {adminOpen && (
                    <div
                      className={cx(
                        "absolute left-0 top-[calc(100%+6px)] z-50 w-56 overflow-hidden rounded-[3px] border bg-cell p-1.5",
                        "border-hairline dark:border-hairline-dark dark:bg-cell-dark"
                      )}
                      aria-label="Menu admin"
                    >
                      {ADMIN_MENU.map((item) => (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => {
                            setAdminOpen(false);
                            closeMenu();
                          }}
                          className={cx(
                            "block rounded-[2px] px-3 py-2 text-[13px] font-semibold transition-colors",
                            item.match(currentPath)
                              ? "bg-brand text-white"
                              : "text-ink hover:bg-canvas dark:text-ink-dark dark:hover:bg-canvas-dark"
                          )}
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {!isAdmin && (
                <Link
                  to="/progress"
                  className={navLinkClass(
                    currentPath === "/progress" || currentPath === "/history"
                  )}
                >
                  Progres
                </Link>
              )}
              {!isAdmin && (
                <Link to="/profile" className={navLinkClass(currentPath === "/profile")}>
                  Profil
                </Link>
              )}
            </>
          ) : null}
        </nav>

        <div className="flex-1" />

        {/* Akun (desktop) */}
        {isAuthenticated ? (
          <div className="hidden items-center gap-3 md:flex">
            <div className="text-right leading-tight">
              <p className="text-[13px] font-bold text-ink dark:text-ink-dark">{user?.name}</p>
              {Array.isArray(user?.roles) && user.roles.length > 0 && (
                <MicroMeta as="span">{user.roles[0]}</MicroMeta>
              )}
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className={cx(
                "inline-flex min-h-[40px] items-center rounded-[3px] border px-3.5 text-[13px] font-semibold transition-colors",
                "border-hairline text-ink hover:border-ink hover:bg-cell",
                "dark:border-hairline-dark dark:text-ink-dark dark:hover:border-ink-dark dark:hover:bg-cell-dark"
              )}
            >
              Keluar
            </button>
          </div>
        ) : (
          <div className="hidden items-center gap-4 md:flex">
            <Link to="/login" className={navLinkClass(currentPath === "/login")}>
              Masuk
            </Link>
            <Link
              to="/register"
              className="group inline-flex min-h-[40px] items-center gap-1.5 px-2 text-[13.5px] font-semibold text-accent transition-colors hover:text-accent-hover"
            >
              <span>Mulai sekarang</span>
              <span className="transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true">→</span>
            </Link>
          </div>
        )}

        {/* Toggle tema */}
        <button
          type="button"
          role="switch"
          aria-checked={isDark}
          onClick={toggleTheme}
          aria-label={isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
          title={isDark ? "Mode terang" : "Mode gelap"}
          className={iconButtonClass}
        >
          {isDark ? <IconSun size={18} /> : <IconMoon size={18} />}
        </button>

        {/* Hamburger (mobile) */}
        <button
          type="button"
          ref={hamburgerRef}
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
          aria-expanded={menuOpen}
          aria-controls="nav-links"
          className={cx(iconButtonClass, "text-ink dark:text-ink-dark md:hidden")}
        >
          <span className="relative block h-3.5 w-5" aria-hidden="true">
            <span
              className={cx(
                "absolute left-0 top-0 block h-0.5 w-5 rounded-full bg-current transition-transform",
                menuOpen && "translate-y-[7px] rotate-45"
              )}
            />
            <span
              className={cx(
                "absolute left-0 top-1.5 block h-0.5 w-5 rounded-full bg-current transition-opacity",
                menuOpen && "opacity-0"
              )}
            />
            <span
              className={cx(
                "absolute bottom-0 left-0 block h-0.5 w-5 rounded-full bg-current transition-transform",
                menuOpen && "-translate-y-[7px] -rotate-45"
              )}
            />
          </span>
        </button>
      </div>

      {/* Baris 2: context picker (Kelas / Siswa) */}
      {currentPath === "/dashboard" && isAuthenticated ? <ContextPicker /> : null}

      {/* Overlay + Drawer mobile.
          Di-portal ke <body> karena `backdrop-blur` pada <header> membuat
          header menjadi containing block untuk elemen `fixed`, sehingga
          drawer akan terpotong setinggi header bila tetap di dalamnya. */}
      {createPortal(
        <>
          <div
            className={cx(
              "fixed inset-0 z-[55] bg-canvas-dark/60 transition-opacity md:hidden",
              menuOpen ? "opacity-100" : "pointer-events-none opacity-0"
            )}
            onClick={closeMenu}
            aria-hidden="true"
          />

          <nav
            id="nav-links"
            ref={drawerRef}
            aria-hidden={!menuOpen}
            inert={!menuOpen ? "" : undefined}
            className={cx(
              "fixed inset-y-0 right-0 z-[60] flex w-[min(340px,86%)] flex-col border-l",
              "border-hairline bg-canvas transition-transform duration-200 md:hidden",
              "dark:border-hairline-dark dark:bg-canvas-dark",
              menuOpen ? "translate-x-0" : "translate-x-full"
            )}
            aria-label="Navigasi"
          >
        <div className="flex min-h-[68px] shrink-0 items-center justify-between px-5">
          <div className="flex items-center gap-2">
            <img
              src="/logo-mark.png"
              alt=""
              aria-hidden="true"
              className="logo-mark h-6 w-6 shrink-0 object-contain dark:hidden"
            />
            <img
              src="/logo-mark-light.png"
              alt=""
              aria-hidden="true"
              className="logo-mark hidden h-6 w-6 shrink-0 object-contain dark:block"
            />
            <MicroMeta>Menu Xolearn</MicroMeta>
          </div>
          <button
            type="button"
            onClick={closeMenu}
            className="-mr-2 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-3 text-[13px] font-semibold text-accent hover:bg-cell dark:hover:bg-cell-dark"
          >
            Tutup
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pb-4" data-lenis-prevent>
          <Link to="/" onClick={closeMenu} className={drawerLinkClass(currentPath === "/")}>
            Beranda
          </Link>

          {isAuthenticated ? (
            <>
              {!isAdmin && (
                <Link
                  to="/dashboard"
                  onClick={closeMenu}
                  className={drawerLinkClass(currentPath === "/dashboard")}
                >
                  Dashboard
                </Link>
              )}
              <Link
                to="/learning-path"
                onClick={closeMenu}
                className={drawerLinkClass(currentPath === "/learning-path")}
              >
                Learning Path
              </Link>
              <Link
                to="/assessments"
                onClick={closeMenu}
                className={drawerLinkClass(currentPath === "/assessments")}
              >
                Asesmen
              </Link>

              {isAdmin && (
                <>
                  <div className="mt-3 px-5 pb-1 pt-2">
                    <MicroMeta>MENU ADMIN</MicroMeta>
                  </div>
                  {ADMIN_MENU.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={closeMenu}
                      className={drawerLinkClass(item.match(currentPath))}
                    >
                      {item.label}
                    </Link>
                  ))}
                </>
              )}

              {!isAdmin && (
                <>
                  <Link
                    to="/progress"
                    onClick={closeMenu}
                    className={drawerLinkClass(
                      currentPath === "/progress" || currentPath === "/history"
                    )}
                  >
                    Progres Belajar
                  </Link>
                  <Link
                    to="/profile"
                    onClick={closeMenu}
                    className={drawerLinkClass(currentPath === "/profile")}
                  >
                    Profil Saya
                  </Link>
                </>
              )}
            </>
          ) : (
            <>
              <Link
                to="/login"
                onClick={closeMenu}
                className={drawerLinkClass(currentPath === "/login")}
              >
                Masuk
              </Link>
              <Link
                to="/register"
                onClick={closeMenu}
                className={drawerLinkClass(currentPath === "/register")}
              >
                Daftar
              </Link>
            </>
          )}
        </div>

        {isAuthenticated ? (
          <div className={cx("border-t p-4", HAIRLINE)}>
            <p className="px-1 text-sm font-bold text-ink dark:text-ink-dark">{user?.name}</p>
            {Array.isArray(user?.roles) && user.roles.length > 0 && (
              <MicroMeta className="px-1">{user.roles[0]}</MicroMeta>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="mt-4 inline-flex min-h-[46px] w-full items-center justify-center rounded-[3px] bg-brand px-5 text-[14px] font-semibold text-white transition-colors hover:bg-brand-hover"
            >
              Keluar
            </button>
          </div>
        ) : null}
          </nav>
        </>,
        document.body
      )}
    </header>
  );
}

/* ------------------------------------------------------------
   ContextPicker — pemilih Kelas (subject) & Siswa (learner)
   ------------------------------------------------------------ */
function ContextPicker() {
  const { user } = useAuth();
  const {
    isAdmin,
    subjects,
    learners,
    selectedSubject,
    setSelectedSubject,
    selectedLearnerId,
    setSelectedLearnerId,
  } = useDashboardFilter();

  const selectClass =
    "min-h-[42px] min-w-0 flex-1 truncate bg-transparent pr-6 text-sm font-semibold text-ink focus:outline-none dark:text-ink-dark";
  const labelClass = cx(
    "relative flex min-h-[44px] min-w-0 flex-1 items-center gap-3 rounded-[3px] border bg-cell px-3.5 dark:bg-cell-dark",
    "border-hairline focus-within:border-accent focus-within:outline-2 focus-within:outline-accent focus-within:outline-offset-2 dark:border-hairline-dark"
  );

  return (
    <div className={cx("border-t", HAIRLINE)}>
      <div className="mx-auto flex max-w-[1280px] flex-col gap-2.5 px-5 py-2.5 md:flex-row md:px-8 xl:px-10">
        <label className={labelClass}>
          <MicroMeta className="whitespace-nowrap">Kelas</MicroMeta>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className={selectClass}
          >
            <option value="">Semua Kelas</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <span
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted dark:text-muted-dark"
            aria-hidden="true"
          >
            <IconChevronDown size={14} />
          </span>
        </label>

        <label className={labelClass}>
          <MicroMeta className="whitespace-nowrap">Siswa</MicroMeta>
          {isAdmin ? (
            <>
              <select
                value={selectedLearnerId}
                onChange={(e) => setSelectedLearnerId(e.target.value)}
                disabled={learners.length === 0}
                className={cx(selectClass, learners.length === 0 && "opacity-60")}
              >
                {learners.length === 0 ? (
                  <option value="">Tidak ada siswa</option>
                ) : (
                  learners.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))
                )}
              </select>
              <span
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted dark:text-muted-dark"
                aria-hidden="true"
              >
                <IconChevronDown size={14} />
              </span>
            </>
          ) : (
            <span className="flex-1 truncate text-sm font-semibold text-ink dark:text-ink-dark">
              {user?.name || "Diri sendiri"}
            </span>
          )}
        </label>
      </div>
    </div>
  );
}
