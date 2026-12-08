import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api/client.js";
import Button from "../Button.jsx";

export default function AuthDialog({ mode, destination, onClose, onSuccess }) {
  const [signup, setSignup] = useState(mode === "signup");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    const formData = new FormData(event.currentTarget);
    const payload = {
      email: formData.get("email").trim(),
      password: formData.get("password"),
    };
    if (signup) payload.name = formData.get("name").trim();

    try {
      const { user } = await api(`/api/${signup ? "signup" : "login"}`, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      onSuccess(user);
      if (destination) navigate(destination);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 grid place-items-center bg-slate-950/45 p-4 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="relative w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl sm:p-9"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
      >
        <button type="button" className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-xl text-slate-500 hover:bg-slate-200" onClick={onClose} aria-label="Close dialog">×</button>
        <div className="mb-7 text-center">
          <span className="mx-auto mb-4 grid h-11 w-11 place-items-center rounded-xl bg-brand-500 text-white">✚</span>
          <h2 id="auth-title" className="font-display text-2xl font-extrabold text-navy">{signup ? "Create your account" : "Welcome back"}</h2>
          <p className="mt-2 text-sm text-muted">{signup ? "Join CarePoint to book and manage your care." : "Log in to manage your appointments."}</p>
        </div>
        <form className="space-y-4" onSubmit={submit}>
          {signup && (
            <label className="form-label">
              Your name
              <input className="form-input" name="name" autoComplete="name" minLength="2" maxLength="80" required />
            </label>
          )}
          <label className="form-label">
            Email address
            <input className="form-input" name="email" type="email" autoComplete="email" maxLength="254" required />
          </label>
          <label className="form-label">
            Password
            <input className="form-input" name="password" type="password" autoComplete={signup ? "new-password" : "current-password"} minLength="8" maxLength="72" required />
          </label>
          {error && <p className="text-sm font-medium text-red-600" role="alert">{error}</p>}
          <Button type="submit" className="w-full" disabled={submitting}>{submitting ? "Please wait…" : signup ? "Create account" : "Log in"}</Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted">
          {signup ? "Already have an account?" : "New to CarePoint?"}{" "}
          <button type="button" className="font-bold text-brand-600 hover:underline" onClick={() => { setSignup(!signup); setError(""); }}>
            {signup ? "Log in" : "Create an account"}
          </button>
        </p>
      </section>
    </div>
  );
}
