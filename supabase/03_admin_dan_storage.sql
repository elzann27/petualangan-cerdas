-- 1) Bucket gambar soal (publik dibaca, hanya admin yang mengunggah; maks 512 KB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('question-images','question-images',true,524288,array['image/png','image/jpeg','image/webp','image/gif'])
on conflict (id) do nothing;
create policy "gambar dibaca publik" on storage.objects for select using (bucket_id = 'question-images');
create policy "gambar admin upload"  on storage.objects for insert to authenticated with check (bucket_id = 'question-images' and public.is_admin());
create policy "gambar admin ubah"    on storage.objects for update to authenticated using (bucket_id = 'question-images' and public.is_admin());
create policy "gambar admin hapus"   on storage.objects for delete to authenticated using (bucket_id = 'question-images' and public.is_admin());

-- 2) Jadikan akun Anda admin. Langkah: Authentication > Users > Add user (email + sandi),
--    lalu ganti email di bawah dan jalankan:
insert into public.admins (user_id, email)
select id, email from auth.users where email = 'GANTI-DENGAN-EMAIL-ADMIN@contoh.com';
