"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { ThemeControl } from "@/components/theme-control";
import { useAdminAuth } from "@/features/admin/auth/admin-auth-provider";

const navigation = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/media", label: "Media Library" },
  { href: "/admin/behind-the-scenes", label: "Behind-the-Scenes" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/settings", label: "Settings" },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { admin, logout } = useAdminAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    setLogoutError(null);
    try {
      await logout();
      router.replace("/admin/login");
    } catch {
      setLogoutError("We couldn’t end the session. Please try again.");
      setLoggingOut(false);
    }
  }

  const links = navigation.map(({ href, label }) => {
    const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
    return (
      <Link
        key={href} href={href} className={`admin-nav-link${active ? " is-active" : ""}`}
        aria-current={active ? "page" : undefined} onClick={() => setMobileOpen(false)}
      >{label}<span aria-hidden="true">↗</span></Link>
    );
  });

  return (
    <div className="admin-layout">
      <header className="admin-mobile-header">
        <Link className="admin-wordmark" href="/admin">ANNIE <span>CREATES</span></Link>
        <button className="admin-menu-toggle" aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileOpen} aria-controls="admin-navigation" onClick={() => setMobileOpen((open) => !open)}>
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>
      <aside className={`admin-sidebar${mobileOpen ? " is-open" : ""}`} id="admin-navigation">
        <Link className="admin-wordmark" href="/admin">ANNIE <span>CREATES</span></Link>
        <p className="admin-sidebar-label">Studio</p>
        <nav aria-label="Admin navigation">{links}</nav>
        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-appearance">
            <p className="admin-identity-label">Appearance</p>
            <ThemeControl />
          </div>
          <p className="admin-identity-label">Signed in as</p>
          <p className="admin-identity">{admin?.email}</p>
          {logoutError && <p className="admin-form-error" role="alert">{logoutError}</p>}
          <button className="admin-logout" onClick={() => void handleLogout()} disabled={loggingOut}>
            {loggingOut ? "Signing out…" : "Sign out"}
          </button>
          <Link className="admin-public-link" href="/">View portfolio ↗</Link>
        </div>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}
