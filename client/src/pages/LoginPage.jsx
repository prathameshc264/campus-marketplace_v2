import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { isValidEmail } from "../lib/validation.js";

export default function LoginPage() {
  const { login, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (!isLoading && isAuthenticated) return <Navigate to="/" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!isValidEmail(form.email)) {
      setError("Enter a complete email address, such as name@example.co.");
      return;
    }
    setSubmitting(true);

    try {
      await login({ ...form, email: form.email.trim() });
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-4xl overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm md:grid-cols-2">
      <div className="bg-[#eeeaff] p-8 sm:p-10">
        <p className="text-sm font-bold uppercase tracking-[0.14em] text-violet-700">Welcome back</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight">Your campus finds are waiting.</h1>
        <p className="mt-4 leading-7 text-stone-600">Sign in to save favorites, post a listing, and keep up with your marketplace.</p>
        <div className="mt-8 rounded-2xl bg-white/75 p-5">
          <p className="font-bold">Buy nearby. Pass it on.</p>
          <p className="mt-1 text-sm text-stone-600">Good things deserve another semester.</p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="space-y-5 p-8 sm:p-10">
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-bold">Email address</label>
          <input id="email" type="email" autoComplete="email" required maxLength={254} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="w-full rounded-xl border border-stone-300 px-4 py-3 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100" placeholder="you@example.com" />
          <p className="mt-1 text-xs text-stone-500">Use the complete email domain you registered with.</p>
        </div>
        <div>
          <label htmlFor="password" className="mb-2 block text-sm font-bold">Password</label>
          <div className="relative">
            <input id="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required maxLength={128} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="w-full rounded-xl border border-stone-300 px-4 py-3 pr-20 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100" placeholder="Your password" />
            <button type="button" onClick={() => setShowPassword((visible) => !visible)} className="absolute inset-y-0 right-3 my-auto h-10 px-2 text-sm font-semibold text-violet-700 hover:text-violet-900" aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? "Hide" : "Show"}</button>
          </div>
        </div>
        {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        <button disabled={submitting} className="w-full rounded-xl bg-violet-700 px-5 py-3 font-bold text-white transition hover:bg-violet-800 disabled:cursor-wait disabled:opacity-60">{submitting ? "Signing you in…" : "Log in"}</button>
        <p className="text-center text-sm text-stone-600">New around here? <Link to="/register" className="font-bold text-violet-700 hover:underline">Create an account</Link></p>
      </form>
    </div>
  );
}
