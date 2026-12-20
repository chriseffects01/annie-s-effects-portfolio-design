"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { PageLoading } from "@/components/page-loading";
import { AdminShell } from "@/features/admin/components/admin-shell";
import { useAdminAuth } from "@/features/admin/auth/admin-auth-provider";

export default function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  const { status, error, refreshSession } = useAdminAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace(`/admin/login?next=${encodeURIComponent(pathname || "/admin")}`);
    }
  }, [pathname, router, status]);

  if (status === "checking") return <PageLoading label="Checking Admin session" />;
  if (status === "unauthenticated") return <PageLoading label="Returning to login" />;
  if (status === "error") {
    return (
      <main className="admin-auth-page">
        <section className="admin-auth-card" aria-labelledby="session-error-title">
          <p className="admin-eyebrow">Annie Creates · Admin</p>
          <h1 id="session-error-title">We couldn&apos;t check your session.</h1>
          <p className="admin-muted">{error}</p>
          <button className="admin-button" onClick={() => void refreshSession()}>Try again</button>
        </section>
      </main>
    );
  }
  return <AdminShell>{children}</AdminShell>;
}
