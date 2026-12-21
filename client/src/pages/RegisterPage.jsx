import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { isValidEmail } from "../lib/validation.js";

export default function RegisterPage() {
  const { register, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", contactNumber: "", password: "" });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (!isLoading && isAuthenticated) return <Navigate to="/" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!isValidEmail(form.email)) {
      setError("Enter a complete email address, such as name@example.co.");
      return;
    }

    const digits = form.contactNumber.replace(/\D/g, "");
    if (form.contactNumber && (digits.length < 8 || digits.length > 15 || !/^\+?[0-9\s().-]+$/.test(form.contactNumber.trim()))) {
      setError("Contact number must contain 8 to 15 digits and may start with +.");
      return;
    }

    setSubmitting(true);

    try {
      const result = await register({
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        contactNumber: form.contactNumber.trim(),
      });
      setMessage(result.message || "Account request complete. You can now log in.");
      window.setTimeout(() => navigate("/login", { replace: true }), 1200);
    } catch (registrationError) {
      setError(registrationError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-4xl overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm md:grid-cols-2">
      <div className="bg-[#e2f5e8] p-8 sm:p-10">
        <p className="text-sm font-bold uppercase tracking-[0.14em] text-emerald-800">Join the good finds</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight">Your campus community, one great find at a time.</h1>
        <p className="mt-4 leading-7 text-stone-600">Create an account to find your next favorite thing—or pass one along.</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4 p-6 sm:p-10">
        <div>
          <label htmlFor="name" className="mb-2 block text-sm font-bold">Your name</label>
          <input id="name" autoComplete="name" required minLength={2} maxLength={80} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="w-full rounded-xl border border-stone-300 px-4 py-3 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100" placeholder="Alex Student" aria-describedby="name-help" />
          <p id="name-help" className="mt-1 text-xs text-stone-500">Use the name you want other students to recognize.</p>
        </div>
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-bold">Email address</label>
          <input id="email" type="email" autoComplete="email" required maxLength={254} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="w-full rounded-xl border border-stone-300 px-4 py-3 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100" placeholder="you@example.com" />
          <p className="mt-1 text-xs text-stone-500">Use a complete domain such as .co, .edu, or .com.</p>
        </div>
        <div>
          <label htmlFor="contact-number" className="mb-2 block text-sm font-bold">Contact number <span className="font-normal text-stone-500">(optional)</span></label>
          <input id="contact-number" type="tel" autoComplete="tel" inputMode="tel" maxLength={20} value={form.contactNumber} onChange={(event) => setForm({ ...form, contactNumber: event.target.value })} className="w-full rounded-xl border border-stone-300 px-4 py-3 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100" placeholder="+1 555 123 4567" aria-describedby="contact-help" />
          <p id="contact-help" className="mt-1 text-xs text-stone-500">If added, use 8–15 digits. This number stays private and is not shown on listings.</p>
        </div>
        <div>
          <label htmlFor="password" className="mb-2 block text-sm font-bold">Password</label>
          <div className="relative">
            <input id="password" type={showPassword ? "text" : "password"} autoComplete="new-password" required minLength={8} maxLength={128} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="w-full rounded-xl border border-stone-300 px-4 py-3 pr-20 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100" placeholder="At least 8 characters" aria-describedby="password-help" />
            <button type="button" onClick={() => setShowPassword((visible) => !visible)} className="absolute inset-y-0 right-3 my-auto h-10 px-2 text-sm font-semibold text-violet-700 hover:text-violet-900" aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? "Hide" : "Show"}</button>
          </div>
          <p id="password-help" className="mt-1 text-xs text-stone-500">Use 8–128 characters.</p>
        </div>
        {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {message && <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{message}</p>}
        <button disabled={submitting} className="w-full rounded-xl bg-violet-700 px-5 py-3 font-bold text-white transition hover:bg-violet-800 disabled:cursor-wait disabled:opacity-60">{submitting ? "Creating your account…" : "Create account"}</button>
        <p className="text-center text-sm text-stone-600">Already a member? <Link to="/login" className="font-bold text-violet-700 hover:underline">Log in</Link></p>
      </form>
    </div>
  );
}
