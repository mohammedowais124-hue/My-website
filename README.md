# Owais — Engineering Portfolio

A full-stack, database-driven engineering portfolio. The public site displays only published content; the private control room manages projects, GitHub repository discovery, career entries, the engineering timeline, profile details and section visibility.

## Stack

- **Next.js App Router + TypeScript** — public site, server rendering, API routes and admin application.
- **Supabase (Postgres, Auth, Storage, RLS)** — persistent content, administrator authentication and private media storage. A Next.js 16 `proxy.ts` refreshes Supabase SSR sessions on protected routes.
- **GitHub REST API + webhooks** — private repository discovery, metadata/README/language synchronization, and event-driven updates.
- **Vercel** — recommended deployment target.

## 1. Local setup

Requirements: Node.js 20.9+ (Node 22 recommended) and npm.

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.

The public landing page can run without connected services, but it will show only the editable starter identity. Page metadata, Open Graph fields, `sitemap.xml` and `robots.txt` are generated from the current public profile and published content. Database-backed content, authentication, uploads and GitHub synchronization require the configuration below.

## 2. Supabase setup

1. Create a Supabase project.
2. Open **SQL Editor** and run `supabase/schema.sql`. If you already installed the original portfolio schema, run only `supabase/component-studies-migration.sql` to add the Component Studies tables and policies.
3. In **Authentication → Users**, create one administrator user with the email/password you intend to use. Do not enable public sign-ups.
4. Copy that user's UUID from the user details.
5. In the SQL Editor, run the following with the real UUID:

```sql
update public.site_settings
set admin_user_id = 'YOUR-AUTH-USER-UUID'
where singleton = true;
```

6. In Supabase **Project Settings → API**, copy the project URL and publishable key into `.env.local` (the legacy anon key is also accepted by the configuration).
7. Set `ADMIN_EMAIL` to the exact email used for the administrator account.
8. Keep `SUPABASE_SERVICE_ROLE_KEY` server-only. It is used by the signed GitHub webhook and scheduled repository-sync endpoints and must never use a `NEXT_PUBLIC_` prefix.

The SQL creates Row Level Security policies. Public visitors can read published records and media explicitly associated with published content. The administrator UUID controls database writes; `ADMIN_EMAIL` is an additional server-side allowlist check.

## 3. GitHub integration

1. Set `GITHUB_USERNAME` and `NEXT_PUBLIC_GITHUB_USERNAME` to your GitHub handle.
2. Create a **fine-grained personal access token** on GitHub. Grant read-only repository metadata and contents access only to the repositories you want the integration to inspect. Store it as `GITHUB_TOKEN` in `.env.local`.
3. Sign in at `/admin/login`, open **Projects & GitHub**, and click **Sync GitHub**.
4. Repositories appear in the private discovery inbox. Choose **Create draft** to create a portfolio project (with a unique URL slug). Edit the title, summary, category, technical details and media before publishing.
5. A repository import is always a draft. It does not automatically appear publicly. Private GitHub repositories do not receive a public source link.

### Webhook configuration

For automatic updates after repository pushes or repository changes:

- Add a webhook in each repository’s **Settings → Webhooks**. For future repositories, the daily scheduled discovery job still finds them even before a repository webhook is added.
- Payload URL: `https://YOUR-DOMAIN/api/github/webhook`
- Content type: `application/json`
- Secret: the value of `GITHUB_WEBHOOK_SECRET`
- Subscribe to **Pushes** and **Repositories** events.
- Save and test the delivery in GitHub's webhook UI.

The endpoint verifies `X-Hub-Signature-256` with HMAC-SHA256 before it writes to Supabase. A manual sync remains available in the admin workspace. The included `vercel.json` also schedules a daily inventory sync at 03:00 UTC, protected by `CRON_SECRET`; this discovers newly created repositories even before a per-repository webhook is configured. Set `CRON_SECRET` in Vercel and in your local environment when testing the endpoint.

## 4. Admin workflow

- **Projects & GitHub:** discover repositories, create drafts, edit project information, set display order, feature/publish projects, upload images/videos/PDFs, or remove project media.
- **Journey:** add, edit, publish and delete engineering milestones; edit dates to control their chronological order.
- **Experience & credentials:** create, edit, publish, delete and reorder internships, certifications, publications (including paper PDFs and metadata), skills, events and education entries.
- **Profile & settings:** update biography, headline, contact links, profile picture and per-section visibility.
- **Component Studies:** create hardware investigations with up to five inspection photos per study. Click a point on a photograph to place a numbered component marker, then document the part name, description, function, technical notes and datasheet/reference URL. Studies remain drafts until explicitly published.

A section is visible only when it contains at least one published entry and its visibility switch is enabled. Turning off a section also blocks its public detail route. Drafts and empty sections are not rendered in the public navigation.

## 5. Data model

The schema uses separate tables for `profiles`, `projects`, `github_repositories`, `project_media`, `experiences`, `certifications`, `publications`, `skills`, `journey_entries`, `events`, `education`, `site_settings`, `component_studies`, `component_study_images` and `component_study_parts`.

GitHub repository records are deliberately separate from portfolio projects. This preserves the distinction between **code discovered on GitHub** and **work curated for a professional audience**. Project content can be edited independently of repository metadata.

## 6. Deployment

1. Push this directory to a private or public GitHub repository.
2. Import that repository into Vercel.
3. Configure the same variables from `.env.example` in Vercel Project Settings → Environment Variables.
4. Add the production domain to Supabase Auth's allowed redirect/site URL configuration.
5. Deploy, then configure the GitHub webhook using the production domain.
6. Test the public site, admin login, repository sync, Component Studies photo uploads and markers, publishing, media upload and mobile layout.

## Security notes

- Never commit `.env.local` or share `GITHUB_TOKEN` / `SUPABASE_SERVICE_ROLE_KEY`.
- Never put the service-role key in browser code or a `NEXT_PUBLIC_` variable.
- Keep Supabase Auth sign-ups disabled; create the single administrator account manually.
- Review a repository before publishing it. Repository metadata, README text and public portfolio content are separate records.
- The service-role key is used only in server-side webhook and scheduled-sync routes; it never reaches browser code. The public media bucket is **private**. Short-lived signed URLs are generated only for profile images and files attached to published projects. Supabase Storage RLS restricts uploads and deletions to the administrator.

## Development commands

```bash
npm run dev       # Local development
npm run typecheck # TypeScript checks
npm run lint      # ESLint
npm run build     # Production build
npm run start     # Run production build locally
```

## Current implementation scope

This starter includes the public portfolio and dynamic sections, Supabase schema/RLS, password-based admin access, project CRUD and media uploads, journey CRUD, profile editing, visibility controls, entry CRUD for experience/credentials/research/skills/events/education, GitHub repository sync/import, scheduled repository discovery, and signed webhooks.

Before launch, run the commands above after installing dependencies, apply the Supabase SQL to your own project, configure the GitHub token/webhook, and complete the deployment smoke tests. No external account credentials or live GitHub/Supabase project have been connected by this generated codebase.
