import Link from "next/link";
import { ArrowUpRight, Github } from "lucide-react";

export type NavItem = { href: string; label: string };

export function SiteHeader({
  name,
  githubUrl,
  navItems,
  showContact = true,
}: {
  name: string;
  githubUrl: string | null;
  navItems: NavItem[];
  showContact?: boolean;
}) {
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Link href="/" className="wordmark" aria-label={`${name} home`}>
          <span className="wordmark-mark">O<span>.</span></span>
          <span>{name}<small>ENGINEERING LOG</small></span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <Link href={item.href} key={item.href}>{item.label}</Link>
          ))}
        </nav>
        <div className="header-actions">
          {githubUrl ? (
            <a className="icon-link" href={githubUrl} target="_blank" rel="noreferrer" aria-label="GitHub">
              <Github size={17} strokeWidth={1.8} />
            </a>
          ) : null}
          {showContact ? <Link className="header-contact" href="/#contact">Let&apos;s connect <ArrowUpRight size={14} /></Link> : null}
        </div>
      </div>
    </header>
  );
}
