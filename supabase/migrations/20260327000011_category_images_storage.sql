insert into storage.buckets (id, name, public)
values ('category-images', 'category-images', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Public read category images" on storage.objects;
create policy "Public read category images"
on storage.objects
for select
using (bucket_id = 'category-images');

drop policy if exists "Manage category images" on storage.objects;
create policy "Manage category images"
on storage.objects
for all
using (bucket_id = 'category-images' and auth.role() in ('anon', 'authenticated'))
with check (bucket_id = 'category-images' and auth.role() in ('anon', 'authenticated'));
