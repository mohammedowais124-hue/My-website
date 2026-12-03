import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return <main className="not-found"><div className="eyebrow">404 / NOT IN THE LOG</div><h1>This page hasn&apos;t<br /><em>made the record.</em></h1><p>The page may be unavailable, unpublished or no longer here.</p><Link href="/" className="button button-primary"><ArrowLeft size={15} /> Back to portfolio</Link></main>;
}
