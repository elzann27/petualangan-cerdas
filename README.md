# Petualangan Cerdas – Dunia Anak Hebat
Game edukasi web untuk anak usia 5–7 tahun (membaca, berhitung, pengetahuan umum).
**Created by Ahmad Fauzan.** © 2026 Ahmad Fauzan. All Rights Reserved.

Stack: React + Vite · Supabase (database, auth, storage) · Vercel (hosting) · GitHub (kode).

## Struktur
```
src/
  main.jsx, App.jsx            router sederhana (#/ = game, #/admin = admin)
  game/
    GameApp.jsx                memuat mesin game + materi dari database
    engine.js                  mesin game asli (layar, level, skor/bintang, karakter, audio, localStorage)
    data/world.js              kerajaan, tema level, karakter, hadiah
    data/questions.js          soal bawaan
    game.css                   tampilan game
  data/contentApi.js           ambil materi terpublikasi (Supabase RPC) + cache
  data/validate.js             validasi materi
  lib/supabase.js, lib/auth.js koneksi & login (hanya anon key)
  admin/                       panel admin (Login, Materi, Kerajaan/Level/Kategori, Impor/Ekspor)
supabase/01_schema.sql 02_rls.sql 03_admin_dan_storage.sql
scripts/smoke.mjs              uji asap mesin game
```
Pemain tidak perlu login. Progres (bintang, level, karakter, pencapaian) tersimpan di localStorage
perangkat (kunci `pc1`) dan **tidak pernah** ditulis ulang oleh pembaruan materi.

## 1. Jalankan lokal
```bash
npm install
cp .env.example .env     # isi nilai dari Supabase (langkah 2)
npm run dev
npm run build && npm run test:smoke
```
Tanpa `.env`, game tetap jalan memakai soal bawaan.

## 2. Siapkan Supabase
1. Buat proyek di supabase.com (paket gratis).
2. **SQL Editor**: jalankan `supabase/01_schema.sql`, lalu `02_rls.sql`.
3. **Authentication → Users → Add user**: buat akun admin (email + sandi kuat). Matikan pendaftaran publik:
   Authentication → Sign In / Providers → nonaktifkan "Allow new users to sign up".
4. Ganti email di `03_admin_dan_storage.sql` dengan email admin, lalu jalankan (membuat bucket gambar dan mendaftarkan admin).
5. **Project Settings → API**: salin *Project URL* dan kunci **anon / public** ke `.env`.
   ⚠️ **Jangan pernah** memakai `service_role` di frontend, `.env`, atau GitHub.

## 3. GitHub
```bash
git init && git add . && git commit -m "Petualangan Cerdas v2.0.0"
git branch -M main
git remote add origin https://github.com/USERNAME/petualangan-cerdas.git
git push -u origin main
```
`.gitignore` sudah mengecualikan `.env`. Cek `git status` sebelum push: `.env` tidak boleh muncul.

## 4. Deploy ke Vercel
1. vercel.com → Add New → Project → impor repositori GitHub.
2. Framework: **Vite** (terdeteksi otomatis). Build: `npm run build`, output: `dist`.
3. **Environment Variables**: tambahkan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`.
4. Deploy. Setiap `git push` ke `main` otomatis deploy ulang.
5. Supabase → Authentication → URL Configuration: isi *Site URL* dengan alamat Vercel Anda.
Admin: `https://alamat-anda.vercel.app/#/admin`.

## Model keamanan
- Keamanan ada di **database (RLS)**, bukan di tombol. Pemain (anon) hanya dapat membaca materi berstatus publish;
  hanya akun yang ada di tabel `admins` yang dapat menambah/mengubah/menghapus/memublikasikan.
- Halaman `#/admin` boleh dilihat siapa saja, tetapi tanpa login admin semua penulisan ditolak database.
- Kunci jawaban ikut terkirim ke browser pemain agar game berjalan di sisi klien; ini wajar untuk game anak tetapi
  bukan untuk ujian bernilai tinggi.
- Penyimpanan materi memakai beberapa langkah (bukan satu transaksi). Jika gagal di tengah, simpan ulang.

## Pengujian (checklist)
`npm run build` dan `npm run test:smoke` dapat dijalankan otomatis. Setelah Supabase terhubung, uji manual:
login admin → tambah materi (draft) → pemain tidak melihatnya → publikasikan → muncul di game setelah muat ulang →
edit → hapus → ekspor/impor JSON → coba buka `#/admin` tanpa login (harus ditolak) → pastikan bintang lama tetap ada.

## Laporan nilai dan jawaban pemain

1. Jalankan `supabase/04_hasil_jawaban.sql` di Supabase SQL Editor setelah skema dan RLS utama selesai.
2. Pastikan akun yang digunakan untuk masuk ke panel admin sudah terdaftar pada tabel `public.admins`.
3. Deploy ulang project. Saat pemain menyelesaikan satu level, aplikasi menyimpan ringkasan nilai dan detail jawaban ke `quiz_results` serta `quiz_result_answers`.
4. Buka `#/admin` lalu pilih tab **Hasil Pemain**. Klik **Lihat jawaban** pada salah satu permainan untuk melihat jawaban pemain, kunci jawaban, dan status benar/salah.

Hasil permainan yang tersimpan sebelum fitur rincian jawaban dipasang tetap dapat dilihat nilai ringkasnya; rincian jawaban lama tidak dapat dibuat kembali karena jawaban per soal belum direkam.
