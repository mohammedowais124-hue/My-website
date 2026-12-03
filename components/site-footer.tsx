import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function SiteFooter({ name, githubUrl, websiteUrl }: { name: string; githubUrl: string | null; websiteUrl?: string | null }) {
  return (
    <footer className="site-footer" id="footer">
      <div className="shell footer-inner">
        <div>
          <div className="footer-name">{name}<span>.</span></div>
          <p>Built with curiosity. Documented with intent.</p>
        </div>
        <div className="footer-links">
          {githubUrl ? <a href={githubUrl} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={13} /></a> : null}{websiteUrl ? <a href={websiteUrl} target="_blank" rel="noreferrer">Website <ArrowUpRight size={13} /></a> : null}
          <Link href="/admin/login">Admin <ArrowUpRight size={13} /></Link>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  );
}
