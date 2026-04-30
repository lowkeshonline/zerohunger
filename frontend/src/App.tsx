import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Feed from "./pages/Feed";
import DonorDashboard from "./pages/DonorDashboard";
import EditProfile from "./pages/EditProfile";
import ReceiverDashboard from "./pages/ReceiverDashboard";
import { Toaster } from "sonner";
import { GoogleOAuthProvider } from "@react-oauth/google";

export default function App() {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <AuthProvider>
        <Toaster position="top-center" richColors />
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />

            {/* Accessible to both roles */}
            <Route
              path="/feed"
              element={
                <ProtectedRoute>
                  <Feed />
                </ProtectedRoute>
              }
            />
            <Route
              path="/edit-profile"
              element={
                <ProtectedRoute>
                  <EditProfile />
                </ProtectedRoute>
              }
            />
            {/* Donor only */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute role="DONOR">
                  <DonorDashboard />
                </ProtectedRoute>
              }
            />

            {/* Receiver only */}
            <Route
              path="/my-claims"
              element={
                <ProtectedRoute role="RECEIVER">
                  <ReceiverDashboard />
                </ProtectedRoute>
              }
            />

            {/* Default: redirect to login */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </GoogleOAuthProvider>
  );
}
