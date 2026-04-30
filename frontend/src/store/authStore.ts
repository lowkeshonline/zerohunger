import { create } from "zustand";
import api from "@/api/axios";
import { toast } from "sonner";

export interface AuthUser {
  sub: string;
  role: "DONOR" | "RECEIVER";
  name?: string;
  image?: string;
  city?: string;
  phone?: string;
  address?: string;
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  login: (token: string) => void;
  logout: () => void;
  updateUser: (data: Partial<AuthUser>) => void;
  hydrateFromServer: () => Promise<void>;
}

function parseToken(token: string): AuthUser | null {
  if (!token.includes(".")) return null;
  try {
    return JSON.parse(atob(token.split(".")[1]));
  } catch {
    return null;
  }
}

const stored = localStorage.getItem("token");

export const useAuthStore = create<AuthState>((set, get) => ({
  token: stored,
  user: stored ? parseToken(stored) : null,

  login: (newToken) => {
    localStorage.setItem("token", newToken);
    set({ token: newToken, user: parseToken(newToken) });
  },

  logout: () => {
    localStorage.removeItem("token");
    set({ token: null, user: null });
  },

  updateUser: (data) => {
    set((s) => ({ user: s.user ? { ...s.user, ...data } : null }));
  },

  hydrateFromServer: async () => {
    try {
      const res = await api.get("/auth/me");
      const serverUser = res.data.data;
      set((s) => ({ user: s.user ? { ...s.user, ...serverUser } : serverUser }));
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Session expired. Please login again.");
      get().logout();
    }
  },
}));
