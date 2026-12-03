import { redirect } from "next/navigation";
import { hasSupabaseEnv } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function requireAdmin() {
  if (!hasSupabaseEnv()) redirect("/admin/login?reason=setup");

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  const allowedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const currentEmail = data.user?.email?.trim().toLowerCase();

  if (error || !data.user || !allowedEmail || currentEmail !== allowedEmail) {
    redirect("/admin/login");
  }

  return { supabase, user: data.user };
}

export async function getAdminApiClient() {
  if (!hasSupabaseEnv()) return null;
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  const allowedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const currentEmail = data.user?.email?.trim().toLowerCase();
  if (error || !data.user || !allowedEmail || currentEmail !== allowedEmail) {
    return null;
  }
  return supabase;
}
