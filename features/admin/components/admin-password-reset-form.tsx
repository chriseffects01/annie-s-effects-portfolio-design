"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { adminService } from "@/features/admin/services/admin-service";

const resetTokenPattern = /^[A-Za-z0-9_-]{43}$/;
const resetRedirectDelay = 1400;

function readResetToken(): string | null {
  const token = new URLSearchParams(window.location.hash.slice(1)).get("token");
  window.history.replaceState(
    null,
    "",
    `${window.location.pathname}${window.location.search}`,
  );
  return token && resetTokenPattern.test(token) ? token : null;
}

export function AdminPasswordResetForm() {
  const router = useRouter();
  const submitting = useRef(false);
  const [token, setToken] = useState<string | null>(null);
  const [tokenChecked, setTokenChecked] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setToken(readResetToken());
      setTokenChecked(true);
    }, 0);
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!success) return;
    const timeout = window.setTimeout(
      () => router.replace("/admin/login?reset=success"),
      resetRedirectDelay,
    );
    return () => window.clearTimeout(timeout);
  }, [router, success]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current || !token) return;

    const length = Array.from(password).length;
    if (length < 12 || length > 128) {
      setError("Your password must be between 12 and 128 characters.");
      return;
    }
    if (password !== confirmation) {
      setError("The passwords do not match.");
      return;
    }

    submitting.current = true;
    setLoading(true);
    setError(null);
    try {
      await adminService.resetPassword(token, password);
      setSuccess(true);
    } catch (reason) {
      const code =
        typeof reason === "object" &&
        reason !== null &&
        "code" in reason &&
        typeof reason.code === "string"
          ? reason.code
          : undefined;
      setError(
        code === "INVALID_OR_EXPIRED_RESET_TOKEN"
          ? "This reset link is invalid, expired, or already used. Request a new link."
          : "We couldn't reset your password right now. Please try again.",
      );
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  return (
    <main className="admin-auth-page">
      <section className="admin-auth-card" aria-labelledby="reset-password-title">
        <Link className="admin-back-link" href="/admin/login">
          <ArrowLeft size={15} aria-hidden="true" /> Back to sign in
        </Link>
        <p className="admin-eyebrow">Annie Creates · Private studio</p>
        <h1 id="reset-password-title">Choose a new password.</h1>
        <p className="admin-muted">
          Use a password between 12 and 128 characters.
        </p>
        {!tokenChecked ? (
          <p className="admin-form-status" role="status">Checking your secure link…</p>
        ) : !token ? (
          <div className="admin-form-status" role="alert">
            This reset link is invalid or expired.{" "}
            <Link className="admin-auth-secondary-link" href="/admin/forgot-password">
              Request a new link
            </Link>
          </div>
        ) : success ? (
          <p className="admin-form-status" role="status">
            Your password has been reset. Redirecting you to sign in…
          </p>
        ) : (
          <form className="admin-login-form" onSubmit={handleSubmit} noValidate>
            <label htmlFor="new-password">New password</label>
            <div className="admin-password-field">
              <input
                id="new-password"
                name="new-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "reset-password-error" : "password-guidance"}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError(null);
                }}
              />
              <button
                className="admin-password-toggle"
                type="button"
                aria-label={showPassword ? "Hide new password" : "Show new password"}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            <p id="password-guidance" className="admin-muted">
              12–128 characters; spaces are allowed.
            </p>
            <label htmlFor="confirm-password">Confirm new password</label>
            <div className="admin-password-field">
              <input
                id="confirm-password"
                name="confirm-password"
                type={showConfirmation ? "text" : "password"}
                autoComplete="new-password"
                required
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "reset-password-error" : undefined}
                value={confirmation}
                onChange={(event) => {
                  setConfirmation(event.target.value);
                  setError(null);
                }}
              />
              <button
                className="admin-password-toggle"
                type="button"
                aria-label={showConfirmation ? "Hide confirmation" : "Show confirmation"}
                aria-pressed={showConfirmation}
                onClick={() => setShowConfirmation((visible) => !visible)}
              >
                {showConfirmation ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {error && (
              <p id="reset-password-error" className="admin-form-error" role="alert">
                {error}
              </p>
            )}
            <button
              className="admin-button admin-login-submit"
              type="submit"
              disabled={loading}
              aria-busy={loading}
            >
              {loading ? "Resetting password…" : "Reset password"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
