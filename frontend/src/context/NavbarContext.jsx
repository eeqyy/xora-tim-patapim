// ============================================================
// XOLEARN — Navbar Politeness Context
// frontend/src/context/NavbarContext.jsx
// ------------------------------------------------------------
// Mengizinkan halaman (khususnya HomePage) menyembunyikan navbar
// sementara saat momen transisi portal/tirai gelap, atau
// menyesuaikan nada warna navbar menjadi gelap saat melewati
// band gelap — tanpa tabrakan warna di header.
// ============================================================

import React, { createContext, useContext, useState, useCallback, useMemo } from "react";

const NavbarContext = createContext({
  hidden: false,
  tone: "auto",
  setNavbarState: () => {},
  resetNavbarState: () => {},
});

export function NavbarProvider({ children }) {
  const [state, setState] = useState({ hidden: false, tone: "auto" });

  const setNavbarState = useCallback((next) => {
    setState((prev) => {
      const hidden = next.hidden !== undefined ? next.hidden : prev.hidden;
      const tone = next.tone !== undefined ? next.tone : prev.tone;
      if (prev.hidden === hidden && prev.tone === tone) return prev;
      return { hidden, tone };
    });
  }, []);

  const resetNavbarState = useCallback(() => {
    setState((prev) => (prev.hidden === false && prev.tone === "auto" ? prev : { hidden: false, tone: "auto" }));
  }, []);

  const value = useMemo(
    () => ({
      hidden: state.hidden,
      tone: state.tone,
      setNavbarState,
      resetNavbarState,
    }),
    [state.hidden, state.tone, setNavbarState, resetNavbarState]
  );

  return <NavbarContext.Provider value={value}>{children}</NavbarContext.Provider>;
}

export function useNavbarControl() {
  return useContext(NavbarContext);
}
