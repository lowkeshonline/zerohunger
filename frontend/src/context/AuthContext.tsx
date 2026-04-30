/**
 * Thin wrapper that bridges existing useAuth() call-sites to the Zustand authStore.
 * Components can continue using useAuth() with zero changes.
 */
import { createContext, useContext, useEffect } from "react";
import type { ReactNode } from "react";
import { useAuthStore } from "@/store/authStore";
import type { AuthUser } from "@/store/authStore";

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  login: (token: string) => void;
  logout: () => void;
  updateUser: (data: Partial<AuthUser>) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { user, token, login, logout, updateUser, hydrateFromServer } =
    useAuthStore();

  // Hydrate full user profile from server on mount (same as before)
  useEffect(() => {
    if (token) hydrateFromServer();
  }, [token]);

  return (
    <AuthContext.Provider value={{ user, token, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
