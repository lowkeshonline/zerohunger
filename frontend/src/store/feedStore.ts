import { create } from "zustand";
import api from "@/api/axios";
import { toast } from "sonner";

export interface ClaimInfo {
  status: string;
  donorPhone?: string;
  donorAddress?: string;
}

export interface Post {
  _id: string;
  title: string;
  description: string;
  quantity: number;
  city: string;
  image?: string;
  createdAt: string;
  donorId?: { name: string; email: string };
}

interface FeedState {
  posts: Post[];
  loading: boolean;
  claimedIds: Set<string>;
  claimStatuses: Record<string, ClaimInfo>;
  city: string;
  citiesDatabase: { city: string; state: string }[];

  // Actions
  fetchPosts: () => Promise<void>;
  fetchClaims: () => Promise<void>;
  fetchCities: () => Promise<void>;
  fetchCity: () => Promise<void>;
  changeCity: (city: string) => Promise<void>;
  addClaim: (postId: string) => void;
}

export const useFeedStore = create<FeedState>((set, get) => ({
  posts: [],
  loading: true,
  claimedIds: new Set(),
  claimStatuses: {},
  city: "",
  citiesDatabase: [],

  fetchPosts: async () => {
    try {
      const res = await api.get("/posts");
      set({ posts: res.data.data });
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Failed to fetch feed");
    } finally {
      set({ loading: false });
    }
  },

  fetchClaims: async () => {
    try {
      const res = await api.get("/claims");
      const statuses: Record<string, ClaimInfo> = {};
      const ids = new Set<string>();
      res.data.data.forEach((c: any) => {
        if (c.postId) {
          const pId = c.postId._id || c.postId;
          statuses[pId] = {
            status: c.status,
            donorPhone: c.donorId?.phone,
            donorAddress: c.donorId?.address,
          };
          ids.add(pId);
        }
      });
      set({ claimStatuses: statuses, claimedIds: ids });
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Failed to sync claim statuses");
    }
  },

  fetchCities: async () => {
    try {
      const res = await api.get("/auth/cities");
      set({ citiesDatabase: res.data.data });
    } catch {}
  },

  fetchCity: async () => {
    try {
      const res = await api.get("/auth/me");
      set({ city: res.data.data.city || "" });
    } catch {}
  },

  changeCity: async (newCity) => {
    set({ city: newCity });
    try {
      await api.put("/auth/city", { city: newCity });
      const res = await api.get("/posts");
      set({ posts: res.data.data });
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Failed to update city");
    }
  },

  addClaim: (postId) => {
    set((s) => ({
      claimedIds: new Set(s.claimedIds).add(postId),
      claimStatuses: {
        ...s.claimStatuses,
        [postId]: { status: "PENDING" },
      },
    }));
  },
}));
