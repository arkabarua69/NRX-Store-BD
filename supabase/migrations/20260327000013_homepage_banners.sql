create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  is_active boolean not null default true,
  sort_order integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.banners enable row level security;

do $$
begin
  create policy "Allow public read access on banners"
    on public.banners
    for select
    using (true);
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create policy "Allow public insert on banners"
    on public.banners
    for insert
    with check (true);
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create policy "Allow public update on banners"
    on public.banners
    for update
    using (true)
    with check (true);
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create policy "Allow public delete on banners"
    on public.banners
    for delete
    using (true);
exception
  when duplicate_object then null;
end $$;

insert into storage.buckets (id, name, public)
values ('homepage-banners', 'homepage-banners', true)
on conflict (id) do update set public = excluded.public;

do $$
begin
  create policy "Allow public banner uploads"
    on storage.objects
    for insert
    with check (bucket_id = 'homepage-banners');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create policy "Allow public banner reads"
    on storage.objects
    for select
    using (bucket_id = 'homepage-banners');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create policy "Allow public banner updates"
    on storage.objects
    for update
    using (bucket_id = 'homepage-banners')
    with check (bucket_id = 'homepage-banners');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create policy "Allow public banner deletes"
    on storage.objects
    for delete
    using (bucket_id = 'homepage-banners');
exception
  when duplicate_object then null;
end $$;
