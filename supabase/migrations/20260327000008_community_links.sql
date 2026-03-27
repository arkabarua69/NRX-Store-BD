create table if not exists public.community_links (
  id uuid primary key default gen_random_uuid(),
  platform_name text not null,
  title text not null,
  description text not null,
  button_text text not null,
  link_url text not null,
  is_active boolean not null default true,
  icon text null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists community_links_platform_name_unique on public.community_links (platform_name);

alter table public.community_links enable row level security;

drop policy if exists "community_links_public_read" on public.community_links;
create policy "community_links_public_read" on public.community_links
  for select to anon using (true);

drop policy if exists "community_links_authenticated_all" on public.community_links;
create policy "community_links_authenticated_all" on public.community_links
  for all to authenticated using (true) with check (true);

drop trigger if exists update_community_links_updated_at on public.community_links;
create trigger update_community_links_updated_at
before update on public.community_links
for each row execute function public.update_updated_at_column();

insert into public.community_links (platform_name, title, description, button_text, link_url, is_active, icon)
values
  (
    'discord',
    'Join our Discord community',
    'Get updates, support, and announcements in one place.',
    'Join Now',
    'https://discord.gg/dUQuwW7Df9',
    true,
    'discord'
  )
on conflict (platform_name) do update
set
  title = excluded.title,
  description = excluded.description,
  button_text = excluded.button_text,
  link_url = excluded.link_url,
  is_active = excluded.is_active,
  icon = excluded.icon,
  updated_at = now();
