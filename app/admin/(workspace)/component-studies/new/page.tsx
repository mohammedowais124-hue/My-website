import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ComponentStudyCreateForm } from "@/components/component-study-create-form";

export default function NewComponentStudyPage() {
  return <div className="admin-content narrow-admin-content"><div className="admin-page-header"><div><Link href="/admin/component-studies" className="admin-back"><ArrowLeft size={14} /> COMPONENT STUDIES</Link><div className="eyebrow">HARDWARE NOTEBOOK / NEW STUDY</div><h1>Start an investigation.</h1><p>Add the device context and up to five inspection photos. You will annotate the parts in the next step.</p></div></div><div className="admin-panel"><ComponentStudyCreateForm /></div></div>;
}
