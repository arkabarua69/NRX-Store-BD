create table if not exists public.site_ads (
  id uuid primary key default gen_random_uuid(),
  ad_text text not null,
  ad_link text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.site_ads enable row level security;

drop policy if exists "Public read active site ads" on public.site_ads;
create policy "Public read active site ads"
  on public.site_ads
  for select
  using (is_active = true);

drop policy if exists "Admins manage site ads" on public.site_ads;
create policy "Admins manage site ads"
  on public.site_ads
  for all
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop trigger if exists update_site_ads_updated_at on public.site_ads;
create trigger update_site_ads_updated_at
before update on public.site_ads
for each row execute function public.update_updated_at_column();
