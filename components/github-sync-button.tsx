"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";

export function GitHubSyncButton() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  async function sync() {
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("/api/github/sync", { method: "POST" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Sync failed.");
      setMessage(`Synced ${result.synced} repositories.`);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Sync failed.");
    } finally {
      setLoading(false);
    }
  }

  return <div className="sync-control"><button className="button button-secondary" type="button" onClick={sync} disabled={loading}><RefreshCw size={15} className={loading ? "spin" : ""} />{loading ? "Syncing…" : "Sync GitHub"}</button>{message ? <span className="sync-message" role="status">{message}</span> : null}</div>;
}
