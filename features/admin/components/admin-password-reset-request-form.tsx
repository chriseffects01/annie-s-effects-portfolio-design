"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { adminService } from "@/features/admin/services/admin-service";

export function AdminPasswordResetRequestForm() {
  const submitting = useRef(false);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;

    submitting.current = true;
    setLoading(true);
    setError(null);
    try {
      await adminService.requestPasswordReset(email.trim());
      setSubmitted(true);
    } catch {
      setError("We couldn't process your request right now. Please try again.");
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  return (
    <main className="admin-auth-page">
      <section className="admin-auth-card" aria-labelledby="password-recovery-title">
        <Link className="admin-back-link" href="/admin/login">
          <ArrowLeft size={15} aria-hidden="true" /> Back to sign in
        </Link>
        <p className="admin-eyebrow">Annie Creates · Private studio</p>
        <h1 id="password-recovery-title">A way back in.</h1>
        <p className="admin-muted">
          Enter your administrator email and we’ll send a secure reset link if an
          account matches.
        </p>
        {submitted ? (
          <p className="admin-form-status" role="status">
            If an account exists for that email, a password reset link will be
            sent. Check your inbox and spam folder.
          </p>
        ) : (
          <form className="admin-login-form" onSubmit={handleSubmit}>
            <label htmlFor="recovery-email">Email address</label>
            <input
              id="recovery-email"
              name="email"
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              required
              maxLength={254}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "recovery-error" : undefined}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError(null);
              }}
            />
            {error && (
              <p id="recovery-error" className="admin-form-error" role="alert">
                {error}
              </p>
            )}
            <button
              className="admin-button admin-login-submit"
              type="submit"
              disabled={loading}
              aria-busy={loading}
            >
              {loading ? "Sending request…" : "Send reset link"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
