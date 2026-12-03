import { createHmac, timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { getRepository, getRepositoryLanguages, getRepositoryReadme } from "@/lib/github";

export const runtime = "nodejs";

function verifySignature(rawBody: string, signature: string | null) {
  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  if (!secret || !signature?.startsWith("sha256=")) return false;
  const expected = `sha256=${createHmac("sha256", secret).update(rawBody).digest("hex")}`;
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  if (!verifySignature(rawBody, request.headers.get("x-hub-signature-256"))) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json({ error: "Webhook database credentials are not configured." }, { status: 503 });
  }

  try {
    const payload = JSON.parse(rawBody) as {
      repository?: { owner?: { login?: string }; name?: string; full_name?: string; id?: number; html_url?: string };
      deleted?: boolean;
    };
    const event = request.headers.get("x-github-event");
    const repository = payload.repository;
    if (!repository?.owner?.login || !repository.name) return NextResponse.json({ received: true, ignored: true });
    const expectedOwner = (process.env.GITHUB_USERNAME || "").trim().toLowerCase();
    if (!expectedOwner) return NextResponse.json({ error: "GITHUB_USERNAME is not configured." }, { status: 503 });
    if (repository.owner.login.toLowerCase() !== expectedOwner) return NextResponse.json({ received: true, ignored: true });

    const supabase = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
    if (event === "repository" && payload.deleted) {
      await supabase.from("github_repositories").update({ is_archived: true, updated_at: new Date().toISOString() }).eq("github_id", repository.id);
      return NextResponse.json({ received: true, deleted: true });
    }
    if (event !== "push" && event !== "repository") return NextResponse.json({ received: true, ignored: true });

    const repo = await getRepository(repository.owner.login, repository.name);
    const [languages, readme] = await Promise.all([
      getRepositoryLanguages(repo.owner.login, repo.name),
      getRepositoryReadme(repo.owner.login, repo.name),
    ]);
    const { error } = await supabase.from("github_repositories").upsert({
      github_id: repo.id,
      full_name: repo.full_name,
      name: repo.name,
      owner_login: repo.owner.login,
      html_url: repo.html_url,
      description: repo.description,
      primary_language: repo.language,
      languages,
      topics: repo.topics ?? [],
      readme,
      default_branch: repo.default_branch,
      homepage: repo.homepage,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      repo_private: repo.private,
      is_archived: repo.archived,
      is_fork: repo.fork,
      github_created_at: repo.created_at,
      github_updated_at: repo.updated_at,
      github_pushed_at: repo.pushed_at,
      last_synced_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }, { onConflict: "github_id" });
    if (error) throw error;
    const { data: savedRepo } = await supabase.from("github_repositories").select("id").eq("github_id", repo.id).maybeSingle();
    if (savedRepo) {
      await supabase.from("projects").update({ github_url: repo.private ? null : repo.html_url }).eq("github_repo_id", savedRepo.id);
    }
    return NextResponse.json({ received: true, synced: repo.full_name });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Webhook processing failed." }, { status: 500 });
  }
}
