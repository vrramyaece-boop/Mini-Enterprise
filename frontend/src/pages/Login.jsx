// src/pages/Login.jsx
// Login form — sends email+password to /auth/login, stores JWT token

import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();

  // Form state
  const [form, setForm]       = useState({ email: "", password: "" });
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);

  // Update form field on every keystroke
  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();   // prevent page refresh
    setError("");
    setLoading(true);

    try {
      // POST /auth/login → returns { access_token, token_type }
      const { data: tokenData } = await api.post("/auth/login", form);

      // GET /auth/me → returns the logged-in user's details
      const { data: userData } = await api.get("/auth/me", {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      });

      // Save to localStorage + context, then redirect to /dashboard
      login(userData, tokenData.access_token);

    } catch (err) {
      setError(err.response?.data?.detail || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4"
         style={{ background: "linear-gradient(135deg, #f0f4ff 0%, #e8ecfb 100%)" }}>

      <div className="w-full max-w-md fade-up">

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="font-display text-4xl mb-2" style={{ color: "var(--brand)" }}>
            TaskFlow
          </h1>
          <p style={{ color: "var(--muted)" }} className="text-sm">
            Sign in to your workspace
          </p>
        </div>

        {/* Card */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-6">Welcome back</h2>

          {/* Error banner */}
          {error && (
            <div className="mb-4 p-3 rounded-xl text-sm text-red-700 bg-red-50 border border-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--muted)" }}>
                Email address
              </label>
              <input
                className="input-field"
                type="email"
                name="email"
                placeholder="you@company.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--muted)" }}>
                Password
              </label>
              <input
                className="input-field"
                type="password"
                name="password"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>

            <button className="btn-primary mt-2" type="submit" disabled={loading}>
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>

          <p className="text-center text-sm mt-5" style={{ color: "var(--muted)" }}>
            No account?{" "}
            <Link to="/register" className="font-semibold" style={{ color: "var(--brand)" }}>
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
