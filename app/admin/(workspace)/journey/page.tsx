import { createSupabaseServerClient } from "@/lib/supabase/server";
import { JourneyEntryForm } from "@/components/journey-entry-form";
import { JourneyEntriesList } from "@/components/journey-entries-list";

export default async function AdminJourneyPage() {
  const supabase = await createSupabaseServerClient();
  const { data: entries } = await supabase.from("journey_entries").select("id,title,description,entry_type,occurred_on,is_published").order("occurred_on", { ascending: false });
  return <div className="admin-content"><div className="admin-page-header"><div><div className="eyebrow">WORKSPACE / ENGINEERING JOURNEY</div><h1>Document the process.</h1><p>Record the experiments, lessons and milestones that sit behind the finished work.</p></div></div><div className="admin-dashboard-grid"><section className="admin-panel"><div className="admin-panel-heading"><div><div className="eyebrow">NEW ENTRY</div><h2>Add a milestone.</h2></div></div><JourneyEntryForm /></section><section className="admin-panel"><div className="admin-panel-heading"><div><div className="eyebrow">JOURNAL / ALL ENTRIES</div><h2>Timeline entries <span className="count-pill">{entries?.length ?? 0}</span></h2></div></div><JourneyEntriesList entries={entries ?? []} /></section></div></div>;
}
