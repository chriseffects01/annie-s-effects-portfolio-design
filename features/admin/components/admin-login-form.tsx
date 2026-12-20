"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { NotificationToast } from "@/components/notification-toast";
import { useAdminAuth } from "@/features/admin/auth/admin-auth-provider";

const welcomeRedirectDelay = 1800;

export function AdminLoginForm({
  nextPath,
  passwordResetComplete = false,
  passwordChanged = false,
}: {
  nextPath: string;
  passwordResetComplete?: boolean;
  passwordChanged?: boolean;
}) {
  const { status, login, refreshSession } = useAdminAuth();
  const router = useRouter();
  const submitting = useRef(false);
  const justLoggedIn = useRef(false);
  const passwordChangedCheckStarted = useRef(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [welcomeMessage, setWelcomeMessage] = useState<string | null>(null);
  const [resetMessageDismissed, setResetMessageDismissed] = useState(false);
  const resetMessage =
    (passwordChanged || passwordResetComplete) && !resetMessageDismissed
      ? passwordChanged
        ? "Your password was updated. Sign in again with your new password."
        : "Your password has been reset. Sign in with your new password."
      : null;

  useEffect(() => {
    if (passwordChanged) {
      window.history.replaceState(null, "", "/admin/login");
      if (!passwordChangedCheckStarted.current) {
        passwordChangedCheckStarted.current = true;
        void refreshSession();
      }
      return;
    }
    if (passwordResetComplete) {
      window.history.replaceState(null, "", "/admin/login");
    }
  }, [passwordChanged, passwordResetComplete, refreshSession]);

  useEffect(() => {
    if (
      !passwordChanged &&
      status === "authenticated" &&
      !submitting.current &&
      !justLoggedIn.current
    ) {
      router.replace(nextPath);
    }
  }, [nextPath, passwordChanged, router, status]);

  useEffect(() => {
    if (!welcomeMessage) return;

    const timeout = window.setTimeout(
      () => router.replace("/admin"),
      welcomeRedirectDelay,
    );
    return () => window.clearTimeout(timeout);
  }, [router, welcomeMessage]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || justLoggedIn.current) return;
    submitting.current = true;
    setLoading(true);
    setError(null);
    setWelcomeMessage(null);
    try {
      await login(email.trim(), password);
      justLoggedIn.current = true;
      setWelcomeMessage("Welcome back. Your studio is ready.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "We couldn't sign you in. Please try again.");
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  return (
    <main className="admin-auth-page">
      <section className="admin-auth-card" aria-labelledby="admin-login-title">
        <Link className="admin-back-link" href="/" aria-label="Back to Annie Creates">
          <ArrowLeft size={15} /> Portfolio
        </Link>
        <p className="admin-eyebrow">Annie Creates · Private studio</p>
        <h1 id="admin-login-title">Welcome back.</h1>
        <p className="admin-muted">Sign in to continue to your workspace.</p>
        <form className="admin-login-form" onSubmit={handleSubmit}>
          <label htmlFor="admin-email">Email address</label>
          <input
            id="admin-email" name="email" type="email" autoComplete="username"
            autoCapitalize="none" spellCheck={false} required maxLength={254}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "admin-login-error" : undefined}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setError(null);
            }}
          />
          <label htmlFor="admin-password">Password</label>
          <div className="admin-password-field">
            <input
              id="admin-password" name="password" type={showPassword ? "text" : "password"}
              autoComplete="current-password" required maxLength={128}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "admin-login-error" : undefined}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError(null);
              }}
            />
            <button
              className="admin-password-toggle" type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}
            >{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
          </div>
          <Link className="admin-auth-secondary-link" href="/admin/forgot-password">
            Forgot password?
          </Link>
          {error && <p id="admin-login-error" className="admin-form-error" role="alert">{error}</p>}
          <button
            className="admin-button admin-login-submit"
            type="submit"
            disabled={loading || Boolean(welcomeMessage)}
            aria-busy={loading}
          >
            <span aria-live="polite">
              {loading ? "Signing in…" : welcomeMessage ? "Signed in" : "Sign in"}
            </span>
          </button>
        </form>
      </section>
      {welcomeMessage && (
        <NotificationToast
          kind="success"
          message={welcomeMessage}
          onDismiss={() => {
            setWelcomeMessage(null);
            router.replace("/admin");
          }}
        />
      )}
      {!welcomeMessage && resetMessage && (
        <NotificationToast
          kind="success"
          message={resetMessage}
          onDismiss={() => setResetMessageDismissed(true)}
        />
      )}
    </main>
  );
}
