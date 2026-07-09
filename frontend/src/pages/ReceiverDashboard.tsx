import { useEffect } from "react";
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
  XCircle,
  HourglassIcon,
  Phone,
  UtensilsCrossed,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useClaimsStore } from "@/store/claimsStore";
import type { ClaimedPost } from "@/store/claimsStore";

// ClaimedPost is imported from claimsStore above

// ─── Helpers ─────────────────────────────────────────────────────────────────────

const FOOD_IMAGES: Record<string, string> = {
  default: "https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg",
  bread: "https://images.pexels.com/photos/1775043/pexels-photo-1775043.jpeg",
  rice: "https://images.pexels.com/photos/723198/pexels-photo-723198.jpeg",
  vegetable: "https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg",
  fruit: "https://images.pexels.com/photos/1132047/pexels-photo-1132047.jpeg",
  meal: "https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg",
};

function getImageForPost(title: string): string {
  const lower = title.toLowerCase();
  if (lower.includes("bread") || lower.includes("loaf") || lower.includes("bake")) return FOOD_IMAGES.bread;
  if (lower.includes("rice") || lower.includes("biryani") || lower.includes("grain")) return FOOD_IMAGES.rice;
  if (lower.includes("vegetable") || lower.includes("veggie") || lower.includes("produce")) return FOOD_IMAGES.vegetable;
  if (lower.includes("fruit") || lower.includes("apple") || lower.includes("banana")) return FOOD_IMAGES.fruit;
  if (lower.includes("meal") || lower.includes("food") || lower.includes("cooked")) return FOOD_IMAGES.meal;
  return FOOD_IMAGES.default;
}

function timeAgo(dateStr: string): string {
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (diff < 3600) return `${Math.round(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.round(diff / 3600)}h ago`;
  return `${Math.round(diff / 86400)}d ago`;
}

// ─── Status Badge ─────────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const configs: Record<string, { label: string; icon: React.ReactNode; bg: string; color: string; border: string }> = {
    PENDING: {
      label: "Pending Review",
      icon: <HourglassIcon className="h-3.5 w-3.5" />,
      bg: "rgba(251,191,36,0.95)",
      color: "#ffffff",
      border: "rgba(251,191,36,1)",
    },
    APPROVED: {
      label: "Approved",
      icon: <CheckCircle className="h-3.5 w-3.5" />,
      bg: "rgba(34,197,94,0.95)",
      color: "#ffffff",
      border: "rgba(34,197,94,1)",
    },
    REJECTED: {
      label: "Declined",
      icon: <XCircle className="h-3.5 w-3.5" />,
      bg: "rgba(239,68,68,0.95)",
      color: "#ffffff",
      border: "rgba(239,68,68,1)",
    },
  };

  const cfg = configs[status] ?? configs.PENDING;
  return (
    <div
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border"
      style={{ backgroundColor: cfg.bg, color: cfg.color, borderColor: cfg.border }}
    >
      {cfg.icon}
      {cfg.label}
    </div>
  );
}

// ─── Claim Card ──────────────────────────────────────────────────────────────────

function ClaimCard({ item }: { item: ClaimedPost }) {
  const isApproved = item.claimStatus === "APPROVED";
  const isRejected = item.claimStatus === "REJECTED";

  return (
    <div
      className="rounded-2xl border overflow-hidden flex flex-col transition-shadow hover:shadow-lg"
      style={{
        backgroundColor: "var(--surface)",
        borderColor: isApproved
          ? "rgba(34,197,94,0.35)"
          : isRejected
          ? "rgba(239,68,68,0.2)"
          : "var(--border)",
        boxShadow: "var(--shadow)",
      }}
    >
      {/* Image */}
      <div className="relative h-44 overflow-hidden">
        <img
          src={item.post.image || getImageForPost(item.post.title)}
          alt={item.post.title}
          className="w-full h-full object-cover"
          style={{ filter: isRejected ? "grayscale(60%)" : "none" }}
        />
        {/* Status badge overlay */}
        <div className="absolute top-3 left-3">
          <StatusBadge status={item.claimStatus} />
        </div>
        {/* Time badge */}
        <div
          className="absolute bottom-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-sm"
          style={{ backgroundColor: "rgba(255,255,255,0.9)", color: "var(--text-muted)" }}
        >
          <Clock className="h-3 w-3" />
          {timeAgo(item.post.createdAt)}
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col flex-1 gap-3">
        <div>
          <h3
            className="text-base font-bold leading-tight mb-1"
            style={{ color: "var(--text-main)", fontFamily: "var(--font-heading)" }}
          >
            {item.post.title}
          </h3>
          <p className="text-sm leading-relaxed line-clamp-2" style={{ color: "var(--text-muted)" }}>
            {item.post.description}
          </p>
        </div>

        {/* Meta */}
        <div
          className="flex items-center gap-4 text-xs font-medium"
          style={{ color: "var(--text-muted)", fontFamily: "var(--font-label)" }}
        >
          <span className="flex items-center gap-1">
            <Package className="h-3.5 w-3.5" />
            {item.post.quantity} servings
          </span>
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            {item.post.city}
          </span>
        </div>

        {/* Donor row */}
        <div className="flex items-center gap-2">
          <div
            className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0"
            style={{ backgroundColor: "var(--primary)" }}
          >
            {item.donor?.name?.[0]?.toUpperCase() ?? "D"}
          </div>
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            By{" "}
            <span className="font-semibold" style={{ color: "var(--text-main)" }}>
              {item.donor?.name ?? "Anonymous"}
            </span>
          </span>
        </div>

        {/* ── Pickup & Contact ── */}
        <div
          className="mt-1 rounded-xl p-4 flex flex-col gap-3 border"
          style={{
            backgroundColor: isApproved ? "rgba(34,197,94,0.06)" : "rgba(0,0,0,0.03)",
            borderColor: isApproved ? "rgba(34,197,94,0.2)" : "var(--border)",
          }}
        >
          <p
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: isApproved ? "#16a34a" : "var(--text-muted)" }}
          >
            {isApproved ? "✓ Pickup Details Unlocked" : "Pickup & Contact"}
          </p>

          {isApproved ? (
            <div className="flex flex-col gap-2.5 text-sm">
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" style={{ color: "var(--primary)" }} />
                <div>
                  <span className="block text-[10px] font-semibold text-gray-400">Pickup Address</span>
                  <span style={{ color: "var(--text-main)" }}>
                    {item.donor.address || "Address not provided by donor."}
                  </span>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Phone className="h-4 w-4 mt-0.5 flex-shrink-0" style={{ color: "var(--primary)" }} />
                <div>
                  <span className="block text-[10px] font-semibold text-gray-400">Donor Contact</span>
                  <a
                    href={`tel:${item.donor.phone}`}
                    className="font-medium hover:underline"
                    style={{ color: "var(--primary)" }}
                  >
                    {item.donor.phone || "Phone not provided."}
                  </a>
                </div>
              </div>

              {item.donor.phone && (
                <a
                  href={`https://wa.me/${item.donor.phone.replace(/\D/g, "")}?text=${encodeURIComponent(
                    `Hello! I'm reaching out regarding the food donation "${item.post.title}" on ZeroHunger.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 w-full flex items-center justify-center gap-2 py-2.5 rounded-full text-xs font-semibold text-white transition-opacity hover:opacity-90 shadow-sm"
                  style={{ backgroundColor: "#25D366" }}
                >
                  <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                    <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.425 2.5 1.144 3.473L6.542 19l3.717-.974c.944.515 2.023.818 3.172.821 3.18 0 5.767-2.587 5.768-5.766 0-3.18-2.587-5.766-5.768-5.766zm3.626 8.243c-.15.424-.766.766-1.071.779-.292.012-.662.115-1.745-.333-1.423-.584-2.316-2.022-2.422-2.164-.106-.14-.779-1.037-.779-1.975 0-.938.493-1.396.67-1.581.157-.163.418-.242.661-.242.081 0 .154.004.22.008.193.01.32.02.46.353.153.364.526 1.277.571 1.368.046.091.077.197.016.319-.061.121-.092.204-.183.311-.091.106-.191.237-.273.318-.091.091-.186.19-.08.371.106.183.473.78 1.012 1.26.694.618 1.277.81 1.459.901.182.091.288.076.395-.045.106-.122.456-.53.577-.714.122-.182.242-.152.41-.091.166.061 1.056.498 1.238.589.182.092.304.137.349.213.045.076.045.438-.106.862z" />
                  </svg>
                  Message on WhatsApp
                </a>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs" style={{ color: "var(--text-muted)" }}>
              <span className="text-base">🔒</span>
              {item.claimStatus === "PENDING"
                ? "Details will be shared once the donor approves your request."
                : "Your request was not approved for this donation."}
            </div>
          )}
        </div>

        {/* Claimed on */}
        <p className="text-[11px] mt-auto" style={{ color: "var(--text-muted)" }}>
          Claimed {timeAgo(item.claimCreatedAt)}
        </p>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────────

export default function ReceiverDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const { claims, loading, fetchClaims } = useClaimsStore();

  useEffect(() => {
    fetchClaims();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const pending = claims.filter((c) => c.claimStatus === "PENDING").length;
  const approved = claims.filter((c) => c.claimStatus === "APPROVED").length;
  const rejected = claims.filter((c) => c.claimStatus === "REJECTED").length;

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: "var(--bg-neutral)" }}>
      {/* ── Navbar ── */}
      <header
        className="sticky top-0 z-50 border-b"
        style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
      >
        <div className="max-w-6xl mx-auto px-4 md:px-6 min-h-[64px] flex flex-col md:flex-row md:items-center justify-between gap-3 py-3 md:py-0">
          {/* Logo & Mobile Actions */}
          <div className="flex items-center justify-between w-full md:w-auto">
            <Link to="/feed" className="flex items-center gap-2">
              <Leaf className="h-5 w-5" style={{ color: "var(--primary)" }} fill="currentColor" />
              <span
                className="text-lg font-bold tracking-tight"
                style={{ color: "var(--primary)", fontFamily: "var(--font-heading)" }}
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
                  <img src={user.image} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <User className="h-4 w-4" />
                )}
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-sm font-medium hover:opacity-70 transition-opacity"
                style={{ color: "var(--text-muted)", fontFamily: "var(--font-label)" }}
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>

          {/* Nav links */}
          <nav className="flex items-center justify-center sm:justify-start gap-1 w-full md:w-auto">
            {[
              { label: "Explore", to: "/feed", active: false },
              { label: "My Claims", to: "/my-claims", active: true },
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

          {/* Desktop Right: avatar + logout */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/edit-profile"
              className="w-8 h-8 rounded-full flex items-center justify-center text-white hover:opacity-80 transition-opacity overflow-hidden"
              style={{ backgroundColor: "var(--primary)" }}
              title="Edit Profile"
            >
              {user?.image ? (
                <img src={user.image} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                <User className="h-4 w-4" />
              )}
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-sm font-medium hover:opacity-70 transition-opacity"
              style={{ color: "var(--text-muted)", fontFamily: "var(--font-label)" }}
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
        <div className="mb-8">
          <h1
            className="text-3xl font-bold mb-1"
            style={{ color: "var(--text-main)", fontFamily: "var(--font-heading)" }}
          >
            My Claims
          </h1>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            Track the status of all your food requests.
          </p>
        </div>

        {/* Stats row */}
        {!loading && claims.length > 0 && (
          <div className="grid grid-cols-3 gap-4 mb-8">
            {[
              { label: "Pending", count: pending, color: "#d97706", bg: "rgba(251,191,36,0.1)", border: "rgba(251,191,36,0.3)" },
              { label: "Approved", count: approved, color: "#16a34a", bg: "rgba(34,197,94,0.1)", border: "rgba(34,197,94,0.3)" },
              { label: "Declined", count: rejected, color: "#dc2626", bg: "rgba(239,68,68,0.1)", border: "rgba(239,68,68,0.2)" },
            ].map(({ label, count, color, bg, border }) => (
              <div
                key={label}
                className="rounded-2xl border p-5 text-center"
                style={{ backgroundColor: bg, borderColor: border }}
              >
                <p className="text-3xl font-bold" style={{ color }}>
                  {count}
                </p>
                <p className="text-xs font-semibold mt-1" style={{ color }}>
                  {label}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="flex justify-center py-32">
            <Loader2 className="h-8 w-8 animate-spin" style={{ color: "var(--primary)" }} />
          </div>
        ) : claims.length === 0 ? (
          <div
            className="rounded-2xl border-2 border-dashed flex flex-col items-center justify-center py-24 text-center"
            style={{ borderColor: "var(--border)" }}
          >
            <UtensilsCrossed className="h-12 w-12 mb-4 opacity-25" style={{ color: "var(--primary)" }} />
            <p className="text-lg font-semibold mb-1" style={{ color: "var(--text-muted)" }}>
              No claims yet
            </p>
            <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>
              Head to Explore to find food available near you.
            </p>
            <Link
              to="/feed"
              className="px-6 py-3 rounded-full text-sm font-semibold text-white"
              style={{ backgroundColor: "var(--primary)" }}
            >
              Explore Food
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {claims.map((item) => (
              <ClaimCard key={item.claimId} item={item} />
            ))}
          </div>
        )}
      </main>

      {/* ── Footer ── */}
      <footer
        className="border-t mt-auto"
        style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
      >
        <div className="max-w-6xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Leaf className="h-4 w-4" style={{ color: "var(--primary)" }} fill="currentColor" />
            <span
              className="font-bold text-sm"
              style={{ color: "var(--primary)", fontFamily: "var(--font-heading)" }}
            >
              ZeroHunger
            </span>
          </div>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            © 2024 ZeroHunger. Cultivating a waste-free world.
          </p>
        </div>
      </footer>
    </div>
  );
}
