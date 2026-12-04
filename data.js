/* =====================================================================
   DATA CONTOH KOGNIX BELAJAR (MAHASISWA)
   Dipakai untuk: (1) mode demo di browser saat config.js masih kosong,
   (2) isi awal database (sudah dimasukkan ke supabase-setup.sql).
   Setelah Supabase aktif, semua data diubah lewat dashboard Admin.
   Daftar prodi dan mata kuliah di bawah adalah CONTOH.
   ===================================================================== */
window.KOGNIX_SEED = {
  rumpun: [
    { id: 'STEM', nama: 'STEM', urutan: 1 },
    { id: 'SOSIAL', nama: 'Sosial', urutan: 2 },
  ],
  fakultas: [
    { id: 1, rumpun_id: 'STEM', nama: 'Fakultas Teknik Elektro', urutan: 1 },
    { id: 2, rumpun_id: 'STEM', nama: 'Fakultas Informatika', urutan: 2 },
    { id: 3, rumpun_id: 'STEM', nama: 'Fakultas Kedokteran', urutan: 3 },
    { id: 4, rumpun_id: 'STEM', nama: 'Fakultas Teknik Industri', urutan: 4 },
    { id: 5, rumpun_id: 'SOSIAL', nama: 'Fakultas Ekonomi dan Bisnis', urutan: 1 },
    { id: 6, rumpun_id: 'SOSIAL', nama: 'Fakultas Ilmu Kreatif', urutan: 2 },
    { id: 7, rumpun_id: 'SOSIAL', nama: 'Fakultas Komunikasi dan Sosial', urutan: 3 },
  ],
  prodi: [
    { id: 1, fakultas_id: 1, nama: 'Teknik Elektro', jenjang: 'S1' },
    { id: 2, fakultas_id: 1, nama: 'Teknik Telekomunikasi', jenjang: 'S1' },
    { id: 3, fakultas_id: 1, nama: 'Teknik Komputer', jenjang: 'S1' },
    { id: 4, fakultas_id: 2, nama: 'Informatika', jenjang: 'S1' },
    { id: 5, fakultas_id: 2, nama: 'Rekayasa Perangkat Lunak', jenjang: 'S1' },
    { id: 6, fakultas_id: 2, nama: 'Sains Data', jenjang: 'S1' },
    { id: 7, fakultas_id: 3, nama: 'Pendidikan Dokter', jenjang: 'S1' },
    { id: 8, fakultas_id: 4, nama: 'Teknik Industri', jenjang: 'S1' },
    { id: 9, fakultas_id: 4, nama: 'Sistem Informasi', jenjang: 'S1' },
    { id: 10, fakultas_id: 5, nama: 'Manajemen', jenjang: 'S1' },
    { id: 11, fakultas_id: 5, nama: 'Akuntansi', jenjang: 'S1' },
    { id: 12, fakultas_id: 6, nama: 'Desain Komunikasi Visual', jenjang: 'S1' },
    { id: 13, fakultas_id: 6, nama: 'Desain Interior', jenjang: 'S1' },
    { id: 14, fakultas_id: 7, nama: 'Ilmu Komunikasi', jenjang: 'S1' },
    { id: 15, fakultas_id: 7, nama: 'Administrasi Bisnis', jenjang: 'S1' },
  ],

  /* Tiap mata kuliah: 14 topik pertemuan kuliah. UTS (setelah pertemuan 7) dan UAS dibuat otomatis.
     ringkasan[] dan poin{} opsional, nomor mengikuti pertemuan 1-14. */
  matakuliah: [
    { id: 1, prodi_id: 1, semester: 3, kode: 'EL2101', nama: 'Sinyal dan Sistem', sks: 3,
      deskripsi: 'Representasi sinyal waktu kontinu dan diskrit, sistem LTI, serta analisis di domain waktu dan frekuensi.',
      topik: ['Pengantar sinyal dan sistem', 'Klasifikasi sinyal kontinu dan diskrit', 'Operasi dasar pada sinyal', 'Sistem LTI dan sifat-sifatnya', 'Konvolusi waktu kontinu', 'Konvolusi waktu diskrit', 'Persamaan diferensial dan persamaan beda', 'Deret Fourier', 'Transformasi Fourier waktu kontinu', 'Transformasi Fourier waktu diskrit', 'Sampling dan aliasing', 'Transformasi Laplace', 'Transformasi-Z', 'Analisis sistem di domain frekuensi'],
      ringkasan: ['Apa itu sinyal dan sistem, contohnya di bidang elektro, serta gambaran isi kuliah.', 'Sinyal kontinu vs diskrit, periodik vs aperiodik, genap/ganjil, serta sinyal energi dan daya.', 'Pergeseran waktu, pencerminan, penskalaan waktu, dan kombinasinya.', 'Sifat linear, tak-berubah waktu, kausal, stabil, dan memori pada sistem.', 'Respons impuls dan integral konvolusi untuk menghitung keluaran sistem.', 'Jumlahan konvolusi dan cara menghitungnya secara grafis maupun tabel.', 'Memodelkan sistem dengan persamaan diferensial (kontinu) dan persamaan beda (diskrit).', 'Menguraikan sinyal periodik menjadi jumlahan sinus dan cosinus.', 'Spektrum sinyal aperiodik dan sifat-sifat transformasi Fourier.', 'DTFT, hubungannya dengan DFT, dan spektrum sinyal diskrit.', 'Teorema sampling Nyquist dan efek aliasing pada sinyal.', 'Transformasi Laplace, daerah konvergensi, dan fungsi alih sistem.', 'Transformasi-Z untuk sistem diskrit dan kestabilannya.', 'Respons frekuensi, diagram Bode sederhana, dan filter ideal.'],
      poin: { 1: ['Sinyal membawa informasi sebagai fungsi waktu.', 'Sistem mengubah sinyal masukan menjadi keluaran.', 'Contoh: mikrofon, filter audio, sistem kendali motor.'], 4: ['Linear: memenuhi superposisi.', 'Tak-berubah waktu: geseran masukan menggeser keluaran sama besar.', 'Sistem LTI sepenuhnya ditentukan oleh respons impulsnya.'], 11: ['Frekuensi sampling minimal 2 kali frekuensi tertinggi sinyal.', 'Aliasing membuat frekuensi tinggi tampak sebagai frekuensi rendah.', 'Gunakan filter anti-aliasing sebelum sampling.'] } },
    { id: 2, prodi_id: 1, semester: 3, kode: 'EL2102', nama: 'Elektronika Analog', sks: 3,
      deskripsi: 'Komponen semikonduktor, rangkaian dioda, transistor, penguat, dan op-amp.',
      topik: ['Semikonduktor dan sambungan p-n', 'Dioda dan rangkaian penyearah', 'Dioda zener dan regulator tegangan', 'Transistor BJT: prinsip kerja', 'Biasing transistor BJT', 'Penguat common emitter', 'Karakteristik MOSFET', 'Penguat MOSFET', 'Respons frekuensi penguat', 'Penguat diferensial', 'Op-amp ideal', 'Rangkaian dasar op-amp', 'Filter aktif', 'Osilator'],
      ringkasan: ['Pita energi, doping tipe-n dan tipe-p, serta terbentuknya daerah deplesi.', 'Karakteristik I-V dioda dan penyearah setengah gelombang maupun gelombang penuh.', 'Tegangan tembus zener dan penggunaannya untuk menstabilkan tegangan.', 'Struktur NPN/PNP, mode aktif, jenuh, dan cut-off.', 'Menentukan titik kerja (titik Q) dengan pembagi tegangan.', 'Model sinyal kecil dan penguatan tegangan pada konfigurasi CE.', 'Daerah trioda dan saturasi serta persamaan arus drain.', 'Penguat common source dan perbandingannya dengan BJT.', 'Kapasitansi kopling dan bypass serta frekuensi cut-off.', 'Penguat dengan dua masukan, CMRR, dan penolakan derau.', 'Asumsi op-amp ideal: penguatan tak hingga dan arus masukan nol.', 'Penguat inverting, non-inverting, penjumlah, dan integrator.', 'Filter lolos rendah, lolos tinggi, dan lolos pita dengan op-amp.', 'Syarat Barkhausen dan osilator RC phase-shift serta Wien bridge.'],
      poin: { 2: ['Penyearah mengubah AC menjadi DC berdenyut.', 'Gelombang penuh memakai jembatan 4 dioda.', 'Kapasitor perata mengurangi riak (ripple).'], 11: ['Penguatan loop terbuka dianggap tak hingga.', 'Tegangan di kedua masukan dianggap sama (virtual short).', 'Arus masuk ke terminal masukan dianggap nol.'] } },
    { id: 3, prodi_id: 1, semester: 3, kode: 'EL2103', nama: 'Probabilitas dan Statistika', sks: 3,
      deskripsi: 'Dasar probabilitas, variabel acak, distribusi, dan inferensi statistik untuk rekayasa.',
      topik: ['Pengantar probabilitas', 'Aksioma dan probabilitas bersyarat', 'Teorema Bayes', 'Variabel acak diskrit', 'Variabel acak kontinu', 'Distribusi normal', 'Ekspektasi dan varians', 'Distribusi bersama', 'Teorema limit pusat', 'Statistika deskriptif', 'Estimasi titik dan interval', 'Uji hipotesis', 'Regresi linear sederhana', 'Statistika untuk data rekayasa'],
      ringkasan: ['Ruang sampel, kejadian, dan cara menghitung peluang sederhana.', 'Aksioma Kolmogorov, kejadian saling bebas, dan peluang bersyarat.', 'Memperbarui peluang berdasarkan bukti baru.', 'Fungsi massa peluang serta distribusi binomial dan Poisson.', 'Fungsi kepadatan peluang serta distribusi seragam dan eksponensial.', 'Kurva normal, nilai z, dan tabel distribusi normal baku.', 'Nilai harapan, varians, dan sifat-sifatnya.', 'Distribusi gabungan, marginal, dan kovarians.', 'Mengapa rata-rata sampel cenderung berdistribusi normal.', 'Ukuran pemusatan, penyebaran, dan visualisasi data.', 'Menaksir parameter populasi dan selang kepercayaan.', 'Hipotesis nol, nilai-p, dan kesalahan tipe I/II.', 'Garis regresi, koefisien korelasi, dan interpretasinya.', 'Studi kasus: analisis data pengukuran sensor.'],
      poin: { 3: ['P(A|B) = P(B|A) × P(A) / P(B).', 'P(A) disebut peluang prior, P(A|B) peluang posterior.'], 9: ['Berlaku untuk ukuran sampel cukup besar (umumnya n ≥ 30).', 'Menjadi dasar banyak metode inferensi.'] } },
    { id: 4, prodi_id: 1, semester: 3, kode: 'EL2104', nama: 'Sistem Mikrokontroler', sks: 2,
      deskripsi: 'Arsitektur dan pemrograman mikrokontroler untuk antarmuka sensor, aktuator, dan komunikasi.',
      topik: ['Arsitektur mikrokontroler', 'Lingkungan pengembangan dan Arduino', 'GPIO digital', 'ADC dan sensor analog', 'PWM untuk aktuator', 'Interupsi eksternal', 'Timer dan counter', 'Komunikasi UART', 'Protokol I2C', 'Protokol SPI', 'Antarmuka sensor dan aktuator', 'Manajemen daya', 'Pengenalan RTOS', 'Proyek mini IoT'],
      ringkasan: ['CPU, memori, periferal, dan perbedaan mikrokontroler dengan mikroprosesor.', 'Instalasi IDE, struktur program setup() dan loop(), serta unggah program.', 'Membaca tombol dan menyalakan LED dengan pin digital.', 'Konversi analog ke digital, resolusi, dan tegangan referensi.', 'Duty cycle untuk mengatur kecerahan LED dan kecepatan motor.', 'Merespons kejadian tanpa polling terus-menerus.', 'Mengukur waktu dan membuat jeda tanpa delay().', 'Komunikasi serial asinkron dan monitor serial.', 'Bus dua kabel untuk banyak sensor dengan alamat.', 'Komunikasi cepat dengan master-slave dan chip select.', 'Menggabungkan sensor suhu, kelembapan, dan relay.', 'Mode tidur dan strategi hemat baterai.', 'Task, prioritas, dan penjadwalan sederhana.', 'Mengirim data sensor ke dasbor melalui Wi-Fi.'],
      poin: { 5: ['Duty cycle = waktu ON / periode × 100%.', 'Frekuensi PWM memengaruhi kehalusan kendali motor.'] } },
    { id: 5, prodi_id: 1, semester: 4, kode: 'EL2201', nama: 'Sistem Kendali', sks: 3,
      deskripsi: 'Pemodelan sistem dinamik dan perancangan pengendali umpan balik.',
      topik: ['Pengantar sistem kendali', 'Pemodelan sistem fisik', 'Fungsi alih dan diagram blok', 'Respons waktu orde satu', 'Respons waktu orde dua', 'Kestabilan Routh-Hurwitz', 'Galat keadaan tunak', 'Root locus', 'Respons frekuensi dan diagram Bode', 'Kriteria Nyquist', 'Pengendali PID', 'Penalaan PID', 'Ruang keadaan', 'Studi kasus kendali motor DC'] },
    { id: 6, prodi_id: 1, semester: 4, kode: 'EL2202', nama: 'Elektromagnetika', sks: 3,
      deskripsi: 'Medan listrik dan magnet statis serta gelombang elektromagnetik.',
      topik: ['Analisis vektor', 'Hukum Coulomb dan medan listrik', 'Hukum Gauss', 'Potensial listrik', 'Konduktor dan dielektrik', 'Kapasitansi', 'Persamaan Poisson dan Laplace', 'Medan magnet statis', 'Gaya magnet dan induktansi', 'Hukum Faraday', 'Persamaan Maxwell', 'Gelombang bidang seragam', 'Saluran transmisi', 'Pengantar antena'] },
    { id: 7, prodi_id: 4, semester: 1, kode: 'IF1101', nama: 'Algoritma dan Pemrograman', sks: 4,
      deskripsi: 'Dasar berpikir algoritmik dan pemrograman terstruktur dengan Python.',
      topik: ['Pengantar algoritma', 'Variabel dan tipe data', 'Operator dan ekspresi', 'Percabangan', 'Perulangan', 'Fungsi', 'List dan tuple', 'Dictionary dan set', 'Pengolahan string', 'File input/output', 'Rekursi', 'Pencarian', 'Pengurutan', 'Proyek pemrograman'] },
    { id: 8, prodi_id: 4, semester: 1, kode: 'IF1102', nama: 'Matematika Diskrit', sks: 3,
      deskripsi: 'Logika, himpunan, relasi, fungsi, kombinatorika, dan graf.',
      topik: ['Logika proposisi', 'Logika predikat', 'Metode pembuktian', 'Himpunan', 'Relasi', 'Fungsi', 'Induksi matematika', 'Kombinatorika dasar', 'Permutasi dan kombinasi', 'Relasi rekurensi', 'Teori bilangan dasar', 'Graf', 'Pohon', 'Aplikasi matematika diskrit'] },
    { id: 9, prodi_id: 10, semester: 1, kode: 'MN1101', nama: 'Pengantar Manajemen', sks: 3,
      deskripsi: 'Fungsi manajemen, lingkungan organisasi, dan pengambilan keputusan.',
      topik: ['Konsep dasar manajemen', 'Sejarah pemikiran manajemen', 'Lingkungan organisasi', 'Etika dan tanggung jawab sosial', 'Pengambilan keputusan', 'Perencanaan', 'Strategi organisasi', 'Struktur organisasi', 'Manajemen sumber daya manusia', 'Kepemimpinan', 'Motivasi', 'Komunikasi organisasi', 'Pengendalian', 'Manajemen perubahan'] },
    { id: 10, prodi_id: 10, semester: 1, kode: 'MN1102', nama: 'Pengantar Akuntansi', sks: 3,
      deskripsi: 'Siklus akuntansi dan penyusunan laporan keuangan dasar.',
      topik: ['Akuntansi dan lingkungan bisnis', 'Persamaan dasar akuntansi', 'Analisis transaksi', 'Jurnal umum', 'Buku besar', 'Neraca saldo', 'Jurnal penyesuaian', 'Kertas kerja', 'Laporan keuangan', 'Jurnal penutup', 'Akuntansi perusahaan dagang', 'Persediaan', 'Kas dan pengendalian internal', 'Piutang'] },
  ],

  /* Soal latihan per pertemuan (nomor = pertemuan kuliah 1-14). Mahasiswa menjawab dengan teks dan/atau foto. */
  soal: [
    { kode: 'EL2101', pertemuan: 2, pertanyaan: 'Apakah sinyal x(t) = cos(2πt) + sin(3πt) periodik? Jika ya, tentukan periode fundamentalnya.', petunjuk: 'Cari periode tiap komponen, lalu kelipatan persekutuan terkecilnya. Foto langkah pengerjaanmu.' },
    { kode: 'EL2101', pertemuan: 5, pertanyaan: 'Hitung y(t) = x(t) * h(t) untuk x(t) = u(t) dan h(t) = e^(-2t) u(t).', petunjuk: 'Tuliskan integral konvolusinya dan batas integrasi untuk t ≥ 0.' },
    { kode: 'EL2102', pertemuan: 2, pertanyaan: 'Gambarkan rangkaian penyearah gelombang penuh model jembatan beserta sketsa bentuk gelombang keluarannya.', petunjuk: 'Gambar di kertas lalu foto dengan kamera.' },
    { kode: 'EL2103', pertemuan: 3, pertanyaan: 'Sebuah sensor mendeteksi mesin rusak dengan peluang 98% dan memberi alarm palsu 5%. Jika 2% mesin rusak, berapa peluang mesin benar-benar rusak saat alarm berbunyi?', petunjuk: 'Gunakan teorema Bayes. Tulis jawaban akhir dengan 3 angka desimal.' },
    { kode: 'IF1101', pertemuan: 4, pertanyaan: 'Tulis program Python yang membaca sebuah bilangan bulat lalu mencetak "genap" atau "ganjil".', petunjuk: 'Boleh diketik atau difoto dari catatan.' },
    { kode: 'MN1101', pertemuan: 1, pertanyaan: 'Jelaskan empat fungsi manajemen (POAC) dan beri satu contoh penerapannya di organisasi kampus.', petunjuk: '' },
  ],
};

/* Bank soal pilihan ganda untuk latihan dan tryout.
   p = pertemuan kuliah 1-14 (1-7 masuk cakupan UTS, 8-14 cakupan UAS), k = indeks kunci (0 = A). */
window.KOGNIX_SEED.bank = [
  // EL2101 Sinyal dan Sistem
  { kode: 'EL2101', p: 2, t: 'mudah', q: 'Periode fundamental sinyal x(t) = cos(4πt) adalah…', o: ['0,25 s', '0,5 s', '2 s', '4π s'], k: 1, b: 'Frekuensi sudut ω₀ = 4π rad/s, sehingga T = 2π/ω₀ = 2π/4π = 0,5 s.' },
  { kode: 'EL2101', p: 2, t: 'sedang', q: 'Periode fundamental sinyal diskrit x[n] = cos(πn/4) adalah…', o: ['4', '16', '8', 'Tidak periodik'], k: 2, b: 'Ω₀ = π/4. Periode N = 2πk/Ω₀ = 8k; nilai bulat terkecil terjadi saat k = 1, jadi N = 8.' },
  { kode: 'EL2101', p: 3, t: 'mudah', q: 'Sinyal y(t) = x(t − 3) diperoleh dari x(t) dengan cara…', o: ['Menggeser ke kiri sejauh 3', 'Menggeser ke kanan sejauh 3', 'Memperlebar 3 kali', 'Mencerminkan lalu menggeser 3'], k: 1, b: 'Pengurangan konstanta pada argumen waktu (t − 3) berarti sinyal tertunda, yaitu bergeser ke kanan sejauh 3 satuan.' },
  { kode: 'EL2101', p: 4, t: 'sedang', q: 'Sistem y(t) = 2x(t) + 3 bersifat…', o: ['Linear dan tak-ubah waktu', 'Linear tetapi berubah terhadap waktu', 'Tidak linear tetapi tak-ubah waktu', 'Tidak linear dan berubah terhadap waktu'], k: 2, b: 'Konstanta +3 membuat masukan nol menghasilkan keluaran 3, sehingga sifat homogenitas gagal (tidak linear). Koefisiennya tidak bergantung pada t, jadi sistem tak-ubah waktu.' },
  { kode: 'EL2101', p: 4, t: 'mudah', q: 'Sistem LTI waktu kontinu bersifat kausal jika respons impulsnya memenuhi…', o: ['h(t) = 0 untuk t > 0', '∫|h(t)| dt < ∞', 'h(t) = 0 untuk t < 0', 'h(t) fungsi genap'], k: 2, b: 'Kausal berarti keluaran tidak bergantung pada masukan masa depan, yaitu h(t) = 0 untuk t < 0. Syarat ∫|h(t)| dt < ∞ adalah syarat kestabilan BIBO.' },
  { kode: 'EL2101', p: 6, t: 'sedang', q: 'Jika x[n] = {1, 2} dan h[n] = {1, 1} (keduanya mulai n = 0), hasil konvolusi y[n] = x[n] * h[n] adalah…', o: ['{1, 2, 1}', '{2, 3, 1}', '{1, 3, 3}', '{1, 3, 2}'], k: 3, b: 'y[0] = 1·1 = 1; y[1] = 1·1 + 2·1 = 3; y[2] = 2·1 = 2. Jadi y[n] = {1, 3, 2}.' },
  { kode: 'EL2101', p: 8, t: 'mudah', q: 'Jika x(t) periodik dan merupakan fungsi genap, koefisien deret Fourier trigonometri yang selalu bernilai nol adalah…', o: ['a₀', 'aₙ', 'bₙ', 'Semua koefisien'], k: 2, b: 'Fungsi genap hanya tersusun dari komponen kosinus (juga genap), sehingga koefisien sinus bₙ = 0.' },
  { kode: 'EL2101', p: 9, t: 'mudah', q: 'Transformasi Fourier dari impuls δ(t) adalah…', o: ['1', '0', 'δ(ω)', '2πδ(ω)'], k: 0, b: 'X(ω) = ∫δ(t)e^(−jωt) dt = e^0 = 1, artinya impuls memuat semua frekuensi dengan amplitudo sama.' },
  { kode: 'EL2101', p: 11, t: 'mudah', q: 'Sinyal dengan komponen frekuensi tertinggi 4 kHz harus disampel minimal pada frekuensi…', o: ['2 kHz', '4 kHz', '16 kHz', '8 kHz'], k: 3, b: 'Menurut teorema sampling Nyquist, fs ≥ 2·fmaks = 2 × 4 kHz = 8 kHz.' },
  { kode: 'EL2101', p: 11, t: 'sedang', q: 'Sinyal sinus 7 kHz disampel pada 10 kHz. Frekuensi alias yang terlihat pada hasil sampling adalah…', o: ['3 kHz', '7 kHz', '10 kHz', '17 kHz'], k: 0, b: 'Batas Nyquist 5 kHz terlampaui. Frekuensi terlipat menjadi |7 − 10| = 3 kHz.' },
  { kode: 'EL2101', p: 12, t: 'mudah', q: 'Transformasi Laplace dari e^(−2t)u(t) adalah…', o: ['1/(s − 2)', '1/(s + 2)', 's/(s + 2)', '2/s'], k: 1, b: 'L{e^(−at)u(t)} = 1/(s + a) dengan ROC Re{s} > −a. Untuk a = 2 hasilnya 1/(s + 2).' },
  { kode: 'EL2101', p: 13, t: 'sedang', q: 'Transformasi-Z dari aⁿu[n] beserta daerah konvergensinya adalah…', o: ['z/(z − a), |z| < |a|', '1/(z − a), |z| > |a|', 'z/(z − a), |z| > |a|', 'a/(z − 1), |z| > 1'], k: 2, b: 'Σ aⁿz^(−n) untuk n ≥ 0 adalah deret geometri yang konvergen bila |a/z| < 1, menghasilkan z/(z − a) dengan |z| > |a|.' },
  { kode: 'EL2101', p: 14, t: 'sedang', q: 'Sistem dengan fungsi alih H(s) = 1/(s + 1) berperilaku sebagai filter…', o: ['Lolos-tinggi', 'Lolos-pita', 'Penolak-pita', 'Lolos-rendah'], k: 3, b: '|H(jω)| = 1/√(1 + ω²): bernilai 1 saat ω = 0 dan menuju 0 saat ω → ∞, jadi frekuensi rendah diloloskan.' },
  // EL2102 Elektronika Analog
  { kode: 'EL2102', p: 2, t: 'mudah', q: 'Penyearah setengah gelombang dengan dioda silikon (model jatuh tegangan 0,7 V) diberi sinyal 12 V puncak. Tegangan puncak keluarannya sekitar…', o: ['12 V', '11,3 V', '10,6 V', '6 V'], k: 1, b: 'Vout puncak = Vin puncak − 0,7 V = 12 − 0,7 = 11,3 V.' },
  { kode: 'EL2102', p: 3, t: 'mudah', q: 'Agar berfungsi sebagai regulator tegangan, dioda zener dipasang dengan…', o: ['Bias maju', 'Tanpa bias', 'Bias mundur di daerah breakdown', 'Bias maju di daerah saturasi'], k: 2, b: 'Zener dirancang bekerja di daerah breakdown bias mundur, tempat tegangannya relatif konstan meski arus berubah.' },
  { kode: 'EL2102', p: 4, t: 'mudah', q: 'Sebuah BJT di daerah aktif memiliki β = 100 dan arus basis 20 µA. Arus kolektornya adalah…', o: ['2 mA', '0,2 mA', '20 mA', '5 mA'], k: 0, b: 'I_C = β·I_B = 100 × 20 µA = 2 mA.' },
  { kode: 'EL2102', p: 11, t: 'mudah', q: 'Impedansi masukan op-amp ideal bernilai…', o: ['Nol', '50 Ω', 'Sama dengan impedansi keluaran', 'Tak hingga'], k: 3, b: 'Op-amp ideal tidak menarik arus pada masukannya, sehingga impedansi masukannya tak hingga.' },
  { kode: 'EL2102', p: 12, t: 'mudah', q: 'Penguat inverting dengan Rf = 100 kΩ dan Rin = 10 kΩ memiliki penguatan tegangan…', o: ['10', '−10', '11', '−11'], k: 1, b: 'Av = −Rf/Rin = −100k/10k = −10. Tanda negatif menunjukkan pembalikan fasa 180°.' },
  { kode: 'EL2102', p: 12, t: 'sedang', q: 'Penguat non-inverting dengan Rf = 90 kΩ dan R1 = 10 kΩ memiliki penguatan…', o: ['9', '−9', '10', '0,1'], k: 2, b: 'Av = 1 + Rf/R1 = 1 + 90k/10k = 10.' },
  { kode: 'EL2102', p: 13, t: 'sedang', q: 'Frekuensi cutoff filter RC orde satu dengan R = 1 kΩ dan C = 1 µF adalah sekitar…', o: ['159 Hz', '1 kHz', '1,59 kHz', '6,28 kHz'], k: 0, b: 'fc = 1/(2πRC) = 1/(2π × 10³ × 10⁻⁶) ≈ 159 Hz.' },
  // EL2103 Probabilitas dan Statistika
  { kode: 'EL2103', p: 2, t: 'mudah', q: 'Kejadian A dan B saling bebas dengan P(A) = 0,5 dan P(B) = 0,4. Nilai P(A ∩ B) adalah…', o: ['0,9', '0,1', '0,2', '0,45'], k: 2, b: 'Untuk kejadian saling bebas, P(A ∩ B) = P(A)·P(B) = 0,5 × 0,4 = 0,2.' },
  { kode: 'EL2103', p: 4, t: 'mudah', q: 'Nilai harapan hasil satu kali pelemparan dadu enam sisi yang adil adalah…', o: ['3', '3,5', '4', '6'], k: 1, b: 'E[X] = (1 + 2 + 3 + 4 + 5 + 6)/6 = 21/6 = 3,5.' },
  { kode: 'EL2103', p: 6, t: 'mudah', q: 'Pada distribusi normal, persentase data yang berada dalam rentang μ ± 1σ sekitar…', o: ['50%', '95%', '99,7%', '68%'], k: 3, b: 'Aturan empiris 68–95–99,7: sekitar 68% data berada dalam satu simpangan baku dari rata-rata.' },
  { kode: 'EL2103', p: 7, t: 'sedang', q: 'Jika Var(X) = 3, maka Var(2X + 5) adalah…', o: ['6', '11', '12', '17'], k: 2, b: 'Var(aX + b) = a²·Var(X). Konstanta b tidak memengaruhi varians, jadi 2² × 3 = 12.' },
  { kode: 'EL2103', p: 9, t: 'sedang', q: 'Populasi memiliki σ = 10. Simpangan baku rata-rata sampel berukuran n = 25 adalah…', o: ['10', '0,4', '5', '2'], k: 3, b: 'Galat baku rata-rata sampel = σ/√n = 10/√25 = 2.' },
  { kode: 'EL2103', p: 10, t: 'mudah', q: 'Median dari data 3, 7, 1, 9, 5 adalah…', o: ['5', '7', '3', '4,5'], k: 0, b: 'Data terurut: 1, 3, 5, 7, 9. Nilai tengahnya 5.' },
  { kode: 'EL2103', p: 12, t: 'sedang', q: 'Pada uji hipotesis dengan α = 0,05 diperoleh p-value 0,03. Keputusan yang tepat adalah…', o: ['Gagal menolak H₀', 'Tolak H₀', 'H₁ pasti benar', 'Uji harus diulang'], k: 1, b: 'p-value (0,03) < α (0,05), sehingga H₀ ditolak. Ini tidak membuktikan H₁ pasti benar, hanya bukti cukup untuk menolak H₀.' },
  // EL2104 Sistem Mikrokontroler
  { kode: 'EL2104', p: 3, t: 'mudah', q: 'Pada Arduino, perintah untuk menjadikan sebuah pin sebagai keluaran adalah…', o: ['digitalWrite(pin, HIGH)', 'pinMode(pin, OUTPUT)', 'analogRead(pin)', 'Serial.begin(9600)'], k: 1, b: 'pinMode() mengatur arah pin. digitalWrite() baru dipakai setelah pin diatur sebagai OUTPUT.' },
  { kode: 'EL2104', p: 4, t: 'sedang', q: 'ADC 10-bit dengan tegangan referensi 5 V membaca nilai 512. Tegangan masukannya sekitar…', o: ['1,25 V', '5 V', '2,5 V', '0,5 V'], k: 2, b: 'V = nilai × Vref / 2¹⁰ = 512 × 5 / 1024 = 2,5 V.' },
  { kode: 'EL2104', p: 5, t: 'mudah', q: 'Sinyal PWM 5 V dengan duty cycle 25% menghasilkan tegangan rata-rata…', o: ['1,25 V', '2,5 V', '3,75 V', '5 V'], k: 0, b: 'V rata-rata = duty cycle × V puncak = 0,25 × 5 V = 1,25 V.' },
  { kode: 'EL2104', p: 8, t: 'sedang', q: 'UART 9600 baud dengan format 8N1 (1 start, 8 data, 1 stop bit) dapat mengirim paling banyak sekitar… karakter per detik.', o: ['9600', '1200', '800', '960'], k: 3, b: 'Setiap karakter butuh 10 bit, sehingga 9600 / 10 = 960 karakter per detik.' },
  { kode: 'EL2104', p: 9, t: 'mudah', q: 'Dua jalur yang digunakan protokol I2C adalah…', o: ['SDA dan SCL', 'MOSI dan MISO', 'TX dan RX', 'D+ dan D−'], k: 0, b: 'I2C memakai SDA (data) dan SCL (clock) bersama untuk banyak perangkat dengan pengalamatan.' },
  { kode: 'EL2104', p: 10, t: 'mudah', q: 'Pada SPI, perangkat slave yang diajak berkomunikasi dipilih melalui jalur…', o: ['SCL', 'SDA', 'CS/SS (chip select)', 'RX'], k: 2, b: 'Master menurunkan jalur CS/SS milik slave yang dituju. Tiap slave biasanya punya jalur CS sendiri.' },
  // IF1101 Algoritma dan Pemrograman
  { kode: 'IF1101', p: 2, t: 'mudah', q: 'Di Python, hasil type(3.0) adalah…', o: ["<class 'int'>", "<class 'float'>", "<class 'str'>", "<class 'double'>"], k: 1, b: '3.0 memiliki titik desimal sehingga bertipe float. Python tidak memiliki tipe bawaan bernama double.' },
  { kode: 'IF1101', p: 5, t: 'mudah', q: 'list(range(2, 10, 3)) menghasilkan…', o: ['[2, 5, 8]', '[2, 5, 8, 11]', '[3, 6, 9]', '[2, 3, 4]'], k: 0, b: 'range(awal, batas, langkah) dimulai dari 2, bertambah 3, dan berhenti sebelum 10: 2, 5, 8.' },
  { kode: 'IF1101', p: 12, t: 'sedang', q: 'Kompleksitas waktu pencarian biner (binary search) pada list terurut berisi n elemen adalah…', o: ['O(1)', 'O(n)', 'O(log n)', 'O(n log n)'], k: 2, b: 'Setiap langkah membuang separuh data, sehingga banyak langkah sebanding dengan log₂ n.' },
  // MN1101 Pengantar Manajemen
  { kode: 'MN1101', p: 1, t: 'mudah', q: 'Fungsi manajemen yang menetapkan tujuan serta cara mencapainya disebut…', o: ['Pengorganisasian', 'Perencanaan', 'Pengarahan', 'Pengendalian'], k: 1, b: 'Perencanaan (planning) adalah fungsi pertama dalam POAC: menentukan tujuan dan langkah untuk mencapainya.' },
  { kode: 'MN1101', p: 11, t: 'mudah', q: 'Teori hierarki kebutuhan dalam motivasi dikemukakan oleh…', o: ['Frederick Herzberg', 'Douglas McGregor', 'Abraham Maslow', 'Frederick Taylor'], k: 2, b: 'Abraham Maslow menyusun kebutuhan manusia secara bertingkat, dari kebutuhan fisiologis hingga aktualisasi diri.' },
];
