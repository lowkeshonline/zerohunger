import { create } from "zustand";
import api from "@/api/axios";
import { toast } from "sonner";

export interface ClaimedPost {
  claimId: string;
  claimStatus: "PENDING" | "APPROVED" | "REJECTED";
  claimCreatedAt: string;
  post: {
    _id: string;
    title: string;
    description: string;
    quantity: number;
    status: string;
    city: string;
    image?: string;
    createdAt: string;
  };
  donor: {
    name: string;
    phone?: string;
    address?: string;
  };
}

interface ClaimsState {
  claims: ClaimedPost[];
  loading: boolean;
  fetchClaims: () => Promise<void>;
}

export const useClaimsStore = create<ClaimsState>((set) => ({
  claims: [],
  loading: true,

  fetchClaims: async () => {
    try {
      const res = await api.get("/claims");
      const mapped: ClaimedPost[] = res.data.data.map((c: any) => ({
        claimId: c._id,
        claimStatus: c.status,
        claimCreatedAt: c.createdAt,
        post: c.postId,
        donor: c.donorId ?? {},
      }));
      set({ claims: mapped });
    } catch (e: any) {
      toast.error(e.response?.data?.message || "Failed to fetch claims");
    } finally {
      set({ loading: false });
    }
  },
}));
