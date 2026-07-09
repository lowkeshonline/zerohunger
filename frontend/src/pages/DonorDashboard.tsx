import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Plus,
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
  Leaf,
  LogOut,
  Loader2,
  Trash2,
  User,
  ChevronRight,
  ChevronDown,
  Pencil,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import api from "@/api/axios";
import { useDashboardStore } from "@/store/dashboardStore";
import type { DonorPost } from "@/store/dashboardStore";
import { useFeedStore } from "@/store/feedStore";
import { createPostSchema, editPostSchema } from "@/lib/validations";

// ─── Types ────────────────────────────────────────────────────────────────────

type Post = DonorPost;

// ─── Status Badge ──────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: Post["status"] }) {
  const map: Record<
    Post["status"],
    { label: string; style: React.CSSProperties }
  > = {
    AVAILABLE: {
      label: "Available",
      style: {
        backgroundColor: "#dcfce7",
        color: "#15803d",
        borderColor: "#bbf7d0",
      },
    },
    CLAIMED: {
      label: "Pending Pickup",
      style: {
        backgroundColor: "#fef9c3",
        color: "#a16207",
        borderColor: "#fef08a",
      },
    },
    COMPLETED: {
      label: "Completed",
      style: {
        backgroundColor: "#f1f5f9",
        color: "#64748b",
        borderColor: "#e2e8f0",
      },
    },
  };
  const { label, style } = map[status];
  return (
    <span
      className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full border"
      style={{ ...style, fontFamily: "var(--font-label)" }}
    >
      {label}
    </span>
  );
}

// ─── Donate Food Dialog ────────────────────────────────────────────────────────

function DonateFoodDialog({ onSuccess }: { onSuccess: () => void }) {
  const { city } = useFeedStore();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    quantity: "",
    city: city || "",
    image: "",
  });

  // Sync city with store if it changes while dialog is closed
  useEffect(() => {
    if (!open) {
      setForm((prev) => ({ ...prev, city: city || "" }));
    }
  }, [city, open]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const parsed = createPostSchema.safeParse({
      ...form,
      quantity: Number(form.quantity),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Validation failed");
      return;
    }

    setLoading(true);
    try {
      await api.post("/posts", parsed.data);
      setOpen(false);
      setForm({
        title: "",
        description: "",
        quantity: "",
        city: "",
        image: "",
      });
      onSuccess();
      toast.success("Food post created successfully!");
    } catch (err: any) {
      const msg = err.response?.data?.message || "Failed to create post.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            disabled={!city}
            className="flex items-center gap-2 px-5 py-5 rounded-full font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              backgroundColor: city ? "var(--primary)" : "var(--border)",
              color: city ? "white" : "var(--text-muted)",
            }}
            title={!city ? "Please select a city first" : ""}
          >
            <Plus className="h-4 w-4" />
            Donate Food
          </Button>
        }
      />
      <DialogContent
        className="sm:max-w-md"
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
            Post a Donation
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-2">
          <div className="space-y-1.5">
            <Label
              htmlFor="title"
              className="text-xs font-semibold uppercase tracking-wider"
              style={{
                color: "var(--text-muted)",
                fontFamily: "var(--font-label)",
              }}
            >
              Food Title
            </Label>
            <Input
              id="title"
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              placeholder="e.g. Artisan Sourdough Loaves"
              className="h-[48px]"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface)",
                color: "var(--text-main)",
              }}
            />
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="description"
              className="text-xs font-semibold uppercase tracking-wider"
              style={{
                color: "var(--text-muted)",
                fontFamily: "var(--font-label)",
              }}
            >
              Description
            </Label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              required
              rows={3}
              placeholder="Describe the food item, freshness, best before..."
              className="w-full px-3 py-2.5 rounded-md text-sm border focus:outline-none focus:ring-2 resize-none"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface)",
                color: "var(--text-main)",
                fontFamily: "inherit",
              }}
            />
          </div>
          <div className="flex gap-3">
            <div className="flex-1 space-y-1.5">
              <Label
                htmlFor="quantity"
                className="text-xs font-semibold uppercase tracking-wider"
                style={{
                  color: "var(--text-muted)",
                  fontFamily: "var(--font-label)",
                }}
              >
                Quantity (servings)
              </Label>
              <Input
                id="quantity"
                name="quantity"
                type="number"
                min={1}
                value={form.quantity}
                onChange={handleChange}
                required
                placeholder="e.g. 10"
                className="h-[48px]"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--surface)",
                  color: "var(--text-main)",
                }}
              />
            </div>
            <div className="flex-1 space-y-1.5">
              <Label
                htmlFor="city"
                className="text-xs font-semibold uppercase tracking-wider"
                style={{
                  color: "var(--text-muted)",
                  fontFamily: "var(--font-label)",
                }}
              >
                City
              </Label>
              <Input
                id="city"
                name="city"
                value={form.city}
                onChange={handleChange}
                readOnly
                placeholder="Select city on dashboard"
                className="h-[48px] cursor-not-allowed opacity-70"
                style={{
                  borderColor: "var(--border)",
                  backgroundColor: "var(--bg-neutral)",
                  color: "var(--text-muted)",
                }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="image"
              className="text-xs font-semibold uppercase tracking-wider"
              style={{
                color: "var(--text-muted)",
                fontFamily: "var(--font-label)",
              }}
            >
              Food Image URL (Optional)
            </Label>
            <Input
              id="image"
              name="image"
              value={form.image}
              onChange={handleChange}
              placeholder="https://example.com/food.jpg"
              className="h-[48px]"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface)",
                color: "var(--text-main)",
              }}
            />
          </div>
          {error && (
            <p
              className="text-sm text-center"
              style={{ color: "var(--danger)" }}
            >
              {error}
            </p>
          )}
          <Button
            type="submit"
            disabled={loading}
            className="w-full mt-1 h-[48px] rounded-full font-semibold text-sm disabled:opacity-60"
            style={{ backgroundColor: "var(--primary)", color: "white" }}
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Post Donation"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

interface EditFoodDialogProps {
  post: Post | null;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

function EditFoodDialog({
  post,
  open,
  onClose,
  onSuccess,
}: EditFoodDialogProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    quantity: "",
    image: "",
  });

  useEffect(() => {
    if (post) {
      setForm({
        title: post.title || "",
        description: post.description || "",
        quantity: post.quantity ? String(post.quantity) : "",
        image: post.image || "",
      });
    }
  }, [post]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post) return;
    setError("");

    const parsed = editPostSchema.safeParse({
      ...form,
      quantity: Number(form.quantity),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Validation failed");
      return;
    }

    setLoading(true);
    try {
      await api.patch(`/posts?id=${post._id}`, parsed.data);
      onSuccess();
      onClose();
      toast.success("Post updated successfully!");
    } catch (err: any) {
      const msg = err.response?.data?.message || "Failed to update post.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="sm:max-w-md"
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
            Edit Donation
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-2">
          <div className="space-y-1.5">
            <Label
              htmlFor="edit-title"
              className="text-xs font-semibold uppercase tracking-wider"
              style={{
                color: "var(--text-muted)",
                fontFamily: "var(--font-label)",
              }}
            >
              Food Title
            </Label>
            <Input
              id="edit-title"
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              placeholder="e.g. Artisan Sourdough Loaves"
              className="h-[48px]"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface)",
                color: "var(--text-main)",
              }}
            />
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="edit-description"
              className="text-xs font-semibold uppercase tracking-wider"
              style={{
                color: "var(--text-muted)",
                fontFamily: "var(--font-label)",
              }}
            >
              Description
            </Label>
            <textarea
              id="edit-description"
              name="description"
              value={form.description}
              onChange={handleChange}
              required
              rows={3}
              placeholder="Describe the food item..."
              className="w-full px-3 py-2.5 rounded-md text-sm border focus:outline-none focus:ring-2 resize-none"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface)",
                color: "var(--text-main)",
                fontFamily: "inherit",
              }}
            />
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="edit-quantity"
              className="text-xs font-semibold uppercase tracking-wider"
              style={{
                color: "var(--text-muted)",
                fontFamily: "var(--font-label)",
              }}
            >
              Quantity (servings)
            </Label>
            <Input
              id="edit-quantity"
              name="quantity"
              type="number"
              min={1}
              value={form.quantity}
              onChange={handleChange}
              required
              placeholder="e.g. 10"
              className="h-[48px]"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface)",
                color: "var(--text-main)",
              }}
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="edit-image"
              className="text-xs font-semibold uppercase tracking-wider"
              style={{
                color: "var(--text-muted)",
                fontFamily: "var(--font-label)",
              }}
            >
              Food Image URL (Optional)
            </Label>
            <Input
              id="edit-image"
              name="image"
              value={form.image}
              onChange={handleChange}
              placeholder="https://example.com/food.jpg"
              className="h-[48px]"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface)",
                color: "var(--text-main)",
              }}
            />
          </div>

          {error && (
            <p
              className="text-sm text-center"
              style={{ color: "var(--danger)" }}
            >
              {error}
            </p>
          )}
          <div className="flex gap-3 mt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 rounded-full font-semibold text-sm h-[48px]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-full font-semibold text-sm py-5 h-[48px] flex items-center justify-center gap-2"
              style={{ backgroundColor: "var(--primary)", color: "white" }}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Donor Dashboard ────────────────────────────────────────────────────────────

export default function DonorDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const {
    posts,
    claims,
    postsLoading,
    claimsLoading,
    fetchPosts,
    fetchClaims,
    approveClaim,
    rejectClaim,
    deletePost,
    completePost,
  } = useDashboardStore();

  const { city, citiesDatabase, fetchCity, fetchCities, changeCity } =
    useFeedStore();

  // editingPost is UI-local — not shared across pages
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [viewAllOpen, setViewAllOpen] = useState(false);
  const [showCitySelect, setShowCitySelect] = useState(false);

  useEffect(() => {
    fetchPosts();
    fetchClaims();
    fetchCity();
    fetchCities();
  }, []);

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/login");
  };

  const pendingClaims = claims.filter((c) => c.status === "PENDING");
  const activePosts = posts.filter((p) => p.status !== "COMPLETED" && (!city || p.city === city));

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
            <Link to="/dashboard" className="flex items-center gap-2">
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
                className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white hover:opacity-80 transition-opacity overflow-hidden"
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
                className="flex items-center gap-1.5 text-sm font-medium transition-opacity hover:opacity-70"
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
                { label: "Explore", to: "/feed" },
                { label: "Dashboard", to: "/dashboard", active: true },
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
              className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white hover:opacity-80 transition-opacity overflow-hidden"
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
              className="flex items-center gap-1.5 text-sm font-medium transition-opacity hover:opacity-70"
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

      {/* ── Page Content ── */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-10">
        {/* Header row */}
        <div className="flex items-start justify-between mb-10">
          <div>
            <h1
              className="text-3xl font-bold"
              style={{
                color: "var(--text-main)",
                fontFamily: "var(--font-heading)",
              }}
            >
              Donor Dashboard
            </h1>
            <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
              Manage your donations and community impact.
            </p>
          </div>
          <DonateFoodDialog onSuccess={fetchPosts} />
        </div>

        {/* Two-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8">
          {/* ── Left: Active Posts ── */}
          <section>
            <div className="flex items-center justify-between mb-5">
              <h2
                className="text-lg font-bold"
                style={{
                  color: "var(--text-main)",
                  fontFamily: "var(--font-heading)",
                }}
              >
                Active Posts in {city}
              </h2>
              <button
                onClick={() => setViewAllOpen(true)}
                className="flex items-center gap-1 text-sm font-semibold hover:underline"
                style={{
                  color: "var(--primary)",
                  fontFamily: "var(--font-label)",
                }}
              >
                View All <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {postsLoading ? (
              <div className="flex justify-center py-20">
                <Loader2
                  className="h-6 w-6 animate-spin"
                  style={{ color: "var(--primary)" }}
                />
              </div>
            ) : activePosts.length === 0 ? (
              <div
                className="rounded-xl border-2 border-dashed flex flex-col items-center justify-center py-16 text-center"
                style={{ borderColor: "var(--border)" }}
              >
                <Leaf
                  className="h-10 w-10 mb-3 opacity-30"
                  style={{ color: "var(--primary)" }}
                />
                <p
                  className="font-semibold"
                  style={{ color: "var(--text-muted)" }}
                >
                  No active posts yet
                </p>
                <p
                  className="text-sm mt-1"
                  style={{ color: "var(--text-muted)" }}
                >
                  Click "Donate Food" to share something.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {activePosts.map((post) => (
                  <div
                    key={post._id}
                    className="rounded-xl border p-5 transition-shadow hover:shadow-md"
                    style={{
                      backgroundColor: "var(--surface)",
                      borderColor: "var(--border)",
                      boxShadow: "var(--shadow)",
                    }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-1 flex-wrap">
                          <h3
                            className="text-base font-bold truncate"
                            style={{
                              color: "var(--text-main)",
                              fontFamily: "var(--font-heading)",
                            }}
                          >
                            {post.title}
                          </h3>
                          <StatusBadge status={post.status} />
                        </div>
                        <p
                          className="text-sm mb-3 line-clamp-2"
                          style={{ color: "var(--text-muted)" }}
                        >
                          {post.description}
                        </p>
                        <div
                          className="flex items-center gap-4 text-xs font-medium"
                          style={{
                            color: "var(--text-muted)",
                            fontFamily: "var(--font-label)",
                          }}
                        >
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            {post.city}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {new Date(post.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      {/* Actions */}
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {post.status === "CLAIMED" && (
                          <Button
                            size="sm"
                            onClick={() => completePost(post._id)}
                            className="rounded-full text-xs font-semibold px-4 h-8"
                            style={{
                              backgroundColor: "var(--primary)",
                              color: "white",
                            }}
                          >
                            <CheckCircle className="h-3.5 w-3.5 mr-1" />
                            Complete
                          </Button>
                        )}
                        <button
                          onClick={() => setEditingPost(post)}
                          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                          style={{ color: "var(--text-muted)" }}
                          title="Edit post"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => deletePost(post._id)}
                          className="p-2 rounded-lg hover:bg-red-50 transition-colors"
                          style={{ color: "var(--danger)" }}
                          title="Delete post"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* ── Right: Claim Requests ── */}
          <section>
            <div className="flex items-center gap-2 mb-5">
              <h2
                className="text-lg font-bold"
                style={{
                  color: "var(--text-main)",
                  fontFamily: "var(--font-heading)",
                }}
              >
                Claim Requests
              </h2>
              {pendingClaims.length > 0 && (
                <span
                  className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold text-white"
                  style={{ backgroundColor: "var(--danger)" }}
                >
                  {pendingClaims.length}
                </span>
              )}
            </div>

            {claimsLoading ? (
              <div className="flex justify-center py-20">
                <Loader2
                  className="h-6 w-6 animate-spin"
                  style={{ color: "var(--primary)" }}
                />
              </div>
            ) : pendingClaims.length === 0 ? (
              <div
                className="rounded-xl border-2 border-dashed flex flex-col items-center justify-center py-16 text-center"
                style={{ borderColor: "var(--border)" }}
              >
                <CheckCircle
                  className="h-10 w-10 mb-3 opacity-30"
                  style={{ color: "var(--primary)" }}
                />
                <p
                  className="font-semibold"
                  style={{ color: "var(--text-muted)" }}
                >
                  No pending claims
                </p>
                <p
                  className="text-sm mt-1"
                  style={{ color: "var(--text-muted)" }}
                >
                  You're all caught up!
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {pendingClaims.map((claim) => {
                  const initials =
                    claim.receiverId?.name
                      ?.split(" ")
                      .map((w) => w[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2) ?? "?";

                  return (
                    <div
                      key={claim._id}
                      className="rounded-xl border p-5"
                      style={{
                        backgroundColor: "var(--surface)",
                        borderColor: "var(--border)",
                        boxShadow: "var(--shadow)",
                      }}
                    >
                      {/* Requester */}
                      <div className="flex items-center gap-3 mb-3">
                        <div
                          className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                          style={{ backgroundColor: "var(--primary)" }}
                        >
                          {initials}
                        </div>
                        <div className="min-w-0">
                          <p
                            className="text-sm font-semibold truncate"
                            style={{ color: "var(--text-main)" }}
                          >
                            {claim.receiverId?.name ?? "Unknown"}
                          </p>
                          <p
                            className="text-xs truncate"
                            style={{ color: "var(--text-muted)" }}
                          >
                            Requested{" "}
                            <span
                              className="font-semibold"
                              style={{ color: "var(--text-main)" }}
                            >
                              {claim.postId?.title ?? "a post"}
                            </span>
                          </p>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 mt-1">
                        <button
                          onClick={() => rejectClaim(claim._id)}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-semibold border transition-colors hover:bg-red-50"
                          style={{
                            borderColor: "var(--danger)",
                            color: "var(--danger)",
                            fontFamily: "var(--font-label)",
                          }}
                        >
                          <XCircle className="h-4 w-4" />
                          Reject
                        </button>
                        <button
                          onClick={() => approveClaim(claim._id)}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-semibold text-white transition-opacity hover:opacity-90"
                          style={{
                            backgroundColor: "var(--primary)",
                            fontFamily: "var(--font-label)",
                          }}
                        >
                          <CheckCircle className="h-4 w-4" />
                          Approve
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>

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

      <Dialog open={viewAllOpen} onOpenChange={setViewAllOpen}>
        <DialogContent
          className="sm:max-w-2xl max-h-[80vh] overflow-y-auto"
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
              All My Donations Posts ({posts.length})
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 mt-4">
            {posts.length === 0 ? (
              <p className="text-center text-sm py-10" style={{ color: "var(--text-muted)" }}>
                You haven't posted any donations yet.
              </p>
            ) : (
              posts.map((post) => (
                 <div
                  key={post._id}
                  className="rounded-xl border p-4 flex items-center justify-between gap-4"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border)",
                  }}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <h4 className="text-sm font-bold truncate" style={{ color: "var(--text-main)" }}>
                        {post.title}
                      </h4>
                      <StatusBadge status={post.status} />
                    </div>
                    <p className="text-xs mb-2 line-clamp-2" style={{ color: "var(--text-muted)" }}>
                      {post.description}
                    </p>
                    <div className="flex items-center gap-3 text-[11px] font-medium" style={{ color: "var(--text-muted)" }}>
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {post.city}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {new Date(post.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => {
                        setEditingPost(post);
                        setViewAllOpen(false);
                      }}
                      className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
                      style={{ color: "var(--text-muted)" }}
                      title="Edit post"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => deletePost(post._id)}
                      className="p-2 rounded-lg hover:bg-red-50 transition-colors"
                      style={{ color: "var(--danger)" }}
                      title="Delete post"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>

      <EditFoodDialog
        post={editingPost}
        open={editingPost !== null}
        onClose={() => setEditingPost(null)}
        onSuccess={fetchPosts}
      />
    </div>
  );
}
