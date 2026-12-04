# Kognix Belajar: platform belajar mahasiswa

Website statis (HTML + JavaScript, tanpa build) untuk GitHub Pages, dengan login dan database **Supabase**.

## Peran

**Mahasiswa**
- Menu atas hanya **Beranda** dan **Mata kuliah**. Fitur lain dibuka dari kartu **Fitur belajar** di Beranda, sedangkan profil dan pengaturan dibuka lewat foto profil.
- **AI Kamera**: baca foto soal cetak, periksa teks, dan hitung soal yang didukung. Riwayat baru disimpan di browser dan bisa disalin atau dihapus.
- **Bank soal**: latihan pilihan ganda per pertemuan dengan saringan mata kuliah, cakupan UTS/UAS, pertemuan, tingkat, dan status. Jawaban diperiksa di server, lalu kunci dan pembahasan ditampilkan.
- **Tryout UTS & UAS**: 10 soal acak dari bank soal (UTS = pertemuan 1–7, UAS = pertemuan 8–14), 2 menit per soal, penanda ragu-ragu, dan pengumpulan otomatis saat waktu habis. Nilai dihitung di server, lalu riwayat dan pembahasan disimpan.
- **Jadwal belajar**: jadwal mingguan atau sekali saja dalam tampilan per minggu, dengan pengingat 0 menit sampai 1 hari sebelumnya. Jadwal bisa diunduh sebagai file kalender (.ics) untuk Google Calendar atau kalender HP.
- **Notifikasi pembelajaran**: ikon lonceng menampilkan jadwal hari ini, tenggat target, nilai latihan, keputusan pengajuan semester, dan video baru. Notifikasi browser bisa diaktifkan di Pengaturan.
- Mendaftar dengan nama, NIM, tahun masuk, rumpun (STEM/Sosial), fakultas, jurusan/prodi, dan semester. Pilihan fakultas mengikuti rumpun yang dipilih.
- Hanya melihat mata kuliah prodi dan semester miliknya. Semester tidak bisa diganti sendiri.
- Halaman mata kuliah: video pembelajaran di bagian atas, lalu materi per pertemuan (P1–P7, UTS, P8–P14, UAS) dengan status *belum / sedang / selesai*.
- Target belajar: buat, ubah, hapus, dan pantau. Target yang terhubung ke mata kuliah terpantau otomatis dari progres.
- Laporan pencapaian per semester (unduh PDF): identitas, ringkasan, status tiap pertemuan, dan nilai UTS/UAS bila sudah diisi Admin.
- Pengajuan naik semester disertai laporan dan bukti (file atau tautan).
- **Soal latihan** per pertemuan: jawab dengan teks dan/atau **foto dari kamera** (kamera belakang/depan, atau pilih file sebagai cadangan). Jawaban bisa diubah atau ditarik sampai dinilai; nilai dan komentar Admin tampil di bawah soal.
- **Profil**: ringkasan, edit profil (foto profil dari kamera/file, nama, NIM, tahun masuk, no. HP, tentang saya), unduh laporan PDF per semester, daftar target, dan pengajuan semester. Prodi dan semester tetap dikunci.
- **Pengaturan**: tema terang/gelap/ikuti sistem, kurangi animasi, kamera bawaan, ganti kata sandi, keluar.

**Admin**
- Ringkasan, data mahasiswa (ubah data, isi nilai UTS/UAS, unduh laporan), dan keputusan pengajuan semester.
- Kelola rumpun, fakultas, jurusan/prodi, mata kuliah, materi per pertemuan, soal latihan, dan video (YouTube, unggah file, atau URL).
- Menu **Bank soal & tryout**: tambah, ubah, atau hapus soal pilihan ganda (2–5 pilihan, kunci, tingkat, pembahasan), lalu lihat dan hapus hasil tryout mahasiswa. Kunci jawaban hanya bisa dibaca Admin.
- Menu **Jawaban latihan**: saring per prodi/semester/mata kuliah/status, lihat foto jawaban, beri nilai 0–100 dan komentar.

Batas akses dijaga oleh aturan database (Row Level Security), bukan hanya oleh tampilan.

## Isi folder

| File | Fungsi |
|---|---|
| `index.html` | Kerangka dan tampilan |
| `app.js` | Logika aplikasi (mahasiswa, admin, laporan PDF) |
| `config.js` | **Isi URL dan kunci Supabase di sini** |
| `supabase-setup.sql` | Skrip database: tabel, aturan akses, fungsi, penyimpanan file, data contoh |
| `data.js` | Data contoh (rumpun, fakultas, prodi, mata kuliah) |
| `demo-backend.js` | Backend demo di browser, dipakai selama `config.js` kosong |
| `kognix-maskot-512.webp`, `kognix-maskot-96.png`, `favicon.png` | Logo maskot Kognix |
| `ai-kamera-edge-function.ts` | Kode server AI Kamera untuk Supabase Edge Function (tidak diunggah ke GitHub) |
| `sw.js` | Service worker kecil untuk menampilkan notifikasi pengingat (tanpa cache) |

## Mencoba tanpa server (mode demo)

Biarkan `config.js` kosong. Website berjalan dengan backend demo yang aturan aksesnya sama, memakai data contoh.

- Akun demo: `admin@demo.id` dan `rani@demo.id`, kata sandi `demo123`.
- Pendaftaran akun baru juga bisa dicoba.
- Data demo hanya tersimpan di browser tersebut.
- Tombol **Kembalikan data contoh** di bagian atas halaman mengembalikan data ke awal.

## Mengaktifkan Supabase (±10 menit)

1. Buat project di https://supabase.com (**New project**, region terdekat).
2. Buka **SQL Editor → New query**, tempel seluruh `supabase-setup.sql`, lalu **Run**.
3. Buka **Project Settings → API**, salin **Project URL** dan kunci **anon / publishable** ke `config.js`. Jangan pakai kunci `service_role`.
4. Buka **Authentication → URL Configuration**, isi **Site URL** dengan alamat GitHub Pages Anda.
5. (Disarankan) Buka **Authentication → Sign In / Providers → Email**, matikan **Confirm email** agar mahasiswa langsung bisa masuk setelah mendaftar.
6. Unggah semua file ke repository GitHub (**Add file → Upload files → Commit changes**).
7. Daftar lewat website dengan email Anda, lalu di **SQL Editor** jalankan (ganti emailnya):
   ```sql
   update public.profiles set role = 'admin'
     where id = (select id from auth.users where email = 'email-anda@contoh.com');
   ```
   Keluar dan masuk lagi: Anda diarahkan ke dashboard Admin.

## Memperbarui dari versi sebelumnya

Jalankan ulang seluruh `supabase-setup.sql` di **SQL Editor** (aman dijalankan berulang). Skrip ini menambahkan:

- kolom profil `hp`, `bio`, dan `avatar_url`;
- tabel `soal`, `jawaban`, `bank_soal`, `bank_kunci`, `tryout_hasil`, dan `jadwal`;
- fungsi `ubah_profil`, `simpan_bank_soal`, `cek_soal`, dan `kirim_tryout`;
- bucket penyimpanan `jawaban` (privat) dan `avatar` (publik);
- tabel `ai_riwayat` dan bucket privat `ai-foto` untuk AI Kamera;
- 38 contoh soal pilihan ganda.

Data lama tetap ada.

## AI Kamera lokal

AI Kamera membaca foto cetak di browser, menampilkan teks untuk diperiksa,
lalu menghitung setelah mahasiswa menekan **Hitung dan bahas**. File model
berasal dari pelatihan bobot acak menggunakan gambar karakter sintetis.
Foto tidak diunggah dan riwayat baru tersimpan di browser per akun.
Riwayat lama yang sudah ada di Supabase tetap bisa dibuka.

- Matematika: persamaan linear satu variabel dan turunan polinomial.
- Fisika: percepatan dari massa dalam kg dan resultan gaya dalam N.
- Foto: satu soal cetak, teks gelap, latar terang, dan sejajar kamera.
  Gunakan kolom teks untuk membetulkan hasil baca atau mengetik soal manual.
- Pelatihan ulang: instal NumPy, Pillow dan font DejaVu atau Liberation
  pada Linux, lalu jalankan `python ai-local/train.py` dari akar proyek.
  Publikasikan file bobot `ai-local/glyph-model.json` bersama skrip kamera.

## Menjalankan di komputer

`python -m http.server 8000` di folder ini, lalu buka `http://localhost:8000`.

## Catatan

- Unggah video ke Supabase Storage dibatasi 50 MB per file pada paket gratis. Video panjang sebaiknya lewat YouTube.
- Kamera hanya bisa dibuka di halaman **HTTPS** (GitHub Pages sudah HTTPS) atau `localhost`, dan browser akan meminta izin. Bila kamera ditolak atau tidak ada, tombol **Pilih file** tetap bisa dipakai (di HP biasanya langsung membuka kamera bawaan).
- Foto jawaban diperkecil otomatis (sisi terpanjang 1600 px, JPEG) sebelum diunggah, dan hanya bisa dilihat pemiliknya serta Admin.
- Notifikasi browser muncul selama Kognix terbuka, termasuk di tab lain. Agar tetap diingatkan saat browser ditutup, unduh jadwal ke kalender (.ics). Di iPhone, notifikasi web hanya berjalan bila situs ditambahkan ke Layar Utama.
- Laporan PDF kini menampilkan nilai tryout terbaik per mata kuliah, ditandai sebagai latihan mandiri, bukan nilai resmi.
- Laporan PDF dibuat di browser (jsPDF dari jsDelivr), jadi butuh koneksi internet saat pertama kali diunduh.

## Catatan video, rumus, dan teori

Untuk Supabase yang sudah ada, jalankan `kognix-catatan-migration.sql` sekali
di SQL Editor sebelum menayangkan pembaruan. Untuk instalasi baru, kolomnya
sudah ditambahkan di `supabase-setup.sql`.

- Admin bisa menambahkan transkrip pada formulir video dan melengkapi rumus
  serta teori pada formulir materi pertemuan.
- Mahasiswa bisa memakai transkrip dari Admin, menempel teks sendiri, atau
  memilih file TXT, SRT, atau VTT. Fitur ini tidak mengekstrak audio video.
- Catatan memilih kalimat penting dari transkrip dan melampirkan rumus dan
  teori dari materi. Proses berjalan di browser dan tidak memakai API AI.
- Catatan bisa diedit, disalin, atau diunduh. Draf disimpan di browser ini.

## Kurikulum bersama semester 1 dan 2

Materi untuk setiap prodi di Fakultas Teknik Elektro dan Fakultas Informatika:
semester 1 Fisika 1 (SCA1113) dan Kalkulus 1 (MUG1A4), semester 2 Fisika 2
(FUH1D3) dan Kalkulus 2 (MUG1B4). Setiap paket berisi 14 materi dengan
rumus dan teori, ditambah slot UTS dan UAS sesuai struktur Kognix.

Referensi: fisika-1.pdf, fisika2.pdf, MUG1A4 Kalkulus 1.pdf dan
MUG1B4 Kalkulus 2.pdf. Nomor pertemuan kuliah mengikuti slot Kognix,
sehingga penomoran minggu kalender pada RPS dapat berbeda.
Pemetaan semester mengikuti cakupan yang dipilih untuk Kognix.

Untuk Supabase yang sudah aktif, jalankan `kognix-kurikulum-migration.sql`
di SQL Editor. Migrasi juga menambahkan kolom fitur catatan video bila
belum ada. Isian materi terdahulu yang sudah terisi dipertahankan.
Untuk instalasi baru, jalankan `supabase-setup.sql`.
Jika menambah prodi baru di kedua fakultas, jalankan kembali migrasi
agar prodi baru menerima paket materi. Mode demo memuat paket otomatis.

## Lupa kata sandi

Untuk versi Supabase, tambahkan URL beranda GitHub Pages yang persis sama
(termasuk garis miring akhir) ke Authentication → URL Configuration →
Redirect URLs. Tombol di bawah Masuk mengirim tautan reset ke email.
Tautan membuka formulir kata sandi baru. Mode demo tidak mengirim email.
