import { Navigate } from "react-router-dom";
import { hasActiveSession } from "../utils/storage.js";

export function ProtectedRoute({ children }) {
  if (!hasActiveSession()) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export function GuestRoute({ children }) {
  if (hasActiveSession()) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}
