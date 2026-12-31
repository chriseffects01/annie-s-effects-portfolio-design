import Link from "next/link";
import { ArrowUpRight, BriefcaseBusiness, Camera } from "lucide-react";

type SiteFooterProps = {
  contactHref?: string;
  contactPage?: boolean;
  /** Override the default sequence number when a long-form page continues it. */
  sectionNumber?: number;
};

export function SiteFooter({
  contactHref = "/contact#contact-form",
  contactPage = false,
  sectionNumber = 4,
}: SiteFooterProps) {
  return (
    <footer className="site-footer" id="contact">
      <div className="footer-top">
        <div className="section-label">
          ( {String(sectionNumber).padStart(2, "0")} — Get in touch )
        </div>
        <h2>
          Have a story
          <br />
          <em>to tell?</em>
        </h2>
        {contactPage ? (
          <Link className="contact-link" href="/work">
            Back to selected work <ArrowUpRight size={18} />
          </Link>
        ) : (
          <Link className="contact-link" href={contactHref}>
            Let&apos;s talk <ArrowUpRight size={18} />
          </Link>
        )}
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Annie Creates</span>
        {contactPage ? (
          <nav className="footer-nav" aria-label="Footer navigation">
            <Link href="/work">Work</Link>
            <Link href="/about">About</Link>
          </nav>
        ) : (
          <div className="socials">
            <a href="#contact" aria-label="Instagram">
              <Camera size={17} />
            </a>
            <a href="#contact" aria-label="LinkedIn">
              <BriefcaseBusiness size={17} />
            </a>
          </div>
        )}
        <Link
          className="footer-admin-link"
          href="/admin/login"
          aria-label="Admin login"
        >
          Admin
        </Link>
        <span>Available for select projects</span>
      </div>
    </footer>
  );
}
