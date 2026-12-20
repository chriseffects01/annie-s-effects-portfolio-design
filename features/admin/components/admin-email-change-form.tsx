"use client";

import { useRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import type { ApiError } from "@/lib/api-client";
import { adminService } from "@/features/admin/services/admin-service";

function isApiError(error: unknown): error is ApiError {
  return error instanceof Error;
}

export function AdminEmailChangeForm({
  currentEmail,
  onPendingEmailChange,
}: {
  currentEmail: string;
  onPendingEmailChange: (email: string) => void;
}) {
  const submitting = useRef(false);
  const [email, setEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Enter a valid email address.");
      return;
    }
    if (normalizedEmail === currentEmail.toLowerCase()) {
      setError("Enter an address different from your current email.");
      return;
    }

    submitting.current = true;
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const result = await adminService.requestEmailChange(
        normalizedEmail,
        currentPassword,
      );
      onPendingEmailChange(result.pendingEmail);
      setCurrentPassword("");
      setMessage(`A verification link has been sent to ${result.pendingEmail}.`);
    } catch (reason) {
      setError(
        isApiError(reason)
          ? reason.message
          : "We couldn't request an email change. Please try again.",
      );
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  return (
    <section className="admin-settings-card" aria-labelledby="change-email-title">
      <p className="admin-settings-label">Account</p>
      <h2 id="change-email-title">Change email</h2>
      <p className="admin-muted">
        Your current email stays active until you verify the new address.
        Requesting another change replaces any earlier pending link.
      </p>
      <form className="admin-settings-form" onSubmit={handleSubmit} noValidate>
        <label htmlFor="account-new-email">New email address</label>
        <input
          id="account-new-email"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          required
          maxLength={254}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "email-change-error" : undefined}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setError(null);
          }}
        />
        <label htmlFor="email-current-password">Confirm with current password</label>
        <div className="admin-password-field">
          <input
            id="email-current-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "email-change-error" : undefined}
            value={currentPassword}
            onChange={(event) => {
              setCurrentPassword(event.target.value);
              setError(null);
            }}
          />
          <button
            className="admin-password-toggle"
            type="button"
            aria-label={showPassword ? "Hide current password" : "Show current password"}
            aria-pressed={showPassword}
            onClick={() => setShowPassword((visible) => !visible)}
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
        {error && (
          <p id="email-change-error" className="admin-form-error" role="alert">
            {error}
          </p>
        )}
        {message && (
          <p className="admin-settings-note" role="status">{message}</p>
        )}
        <button
          className="admin-button"
          type="submit"
          disabled={loading}
          aria-busy={loading}
        >
          {loading ? "Sending verification…" : "Send verification link"}
        </button>
      </form>
    </section>
  );
}
