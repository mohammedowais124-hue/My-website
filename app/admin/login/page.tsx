import Link from "next/link";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { LoginForm } from "@/components/login-form";

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ reason?: string }> }) {
  const params = await searchParams;
  return <main className="login-page"><div className="login-grid" aria-hidden="true" /><div className="login-card"><Link href="/" className="login-back"><ArrowLeft size={14} /> PUBLIC PORTFOLIO</Link><div className="login-icon"><LockKeyhole size={22} /></div><div className="eyebrow">PRIVATE ACCESS / ADMIN</div><h1>Control<br /><em>room.</em></h1><p className="login-intro">Sign in to manage your engineering portfolio and publish updates.</p><LoginForm setupMessage={params.reason === "setup"} /><div className="login-bottom">OWAIS / ENGINEERING LOG <span>PRIVATE WORKSPACE</span></div></div></main>;
}
