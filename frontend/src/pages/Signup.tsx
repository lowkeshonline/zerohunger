import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Phone,
  ArrowRight,
  Home,
} from "lucide-react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { GoogleLogin } from "@react-oauth/google";
import { signupSchema } from "@/lib/validations";

export default function Signup() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [role, setRole] = useState<"DONOR" | "RECEIVER">("DONOR");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    address: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const parsed = signupSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Validation failed");
      return;
    }

    setLoading(true);
    try {
      await api.post("/auth/signup", { ...parsed.data, role });
      const res = await api.post("/auth/login", {
        email: parsed.data.email,
        password: parsed.data.password,
      });
      login(res.data.data.token);
      toast.success("Welcome to ZeroHunger!");
      navigate(role === "DONOR" ? "/dashboard" : "/feed");
    } catch (err: any) {
      const msg = err.response?.data?.message || "Something went wrong.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async (credentialResponse: any) => {
    setLoading(true);
    setError("");
    try {
      const res = await api.post("/auth/google", {
        idToken: credentialResponse.credential,
        role,
      });
      login(res.data.data.token);
      toast.success("Signed up successfully with Google!");
      navigate(role === "DONOR" ? "/dashboard" : "/feed");
    } catch (err: any) {
      const msg = err.response?.data?.message || "Google signup failed.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="w-full flex h-screen overflow-hidden">
      {/* ── Left Panel ─── */}
      <section className="hidden lg:block lg:w-1/2 h-screen relative flex-shrink-0">
        <img
          src="https://images.pexels.com/photos/6591148/pexels-photo-6591148.jpeg"
          alt="Volunteers packing food"
          className="h-full w-full object-cover"
        />
        {/* Overlays */}
        <div className="absolute inset-0 bg-primary/30 mix-blend-multiply" />
        <div
          className="absolute bottom-0 left-0 right-0 h-1/2 pointer-events-none"
          style={{
            background:
              "linear-gradient(to top, var(--primary) 0%, transparent 100%)",
            opacity: 0.9,
          }}
        />

        {/* Text content */}
        <div className="absolute bottom-0 left-0 right-0 p-14 text-white flex flex-col gap-6">
          <div>
            <h1
              className="text-4xl font-bold leading-tight mb-4"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              Redistributing surplus
              <br />
              to those who need it most.
            </h1>
            <p className="text-white/80 text-base leading-relaxed max-w-sm">
              Join our community connecting generous donors with local food
              banks and individuals. Every contribution makes a difference.
            </p>
          </div>
          <div className="flex items-center gap-10 pt-6 border-t border-white/20">
            <div>
              <p className="text-2xl font-bold">2.4M</p>
              <p
                className="text-xs uppercase tracking-widest text-white/70 mt-0.5"
                style={{ fontFamily: "var(--font-label)" }}
              >
                Meals Rescued
              </p>
            </div>
            <div>
              <p className="text-2xl font-bold">150+</p>
              <p
                className="text-xs uppercase tracking-widest text-white/70 mt-0.5"
                style={{ fontFamily: "var(--font-label)" }}
              >
                Active Cities
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Right Panel ─── */}
      <section
        className="flex-1 h-screen flex flex-col items-center justify-center overflow-y-auto"
        style={{ backgroundColor: "var(--surface)" }}
      >
        <div className="w-full max-w-md px-6 py-10">
          {/* Logo */}
          <div className="mb-8">
            <span
              className="text-2xl font-bold tracking-tight"
              style={{
                color: "var(--primary)",
                fontFamily: "var(--font-heading)",
              }}
            >
              ZeroHunger
            </span>
          </div>

          {/* Header */}
          <div className="mb-8">
            <h2
              className="text-3xl font-bold leading-tight"
              style={{
                color: "var(--text-main)",
                fontFamily: "var(--font-heading)",
              }}
            >
              Create your account
            </h2>
            <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
              Start making a difference today.
            </p>
          </div>

          {/* Auth toggle */}
          <div
            className="flex p-1 rounded-full mb-8"
            style={{ backgroundColor: "var(--border)" }}
          >
            <span
              className="flex-1 py-2 text-center rounded-full shadow-sm text-xs font-semibold uppercase tracking-wider"
              style={{
                backgroundColor: "var(--surface)",
                color: "var(--text-main)",
                fontFamily: "var(--font-label)",
              }}
            >
              Sign Up
            </span>
            <Link
              to="/login"
              className="flex-1 py-2 text-center rounded-full text-xs font-semibold uppercase tracking-wider hover:opacity-80 transition-opacity"
              style={{
                color: "var(--text-muted)",
                fontFamily: "var(--font-label)",
              }}
            >
              Log In
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            
            {/* Google Signup */}
            <div className="flex justify-center mb-2">
              <GoogleLogin
                onSuccess={handleGoogleLogin}
                onError={() => {
                  setError("Google Login Failed");
                  toast.error("Google Login Failed");
                }}
                shape="pill"
                width="100%"
                text="signup_with"
              />
            </div>
            
            <div className="flex items-center gap-4 my-2">
              <div className="flex-1 h-px bg-[var(--border)]"></div>
              <span className="text-xs uppercase tracking-wider text-[var(--text-muted)] font-semibold">Or</span>
              <div className="flex-1 h-px bg-[var(--border)]"></div>
            </div>

            {/* Role selector */}
            <div className="flex gap-3 mb-2">
              {(["DONOR", "RECEIVER"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className="flex-1 py-2.5 rounded-lg text-sm font-semibold border transition-all duration-200"
                  style={{
                    backgroundColor:
                      role === r ? "var(--primary)" : "transparent",
                    color: role === r ? "white" : "var(--text-muted)",
                    borderColor:
                      role === r ? "var(--primary)" : "var(--border)",
                    fontFamily: "var(--font-label)",
                  }}
                >
                  {r === "DONOR" ? "I'm a Donor" : "I Need Food"}
                </button>
              ))}
            </div>

            {/* Full Name */}
            <div className="space-y-1.5">
              <Label
                htmlFor="name"
                className="text-xs font-semibold uppercase tracking-wider"
                style={{
                  color: "var(--text-muted)",
                  fontFamily: "var(--font-label)",
                }}
              >
                Full Name
              </Label>
              <div className="relative">
                <User
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4"
                  style={{ color: "var(--text-muted)" }}
                />
                <Input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="Your full name"
                  className="pl-10 py-6"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--surface)",
                    color: "var(--text-main)",
                  }}
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <Label
                htmlFor="email"
                className="text-xs font-semibold uppercase tracking-wider"
                style={{
                  color: "var(--text-muted)",
                  fontFamily: "var(--font-label)",
                }}
              >
                Email Address
              </Label>
              <div className="relative">
                <Mail
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4"
                  style={{ color: "var(--text-muted)" }}
                />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="hello@example.com"
                  className="pl-10 py-6"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--surface)",
                    color: "var(--text-main)",
                  }}
                />
              </div>
            </div>

            {/* Phone + City */}
            <div className="flex gap-3">
              <div className="flex-1 space-y-1.5">
                <Label
                  htmlFor="phone"
                  className="text-xs font-semibold uppercase tracking-wider"
                  style={{
                    color: "var(--text-muted)",
                    fontFamily: "var(--font-label)",
                  }}
                >
                  Phone
                </Label>
                <div className="relative">
                  <Phone
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4"
                    style={{ color: "var(--text-muted)" }}
                  />
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={handleChange}
                    required
                    placeholder="+91 98765..."
                    className="pl-10 h-[52px]"
                    style={{
                      borderColor: "var(--border)",
                      backgroundColor: "var(--surface)",
                      color: "var(--text-main)",
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Address */}
            <div className="space-y-1.5">
              <Label
                htmlFor="address"
                className="text-xs font-semibold uppercase tracking-wider"
                style={{
                  color: "var(--text-muted)",
                  fontFamily: "var(--font-label)",
                }}
              >
                Street Address
              </Label>
              <div className="relative">
                <Home
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4"
                  style={{ color: "var(--text-muted)" }}
                />
                <Input
                  id="address"
                  name="address"
                  type="text"
                  value={form.address}
                  onChange={handleChange}
                  required
                  placeholder="Apartment, street, locality"
                  className="pl-10 py-6"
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
                htmlFor="password"
                className="text-xs font-semibold uppercase tracking-wider"
                style={{
                  color: "var(--text-muted)",
                  fontFamily: "var(--font-label)",
                }}
              >
                Password
              </Label>
              <div className="relative">
                <Lock
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4"
                  style={{ color: "var(--text-muted)" }}
                />
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={handleChange}
                  required
                  placeholder="••••••••"
                  className="pl-10 pr-10 py-6"
                  style={{
                    borderColor: "var(--border)",
                    backgroundColor: "var(--surface)",
                    color: "var(--text-main)",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 hover:opacity-70 transition-opacity"
                  style={{ color: "var(--text-muted)" }}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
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

            {/* Submit */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-5 rounded-full font-semibold text-base flex items-center justify-center gap-2 group disabled:opacity-60 transition-all"
              style={{ backgroundColor: "var(--primary)", color: "white" }}
            >
              {loading ? "Creating account..." : "Create Account"}
              {!loading && (
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              )}
            </Button>
          </form>

          {/* Footer */}
          <div
            className="mt-8 text-center pt-6"
            style={{ borderTop: "1px solid var(--border)" }}
          >
            <p className="text-[13px]" style={{ color: "var(--text-muted)" }}>
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold hover:underline"
                style={{ color: "var(--primary)" }}
              >
                Log in
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
