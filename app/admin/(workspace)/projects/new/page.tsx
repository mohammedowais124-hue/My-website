import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProjectForm } from "@/components/project-form";

export default function NewProjectPage() {
  return <div className="admin-content narrow-admin-content"><div className="admin-page-header"><div><Link href="/admin/projects" className="admin-back"><ArrowLeft size={14} /> PROJECTS</Link><div className="eyebrow">CONTENT / NEW PROJECT</div><h1>Create a project.</h1><p>Write the story behind the build. Keep it as a draft until it is ready.</p></div></div><div className="admin-panel"><ProjectForm /></div></div>;
}
