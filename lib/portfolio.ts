import { hasSupabaseEnv } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { ComponentStudy, ComponentStudyImage, ComponentStudyPart, JourneyEntry, Profile, Project } from "@/lib/types";

export const fallbackProfile: Profile = {
  full_name: "Owais",
  headline: "Mechatronics Engineering · Systems, software & intelligent machines",
  introduction:
    "An evolving record of engineering work, technical curiosity and things built along the way.",
  biography: "",
  location: null,
  email: null,
  github_url: process.env.NEXT_PUBLIC_GITHUB_USERNAME
    ? `https://github.com/${process.env.NEXT_PUBLIC_GITHUB_USERNAME}`
    : null,
  linkedin_url: null,
  website_url: null,
  avatar_path: null,
};

export async function getPublicProfile(): Promise<Profile> {
  if (!hasSupabaseEnv()) return fallbackProfile;
  try {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase
      .from("profiles")
      .select("full_name,headline,introduction,biography,location,email,github_url,linkedin_url,website_url,avatar_path")
      .eq("is_public", true)
      .limit(1)
      .maybeSingle();
    if (!data) return fallbackProfile;
    const profile = data as Profile;
    const avatarResult = profile.avatar_path
      ? await supabase.storage.from("portfolio-assets").createSignedUrl(profile.avatar_path, 3600)
      : null;
    const avatarUrl = avatarResult?.data?.signedUrl ?? null;
    return { ...profile, avatar_url: avatarUrl };
  } catch {
    return fallbackProfile;
  }
}

export async function getPublishedProjects(): Promise<Project[]> {
  if (!hasSupabaseEnv()) return [];
  try {
    const supabase = await createSupabaseServerClient();
    const { data: visibility } = await supabase.rpc("get_public_section_visibility");
    if ((visibility as Record<string, boolean> | null)?.projects === false) return [];
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("is_published", true)
      .order("is_featured", { ascending: false })
      .order("display_order", { ascending: true })
      .order("updated_at", { ascending: false });
    if (error || !data?.length) return [];
    const projects = data as Project[];
    const { data: media } = await supabase
      .from("project_media")
      .select("project_id,storage_path")
      .in("project_id", projects.map((project) => project.id))
      .eq("media_type", "image")
      .order("display_order", { ascending: true });
    const firstImageByProject = new Map<string, string>();
    for (const item of media ?? []) {
      if (!firstImageByProject.has(item.project_id)) firstImageByProject.set(item.project_id, item.storage_path);
    }
    return await Promise.all(projects.map(async (project) => {
      const path = firstImageByProject.get(project.id);
      if (!path) return project;
      const { data: signed } = await supabase.storage.from("portfolio-assets").createSignedUrl(path, 3600);
      return { ...project, thumbnail_url: signed?.signedUrl ?? null };
    }));
  } catch {
    return [];
  }
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  if (!hasSupabaseEnv()) return null;
  try {
    const supabase = await createSupabaseServerClient();
    const { data: visibility } = await supabase.rpc("get_public_section_visibility");
    if ((visibility as Record<string, boolean> | null)?.projects === false) return null;
    const { data } = await supabase
      .from("projects")
      .select("*, github_repositories(readme,full_name)")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();
    return (data as Project | null) ?? null;
  } catch {
    return null;
  }
}

export async function getPublishedJourney(): Promise<JourneyEntry[]> {
  if (!hasSupabaseEnv()) return [];
  try {
    const supabase = await createSupabaseServerClient();
    const { data: visibility } = await supabase.rpc("get_public_section_visibility");
    if ((visibility as Record<string, boolean> | null)?.journey === false) return [];
    const { data, error } = await supabase
      .from("journey_entries")
      .select("id,title,description,entry_type,occurred_on,related_project_id,is_published")
      .eq("is_published", true)
      .order("occurred_on", { ascending: false });
    if (error) return [];
    return (data ?? []) as JourneyEntry[];
  } catch {
    return [];
  }
}

export const publicSectionConfig = [
  { table: "experiences", href: "/experience", label: "Experience", heading: "Work & experience" },
  { table: "certifications", href: "/certifications", label: "Credentials", heading: "Certifications & courses" },
  { table: "publications", href: "/publications", label: "Research", heading: "Research & publications" },
  { table: "skills", href: "/skills", label: "Skills", heading: "Technical skills" },
  { table: "events", href: "/events", label: "Community", heading: "Events & leadership" },
  { table: "education", href: "/education", label: "Education", heading: "Education" },
  { table: "component_studies", href: "/component-studies", label: "Component Studies", heading: "Hardware investigations" },
] as const;

export async function getPublishedSectionLinks() {
  if (!hasSupabaseEnv()) return [];
  try {
    const supabase = await createSupabaseServerClient();
    const { data: visibilityData } = await supabase.rpc("get_public_section_visibility");
    const visibility = (visibilityData as Record<string, boolean> | null) ?? {};
    const results = await Promise.all(publicSectionConfig.map(async (section) => {
      if (visibility[section.table] === false) return null;
      const { count } = await supabase
        .from(section.table)
        .select("id", { count: "exact", head: true })
        .eq("is_published", true);
      return count ? { href: section.href, label: section.label, heading: section.heading, count } : null;
    }));
    return results.filter((item): item is NonNullable<typeof item> => item !== null);
  } catch {
    return [];
  }
}

export async function getPublishedSectionRecords(table: string) {
  const allowed = publicSectionConfig.find((section) => section.table === table);
  if (!allowed || !hasSupabaseEnv()) return [];
  try {
    const supabase = await createSupabaseServerClient();
    const { data: visibility } = await supabase.rpc("get_public_section_visibility");
    if ((visibility as Record<string, boolean> | null)?.[allowed.table] === false) return [];
    const { data, error } = await supabase
      .from(allowed.table)
      .select("*")
      .eq("is_published", true)
      .order("display_order", { ascending: true });
    if (error) return [];
    return await Promise.all((data ?? []).map(async (record) => {
      const path = (record.file_path ?? record.media_path) as string | null | undefined;
      if (!path) return record;
      const { data: signed } = await supabase.storage.from("portfolio-assets").createSignedUrl(path, 3600);
      return { ...record, attachment_url: signed?.signedUrl ?? null };
    }));
  } catch {
    return [];
  }
}


export async function getProjectMedia(projectId: string) {
  if (!hasSupabaseEnv()) return [];
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("project_media")
      .select("id,storage_path,media_type,alt_text,caption,display_order")
      .eq("project_id", projectId)
      .order("display_order", { ascending: true });
    if (error || !data) return [];
    return await Promise.all(data.map(async (item) => {
      const { data: signed } = await supabase.storage.from("portfolio-assets").createSignedUrl(item.storage_path, 3600);
      return { ...item, public_url: signed?.signedUrl ?? "" };
    }));
  } catch {
    return [];
  }
}


export async function getPublishedComponentStudies(): Promise<ComponentStudy[]> {
  if (!hasSupabaseEnv()) return [];
  try {
    const supabase = await createSupabaseServerClient();
    const { data: visibility } = await supabase.rpc("get_public_section_visibility");
    if ((visibility as Record<string, boolean> | null)?.component_studies === false) return [];
    const { data, error } = await supabase
      .from("component_studies")
      .select("*")
      .eq("is_published", true)
      .order("is_featured", { ascending: false })
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (error || !data?.length) return [];
    return await Promise.all((data as ComponentStudy[]).map(async (study) => {
      const { data: frame } = await supabase
        .from("component_study_images")
        .select("storage_path")
        .eq("study_id", study.id)
        .order("display_order", { ascending: true })
        .limit(1)
        .maybeSingle();
      if (!frame?.storage_path) return study;
      const { data: signed } = await supabase.storage.from("portfolio-assets").createSignedUrl(frame.storage_path, 3600);
      return { ...study, cover_url: signed?.signedUrl ?? null };
    }));
  } catch {
    return [];
  }
}

export async function getPublishedComponentStudy(slug: string): Promise<ComponentStudy | null> {
  if (!hasSupabaseEnv()) return null;
  try {
    const supabase = await createSupabaseServerClient();
    const { data: visibility } = await supabase.rpc("get_public_section_visibility");
    if ((visibility as Record<string, boolean> | null)?.component_studies === false) return null;
    const { data, error } = await supabase.from("component_studies").select("*").eq("slug", slug).eq("is_published", true).maybeSingle();
    if (error || !data) return null;
    const study = data as ComponentStudy;
    const { data: imageRows, error: imageError } = await supabase
      .from("component_study_images")
      .select("id,study_id,storage_path,caption,display_order")
      .eq("study_id", study.id)
      .order("display_order", { ascending: true });
    if (imageError) return { ...study, images: [] };
    const images = await Promise.all((imageRows ?? []).map(async (row) => {
      const { data: parts } = await supabase.from("component_study_parts").select("*").eq("image_id", row.id).order("display_order", { ascending: true });
      const { data: signed } = await supabase.storage.from("portfolio-assets").createSignedUrl(row.storage_path, 3600);
      return { ...row, image_url: signed?.signedUrl ?? "", parts: (parts ?? []) as ComponentStudyPart[] } as ComponentStudyImage;
    }));
    return { ...study, images };
  } catch {
    return null;
  }
}
