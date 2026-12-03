-- Engineering Portfolio schema
-- Run this file in Supabase Dashboard → SQL Editor after creating your project.

create extension if not exists pgcrypto;

create table if not exists public.site_settings (
  singleton boolean primary key default true check (singleton),
  admin_user_id uuid references auth.users(id) on delete set null,
  section_visibility jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
insert into public.site_settings (singleton) values (true) on conflict (singleton) do nothing;

create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.site_settings
    where singleton = true and admin_user_id = auth.uid()
  );
$$;

-- Public pages may read section switches without exposing the administrator UUID.
create or replace function public.get_public_section_visibility()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select section_visibility from public.site_settings where singleton = true;
$$;
grant execute on function public.get_public_section_visibility() to anon, authenticated;

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  full_name text not null default 'Owais',
  headline text not null default 'Mechatronics Engineering · Systems, software & intelligent machines',
  introduction text not null default 'An evolving record of engineering work, technical curiosity and things built along the way.',
  biography text not null default '',
  location text,
  email text,
  github_url text,
  linkedin_url text,
  website_url text,
  avatar_path text,
  is_public boolean not null default true,
  updated_at timestamptz not null default now()
);

insert into public.profiles (full_name, headline, introduction)
select 'Owais', 'Mechatronics Engineering · Systems, software & intelligent machines',
  'An evolving record of engineering work, technical curiosity and things built along the way.'
where not exists (select 1 from public.profiles);

create table if not exists public.github_repositories (
  id uuid primary key default gen_random_uuid(),
  github_id bigint not null unique,
  full_name text not null unique,
  name text not null,
  owner_login text not null,
  html_url text not null,
  description text,
  primary_language text,
  languages jsonb not null default '{}'::jsonb,
  topics text[] not null default '{}',
  readme text,
  default_branch text,
  homepage text,
  stars integer not null default 0,
  forks integer not null default 0,
  repo_private boolean not null default false,
  is_archived boolean not null default false,
  is_fork boolean not null default false,
  github_created_at timestamptz,
  github_updated_at timestamptz,
  github_pushed_at timestamptz,
  last_synced_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  github_repo_id uuid unique references public.github_repositories(id) on delete set null,
  github_numeric_id bigint,
  slug text not null unique,
  title text not null,
  summary text not null,
  overview text,
  category text not null default 'Other',
  status text not null default 'planned' check (status in ('planned','in_progress','completed','paused')),
  technologies text[] not null default '{}',
  is_featured boolean not null default false,
  is_published boolean not null default false,
  display_order integer not null default 0,
  github_url text,
  problem_statement text,
  objectives text[] not null default '{}',
  hardware text[] not null default '{}',
  architecture text,
  development_process text,
  challenges text[] not null default '{}',
  future_improvements text[] not null default '{}',
  started_at date,
  completed_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.project_media (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  storage_path text not null,
  media_type text not null default 'image',
  alt_text text not null default '',
  caption text,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organization text not null,
  location text,
  employment_type text,
  description text not null default '',
  start_date date,
  end_date date,
  url text,
  is_current boolean not null default false,
  is_published boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.certifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  issuer text not null,
  credential_id text,
  credential_url text,
  issued_on date,
  expires_on date,
  file_path text,
  description text,
  skills text[] not null default '{}',
  is_published boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.publications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  publication_type text not null default 'Research paper',
  venue text,
  authors text[] not null default '{}',
  abstract text,
  doi text,
  url text,
  file_path text,
  published_on date,
  is_published boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.publications add column if not exists file_path text;

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'General',
  level text,
  description text,
  display_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.journey_entries (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  entry_type text not null default 'Milestone',
  occurred_on date not null default current_date,
  related_project_id uuid references public.projects(id) on delete set null,
  is_published boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organizer text,
  role text,
  description text,
  event_type text,
  location text,
  event_date date,
  media_path text,
  url text,
  is_published boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  institution text not null,
  qualification text not null,
  field_of_study text,
  start_date date,
  end_date date,
  grade text,
  description text,
  is_published boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists projects_published_order_idx on public.projects (is_published, is_featured desc, display_order, updated_at desc);
create index if not exists journey_published_date_idx on public.journey_entries (is_published, occurred_on desc);
create index if not exists github_repo_owner_idx on public.github_repositories (owner_login, github_updated_at desc);

-- Enable RLS everywhere. Public readers see only published portfolio content.
do $$
declare table_name text;
begin
  foreach table_name in array array[
    'profiles','github_repositories','projects','project_media','experiences',
    'certifications','publications','skills','journey_entries','events','education','site_settings'
  ] loop
    execute format('alter table public.%I enable row level security', table_name);
  end loop;
end $$;

-- Profile is public only when enabled; admin can always manage it.
drop policy if exists profiles_public_read on public.profiles;
create policy profiles_public_read on public.profiles for select to anon, authenticated using (is_public or public.is_portfolio_admin());
drop policy if exists profiles_admin_manage on public.profiles;
create policy profiles_admin_manage on public.profiles for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

-- Repository inventory is private by default. Public readers can see a repository
-- only when it is linked to a published, non-private portfolio project.
drop policy if exists github_repositories_admin_only on public.github_repositories;
create policy github_repositories_admin_only on public.github_repositories for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());
drop policy if exists github_repositories_public_read on public.github_repositories;
create policy github_repositories_public_read on public.github_repositories for select to anon, authenticated using (
  public.is_portfolio_admin() or (
    not repo_private and exists (
      select 1 from public.projects p
      where p.github_repo_id = github_repositories.id and p.is_published = true
    )
  )
);

-- Projects: published records are readable; admin has full control.
drop policy if exists projects_public_read on public.projects;
create policy projects_public_read on public.projects for select to anon, authenticated using (is_published or public.is_portfolio_admin());
drop policy if exists projects_admin_manage on public.projects;
create policy projects_admin_manage on public.projects for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

-- The rest of the portfolio content follows the same publish gate.
do $$
declare table_name text;
begin
  foreach table_name in array array['experiences','certifications','publications','skills','journey_entries','events','education'] loop
    execute format('drop policy if exists %I on public.%I', table_name || '_public_read', table_name);
    execute format('create policy %I on public.%I for select to anon, authenticated using (is_published or public.is_portfolio_admin())', table_name || '_public_read', table_name);
    execute format('drop policy if exists %I on public.%I', table_name || '_admin_manage', table_name);
    execute format('create policy %I on public.%I for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin())', table_name || '_admin_manage', table_name);
  end loop;
end $$;

drop policy if exists project_media_public_read on public.project_media;
create policy project_media_public_read on public.project_media for select to anon, authenticated using (
  exists (select 1 from public.projects p where p.id = project_id and (p.is_published or public.is_portfolio_admin()))
);
drop policy if exists project_media_admin_manage on public.project_media;
create policy project_media_admin_manage on public.project_media for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

drop policy if exists site_settings_admin_manage on public.site_settings;
create policy site_settings_admin_manage on public.site_settings for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

-- Permissions complement RLS; RLS determines which rows are visible.
grant select on public.profiles, public.github_repositories, public.projects, public.project_media, public.experiences,
  public.certifications, public.publications, public.skills, public.journey_entries,
  public.events, public.education to anon, authenticated;
grant all on public.profiles, public.github_repositories, public.projects, public.project_media,
  public.experiences, public.certifications, public.publications, public.skills,
  public.journey_entries, public.events, public.education, public.site_settings to authenticated;

-- Public media bucket. Uploads and mutations remain admin-only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio-assets', 'portfolio-assets', false, 52428800,
  array['image/jpeg','image/png','image/webp','image/gif','video/mp4','application/pdf']::text[])
on conflict (id) do update set public = false, file_size_limit = 52428800;

drop policy if exists portfolio_assets_public_read on storage.objects;
create policy portfolio_assets_public_read on storage.objects for select to anon, authenticated using (
  bucket_id = 'portfolio-assets' and (
    public.is_portfolio_admin()
    or (
      name like 'projects/%' and exists (
        select 1 from public.project_media pm
        join public.projects p on p.id = pm.project_id
        where pm.storage_path = name and p.is_published = true
      )
    )
    or (
      name like 'profile/%' and exists (
        select 1 from public.profiles pr
        where pr.avatar_path = name and pr.is_public = true
      )
    )
    or (
      name like 'entries/certifications/%' and exists (
        select 1 from public.certifications c
        where c.file_path = name and c.is_published = true
      )
    )
    or (
      name like 'entries/publications/%' and exists (
        select 1 from public.publications pub
        where pub.file_path = name and pub.is_published = true
      )
    )
    or (
      name like 'entries/events/%' and exists (
        select 1 from public.events e
        where e.media_path = name and e.is_published = true
      )
    )
  )
);
drop policy if exists portfolio_assets_admin_insert on storage.objects;
create policy portfolio_assets_admin_insert on storage.objects for insert to authenticated with check (bucket_id = 'portfolio-assets' and public.is_portfolio_admin());
drop policy if exists portfolio_assets_admin_update on storage.objects;
create policy portfolio_assets_admin_update on storage.objects for update to authenticated using (bucket_id = 'portfolio-assets' and public.is_portfolio_admin()) with check (bucket_id = 'portfolio-assets' and public.is_portfolio_admin());
drop policy if exists portfolio_assets_admin_delete on storage.objects;
create policy portfolio_assets_admin_delete on storage.objects for delete to authenticated using (bucket_id = 'portfolio-assets' and public.is_portfolio_admin());

-- After creating your Supabase Auth user, set its UUID here:
-- update public.site_settings set admin_user_id = 'YOUR-AUTH-USER-UUID' where singleton = true;
-- Component Studies / Bench Atlas extension
-- Safe to run after the original engineering portfolio schema.

create table if not exists public.component_studies (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null default 'Embedded systems',
  model text,
  summary text not null default '',
  overview text,
  difficulty text not null default 'Intermediate' check (difficulty in ('Beginner','Intermediate','Advanced')),
  study_date date,
  status text not null default 'Exploring' check (status in ('Exploring','Documented','In progress')),
  is_featured boolean not null default false,
  is_published boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.component_study_images (
  id uuid primary key default gen_random_uuid(),
  study_id uuid not null references public.component_studies(id) on delete cascade,
  storage_path text not null unique,
  caption text not null default 'Inspection frame',
  display_order integer not null default 0 check (display_order between 0 and 4),
  created_at timestamptz not null default now()
);

create table if not exists public.component_study_parts (
  id uuid primary key default gen_random_uuid(),
  image_id uuid not null references public.component_study_images(id) on delete cascade,
  part_name text not null,
  marker_label text not null default '',
  description text not null default '',
  function_note text,
  specifications text,
  source_url text,
  x_percent numeric(6,3) not null check (x_percent >= 0 and x_percent <= 100),
  y_percent numeric(6,3) not null check (y_percent >= 0 and y_percent <= 100),
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists component_studies_public_idx on public.component_studies (is_published, is_featured desc, display_order, created_at desc);
create index if not exists component_study_images_order_idx on public.component_study_images (study_id, display_order);
create unique index if not exists component_study_images_five_frame_limit_idx on public.component_study_images (study_id, display_order);
create index if not exists component_study_parts_order_idx on public.component_study_parts (image_id, display_order);

alter table public.component_studies enable row level security;
alter table public.component_study_images enable row level security;
alter table public.component_study_parts enable row level security;

drop policy if exists component_studies_public_read on public.component_studies;
create policy component_studies_public_read on public.component_studies
  for select to anon, authenticated using (is_published or public.is_portfolio_admin());
drop policy if exists component_studies_admin_manage on public.component_studies;
create policy component_studies_admin_manage on public.component_studies
  for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

drop policy if exists component_study_images_public_read on public.component_study_images;
create policy component_study_images_public_read on public.component_study_images
  for select to anon, authenticated using (
    exists (select 1 from public.component_studies s where s.id = study_id and (s.is_published or public.is_portfolio_admin()))
  );
drop policy if exists component_study_images_admin_manage on public.component_study_images;
create policy component_study_images_admin_manage on public.component_study_images
  for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

drop policy if exists component_study_parts_public_read on public.component_study_parts;
create policy component_study_parts_public_read on public.component_study_parts
  for select to anon, authenticated using (
    exists (
      select 1 from public.component_study_images i
      join public.component_studies s on s.id = i.study_id
      where i.id = image_id and (s.is_published or public.is_portfolio_admin())
    )
  );
drop policy if exists component_study_parts_admin_manage on public.component_study_parts;
create policy component_study_parts_admin_manage on public.component_study_parts
  for all to authenticated using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

grant select on public.component_studies, public.component_study_images, public.component_study_parts to anon, authenticated;
grant all on public.component_studies, public.component_study_images, public.component_study_parts to authenticated;

-- Make the portfolio's private storage bucket readable only for published study photos.
drop policy if exists component_study_assets_public_read on storage.objects;
create policy component_study_assets_public_read on storage.objects
  for select to anon, authenticated using (
    bucket_id = 'portfolio-assets'
    and name like 'component-studies/%'
    and exists (
      select 1 from public.component_study_images i
      join public.component_studies s on s.id = i.study_id
      where i.storage_path = name and s.is_published = true
    )
  );

-- The general portfolio-assets admin insert/update/delete policies from the main schema
-- already allow the administrator to manage files in this bucket.
