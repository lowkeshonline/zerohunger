import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Leaf,
  LogOut,
  MapPin,
  Clock,
  Package,
  User,
  Loader2,
  CheckCircle,
  UtensilsCrossed,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/context/AuthContext";
import api from "@/api/axios";
import { useFeedStore } from "@/store/feedStore";
import type { ClaimInfo, Post } from "@/store/feedStore";

// ─── Types re-exported from store ─────────────────────────────────────────────
// ClaimInfo and Post are imported from feedStore above

// ─── Food Card ─────────────────────────────────────────────────────────────────

const FOOD_IMAGES: Record<string, string> = {
  default: "https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg",
  bread: "https://images.pexels.com/photos/1775043/pexels-photo-1775043.jpeg",
  rice: "https://images.pexels.com/photos/723198/pexels-photo-723198.jpeg",
  vegetable:
    "https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg",
  fruit: "https://images.pexels.com/photos/1132047/pexels-photo-1132047.jpeg",
  meal: "https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg",
};

function getImageForPost(title: string): string {
  const lower = title.toLowerCase();
  if (
    lower.includes("bread") ||
    lower.includes("loaf") ||
    lower.includes("bake")
  )
    return FOOD_IMAGES.bread;
  if (
    lower.includes("rice") ||
    lower.includes("biryani") ||
    lower.includes("grain")
  )
    return FOOD_IMAGES.rice;
  if (
    lower.includes("vegetable") ||
    lower.includes("veggie") ||
    lower.includes("produce")
  )
    return FOOD_IMAGES.vegetable;
  if (
    lower.includes("fruit") ||
    lower.includes("apple") ||
    lower.includes("banana")
  )
    return FOOD_IMAGES.fruit;
  if (
    lower.includes("meal") ||
    lower.includes("food") ||
    lower.includes("cooked")
  )
    return FOOD_IMAGES.meal;
  return FOOD_IMAGES.default;
}

function timeAgo(dateStr: string): string {
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (diff < 3600) return `${Math.round(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.round(diff / 3600)}h ago`;
  return `${Math.round(diff / 86400)}d ago`;
}

interface FoodCardProps {
  post: Post;
  onClaim: (post: Post) => void;
  claimed: boolean;
  onClick: () => void;
}

function FoodCard({ post, onClaim, claimed, onClick }: FoodCardProps) {
  return (
    <div
      onClick={onClick}
      className="rounded-2xl border overflow-hidden flex flex-col transition-shadow hover:shadow-lg cursor-pointer"
      style={{
        backgroundColor: "var(--surface)",
        borderColor: "var(--border)",
        boxShadow: "var(--shadow)",
      }}
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={post?.image}
          alt={post.title}
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
        />
        {/* Posted time badge */}
        <div
          className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-sm"
          style={{
            backgroundColor: "rgba(255,255,255,0.9)",
            color: "var(--text-muted)",
            fontFamily: "var(--font-label)",
          }}
        >
          <Clock className="h-3 w-3" />
          {timeAgo(post.createdAt)}
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col flex-1 gap-3">
        <div>
          <h3
            className="text-lg font-bold leading-tight mb-1"
            style={{
              color: "var(--text-main)",
              fontFamily: "var(--font-heading)",
            }}
          >
            {post.title}
          </h3>
          <p
            className="text-sm leading-relaxed line-clamp-2"
            style={{ color: "var(--text-muted)" }}
          >
            {post.description}
          </p>
        </div>

        {/* Meta row */}
        <div
          className="flex items-center gap-4 text-xs font-medium"
          style={{
            color: "var(--text-muted)",
            fontFamily: "var(--font-label)",
          }}
        >
          <span className="flex items-center gap-1">
            <Package className="h-3.5 w-3.5" />
            {post.quantity} servings
          </span>
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            {post.city}
          </span>
        </div>

        {/* Donor */}
        <div className="flex items-center gap-2 pt-1">
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0"
            style={{ backgroundColor: "var(--primary)" }}
          >
            {post.donorId?.name?.[0]?.toUpperCase() ?? "D"}
          </div>
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            By{" "}
            <span
              className="font-semibold"
              style={{ color: "var(--text-main)" }}
            >
              {post.donorId?.name ?? "Anonymous"}
            </span>
          </span>
        </div>

        {/* CTA */}
        <div className="mt-auto pt-2">
          {claimed ? (
            <div
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full text-sm font-semibold border"
              style={{
                borderColor: "var(--border)",
                color: "var(--text-muted)",
                fontFamily: "var(--font-label)",
              }}
            >
              <CheckCircle
                className="h-4 w-4"
                style={{ color: "var(--primary)" }}
              />
              Requested
            </div>
          ) : (
            <Button
              onClick={() => onClaim(post)}
              className="w-full rounded-full font-semibold text-sm py-5 hover:opacity-90 transition-opacity"
              style={{
                backgroundColor: "var(--primary)",
                color: "white",
                fontFamily: "var(--font-label)",
              }}
            >
              Claim Food
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

interface FoodDetailsDialogProps {
  post: Post | null;
  open: boolean;
  onClose: () => void;
  claimInfo: ClaimInfo | undefined;
  onClaim: (post: any) => void;
}

function FoodDetailsDialog({
  post,
  open,
  onClose,
  claimInfo,
  onClaim,
}: FoodDetailsDialogProps) {
  if (!post) return null;

  const status = claimInfo?.status;
  const isApproved = status === "APPROVED";

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="sm:max-w-md overflow-hidden p-0"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
      >
        <div className="relative h-64 overflow-hidden">
          <img
            src={post.image || getImageForPost(post.title)}
            alt={post.title}
            className="w-full h-full object-cover"
          />
          <div
            className="absolute bottom-4 right-4 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md"
            style={{
              backgroundColor: "rgba(255,255,255,0.9)",
              color: "var(--text-muted)",
            }}
          >
            <Clock className="h-3.5 w-3.5" />
            {timeAgo(post.createdAt)}
          </div>
        </div>

        <div className="p-6 flex flex-col gap-5">
          <div>
            <h3
              className="text-2xl font-bold mb-2"
              style={{
                color: "var(--text-main)",
                fontFamily: "var(--font-heading)",
              }}
            >
              {post.title}
            </h3>
            <p
              className="text-sm leading-relaxed"
              style={{ color: "var(--text-muted)" }}
            >
              {post.description}
            </p>
          </div>

          <div
            className="flex items-center gap-6 text-sm font-medium"
            style={{
              color: "var(--text-muted)",
              fontFamily: "var(--font-label)",
            }}
          >
            <span className="flex items-center gap-2">
              <Package
                className="h-4 w-4"
                style={{ color: "var(--primary)" }}
              />
              {post.quantity} servings
            </span>
            <span className="flex items-center gap-2">
              <MapPin className="h-4 w-4" style={{ color: "var(--primary)" }} />
              {post.city}
            </span>
          </div>

          <hr style={{ borderColor: "var(--border)" }} />

          <div className="flex flex-col gap-3">
            <h4
              className="text-xs font-semibold uppercase tracking-wider"
              style={{ color: "var(--text-muted)" }}
            >
              Pickup & Contact Details
            </h4>

            {isApproved ? (
              <div className="flex flex-col gap-3.5 text-sm">
                <div className="flex items-start gap-2.5">
                  <MapPin
                    className="h-4 w-4 mt-0.5"
                    style={{ color: "var(--primary)" }}
                  />
                  <div>
                    <span className="block text-xs font-semibold text-gray-400">
                      Pickup Address
                    </span>
                    <span style={{ color: "var(--text-main)" }}>
                      {claimInfo?.donorAddress ||
                        "Address not provided by donor."}
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <User
                    className="h-4 w-4 mt-0.5"
                    style={{ color: "var(--primary)" }}
                  />
                  <div>
                    <span className="block text-xs font-semibold text-gray-400">
                      Donor Contact
                    </span>
                    <span style={{ color: "var(--text-main)" }}>
                      {claimInfo?.donorPhone || "Phone number not provided."}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div
                className="relative rounded-lg p-4 overflow-hidden border border-dashed"
                style={{ borderColor: "var(--border)" }}
              >
                <div className="absolute inset-0 backdrop-blur-md bg-white/10 z-0 flex items-center justify-center" />

                <div className="relative z-10 flex flex-col gap-3 filter blur-sm select-none">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    <span>Sample Pickup Address, 123 Street Road</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    <span>+91 98765 43210</span>
                  </div>
                </div>

                <div className="absolute inset-0 z-20 flex items-center justify-center p-4 text-center">
                  <p className="text-xs font-medium px-3 py-2 bg-black/80 text-white rounded-full shadow-lg">
                    {status === "PENDING"
                      ? "🔒 Approved claimants only. Request pending."
                      : "🔒 Claim approval required to unlock details."}
                  </p>
                </div>
              </div>
            )}
          </div>

          {!status && (
            <div className="mt-2">
              <Button
                onClick={() => {
                  onClose();
                  onClaim(post);
                }}
                className="w-full rounded-full font-semibold py-6 text-base"
                style={{ backgroundColor: "var(--primary)", color: "white" }}
              >
                Request to Claim
              </Button>
            </div>
          )}

          {status === "PENDING" && (
            <div
              className="mt-2 text-center py-3.5 rounded-full text-sm font-semibold border"
              style={{
                borderColor: "var(--border)",
                color: "var(--text-muted)",
              }}
            >
              Request Submitted
            </div>
          )}

          {status === "REJECTED" && (
            <div className="mt-2 text-center py-3.5 rounded-full text-sm font-semibold border border-red-200 text-red-500 bg-red-50/50">
              Request Declined
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Claim Confirm Dialog ──────────────────────────────────────────────────────

interface ClaimDialogProps {
  post: Post | null;
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loading: boolean;
}

function ClaimDialog({
  post,
  open,
  onClose,
  onConfirm,
  loading,
}: ClaimDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="sm:max-w-sm"
        style={{ backgroundColor: "var(--surface)" }}
      >
        <DialogHeader>
          <DialogTitle
            className="text-xl font-bold"
            style={{
              color: "var(--text-main)",
              fontFamily: "var(--font-heading)",
            }}
          >
            Claim This Food?
          </DialogTitle>
        </DialogHeader>
        {post && (
          <div className="flex flex-col gap-4 mt-1">
            <p
              className="text-sm leading-relaxed"
              style={{ color: "var(--text-muted)" }}
            >
              You're about to request{" "}
              <span
                className="font-semibold"
                style={{ color: "var(--text-main)" }}
              >
                {post.title}
              </span>{" "}
              from{" "}
              <span
                className="font-semibold"
                style={{ color: "var(--text-main)" }}
              >
                {post.donorId?.name ?? "the donor"}
              </span>
              . The donor will review and approve your request.
            </p>
            <div
              className="rounded-lg p-3 text-sm flex items-center gap-3"
              style={{
                backgroundColor: "var(--secondary)",
                color: "var(--primary)",
              }}
            >
              <Package className="h-4 w-4 flex-shrink-0" />
              <span>
                <span className="font-semibold">{post.quantity}</span> servings
                · {post.city}
              </span>
            </div>
            <div className="flex gap-3 mt-1">
              <button
                onClick={onClose}
                className="flex-1 py-2.5 rounded-full text-sm font-semibold border transition-colors hover:bg-gray-50"
                style={{
                  borderColor: "var(--border)",
                  color: "var(--text-muted)",
                  fontFamily: "var(--font-label)",
                }}
              >
                Cancel
              </button>
              <Button
                onClick={onConfirm}
                disabled={loading}
                className="flex-1 rounded-full font-semibold text-sm py-5 disabled:opacity-60"
                style={{
                  backgroundColor: "var(--primary)",
                  color: "white",
                  fontFamily: "var(--font-label)",
                }}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Confirm Claim"
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function Feed() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const {
    posts,
    loading,
    claimedIds,
    claimStatuses,
    city,
    citiesDatabase,
    fetchPosts,
    fetchClaims,
    fetchCities,
    fetchCity,
    changeCity,
    addClaim,
  } = useFeedStore();

  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [viewingPost, setViewingPost] = useState<Post | null>(null);
  const [claimLoading, setClaimLoading] = useState(false);
  const [claimError, setClaimError] = useState("");
  const [showCitySelect, setShowCitySelect] = useState(false);

  useEffect(() => {
    fetchClaims();
    fetchPosts();
    fetchCity();
    fetchCities();
  }, []);

  const handleClaim = async () => {
    if (!selectedPost) return;
    setClaimLoading(true);
    setClaimError("");
    try {
      await api.post("/claims", { postId: selectedPost._id });
      addClaim(selectedPost._id);
      setSelectedPost(null);
      toast.success("Food claim request submitted!");
    } catch (err: any) {
      const msg =
        err.response?.data?.message || "Failed to claim. Please try again.";
      setClaimError(msg);
      toast.error(msg);
    } finally {
      setClaimLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/login");
  };

  const isDonor = user?.role === "DONOR";

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "var(--bg-neutral)" }}
    >
      {/* ── Navbar ── */}
      <header
        className="sticky top-0 z-50 border-b"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
      >
        <div className="max-w-6xl mx-auto px-4 md:px-6 min-h-[64px] flex flex-col md:flex-row md:items-center justify-between gap-3 py-3 md:py-0">
          {/* Logo & Mobile Actions */}
          <div className="flex items-center justify-between w-full md:w-auto">
            <Link
              to={isDonor ? "/dashboard" : "/feed"}
              className="flex items-center gap-2"
            >
              <Leaf
                className="h-5 w-5"
                style={{ color: "var(--primary)" }}
                fill="currentColor"
              />
              <span
                className="text-lg font-bold tracking-tight"
                style={{
                  color: "var(--primary)",
                  fontFamily: "var(--font-heading)",
                }}
              >
                ZeroHunger
              </span>
            </Link>

            {/* Mobile Actions: avatar + logout */}
            <div className="flex items-center gap-3 md:hidden">
              <Link
                to="/edit-profile"
                className="w-8 h-8 rounded-full flex items-center justify-center text-white hover:opacity-80 transition-opacity overflow-hidden"
                style={{ backgroundColor: "var(--primary)" }}
                title="Edit Profile"
              >
                {user?.image ? (
                  <img
                    src={user.image}
                    alt={user.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="h-4 w-4" />
                )}
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-sm font-medium hover:opacity-70 transition-opacity"
                style={{
                  color: "var(--text-muted)",
                  fontFamily: "var(--font-label)",
                }}
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>

          {/* Bottom Row / Middle: Dropdown & Navigation */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between md:justify-end gap-3 w-full md:w-auto flex-grow md:flex-grow-0">
            {(showCitySelect || !city) ? (
              <div className="relative w-full sm:w-44 flex items-center gap-1">
                <div className="relative flex-1">
                  <MapPin
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 z-10 pointer-events-none"
                    style={{ color: "var(--text-muted)" }}
                  />
                  <select
                    value={city}
                    autoFocus={!!city}
                    onChange={(e) => {
                      changeCity(e.target.value);
                      setShowCitySelect(false);
                    }}
                    onBlur={() => {
                      if (city) setShowCitySelect(false);
                    }}
                    className="w-full pl-8 pr-8 h-9 text-xs rounded-full border bg-clip-padding transition-all focus:outline-none appearance-none cursor-pointer"
                    style={{
                      borderColor: "var(--border)",
                      backgroundColor: "var(--surface)",
                      color: city ? "var(--text-main)" : "var(--text-muted)",
                    }}
                  >
                    {!city && (
                      <option value="" disabled>
                        Select city
                      </option>
                    )}
                    <option value="">All Cities</option>
                    {citiesDatabase.map((item, idx) => (
                      <option key={idx} value={item.city}>
                        {item.city}, {item.state}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 z-10 pointer-events-none"
                    style={{ color: "var(--text-muted)" }}
                  />
                </div>
              </div>
            ) : (
              <div
                className="flex items-center justify-center gap-1.5 px-4 h-9 rounded-full border text-xs font-semibold flex-shrink-0"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--surface)",
                  color: city ? "var(--text-main)" : "var(--text-muted)",
                }}
              >
                <MapPin className="h-4 w-4" style={{ color: "var(--primary)" }} />
                <span>{city || "All Cities"}</span>
                <button
                  onClick={() => setShowCitySelect(true)}
                  className="ml-2 px-2 py-0.5 rounded-md hover:bg-gray-100 text-[10px] font-bold text-gray-500 uppercase tracking-wider transition-colors border"
                  style={{ borderColor: "var(--border)" }}
                >
                  Change
                </button>
              </div>
            )}

            <nav className="flex items-center justify-center sm:justify-start gap-1">
              {[
                { label: "Explore", to: "/feed", active: true },
                ...(isDonor
                  ? [{ label: "Dashboard", to: "/dashboard", active: false }]
                  : [{ label: "My Claims", to: "/my-claims", active: false }]),
              ].map(({ label, to, active }) => (
                <Link
                  key={to}
                  to={to}
                  className="px-4 py-2 rounded-lg text-sm font-medium transition-colors text-center flex-1 sm:flex-initial"
                  style={{
                    color: active ? "var(--primary)" : "var(--text-muted)",
                    backgroundColor: active ? "var(--secondary)" : "transparent",
                    fontFamily: "var(--font-label)",
                  }}
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Desktop Right: avatar + logout */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/edit-profile"
              className="w-8 h-8 rounded-full flex items-center justify-center text-white hover:opacity-80 transition-opacity overflow-hidden"
              style={{ backgroundColor: "var(--primary)" }}
              title="Edit Profile"
            >
              {user?.image ? (
                <img
                  src={user.image}
                  alt={user.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="h-4 w-4" />
              )}
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm font-medium hover:opacity-70 transition-opacity"
              style={{
                color: "var(--text-muted)",
                fontFamily: "var(--font-label)",
              }}
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* ── Main ── */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-10">
        {/* Page header */}
        <div className="mb-10">
          <h1
            className="text-3xl font-bold mb-1"
            style={{
              color: "var(--text-main)",
              fontFamily: "var(--font-heading)",
            }}
          >
            Available Food
          </h1>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            Fresh, surplus meals ready for collection in your area.
          </p>
        </div>

        {/* Content */}
        {(() => {
          const filteredPosts = posts.filter(
            (post) => !city || post.city === city,
          );

          if (loading) {
            return (
              <div className="flex justify-center py-32">
                <Loader2
                  className="h-8 w-8 animate-spin"
                  style={{ color: "var(--primary)" }}
                />
              </div>
            );
          }

          if (filteredPosts.length === 0) {
            return (
              <div
                className="rounded-2xl border-2 border-dashed flex flex-col items-center justify-center py-24 text-center"
                style={{ borderColor: "var(--border)" }}
              >
                <UtensilsCrossed
                  className="h-12 w-12 mb-4 opacity-25"
                  style={{ color: "var(--primary)" }}
                />
                <p
                  className="text-lg font-semibold mb-1"
                  style={{ color: "var(--text-muted)" }}
                >
                  No food available in this location
                </p>
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                  Try choosing another city to explore donations.
                </p>
              </div>
            );
          }

          return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPosts.map((post) => (
                <FoodCard
                  key={post._id}
                  post={post}
                  onClaim={setSelectedPost}
                  claimed={claimedIds.has(post._id)}
                  onClick={() => setViewingPost(post)}
                />
              ))}
            </div>
          );
        })()}

        {claimError && (
          <p
            className="text-sm text-center mt-4"
            style={{ color: "var(--danger)" }}
          >
            {claimError}
          </p>
        )}
      </main>

      {/* ── Claim Dialog ── */}
      <ClaimDialog
        post={selectedPost}
        open={!!selectedPost}
        onClose={() => setSelectedPost(null)}
        onConfirm={handleClaim}
        loading={claimLoading}
      />

      {/* ── Food Details Dialog ── */}
      <FoodDetailsDialog
        post={viewingPost}
        open={!!viewingPost}
        onClose={() => setViewingPost(null)}
        claimInfo={viewingPost ? claimStatuses[viewingPost._id] : undefined}
        onClaim={setSelectedPost}
      />

      {/* ── Footer ── */}
      <footer
        className="border-t mt-auto"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
      >
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Leaf
              className="h-4 w-4"
              style={{ color: "var(--primary)" }}
              fill="currentColor"
            />
            <span
              className="font-bold text-sm"
              style={{
                color: "var(--primary)",
                fontFamily: "var(--font-heading)",
              }}
            >
              ZeroHunger
            </span>
          </div>
          <nav className="flex items-center gap-6">
            {[
              "Our Mission",
              "Sustainability Tips",
              "Partnerships",
              "Privacy",
            ].map((item) => (
              <a
                key={item}
                href="#"
                className="text-xs hover:underline"
                style={{
                  color: "var(--text-muted)",
                  fontFamily: "var(--font-label)",
                }}
              >
                {item}
              </a>
            ))}
          </nav>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            © 2024 ZeroHunger. Cultivating a waste-free world.
          </p>
        </div>
      </footer>
    </div>
  );
}
