import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { syncGithubRepositoryInventory } from "@/lib/github-sync";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret || request.headers.get("authorization") !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Not authorized." }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const username = process.env.GITHUB_USERNAME || process.env.NEXT_PUBLIC_GITHUB_USERNAME;
  if (!supabaseUrl || !serviceRoleKey || !username) {
    return NextResponse.json({ error: "GitHub sync service is not fully configured." }, { status: 503 });
  }

  try {
    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const result = await syncGithubRepositoryInventory(supabase, username);
    return NextResponse.json({ scheduled: true, ...result });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Scheduled GitHub sync failed." }, { status: 502 });
  }
}
