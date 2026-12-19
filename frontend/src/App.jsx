// ============================================================
// XOLEARN — Main Application Entry Point
// frontend/src/App.jsx
// ============================================================

import { MotionConfig } from "framer-motion";
import { TransitionProvider } from "./context/TransitionContext";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./context/ToastContext";
import { DialogProvider } from "./context/DialogContext";
import { AuthProvider } from "./context/AuthContext";
import { DashboardFilterProvider } from "./context/DashboardFilterContext";
import { NavbarProvider } from "./context/NavbarContext";
import { RouterProvider, useRouter, ProtectedRoute, AdminRoute, Link } from "./context/RouterContext";
import SmoothScroll from "./components/SmoothScroll";
import Navbar from "./components/Navbar";
import BottomNav from "./components/BottomNav";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ProfilePage from "./pages/ProfilePage";
import LearningPathPage from "./pages/LearningPathPage";
import AssessmentListPage from "./pages/AssessmentListPage";
import AssessmentPage from "./pages/AssessmentPage";
import AssessmentResultPage from "./pages/AssessmentResultPage";
import AdminAssessmentsPage from "./pages/AdminAssessmentsPage";
import AdminAssessmentEditorPage from "./pages/AdminAssessmentEditorPage";
import AdminHomePage from "./pages/AdminHomePage";
import AdminUsersPage from "./pages/AdminUsersPage";
import AdminSystemPage from "./pages/AdminSystemPage";
import AdminAiSettingsPage from "./pages/AdminAiSettingsPage";
import DashboardPage from "./pages/DashboardPage";
import ProgressPage from "./pages/ProgressPage";
import NotFoundPage from "./pages/NotFoundPage";

function AppContent() {
  const { currentPath } = useRouter();

  let pageContent;

  if (currentPath === "/") {
    pageContent = <HomePage />;
  } else if (currentPath === "/login") {
    pageContent = <LoginPage />;
  } else if (currentPath === "/register") {
    pageContent = <RegisterPage />;
  } else if (currentPath === "/profile") {
    pageContent = (
      <ProtectedRoute>
        <ProfilePage />
      </ProtectedRoute>
    );
  } else if (currentPath === "/dashboard") {
    pageContent = (
      <ProtectedRoute>
        <DashboardPage />
      </ProtectedRoute>
    );
  } else if (currentPath === "/progress" || currentPath === "/history") {
    pageContent = (
      <ProtectedRoute>
        <ProgressPage />
      </ProtectedRoute>
    );
  } else if (currentPath === "/learning-path") {
    pageContent = (
      <ProtectedRoute>
        <LearningPathPage />
      </ProtectedRoute>
    );
  } else if (currentPath === "/assessments") {
    pageContent = (
      <ProtectedRoute>
        <AssessmentListPage />
      </ProtectedRoute>
    );
  } else if (currentPath.startsWith("/assessments/result/") || currentPath.startsWith("/assessments/results/")) {
    const attemptId = currentPath.replace(/^\/assessments\/results?\//, "");
    pageContent = (
      <ProtectedRoute>
        <AssessmentResultPage attemptId={attemptId} />
      </ProtectedRoute>
    );
  } else if (currentPath.startsWith("/attempts/")) {
    const attemptId = currentPath.replace("/attempts/", "");
    pageContent = (
      <ProtectedRoute>
        <AssessmentResultPage attemptId={attemptId} />
      </ProtectedRoute>
    );
  } else if (currentPath.startsWith("/verification/")) {
    const diagnosticId = currentPath.replace("/verification/", "");
    pageContent = (
      <ProtectedRoute>
        <AssessmentPage diagnosticId={diagnosticId} isVerification={true} />
      </ProtectedRoute>
    );
  } else if (currentPath.startsWith("/practice/")) {
    const actionId = currentPath.replace("/practice/", "");
    pageContent = (
      <ProtectedRoute>
        <AssessmentPage actionId={actionId} isPractice={true} />
      </ProtectedRoute>
    );
  } else if (currentPath.startsWith("/reassess/")) {
    const assessmentId = currentPath.replace("/reassess/", "");
    pageContent = (
      <ProtectedRoute>
        <AssessmentPage assessmentId={assessmentId} isReassessment={true} />
      </ProtectedRoute>
    );
  } else if (currentPath.startsWith("/assessments/")) {
    const assessmentId = currentPath.replace("/assessments/", "");
    pageContent = (
      <ProtectedRoute>
        <AssessmentPage assessmentId={assessmentId} />
      </ProtectedRoute>
    );
  } else if (currentPath === "/admin" || currentPath === "/admin/") {
    pageContent = (
      <AdminRoute>
        <AdminHomePage />
      </AdminRoute>
    );
  } else if (currentPath === "/admin/users") {
    pageContent = (
      <AdminRoute>
        <AdminUsersPage />
      </AdminRoute>
    );
  } else if (currentPath === "/admin/system") {
    pageContent = (
      <AdminRoute>
        <AdminSystemPage />
      </AdminRoute>
    );
  } else if (currentPath === "/admin/ai") {
    pageContent = (
      <AdminRoute>
        <AdminAiSettingsPage />
      </AdminRoute>
    );
  } else if (currentPath === "/admin/assessments") {
    pageContent = (
      <AdminRoute>
        <AdminAssessmentsPage />
      </AdminRoute>
    );
  } else if (currentPath.startsWith("/admin/assessments/")) {
    const assessmentId = currentPath.replace("/admin/assessments/", "");
    pageContent = (
      <AdminRoute>
        <AdminAssessmentEditorPage assessmentId={assessmentId} />
      </AdminRoute>
    );
  } else {
    pageContent = <NotFoundPage />;
  }

  const isSessionRoute =
    currentPath.startsWith("/verification/") ||
    currentPath.startsWith("/practice/") ||
    currentPath.startsWith("/reassess/") ||
    (/^\/assessments\/[^/]+/.test(currentPath) && !currentPath.startsWith("/assessments/result"));

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink dark:bg-canvas-dark dark:text-ink-dark transition-colors duration-200">
      <a href="#main-content" className="skip-link">
        Lompat ke konten utama
      </a>
      <Navbar />
      <main
        id="main-content"
        className={
          isSessionRoute
            ? "flex-1 pb-12"
            : "flex-1 pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0"
        }
      >
        {pageContent}
      </main>
      {!isSessionRoute && (
        <footer className="band-dark border-t border-hairline-dark">
          <div className="mx-auto max-w-[1280px] px-5 py-12 md:px-8 xl:px-10">
            <div className="grid grid-cols-1 gap-8 border-b border-hairline-dark pb-10 md:grid-cols-[1.4fr_1fr_1fr]">
              <div className="flex flex-col gap-3">
                <Link
                  to="/"
                  className="inline-flex items-center gap-2.5 text-[16px] font-semibold tracking-[-0.02em] text-ink-dark"
                >
                  <span className="inline-block h-2.5 w-2.5 bg-brand" aria-hidden="true" />
                  <span>Xolearn</span>
                </Link>
                <p className="max-w-sm text-[14px] leading-relaxed text-muted-dark">
                  Asesmen diagnostik berbasis bukti. Setiap jawaban ditelusuri sampai konsep prasyarat yang menjadi akar kendala belajar.
                </p>
              </div>
              <div className="flex flex-col gap-2.5 text-[14px]">
                <span className="font-mono text-[12px] text-muted-dark">Navigasi</span>
                <Link to="/" className="text-ink-dark/85 transition-colors hover:text-ink-dark">
                  Beranda
                </Link>
                <Link to="/learning-path" className="text-ink-dark/85 transition-colors hover:text-ink-dark">
                  Learning Path
                </Link>
                <Link to="/assessments" className="text-ink-dark/85 transition-colors hover:text-ink-dark">
                  Asesmen
                </Link>
                <Link to="/progress" className="text-ink-dark/85 transition-colors hover:text-ink-dark">
                  Progres Belajar
                </Link>
              </div>
              <div className="flex flex-col gap-2.5 text-[14px]">
                <span className="font-mono text-[12px] text-muted-dark">Akses</span>
                <Link to="/dashboard" className="text-ink-dark/85 transition-colors hover:text-ink-dark">
                  Dashboard Analitik
                </Link>
                <Link to="/login" className="text-ink-dark/85 transition-colors hover:text-ink-dark">
                  Masuk
                </Link>
                <Link to="/register" className="text-ink-dark/85 transition-colors hover:text-ink-dark">
                  Buat Akun
                </Link>
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-2 text-[12px] text-muted-dark sm:flex-row sm:items-center sm:justify-between">
              <span className="font-mono">Xolearn · Evidence-Based Learning Diagnostic</span>
              <span className="font-mono">Setiap jawaban adalah bukti penguasaan konsep.</span>
            </div>
          </div>
        </footer>
      )}
      <BottomNav />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <TransitionProvider>
        <ThemeProvider>
          <ToastProvider>
            <DialogProvider>
              <AuthProvider>
                <RouterProvider>
                  <NavbarProvider>
                    <DashboardFilterProvider>
                      <SmoothScroll />
                      <AppContent />
                    </DashboardFilterProvider>
                  </NavbarProvider>
                </RouterProvider>
              </AuthProvider>
            </DialogProvider>
          </ToastProvider>
        </ThemeProvider>
      </TransitionProvider>
    </MotionConfig>
  );
}