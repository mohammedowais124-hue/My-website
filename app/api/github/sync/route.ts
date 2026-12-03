import { NextResponse } from "next/server";
import { getAdminApiClient } from "@/lib/auth";
import { syncGithubRepositoryInventory } from "@/lib/github-sync";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST() {
  const supabase = await getAdminApiClient();
  if (!supabase) return NextResponse.json({ error: "Not authorized." }, { status: 401 });

  const username = process.env.GITHUB_USERNAME || process.env.NEXT_PUBLIC_GITHUB_USERNAME;
  if (!username) return NextResponse.json({ error: "Set GITHUB_USERNAME in your server environment." }, { status: 400 });

  try {
    const result = await syncGithubRepositoryInventory(supabase, username);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "GitHub synchronization failed." }, { status: 502 });
  }
}
