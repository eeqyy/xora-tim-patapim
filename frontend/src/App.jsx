// ============================================================
// XOLEARN — Main Application Entry Point
// frontend/src/App.jsx
// ============================================================

import { TransitionProvider } from "./context/TransitionContext";
import { ThemeProvider } from "./context/ThemeContext";
import { ToastProvider } from "./context/ToastContext";
import { DialogProvider } from "./context/DialogContext";
import { AuthProvider } from "./context/AuthContext";
import { DashboardFilterProvider } from "./context/DashboardFilterContext";
import { RouterProvider, useRouter, ProtectedRoute, AdminRoute, Link } from "./context/RouterContext";
import Navbar from "./components/Navbar";
import BottomNav from "./components/BottomNav";
import GradualBlur from "./components/GradualBlur";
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
    <div className="flex min-h-dvh flex-col bg-canvas text-ink dark:bg-canvas-dark dark:text-ink-dark transition-colors duration-300">
      <a href="#main-content" className="skip-link">
        Lompat ke konten utama
      </a>
      <Navbar />
      <main
        id="main-content"
        className={
          isSessionRoute
            ? "flex-1 pb-12"
            : "flex-1 pb-[calc(7.5rem+env(safe-area-inset-bottom))] md:pb-[7.5rem]"
        }
      >
        {pageContent}
      </main>
      {!isSessionRoute && (
        <footer className="border-t border-hairline dark:border-hairline-dark">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-4 px-5 py-8 text-[13px] text-muted dark:text-muted-dark sm:flex-row sm:items-center sm:justify-between md:px-8 xl:max-w-[1340px] xl:px-10 2xl:max-w-[1480px]">
            <div className="flex items-center gap-2.5">
              <span className="font-bold text-ink dark:text-ink-dark">Xolearn</span>
              <span>Platform asesmen diagnostik berbasis bukti.</span>
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <Link to="/" className="hover:text-ink dark:hover:text-ink-dark">
                Beranda
              </Link>
              <Link to="/learning-path" className="hover:text-ink dark:hover:text-ink-dark">
                Learning Path
              </Link>
              <Link to="/assessments" className="hover:text-ink dark:hover:text-ink-dark">
                Asesmen
              </Link>
            </div>
          </div>
        </footer>
      )}
      <BottomNav />
      {!isSessionRoute && (
        <GradualBlur
          position="bottom"
          height="7.5rem"
          strength={2}
          divCount={5}
          curve="bezier"
          exponential
          zIndex={30}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <TransitionProvider>
      <ThemeProvider>
        <ToastProvider>
          <DialogProvider>
            <AuthProvider>
              <RouterProvider>
                <DashboardFilterProvider>
                  <AppContent />
                </DashboardFilterProvider>
              </RouterProvider>
            </AuthProvider>
          </DialogProvider>
        </ToastProvider>
      </ThemeProvider>
    </TransitionProvider>
  );
}