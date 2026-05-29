import { useState } from "react";
import { Brain, Lock, LogIn, Mail, UserPlus, UserRound, X } from "lucide-react";
import { loginUser, registerUser, setAuthSession } from "../api";

export default function Login({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [showWelcome, setShowWelcome] = useState(true);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRegistering = mode === "register";

  const chooseAuthMode = (nextMode) => {
    setMode(nextMode);
    setShowWelcome(false);
    setError("");
  };

  const updateForm = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submitAuth = async (event) => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const payload = {
        email: form.email,
        password: form.password,
      };

      const response = isRegistering
        ? await registerUser({ ...payload, name: form.name || "MindTrace user" })
        : await loginUser(payload);

      setAuthSession(response.data);
      onLogin(response.data.user);
    } catch (err) {
      console.error("Authentication failed:", err);
      setError(err.response?.data?.detail ?? "Could not sign you in right now.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      {showWelcome && (
        <div className="welcome-backdrop" role="presentation">
          <section className="welcome-modal" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
            <button type="button" className="welcome-modal__close" onClick={() => setShowWelcome(false)} aria-label="Close welcome">
              <X size={18} />
            </button>
            <div className="welcome-modal__mark" aria-hidden="true">
              <Brain size={32} />
            </div>
            <span className="eyebrow">Welcome to MindTrace</span>
            <h1 id="welcome-title" className="welcome-modal__title">Start with your private wellness space.</h1>
            <p className="panel-copy">
              Login to continue your routine, or create a new account to begin tracking mood, habits, and AI insights.
            </p>
            <div className="welcome-actions">
              <button type="button" className="primary-button" onClick={() => chooseAuthMode("login")}>
                <LogIn size={16} />
                Login
              </button>
              <button type="button" className="secondary-button" onClick={() => chooseAuthMode("register")}>
                <UserPlus size={16} />
                Create account
              </button>
            </div>
          </section>
        </div>
      )}

      <section className="auth-panel">
        <div className="auth-brand">
          <span className="auth-brand__mark">
            <Brain size={26} />
          </span>
          <div>
            <span className="eyebrow">MindTrace</span>
            <h1 className="auth-title">Your private wellness space</h1>
          </div>
        </div>

        <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
          <button type="button" className={mode === "login" ? "is-active" : ""} onClick={() => setMode("login")}>
            Login
          </button>
          <button type="button" className={mode === "register" ? "is-active" : ""} onClick={() => setMode("register")}>
            Create account
          </button>
        </div>

        <form className="auth-form" onSubmit={submitAuth}>
          {isRegistering ? (
            <label className="auth-field">
              <span>Name</span>
              <div className="auth-input-wrap">
                <UserRound size={18} />
                <input type="text" value={form.name} onChange={(event) => updateForm("name", event.target.value)} placeholder="Your name" />
              </div>
            </label>
          ) : null}

          <label className="auth-field">
            <span>Email</span>
            <div className="auth-input-wrap">
              <Mail size={18} />
              <input type="email" value={form.email} onChange={(event) => updateForm("email", event.target.value)} placeholder="you@example.com" required />
            </div>
          </label>

          <label className="auth-field">
            <span>Password</span>
            <div className="auth-input-wrap">
              <Lock size={18} />
              <input
                type="password"
                value={form.password}
                onChange={(event) => updateForm("password", event.target.value)}
                placeholder={isRegistering ? "At least 6 characters" : "Your password"}
                minLength={isRegistering ? 6 : 1}
                required
              />
            </div>
          </label>

          {error ? <p className="auth-error">{error}</p> : null}

          <button type="submit" className="primary-button auth-submit" disabled={isSubmitting}>
            {isSubmitting ? "Please wait..." : isRegistering ? "Create account" : "Login"}
          </button>
        </form>
      </section>
    </main>
  );
}
