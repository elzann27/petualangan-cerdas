-- Row Level Security. Pemain (anon) hanya MEMBACA materi terpublikasi. Hanya admin yang menulis.
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

alter table public.categories     enable row level security;
alter table public.kingdoms       enable row level security;
alter table public.levels         enable row level security;
alter table public.materials      enable row level security;
alter table public.questions      enable row level security;
alter table public.answer_options enable row level security;
alter table public.admins         enable row level security;

-- Baca publik (hanya yang terpublikasi)
create policy "baca kategori"  on public.categories for select using (true);
create policy "baca kerajaan"  on public.kingdoms   for select using (published);
create policy "baca level"     on public.levels     for select using (published);
create policy "baca materi"    on public.materials  for select using (published);
create policy "baca soal"      on public.questions  for select using (
  exists (select 1 from public.materials m where m.id = material_id and m.published));
create policy "baca pilihan"   on public.answer_options for select using (
  exists (select 1 from public.questions q join public.materials m on m.id = q.material_id
          where q.id = question_id and m.published));

-- Admin: baca semua + tulis (insert/update/delete)
create policy "admin kategori" on public.categories     for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin kerajaan" on public.kingdoms       for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin level"    on public.levels         for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin materi"   on public.materials      for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin soal"     on public.questions      for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin pilihan"  on public.answer_options for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Tabel admins: pengguna hanya bisa melihat barisnya sendiri; TIDAK ada policy insert/update/delete,
-- jadi akun admin hanya bisa ditambah lewat SQL Editor (lihat 03_admin_dan_storage.sql).
create policy "lihat diri sendiri" on public.admins for select to authenticated using (user_id = auth.uid());

-- Fungsi untuk game: mengembalikan HANYA materi terpublikasi dalam satu panggilan.
create or replace function public.published_content() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'kingdoms', (select coalesce(jsonb_agg(jsonb_build_object('id',k.id,'name',k.name,'emoji',k.emoji,'color',k.color,'builtin',k.is_builtin) order by k.sort),'[]'::jsonb)
                 from public.kingdoms k where k.published),
    'items', (select coalesce(jsonb_agg(jsonb_build_object(
        'id',q.id,'title',m.title,'cat',c.name,'kingdom',m.kingdom_id,'level',l.number,
        'q',q.text,'exp',q.explanation,'img',q.image_url,'diff',q.difficulty,
        'opts',(select jsonb_agg(o.text order by o.position) from public.answer_options o where o.question_id=q.id),
        'ans',(select count(*) from public.answer_options o where o.question_id=q.id
                 and o.position < (select o2.position from public.answer_options o2 where o2.question_id=q.id and o2.is_correct limit 1))
      ) order by m.created_at, q.position),'[]'::jsonb)
      from public.questions q
      join public.materials m on m.id=q.material_id and m.published
      join public.levels l on l.id=m.level_id and l.published
      join public.kingdoms k on k.id=m.kingdom_id and k.published
      left join public.categories c on c.id=m.category_id
      where exists (select 1 from public.answer_options o where o.question_id=q.id and o.is_correct)
        and (select count(*) from public.answer_options o where o.question_id=q.id) >= 2));
$$;
revoke all on function public.published_content() from public;
grant execute on function public.published_content() to anon, authenticated;
