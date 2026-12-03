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
