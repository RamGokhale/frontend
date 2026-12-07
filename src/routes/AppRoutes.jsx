import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { GuestRoute, ProtectedRoute } from "../components/ProtectedRoute.jsx";
import { AuthCardSkeleton, DashboardSkeleton } from "../components/Skeletons.jsx";
import LoginPage from "../pages/LoginPage.jsx";

const SignupPage = lazy(() => import("../pages/SignupPage.jsx"));
const DashboardPage = lazy(() => import("../pages/DashboardPage.jsx"));
const ExplorerPage = lazy(() => import("../pages/ExplorerPage.jsx"));

export default function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        }
      />
      <Route
        path="/signup"
        element={
          <GuestRoute>
            <Suspense fallback={<AuthCardSkeleton />}>
              <SignupPage />
            </Suspense>
          </GuestRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Suspense fallback={<DashboardSkeleton />}>
              <DashboardPage />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route
        path="/explorer"
        element={
          <ProtectedRoute>
            <Suspense fallback={<DashboardSkeleton />}>
              <ExplorerPage />
            </Suspense>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
