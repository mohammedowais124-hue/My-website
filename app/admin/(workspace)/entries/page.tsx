import { createSupabaseServerClient } from "@/lib/supabase/server";
import { EntriesManager } from "@/components/entries-manager";
import { EntriesList, type AdminEntryRecord } from "@/components/entries-list";

const entryTables = ["experiences", "certifications", "publications", "skills", "events", "education"] as const;

export default async function AdminEntriesPage() {
  const supabase = await createSupabaseServerClient();
  const results = await Promise.all(entryTables.map(async (table) => {
    const { data, count } = await supabase.from(table).select("*", { count: "exact" }).order("display_order", { ascending: true });
    return { table, count: count ?? 0, data: data ?? [] };
  }));
  const normalized: AdminEntryRecord[] = results.flatMap(({ table, data }) => data.map((record: Record<string, unknown>) => {
    const title = String(record.title ?? record.name ?? record.qualification ?? "Untitled entry");
    const subtitle = String(record.organization ?? record.issuer ?? record.venue ?? record.category ?? record.institution ?? record.organizer ?? "");
    const description = String(record.description ?? record.abstract ?? record.field_of_study ?? "");
    const date = String(record.start_date ?? record.issued_on ?? record.published_on ?? record.event_date ?? "");
    return { id: String(record.id), table, kind: table.replaceAll("_", " "), title, subtitle, description, date, level: String(record.level ?? ""), display_order: Number(record.display_order ?? 0), url: String(record.url ?? record.credential_url ?? ""), authors: Array.isArray(record.authors) ? record.authors.map(String).join(", ") : "", doi: String(record.doi ?? ""), is_published: Boolean(record.is_published) };
  }));
  return <div className="admin-content"><div className="admin-page-header"><div><div className="eyebrow">WORKSPACE / YOUR EXPERIENCE</div><h1>Build the bigger picture.</h1><p>Manage credentials, work, research and the communities you contribute to.</p></div></div><div className="admin-dashboard-grid"><section className="admin-panel"><div className="admin-panel-heading"><div><div className="eyebrow">CONTENT CREATION</div><h2>Add an entry.</h2></div></div><EntriesManager /></section><section className="admin-panel"><div className="admin-panel-heading"><div><div className="eyebrow">CONTENT INVENTORY</div><h2>Your sections.</h2></div></div><div className="inventory-list">{results.map((item) => <div key={item.table}><span>{item.table.replaceAll("_", " ")}</span><strong>{String(item.count).padStart(2, "0")}</strong></div>)}</div><p className="admin-note">These categories remain hidden from visitors until at least one entry in that category is published.</p></section></div><section className="admin-panel"><div className="admin-panel-heading"><div><div className="eyebrow">CONTENT / EDIT & REMOVE</div><h2>Manage your entries <span className="count-pill">{normalized.length}</span></h2></div></div><EntriesList entries={normalized} /></section></div>;
}
