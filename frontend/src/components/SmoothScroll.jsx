// ============================================================
// XOLEARN — Lenis Smooth-Scroll Inertia Controller
// frontend/src/components/SmoothScroll.jsx
// ------------------------------------------------------------
// Menyamakan feel inersia scroll halus seperti Sums Lab dengan
// kurva critically-damped (tanpa pantulan/overshoot). Otomatis
// nonaktif saat pengguna mengaktifkan prefers-reduced-motion.
// ============================================================

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { useRouter } from "../context/RouterContext";

export default function SmoothScroll() {
  const { currentPath } = useRouter();
  const lenisRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return undefined;

    const lenis = new Lenis({
      duration: 1.12,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.35,
      syncTouch: false,
    });

    lenisRef.current = lenis;
    document.documentElement.classList.add("lenis", "lenis-smooth");

    let rafId = 0;
    const raf = (time) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
      document.documentElement.classList.remove("lenis", "lenis-smooth");
    };
  }, []);

  // Reset scroll posisi ke puncak setiap ganti rute secara bersih.
  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else if (typeof window !== "undefined") {
      window.scrollTo(0, 0);
    }
  }, [currentPath]);

  return null;
}
