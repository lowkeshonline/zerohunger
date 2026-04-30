import { create } from "zustand";
import api from "@/api/axios";
import { toast } from "sonner";

export interface DonorPost {
  _id: string;
  title: string;
  description: string;
  quantity: number;
  status: "AVAILABLE" | "CLAIMED" | "COMPLETED";
  city: string;
  image?: string;
  createdAt: string;
}

export interface DonorClaim {
  _id: string;
  postId: { _id: string; title: string };
  receiverId: { _id: string; name: string };
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
}

interface DashboardState {
  posts: DonorPost[];
  claims: DonorClaim[];
  postsLoading: boolean;
  claimsLoading: boolean;

  fetchPosts: () => Promise<void>;
  fetchClaims: () => Promise<void>;
  approveClaim: (claimId: string) => Promise<void>;
  rejectClaim: (claimId: string) => Promise<void>;
  deletePost: (postId: string) => Promise<void>;
  completePost: (postId: string) => Promise<void>;
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  posts: [],
  claims: [],
  postsLoading: true,
  claimsLoading: true,

  fetchPosts: async () => {
    try {
      const res = await api.get("/posts");
      set({ posts: res.data.data });
    } catch {
      // silently fail
    } finally {
      set({ postsLoading: false });
    }
  },

  fetchClaims: async () => {
    try {
      const res = await api.get("/claims");
      set({ claims: res.data.data });
    } catch {
      // silently fail
    } finally {
      set({ claimsLoading: false });
    }
  },

  approveClaim: async (claimId) => {
    try {
      await api.patch(`/claims/approve?id=${claimId}`);
      await get().fetchClaims();
      await get().fetchPosts();
      toast.success("Claim approved successfully!");
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Failed to approve claim");
    }
  },

  rejectClaim: async (claimId) => {
    try {
      await api.patch(`/claims/reject?id=${claimId}`);
      await get().fetchClaims();
      toast.success("Claim rejected.");
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Failed to reject claim");
    }
  },

  deletePost: async (postId) => {
    try {
      await api.delete(`/posts?id=${postId}`);
      await get().fetchPosts();
      toast.success("Post deleted.");
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Failed to delete post");
    }
  },

  completePost: async (postId) => {
    try {
      await api.patch(`/posts/complete?id=${postId}`);
      await get().fetchPosts();
      toast.success("Post marked as completed!");
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Failed to complete post");
    }
  },
}));
