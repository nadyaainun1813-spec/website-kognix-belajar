# Kognix Belajar

Website belajar untuk PAUD/TK, SD (kelas 1–6), SMP (kelas 7–9), dan SMA/SMK (kelas 10–12).
Pilih jenjang dan kelas, lalu materi, latihan, dan video yang tampil hanya untuk kelas itu.

## Isi folder

| File | Fungsi |
|---|---|
| `index.html` | Halaman website (tampilan dan interaksi) |
| `data.js` | **Semua konten**: jenjang, kelas, materi, latihan, dan daftar video |
| `kognix-ep01-pecahan-senilai-720p.mp4`, `poster.jpg`, `subtitle-id.vtt` | Video Pecahan Senilai beserta sampul dan subtitle |
| `slide-3.webp` | Ilustrasi Kognix untuk materi Pecahan Senilai |

Semua file berada di satu folder (tanpa subfolder).

## Mengubah materi dan latihan

Buka `data.js`, cari bagian `TOPIK`. Setiap topik punya `kelas`, `mapel`, `judul`, `poin`, `contoh`, dan `latihan`.
Pada latihan, `jawab` adalah nomor urut pilihan yang benar, dimulai dari 0.

## Menambah atau mengganti video

Tambahkan entri di bagian `VIDEOS` pada `data.js`:

```js
{ topik: 'sd4-zat', kelas: ['sd-4'], mapel: 'IPAS',
  judul: 'Wujud Zat dan Perubahannya',
  deskripsi: 'Penjelasan singkat isi video.',
  durasi: '4:30',
  youtube: 'https://www.youtube.com/watch?v=XXXXXXXXXXX' },
```

Untuk file video, ganti baris `youtube` dengan `file: 'nama-video.mp4'` lalu unggah file itu ke folder yang sama.
Topik yang belum punya video otomatis tampil sebagai "Video belum tersedia".

Tombol **Tambah atau ganti video** di website membuatkan kode ini secara otomatis. Video yang ditambahkan lewat tombol itu hanya tersimpan di browser yang dipakai, sampai kodenya ditempel ke `data.js`.

## Menjalankan

- **GitHub Pages:** Settings → Pages → Deploy from a branch → `main` / `(root)` → Save.
- **Di komputer:** buka terminal di folder ini, jalankan `python -m http.server 8000`, lalu buka `http://localhost:8000`.
