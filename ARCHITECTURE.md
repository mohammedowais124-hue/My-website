# Architecture Notes

## Trust boundaries

1. **Browser:** public React UI and the authenticated admin UI. The browser receives only Supabase's publishable/anon key.
2. **Next.js server:** renders public content, validates the configured admin identity for admin pages and admin APIs, refreshes Supabase SSR sessions through the Next.js 16 `proxy.ts`, and keeps GitHub secrets private.
3. **Supabase Postgres:** RLS is the source of truth for row-level read/write access. `site_settings.admin_user_id` is the database administrator identity.
4. **GitHub:** repository metadata and source documentation are imported into a private inventory. Public readers can see repository metadata only when it is linked to a published, non-private project; discovery never controls website publication.
5. **GitHub webhook:** HMAC signature verification is required before event payloads can write through the service-role client.

## GitHub sync lifecycle

`POST /api/github/sync` → verify Supabase admin session → list repositories owned by configured GitHub user → fetch README/language metadata in small batches → upsert `github_repositories`.

`GET /api/cron/github-sync` → verify `CRON_SECRET` → use a server-only service-role client → run the same repository inventory sync daily through Vercel Cron.

`POST /api/github/import` → verify admin session → copy selected repository metadata into `projects` as an unpublished draft.

`POST /api/github/webhook` → verify HMAC signature → verify repository owner → fetch changed repository metadata → upsert inventory record.

## Publication lifecycle

`draft` → administrator edits narrative and media → administrator sets `is_published = true` → request-rendered public query returns the row if the section is enabled → section navigation appears only if at least one published record exists. Public data routes are rendered on demand so new content and newly populated sections do not need a rebuild.

## Media lifecycle

Uploads are stored under namespaced object paths in a private Supabase Storage bucket. Database metadata is stored in `project_media`. Public pages generate short-lived signed URLs only after the matching project is found to be published. The Storage RLS policy checks the associated content record before allowing reads.
