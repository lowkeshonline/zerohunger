import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Save,
  Loader2,
  User,
  Phone,
  Home,
  Image,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import api from "@/api/axios";
import { useAuth } from "@/context/AuthContext";
import { updateProfileSchema } from "@/lib/validations";
import { toast } from "sonner";

export default function EditProfile() {
  const navigate = useNavigate();
  const { updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    image: "",
    currentPassword: "",
    password: "",
  });

  useEffect(() => {
    // Fetch current user details
    const fetchUser = async () => {
      try {
        const res = await api.get("/auth/me");
        const u = res.data.data;
        setForm({
          name: u.name || "",
          phone: u.phone || "",
          address: u.address || "",
          image: u.image || "",
          currentPassword: "",
          password: "",
        });
      } catch (err: any) {
        setError("Failed to fetch user data.");
      }
    };

    fetchUser();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const parsed = updateProfileSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Validation failed");
      return;
    }

    setLoading(true);

    try {
      const payload: any = { ...parsed.data };
      if (!payload.password) {
        delete payload.password; // Do not send empty password
      }

      await api.put("/auth/profile", payload);
      updateUser({
        name: form.name,
        image: form.image,
        phone: form.phone,
        address: form.address,
      });
      toast.success("Profile updated successfully!");

      // Navigate back after a small delay to let user see success
      setTimeout(() => {
        navigate(-1);
      }, 1000);
    } catch (err: any) {
      const msg = err.response?.data?.message || "Failed to update profile.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "var(--bg-neutral)" }}
    >
      {/* ── Header ── */}
      <header
        className="sticky top-0 z-50 border-b"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
        }}
      >
        <div className="max-w-xl mx-auto px-6 h-16 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm font-semibold transition-opacity hover:opacity-70"
            style={{
              color: "var(--text-main)",
              fontFamily: "var(--font-label)",
            }}
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
          <span
            className="text-base font-bold"
            style={{
              color: "var(--primary)",
              fontFamily: "var(--font-heading)",
            }}
          >
            Edit Profile
          </span>
          <div className="w-12" /> {/* Spacer */}
        </div>
      </header>

      {/* ── Content ── */}
      <main className="flex-1 max-w-xl mx-auto w-full px-6 py-10 flex flex-col justify-center">
        <div
          className="rounded-2xl border p-8 flex flex-col gap-6"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
            boxShadow: "var(--shadow)",
          }}
        >
          <div className="text-center">
            <h1
              className="text-2xl font-bold mb-1"
              style={{
                color: "var(--text-main)",
                fontFamily: "var(--font-heading)",
              }}
            >
              Update Your Details
            </h1>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Keep your profile up to date for reliable food tracking.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Name */}
            <div className="space-y-1.5">
              <Label
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                Full Name
              </Label>
              <div className="relative">
                <User
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4"
                  style={{ color: "var(--text-muted)" }}
                />
                <Input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="John Doe"
                  className="pl-10 h-[48px]"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--surface)",
                    color: "var(--text-main)",
                  }}
                />
              </div>
            </div>

            {/* Phone */}
            <div className="space-y-1.5">
              <Label
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                Phone Number
              </Label>
              <div className="relative">
                <Phone
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4"
                  style={{ color: "var(--text-muted)" }}
                />
                <Input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  placeholder="+91 9876543210"
                  className="pl-10 h-[48px]"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--surface)",
                    color: "var(--text-main)",
                  }}
                />
              </div>
            </div>

            {/* Address */}
            <div className="space-y-1.5">
              <Label
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                Address
              </Label>
              <div className="relative">
                <Home
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4"
                  style={{ color: "var(--text-muted)" }}
                />
                <Input
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  required
                  placeholder="123, Green Avenue"
                  className="pl-10 h-[48px]"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--surface)",
                    color: "var(--text-main)",
                  }}
                />
              </div>
            </div>

            {/* Avatar URL */}
            <div className="space-y-1.5">
              <Label
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                Profile Image URL
              </Label>
              <div className="relative">
                <Image
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4"
                  style={{ color: "var(--text-muted)" }}
                />
                <Input
                  name="image"
                  value={form.image}
                  onChange={handleChange}
                  placeholder="https://example.com/avatar.jpg"
                  className="pl-10 h-[48px]"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--surface)",
                    color: "var(--text-main)",
                  }}
                />
              </div>
            </div>

            {/* Current Password */}
            <div className="space-y-1.5">
              <Label
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                Current Password (Required to change password)
              </Label>
              <div className="relative">
                <Lock
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4"
                  style={{ color: "var(--text-muted)" }}
                />
                <Input
                  name="currentPassword"
                  type="password"
                  value={form.currentPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="pl-10 h-[48px]"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--surface)",
                    color: "var(--text-main)",
                  }}
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <Label
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: "var(--text-muted)" }}
              >
                New Password (Leave blank to keep current)
              </Label>
              <div className="relative">
                <Lock
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4"
                  style={{ color: "var(--text-muted)" }}
                />
                <Input
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="pl-10 h-[48px]"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--surface)",
                    color: "var(--text-main)",
                  }}
                />
              </div>
            </div>

            {error && (
              <p
                className="text-sm text-center"
                style={{ color: "var(--danger)" }}
              >
                {error}
              </p>
            )}

            {success && (
              <p
                className="text-sm text-center"
                style={{ color: "var(--primary)" }}
              >
                {success}
              </p>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full mt-2 font-semibold text-sm h-[48px] rounded-full flex items-center justify-center gap-2 hover:opacity-90"
              style={{ backgroundColor: "var(--primary)", color: "white" }}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
