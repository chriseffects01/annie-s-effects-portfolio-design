"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useAdminAuth } from "@/features/admin/auth/admin-auth-provider";
import { adminService } from "@/features/admin/services/admin-service";

const verificationTokenPattern = /^[A-Za-z0-9_-]{43}$/;

type VerificationState = "checking" | "success" | "invalid" | "error";

function readVerificationToken(): string | null {
  const token = new URLSearchParams(window.location.hash.slice(1)).get("token");
  window.history.replaceState(
    null,
    "",
    `${window.location.pathname}${window.location.search}`,
  );
  return token && verificationTokenPattern.test(token) ? token : null;
}

export function AdminEmailVerification() {
  const { refreshSession } = useAdminAuth();
  const [state, setState] = useState<VerificationState>("checking");

  useEffect(() => {
    let active = true;
    const timeout = window.setTimeout(() => {
      const token = readVerificationToken();
      if (!token) {
        setState("invalid");
        return;
      }

      void adminService
        .verifyEmailChange(token)
        .then(async () => {
          if (!active) return;
          setState("success");
          await refreshSession();
        })
        .catch((reason: unknown) => {
          if (!active) return;
          const invalid =
            typeof reason === "object" &&
            reason !== null &&
            "code" in reason &&
            reason.code === "INVALID_OR_EXPIRED_EMAIL_CHANGE_TOKEN";
          setState(invalid ? "invalid" : "error");
        });
    }, 0);

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [refreshSession]);

  const isSuccess = state === "success";
  const message =
    state === "checking"
      ? "Checking your verification link…"
      : isSuccess
        ? "Your new email address is verified. Sign in again using that address."
        : state === "invalid"
          ? "This verification link is invalid, expired, or already used. Request a new email change from Account Settings."
          : "We couldn't verify this email right now. Please try again or request a new link.";

  return (
    <main className="admin-auth-page">
      <section className="admin-auth-card" aria-labelledby="email-verification-title">
        <Link className="admin-back-link" href="/admin/login">
          <ArrowLeft size={15} aria-hidden="true" /> Back to sign in
        </Link>
        <p className="admin-eyebrow">Annie Creates · Private studio</p>
        <h1 id="email-verification-title">Email verification.</h1>
        <p className="admin-form-status" role={state === "error" || state === "invalid" ? "alert" : "status"}>
          {message}
        </p>
        {isSuccess && (
          <Link className="admin-button admin-verification-login" href="/admin/login">
            Continue to sign in
          </Link>
        )}
      </section>
    </main>
  );
}
