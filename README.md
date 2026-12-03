# Kognix Belajar

Website belajar untuk PAUD/TK, SD (kelas 1–6), SMP (kelas 7–9), dan SMA/SMK (kelas 10–12), dengan dua peran:

- **Siswa**: memilih jenjang dan kelas, membaca materi, menonton video, mengerjakan latihan, dan melihat progres. Progres tersimpan di akunnya.
- **Admin**: dashboard untuk menambah, mengedit, dan menghapus materi, soal latihan, dan video, disaring per jenjang, kelas, mata pelajaran, dan topik.

Login dan hak akses memakai **Supabase** (gratis). Aturan akses dijaga oleh database, bukan oleh halaman web, jadi siswa tidak bisa mengubah konten walaupun mengutak-atik halaman.

## Isi folder

| File | Fungsi |
|---|---|
| `index.html` | Kerangka halaman dan tampilan (login, siswa, admin) |
| `app.js` | Logika website |
| `config.js` | **Isi alamat dan kunci Supabase di sini** |
| `supabase-setup.sql` | Skrip database: tabel, aturan akses, dan contoh isi awal |
| `data.js` | Contoh isi untuk mode pratinjau (dipakai saat `config.js` masih kosong) |
| `kognix-ep01-pecahan-senilai-720p.mp4`, `poster.jpg`, `subtitle-id.vtt`, `slide-3.webp` | Video dan gambar Pecahan Senilai |

## Pengaturan (sekali saja, ±10 menit)

1. **Buat project Supabase.** Daftar di https://supabase.com, klik **New project**, isi nama dan kata sandi database, pilih region terdekat (misalnya Singapore).
2. **Buat database.** Buka **SQL Editor → New query**, tempel seluruh isi `supabase-setup.sql`, lalu klik **Run**. Skrip ini membuat tabel, aturan akses, tempat penyimpanan video, dan contoh 26 topik, 78 soal, dan 1 video.
3. **Hubungkan website.** Buka **Project Settings → API**. Salin **Project URL** dan kunci **anon / publishable** ke `config.js`. Jangan pernah memakai kunci `service_role` / secret.
4. **Atur alamat website.** Buka **Authentication → URL Configuration**, isi **Site URL** dengan alamat GitHub Pages, misalnya `https://nadyaainun1813-spec.github.io/website-kognix-belajar/`.
5. **(Disarankan untuk sekolah)** Buka **Authentication → Sign In / Providers → Email**, lalu matikan **Confirm email** supaya siswa bisa langsung masuk setelah mendaftar. Layanan email bawaan Supabase hanya bisa mengirim sedikit email per jam.
6. **Unggah ke GitHub** semua file di folder ini (Add file → Upload files → Commit changes).
7. **Jadikan akun Anda Admin.** Buka website, klik **Daftar**, buat akun dengan email Anda. Lalu di Supabase **SQL Editor** jalankan (ganti emailnya):

   ```sql
   update public.profiles set role = 'admin'
     where id = (select id from auth.users where email = 'email-anda@contoh.com');
   ```

   Keluar lalu masuk lagi: Anda langsung diarahkan ke dashboard Admin.

## Mengelola konten (Admin)

- **Ringkasan**: jumlah topik, soal, video, dan akun siswa, serta kelas yang masih perlu dilengkapi.
- **Materi**: tambah/edit/hapus topik per kelas dan mata pelajaran. Menghapus topik ikut menghapus soal dan videonya.
- **Latihan**: soal pilihan ganda (2–6 pilihan) per topik, lengkap dengan kunci jawaban dan pembahasan.
- **Video**: tempel tautan YouTube, unggah file video (maks. 50 MB pada paket gratis), atau tulis nama file yang ada di folder website. Satu video bisa ditampilkan di beberapa kelas dalam jenjang yang sama.
- **Lihat tampilan siswa**: pratinjau halaman siswa tanpa keluar dari akun admin.

## Menjalankan di komputer

Buka terminal di folder ini, jalankan `python -m http.server 8000`, lalu buka `http://localhost:8000`.
Selama `config.js` masih kosong, website berjalan dalam **mode pratinjau**: tombol "Coba sebagai siswa/admin" menampilkan kedua tampilan memakai contoh isi, dan perubahan tidak disimpan.
