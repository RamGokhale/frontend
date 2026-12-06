import { Navigate } from "react-router-dom";
import { getToken } from "../utils/storage.js";

export function ProtectedRoute({ children }) {
  if (!getToken()) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export function GuestRoute({ children }) {
  if (getToken()) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}
