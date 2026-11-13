"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { ThemeControl } from "@/components/theme-control";
import { portfolioBrandName } from "@/features/work/branding";

type SiteHeaderProps = {
  contactHref?: string;
};

export function SiteHeader({
  contactHref = "/contact#contact-form",
}: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const workHref = "/work";
  const aboutHref = "/about";
  const homeHref = pathname === "/" ? "#top" : "/";
  const resolvedContactHref =
    pathname === "/contact" ? "#contact-form" : contactHref;

  return (
    <header className="site-header">
      <Link
        className="wordmark"
        href={homeHref}
        aria-label={`${portfolioBrandName} home`}
      >
        ANNIE <span>CREATES</span>
      </Link>
      <nav
        className={menuOpen ? "main-nav is-open" : "main-nav"}
        aria-label="Main navigation"
      >
        <Link
          href={workHref}
          aria-current={pathname === "/work" ? "page" : undefined}
          onClick={() => setMenuOpen(false)}
        >
          Work
        </Link>
        <Link
          href={aboutHref}
          aria-current={pathname === "/about" ? "page" : undefined}
          onClick={() => setMenuOpen(false)}
        >
          About
        </Link>
        <Link
          href={resolvedContactHref}
          aria-current={pathname === "/contact" ? "page" : undefined}
          onClick={() => setMenuOpen(false)}
        >
          Contact
        </Link>
      </nav>
      <div className="header-actions">
        <ThemeControl />
        <button
          className="menu-button"
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
        >
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  );
}
