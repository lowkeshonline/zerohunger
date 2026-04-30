import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  role?: "DONOR" | "RECEIVER"; // Optional: restrict to a specific role
}

export default function ProtectedRoute({ children, role }: Props) {
  const { user } = useAuth();

  // Not logged in → redirect to login
  if (!user) return <Navigate to="/login" replace />;

  // Logged in but wrong role → redirect to their correct page
  if (role && user.role !== role) {
    return <Navigate to={user.role === "DONOR" ? "/dashboard" : "/feed"} replace />;
  }

  return <>{children}</>;
}
