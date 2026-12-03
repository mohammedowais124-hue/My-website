import { createSupabaseServerClient } from "@/lib/supabase/server";
import { fallbackProfile } from "@/lib/portfolio";
import { ProfileForm } from "@/components/profile-form";
import type { Profile } from "@/lib/types";
import { SectionVisibilityForm } from "@/components/section-visibility-form";

export default async function AdminProfilePage() {
  const supabase = await createSupabaseServerClient();
  const [{ data }, { data: settings }] = await Promise.all([
    supabase.from("profiles").select("*").limit(1).maybeSingle(),
    supabase.from("site_settings").select("section_visibility").eq("singleton", true).maybeSingle(),
  ]);
  const profile = (data as Profile | null) ?? fallbackProfile;
  const visibility = (settings?.section_visibility as Record<string, boolean> | undefined) ?? {};
  return <div className="admin-content narrow-admin-content"><div className="admin-page-header"><div><div className="eyebrow">WORKSPACE / IDENTITY</div><h1>Your public profile.</h1><p>This information sets the context for everything else on the website.</p></div></div><div className="admin-panel"><div className="admin-panel-heading"><div><div className="eyebrow">PROFILE DETAILS</div><h2>How you present yourself.</h2></div></div><ProfileForm profile={profile} profileId={data?.id ?? null} /></div><div className="admin-panel"><div className="admin-panel-heading"><div><div className="eyebrow">PUBLIC NAVIGATION</div><h2>Section visibility.</h2><p>Turn off sections you do not want visitors to see. Empty sections stay hidden regardless.</p></div></div><SectionVisibilityForm initial={visibility} /></div></div>;
}
