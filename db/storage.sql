-- Apply once in the Supabase SQL editor. Only fleet photos belong here.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('car-photos','car-photos',true,5242880,array['image/webp'])
on conflict(id) do nothing;
-- Use the SAME admin UUIDs as ADMIN_USER_IDS. No client write access by default.
-- Replace this empty UUID list when configuring authorised uploaders.
create policy "Fleet admins may add photos" on storage.objects for insert to authenticated
with check (bucket_id='car-photos' and auth.uid() = any(array[]::uuid[]));

-- Phase 2. No client policies. Only the server secret can read or write.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('rental-private','rental-private',false,5242880,array['image/webp'])
on conflict(id) do update set public=false;
