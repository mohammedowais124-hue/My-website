import { NextResponse } from "next/server";
import { getAdminApiClient } from "@/lib/auth";
import { slugify } from "@/lib/utils";

export async function POST(request: Request) {
  const supabase = await getAdminApiClient();
  if (!supabase) return NextResponse.json({ error: "Not authorized." }, { status: 401 });

  try {
    const body = (await request.json()) as { repositoryId?: string };
    if (!body.repositoryId) return NextResponse.json({ error: "Repository id is required." }, { status: 400 });
    const { data: repo, error: repoError } = await supabase
      .from("github_repositories")
      .select("*")
      .eq("id", body.repositoryId)
      .single();
    if (repoError || !repo) return NextResponse.json({ error: "Repository not found." }, { status: 404 });

    const category = (repo.topics as string[] | null)?.[0]?.replaceAll("-", " ") || repo.primary_language || "Software Development";
    const { data, error } = await supabase.from("projects").insert({
      github_repo_id: repo.id,
      github_numeric_id: repo.github_id,
      slug: `${slugify(repo.name)}-${repo.github_id}`,
      title: repo.name.replaceAll("-", " ").replaceAll("_", " "),
      summary: repo.description || "",
      overview: null,
      category,
      status: "in_progress",
      technologies: Object.keys((repo.languages as Record<string, number>) || {}),
      github_url: repo.repo_private ? null : repo.html_url,
      is_published: false,
      is_featured: false,
    }).select("id").single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ projectId: data.id });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Import failed." }, { status: 500 });
  }
}
