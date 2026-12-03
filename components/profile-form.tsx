"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { Profile } from "@/lib/types";
import { Save } from "lucide-react";

export function ProfileForm({ profile, profileId }: { profile: Profile; profileId: string | null }) {
  const router = useRouter();
  const [fullName, setFullName] = useState(profile.full_name);
  const [headline, setHeadline] = useState(profile.headline);
  const [introduction, setIntroduction] = useState(profile.introduction);
  const [biography, setBiography] = useState(profile.biography);
  const [location, setLocation] = useState(profile.location ?? "");
  const [email, setEmail] = useState(profile.email ?? "");
  const [github, setGithub] = useState(profile.github_url ?? "");
  const [linkedin, setLinkedin] = useState(profile.linkedin_url ?? "");
  const [website, setWebsite] = useState(profile.website_url ?? "");
  const [avatarPath, setAvatarPath] = useState(profile.avatar_path ?? "");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setErrorMessage("");
    const supabase = createSupabaseBrowserClient();
    let nextAvatarPath = avatarPath;
    if (avatarFile) {
      const extension = avatarFile.name.split(".").pop()?.toLowerCase() || "jpg";
      nextAvatarPath = `profile/avatar-${Date.now()}.${extension}`;
      const { error: uploadError } = await supabase.storage.from("portfolio-assets").upload(nextAvatarPath, avatarFile, { upsert: true, cacheControl: "3600" });
      if (uploadError) { setSaving(false); setErrorMessage(uploadError.message); return; }
    }
    const payload = { full_name: fullName, headline, introduction, biography, location: location || null, email: email || null, github_url: github || null, linkedin_url: linkedin || null, website_url: website || null, avatar_path: nextAvatarPath || null, is_public: true, updated_at: new Date().toISOString() };
    const query = profileId ? supabase.from("profiles").update(payload).eq("id", profileId) : supabase.from("profiles").insert(payload);
    const { error } = await query;
    setSaving(false);
    if (error) setErrorMessage(error.message);
    else router.refresh();
  }

  return <form className="editor-form" onSubmit={save}><div className="form-grid"><label className="form-span-2">Display name<input required value={fullName} onChange={(event) => setFullName(event.target.value)} /></label><label className="form-span-2">Professional headline<input required value={headline} onChange={(event) => setHeadline(event.target.value)} /></label><label className="form-span-2">Introduction<textarea rows={3} required value={introduction} onChange={(event) => setIntroduction(event.target.value)} /></label><label className="form-span-2">About / biography<textarea rows={6} value={biography} onChange={(event) => setBiography(event.target.value)} placeholder="Your interests, engineering philosophy and direction…" /></label><label>Location<input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Bengaluru, India" /></label><label>Contact email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label><label>GitHub profile<input type="url" value={github} onChange={(event) => setGithub(event.target.value)} placeholder="https://github.com/username" /></label><label>LinkedIn profile<input type="url" value={linkedin} onChange={(event) => setLinkedin(event.target.value)} placeholder="https://linkedin.com/in/username" /></label><label>Personal website<input type="url" value={website} onChange={(event) => setWebsite(event.target.value)} placeholder="https://your-domain.com" /></label><label className="form-span-2">Profile picture <span className="field-note">JPG, PNG or WebP</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setAvatarFile(event.target.files?.[0] ?? null)} />{avatarPath ? <span className="field-note">A profile image is currently configured.</span> : null}</label></div>{errorMessage ? <p className="form-error">{errorMessage}</p> : null}<div className="form-actions"><button className="button button-primary" disabled={saving}><Save size={15} />{saving ? "Saving…" : "Save profile"}</button></div></form>;
}
