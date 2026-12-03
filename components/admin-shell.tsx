"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { Activity, ArrowLeft, Award, Cpu, FolderGit2, LayoutDashboard, LogOut, Settings2 } from "lucide-react";

const links = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/projects", label: "Projects & GitHub", icon: FolderGit2 },
  { href: "/admin/component-studies", label: "Component Studies", icon: Cpu },
  { href: "/admin/journey", label: "Journey", icon: Activity },
  { href: "/admin/entries", label: "Experience & credentials", icon: Award },
  { href: "/admin/profile", label: "Profile & settings", icon: Settings2 },
];

export function AdminShell({ children, email }: { children: React.ReactNode; email: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <div className="admin-frame">
      <aside className="admin-sidebar">
        <Link href="/" className="admin-brand"><span className="wordmark-mark">O<span>.</span></span><span>ENGINEERING LOG<small>CONTROL ROOM</small></span></Link>
        <div className="admin-nav-label">WORKSPACE</div>
        <nav className="admin-nav">
          {links.map(({ href, label, icon: Icon }) => {
            const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
            return <Link key={href} href={href} className={active ? "active" : ""}><Icon size={17} />{label}</Link>;
          })}
        </nav>
        <div className="admin-sidebar-bottom">
          <div className="admin-user"><span className="user-avatar">{email.slice(0, 1).toUpperCase()}</span><span>{email}<small>Administrator</small></span></div>
          <button type="button" className="sidebar-action" onClick={signOut}><LogOut size={15} /> Sign out</button>
          <Link href="/" className="sidebar-action"><ArrowLeft size={15} /> View public site</Link>
        </div>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}
