"use client";

import { useEffect, useState } from "react";
import { useAdminAuth } from "@/features/admin/auth/admin-auth-provider";
import { AdminEmailChangeForm } from "@/features/admin/components/admin-email-change-form";
import { AdminPasswordChangeForm } from "@/features/admin/components/admin-password-change-form";
import { adminService } from "@/features/admin/services/admin-service";

export function AdminAccountSettings() {
  const { admin } = useAdminAuth();
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    void adminService
      .getAccountSettings()
      .then(({ pendingEmail: pending }) => {
        if (!active) return;
        setPendingEmail(pending);
        setLoadError(false);
      })
      .catch(() => {
        if (active) setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="admin-account-settings" aria-labelledby="account-settings-title">
      <header className="admin-account-header">
        <p className="admin-eyebrow">Private studio · Account</p>
        <h1 id="account-settings-title">Account settings.</h1>
        <p className="admin-muted">
          Keep your sign-in details secure and up to date.
        </p>
      </header>

      <section className="admin-settings-card" aria-labelledby="current-email-title">
        <p className="admin-settings-label" id="current-email-title">
          Current administrator email
        </p>
        <p className="admin-settings-value">{admin?.email ?? "Loading…"}</p>
        {loading && <p className="admin-settings-note" role="status">Checking account settings…</p>}
        {loadError && (
          <p className="admin-form-error" role="alert">
            Pending email status could not be loaded. Refresh the page to try again.
          </p>
        )}
        {pendingEmail && (
          <p className="admin-settings-note" role="status">
            Verification is pending for <strong>{pendingEmail}</strong>. Your
            current email remains active until the new address is verified.
          </p>
        )}
      </section>

      <AdminPasswordChangeForm />
      <AdminEmailChangeForm
        currentEmail={admin?.email ?? ""}
        onPendingEmailChange={setPendingEmail}
      />
    </section>
  );
}
