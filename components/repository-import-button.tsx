"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";

export function RepositoryImportButton({ repositoryId, alreadyImported }: { repositoryId: string; alreadyImported: boolean }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();
  async function importRepository() {
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/github/import", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ repositoryId }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to import repository.");
      setMessage("Draft created");
      router.push(`/admin/projects/${result.projectId}`);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Import failed.");
    } finally {
      setLoading(false);
    }
  }
  return alreadyImported ? <span className="imported-label">Added to portfolio</span> : <button type="button" className="small-action" disabled={loading} onClick={importRepository}><Plus size={14} />{loading ? "Adding…" : "Create draft"}{message ? <span>{message}</span> : null}</button>;
}
