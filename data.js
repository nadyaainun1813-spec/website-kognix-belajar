/* =====================================================================
   DATA KONTEN KOGNIX BELAJAR
   Semua materi, latihan, dan video ada di file ini. Halaman (index.html)
   hanya menampilkan isi yang cocok dengan kelas yang dipilih.

   Materi dan latihan di bawah adalah CONTOH yang bisa diganti.

   ---- Menambah / mengganti video -------------------------------------
   Tambahkan satu entri di VIDEOS (paling bawah). Isi SALAH SATU:
     youtube: 'https://www.youtube.com/watch?v=XXXXXXXXXXX'   (atau youtu.be/...)
     file:    'nama-video.mp4'   (file diunggah di folder yang sama)
   'topik' diisi id topik (lihat TOPIK), misalnya 'sd5-pecahan'.
   'kelas' boleh lebih dari satu, misalnya ['sd-5', 'sd-6'].
   Topik yang belum punya video otomatis tampil sebagai "Video belum tersedia".
   ===================================================================== */

window.KOGNIX = {

  JENJANG: [
    { id: 'paud', nama: 'PAUD/TK', usia: 'Usia 4–6 tahun', kelas: [{ id: 'tk', label: 'PAUD/TK' }] },
    { id: 'sd', nama: 'SD', usia: 'Kelas 1–6', kelas: [1, 2, 3, 4, 5, 6].map(n => ({ id: 'sd-' + n, label: 'Kelas ' + n })) },
    { id: 'smp', nama: 'SMP', usia: 'Kelas 7–9', kelas: [7, 8, 9].map(n => ({ id: 'smp-' + n, label: 'Kelas ' + n })) },
    { id: 'sma', nama: 'SMA/SMK', usia: 'Kelas 10–12', kelas: [10, 11, 12].map(n => ({ id: 'sma-' + n, label: 'Kelas ' + n })) },
  ],

  /* Tiap topik: id unik, kelas, mapel, judul, ringkas, poin[], contoh{soal, langkah[]},
     latihan[{q, opsi[], jawab (nomor urut opsi, mulai 0), bahas, titik? (khusus PAUD)}] */
  TOPIK: [
    /* ---------------- PAUD/TK ---------------- */
    { id: 'tk-angka', kelas: 'tk', mapel: 'Matematika Awal', judul: 'Mengenal angka 1 sampai 10',
      ringkas: 'Menghitung benda satu per satu dan mencocokkannya dengan angka.',
      poin: ['Tunjuk benda satu per satu sambil menyebut angkanya.', 'Angka terakhir yang disebut adalah banyaknya benda.', 'Urutan angka: 1, 2, 3, 4, 5, 6, 7, 8, 9, 10.'],
      contoh: { soal: 'Ada berapa bola?', titik: 4, langkah: ['Hitung sambil menunjuk: satu, dua, tiga, empat.', 'Jadi ada 4 bola.'] },
      latihan: [
        { titik: 3, q: 'Ada berapa titik?', opsi: ['2', '3', '5'], jawab: 1, bahas: 'Hitung satu per satu: 1, 2, 3.' },
        { titik: 6, q: 'Ada berapa titik?', opsi: ['6', '4', '8'], jawab: 0, bahas: 'Hitung pelan-pelan sampai titik terakhir: ada 6.' },
        { q: 'Angka berapa yang datang sesudah 7?', opsi: ['6', '9', '8'], jawab: 2, bahas: 'Urutannya 6, 7, 8. Sesudah 7 adalah 8.' }] },
    { id: 'tk-vokal', kelas: 'tk', mapel: 'Bahasa', judul: 'Mengenal huruf vokal',
      ringkas: 'Lima huruf vokal yang ada di hampir setiap kata.',
      poin: ['Huruf vokal ada lima: A, I, U, E, O.', 'Huruf vokal ada di hampir setiap kata, misalnya b-A-j-U.', 'Huruf lainnya disebut huruf konsonan, seperti B, M, dan S.'],
      contoh: { soal: 'Huruf vokal apa saja di kata BOLA?', langkah: ['Eja hurufnya: B - O - L - A.', 'Huruf vokalnya O dan A.'] },
      latihan: [
        { q: 'Mana yang termasuk huruf vokal?', opsi: ['B', 'A', 'M'], jawab: 1, bahas: 'A adalah salah satu dari lima huruf vokal.' },
        { q: 'Kata IKAN diawali huruf vokal apa?', opsi: ['I', 'K', 'N'], jawab: 0, bahas: 'I-K-A-N diawali huruf I.' },
        { q: 'Ada berapa huruf vokal?', opsi: ['3', '10', '5'], jawab: 2, bahas: 'A, I, U, E, O: ada 5.' }] },

    /* ---------------- SD ---------------- */
    { id: 'sd1-tambah', kelas: 'sd-1', mapel: 'Matematika', judul: 'Penjumlahan sampai 20',
      ringkas: 'Menggabungkan dua kelompok benda dengan cara hitung maju.',
      poin: ['Penjumlahan berarti menggabungkan dua kelompok benda.', 'Tanda + dibaca "ditambah".', 'Cara mudah: mulai dari bilangan yang lebih besar, lalu hitung maju.'],
      contoh: { soal: '8 + 5 = ?', langkah: ['Mulai dari 8.', 'Hitung maju 5 kali: 9, 10, 11, 12, 13.', 'Jadi 8 + 5 = 13.'] },
      latihan: [
        { q: '6 + 7 = ?', opsi: ['12', '13', '14'], jawab: 1, bahas: 'Mulai dari 7, maju 6 kali: 8, 9, 10, 11, 12, 13.' },
        { q: '9 + 9 = ?', opsi: ['18', '19', '17'], jawab: 0, bahas: 'Mulai dari 9, maju 9 kali sampai 18.' },
        { q: 'Ani punya 5 kelereng, lalu diberi 4 lagi. Berapa kelerengnya sekarang?', opsi: ['8', '10', '9'], jawab: 2, bahas: '5 + 4 = 9.' }] },
    { id: 'sd1-sukukata', kelas: 'sd-1', mapel: 'Bahasa Indonesia', judul: 'Mengenal suku kata',
      ringkas: 'Memecah kata menjadi bagian yang diucapkan dalam satu hentakan.',
      poin: ['Suku kata adalah bagian kata yang diucapkan dalam satu hentakan.', 'Contoh: bu-ku punya 2 suku kata, se-pa-tu punya 3.', 'Tepuk tangan setiap mengucapkan satu suku kata untuk menghitungnya.'],
      contoh: { soal: 'Pecah kata MEJA.', langkah: ['Ucapkan pelan: me ... ja.', 'Jadi MEJA = me-ja, ada 2 suku kata.'] },
      latihan: [
        { q: 'Kata "kucing" dipecah menjadi…', opsi: ['ku-cing', 'kuc-ing', 'k-u-cing'], jawab: 0, bahas: 'Diucapkan ku ... cing.' },
        { q: 'Berapa suku kata pada kata "sepeda"?', opsi: ['2', '3', '4'], jawab: 1, bahas: 'se-pe-da: 3 suku kata.' },
        { q: 'Suku kata "ba" dan "ju" digabung menjadi…', opsi: ['buja', 'bajo', 'baju'], jawab: 2, bahas: 'ba + ju = baju.' }] },

    { id: 'sd2-kali', kelas: 'sd-2', mapel: 'Matematika', judul: 'Perkalian sebagai penjumlahan berulang',
      ringkas: 'Perkalian adalah cara cepat menjumlahkan bilangan yang sama.',
      poin: ['3 × 4 artinya 4 ditambahkan sebanyak 3 kali: 4 + 4 + 4.', 'Hasilnya disebut hasil kali.', 'Urutan boleh ditukar: 3 × 4 = 4 × 3 = 12.'],
      contoh: { soal: '5 × 2 = ?', langkah: ['5 × 2 = 2 + 2 + 2 + 2 + 2.', 'Hasilnya 10.'] },
      latihan: [
        { q: '4 × 3 = ?', opsi: ['7', '12', '10'], jawab: 1, bahas: '3 + 3 + 3 + 3 = 12.' },
        { q: '2 + 2 + 2 + 2 + 2 + 2 sama dengan…', opsi: ['6 × 2', '6 × 6', '2 × 2'], jawab: 0, bahas: 'Angka 2 ditambahkan 6 kali, jadi 6 × 2.' },
        { q: 'Ada 5 kotak, tiap kotak berisi 3 kue. Berapa semua kuenya?', opsi: ['8', '13', '15'], jawab: 2, bahas: '5 × 3 = 3 + 3 + 3 + 3 + 3 = 15.' }] },
    { id: 'sd2-kapital', kelas: 'sd-2', mapel: 'Bahasa Indonesia', judul: 'Penggunaan huruf kapital',
      ringkas: 'Kapan sebuah kata diawali huruf besar.',
      poin: ['Huruf kapital dipakai di awal kalimat.', 'Nama orang, kota, dan hari diawali huruf kapital: Budi, Bandung, Senin.', 'Kata biasa di tengah kalimat memakai huruf kecil.'],
      contoh: { soal: 'Perbaiki: "kemarin rina pergi ke bogor."', langkah: ['Awal kalimat: Kemarin.', 'Nama orang: Rina. Nama kota: Bogor.', 'Jadi: "Kemarin Rina pergi ke Bogor."'] },
      latihan: [
        { q: 'Penulisan yang benar adalah…', opsi: ['saya tinggal di Medan.', 'Saya tinggal di medan.', 'Saya tinggal di Medan.'], jawab: 2, bahas: 'Awal kalimat dan nama kota diawali huruf kapital.' },
        { q: 'Nama hari ditulis…', opsi: ['senin', 'Senin', 'seNin'], jawab: 1, bahas: 'Nama hari diawali huruf kapital.' },
        { q: 'Kata mana yang harus diawali huruf kapital?', opsi: ['meja', 'andi', 'makan'], jawab: 1, bahas: 'Andi adalah nama orang.' }] },

    { id: 'sd3-bagi', kelas: 'sd-3', mapel: 'Matematika', judul: 'Pembagian',
      ringkas: 'Membagi sama banyak dan hubungannya dengan perkalian.',
      poin: ['Pembagian berarti membagi sama banyak.', '12 : 3 artinya 12 dibagi rata ke 3 kelompok.', 'Pembagian adalah kebalikan perkalian: 12 : 3 = 4 karena 3 × 4 = 12.'],
      contoh: { soal: '15 : 5 = ?', langkah: ['Cari: 5 × berapa = 15?', '5 × 3 = 15.', 'Jadi 15 : 5 = 3.'] },
      latihan: [
        { q: '20 : 4 = ?', opsi: ['4', '5', '6'], jawab: 1, bahas: '4 × 5 = 20, jadi 20 : 4 = 5.' },
        { q: '18 kelereng dibagi rata kepada 3 anak. Tiap anak mendapat…', opsi: ['6', '5', '9'], jawab: 0, bahas: '3 × 6 = 18.' },
        { q: '24 : 6 = ?', opsi: ['3', '6', '4'], jawab: 2, bahas: '6 × 4 = 24.' }] },
    { id: 'sd3-tumbuhan', kelas: 'sd-3', mapel: 'IPAS', judul: 'Bagian tubuh tumbuhan',
      ringkas: 'Akar, batang, daun, dan bunga beserta fungsinya.',
      poin: ['Akar menyerap air dan menguatkan tumbuhan.', 'Batang menyalurkan air dan menopang daun.', 'Daun tempat membuat makanan (fotosintesis) dengan bantuan cahaya matahari.', 'Bunga berperan dalam perkembangbiakan.'],
      contoh: { soal: 'Mengapa tanaman disiram di bagian tanahnya?', langkah: ['Air diserap oleh akar yang ada di dalam tanah.', 'Lalu batang mengalirkan air itu ke daun.'] },
      latihan: [
        { q: 'Bagian tumbuhan yang menyerap air adalah…', opsi: ['daun', 'akar', 'bunga'], jawab: 1, bahas: 'Akar menyerap air dari tanah.' },
        { q: 'Fotosintesis terjadi terutama di…', opsi: ['daun', 'akar', 'biji'], jawab: 0, bahas: 'Daun mengandung klorofil untuk fotosintesis.' },
        { q: 'Bagian yang berperan dalam perkembangbiakan adalah…', opsi: ['batang', 'akar', 'bunga'], jawab: 2, bahas: 'Bunga menghasilkan biji untuk perkembangbiakan.' }] },

    { id: 'sd4-persegipanjang', kelas: 'sd-4', mapel: 'Matematika', judul: 'Keliling dan luas persegi panjang',
      ringkas: 'Mengukur pinggiran dan permukaan bangun persegi panjang.',
      poin: ['Keliling = jumlah semua sisi = 2 × (p + l).', 'Luas = panjang × lebar = p × l.', 'Keliling memakai satuan panjang (cm), luas memakai satuan persegi (cm²).'],
      contoh: { soal: 'Persegi panjang p = 8 cm, l = 5 cm.', langkah: ['Keliling = 2 × (8 + 5) = 2 × 13 = 26 cm.', 'Luas = 8 × 5 = 40 cm².'] },
      latihan: [
        { q: 'Luas persegi panjang 6 cm × 4 cm adalah…', opsi: ['20 cm²', '24 cm²', '10 cm²'], jawab: 1, bahas: '6 × 4 = 24 cm².' },
        { q: 'Keliling persegi panjang 7 cm × 3 cm adalah…', opsi: ['20 cm', '21 cm', '10 cm'], jawab: 0, bahas: '2 × (7 + 3) = 20 cm.' },
        { q: 'Satuan yang tepat untuk luas adalah…', opsi: ['cm', 'kg', 'cm²'], jawab: 2, bahas: 'Luas memakai satuan persegi, misalnya cm².' }] },
    { id: 'sd4-zat', kelas: 'sd-4', mapel: 'IPAS', judul: 'Wujud zat dan perubahannya',
      ringkas: 'Padat, cair, gas, dan cara zat berubah wujud.',
      poin: ['Wujud zat: padat, cair, dan gas.', 'Mencair: padat → cair (es batu meleleh). Membeku: cair → padat.', 'Menguap: cair → gas (air mendidih). Mengembun: gas → cair (embun pagi).'],
      contoh: { soal: 'Mentega dipanaskan di wajan menjadi cair.', langkah: ['Wujud awal padat, wujud akhir cair.', 'Perubahan ini disebut mencair.'] },
      latihan: [
        { q: 'Air di dalam freezer menjadi es. Peristiwa ini disebut…', opsi: ['menguap', 'membeku', 'mencair'], jawab: 1, bahas: 'Cair menjadi padat disebut membeku.' },
        { q: 'Pakaian basah menjadi kering karena airnya…', opsi: ['menguap', 'membeku', 'mengembun'], jawab: 0, bahas: 'Air berubah menjadi uap (gas).' },
        { q: 'Titik air di luar gelas berisi es terjadi karena…', opsi: ['mencair', 'menyublim', 'mengembun'], jawab: 2, bahas: 'Uap air di udara mendingin dan berubah menjadi cair.' }] },

    { id: 'sd5-pecahan', kelas: 'sd-5', mapel: 'Matematika', judul: 'Pecahan senilai', alat: 'pecahan', gambar: 'slide-3.webp',
      ringkas: 'Pecahan yang bentuk angkanya berbeda tetapi nilainya sama.',
      poin: ['Pembilang (atas) = banyak bagian yang diambil; penyebut (bawah) = banyak bagian sama besar.', 'Pecahan senilai nilainya sama walaupun bentuknya berbeda, misalnya 1/2 = 2/4.', 'Caranya: kalikan atau bagi pembilang dan penyebut dengan bilangan yang sama (bukan nol).'],
      contoh: { soal: '1/2 = …/8', langkah: ['Penyebut 2 menjadi 8: 2 × 4 = 8, jadi pengalinya 4.', 'Kalikan pembilang dengan 4: 1 × 4 = 4.', 'Jadi 1/2 = 4/8.'] },
      latihan: [
        { q: '3/4 = …/12', opsi: ['6', '9', '8'], jawab: 1, bahas: '12 : 4 = 3, lalu 3 × 3 = 9. Jadi 3/4 = 9/12.' },
        { q: '2/3 = …/9', opsi: ['6', '4', '8'], jawab: 0, bahas: '9 : 3 = 3, lalu 2 × 3 = 6. Jadi 2/3 = 6/9.' },
        { q: 'Bentuk paling sederhana dari 6/8 adalah…', opsi: ['2/3', '1/2', '3/4'], jawab: 2, bahas: 'Bagi pembilang dan penyebut dengan 2: 6/8 = 3/4.' }] },
    { id: 'sd5-napas', kelas: 'sd-5', mapel: 'IPAS', judul: 'Organ pernapasan manusia',
      ringkas: 'Jalan udara dari hidung sampai paru-paru.',
      poin: ['Udara masuk lewat hidung, lalu faring, laring, trakea, bronkus, bronkiolus, dan alveolus di paru-paru.', 'Di alveolus, oksigen masuk ke darah dan karbon dioksida dikeluarkan.', 'Bernapas lewat hidung lebih baik karena rambut hidung dan lendir menyaring debu.'],
      contoh: { soal: 'Ke mana oksigen pergi setelah sampai di alveolus?', langkah: ['Oksigen berpindah dari alveolus ke pembuluh darah.', 'Darah membawa oksigen ke seluruh tubuh.'] },
      latihan: [
        { q: 'Pertukaran oksigen dan karbon dioksida terjadi di…', opsi: ['trakea', 'alveolus', 'hidung'], jawab: 1, bahas: 'Alveolus adalah gelembung kecil di paru-paru tempat pertukaran gas.' },
        { q: 'Gas yang dibutuhkan tubuh saat bernapas adalah…', opsi: ['oksigen', 'karbon dioksida', 'nitrogen'], jawab: 0, bahas: 'Tubuh menghirup oksigen dan mengeluarkan karbon dioksida.' },
        { q: 'Fungsi rambut hidung adalah…', opsi: ['menghasilkan oksigen', 'menghangatkan makanan', 'menyaring debu dari udara'], jawab: 2, bahas: 'Rambut hidung menahan debu agar tidak masuk ke paru-paru.' }] },

    { id: 'sd6-lingkaran', kelas: 'sd-6', mapel: 'Matematika', judul: 'Keliling dan luas lingkaran',
      ringkas: 'Jari-jari, diameter, dan peran π.',
      poin: ['Diameter (d) = 2 × jari-jari (r).', 'Keliling = π × d = 2 × π × r.', 'Luas = π × r × r. Nilai π sekitar 22/7 atau 3,14.'],
      contoh: { soal: 'Lingkaran r = 7 cm, π = 22/7.', langkah: ['Keliling = 2 × 22/7 × 7 = 44 cm.', 'Luas = 22/7 × 7 × 7 = 154 cm².'] },
      latihan: [
        { q: 'Lingkaran berjari-jari 14 cm. Diameternya…', opsi: ['7 cm', '28 cm', '21 cm'], jawab: 1, bahas: 'd = 2 × 14 = 28 cm.' },
        { q: 'Keliling lingkaran dengan d = 14 cm (π = 22/7) adalah…', opsi: ['44 cm', '88 cm', '154 cm'], jawab: 0, bahas: '22/7 × 14 = 44 cm.' },
        { q: 'Luas lingkaran r = 10 cm (π = 3,14) adalah…', opsi: ['31,4 cm²', '62,8 cm²', '314 cm²'], jawab: 2, bahas: '3,14 × 10 × 10 = 314 cm².' }] },
    { id: 'sd6-tatasurya', kelas: 'sd-6', mapel: 'IPAS', judul: 'Sistem tata surya',
      ringkas: 'Matahari, delapan planet, rotasi, dan revolusi.',
      poin: ['Matahari adalah bintang yang menjadi pusat tata surya.', 'Ada 8 planet: Merkurius, Venus, Bumi, Mars, Jupiter, Saturnus, Uranus, Neptunus.', 'Planet berputar pada porosnya (rotasi) sambil mengelilingi matahari (revolusi).'],
      contoh: { soal: 'Mengapa ada siang dan malam?', langkah: ['Bumi berotasi sekali dalam sekitar 24 jam.', 'Sisi yang menghadap matahari mengalami siang, sisi lainnya malam.'] },
      latihan: [
        { q: 'Planet terbesar di tata surya adalah…', opsi: ['Saturnus', 'Jupiter', 'Bumi'], jawab: 1, bahas: 'Jupiter adalah planet terbesar.' },
        { q: 'Planet yang paling dekat dengan matahari adalah…', opsi: ['Merkurius', 'Venus', 'Mars'], jawab: 0, bahas: 'Urutan dari matahari: Merkurius, Venus, Bumi, Mars, …' },
        { q: 'Pergantian siang dan malam disebabkan oleh…', opsi: ['revolusi bumi', 'gerhana', 'rotasi bumi'], jawab: 2, bahas: 'Rotasi bumi membuat sisi yang terkena cahaya matahari berganti.' }] },

    /* ---------------- SMP ---------------- */
    { id: 'smp7-bulat', kelas: 'smp-7', mapel: 'Matematika', judul: 'Operasi bilangan bulat',
      ringkas: 'Menjumlah, mengurang, dan mengali bilangan negatif.',
      poin: ['Bilangan bulat terdiri dari bilangan negatif, nol, dan positif.', 'Menambah bilangan negatif sama dengan mengurangi: 5 + (−8) = −3.', 'Mengurangi bilangan negatif sama dengan menambah: 4 − (−6) = 10.', 'Perkalian dan pembagian: tanda sama hasilnya positif, tanda berbeda hasilnya negatif.'],
      contoh: { soal: 'Suhu −3 °C naik 7 °C. Berapa suhunya sekarang?', langkah: ['−3 + 7 = 4.', 'Suhu sekarang 4 °C.'] },
      latihan: [
        { q: '−7 + 12 = ?', opsi: ['5', '−5', '19'], jawab: 0, bahas: 'Dari −7 maju 12 langkah sampai 5.' },
        { q: '6 − (−4) = ?', opsi: ['2', '10', '−10'], jawab: 1, bahas: 'Mengurangi negatif sama dengan menambah: 6 + 4 = 10.' },
        { q: '(−5) × (−3) = ?', opsi: ['−15', '−8', '15'], jawab: 2, bahas: 'Tanda sama (negatif × negatif) hasilnya positif.' }] },
    { id: 'smp7-besaran', kelas: 'smp-7', mapel: 'IPA', judul: 'Besaran dan satuan',
      ringkas: 'Besaran pokok, besaran turunan, dan konversi satuan.',
      poin: ['Besaran adalah sesuatu yang dapat diukur dan dinyatakan dengan angka dan satuan.', 'Ada 7 besaran pokok SI, misalnya panjang (meter), massa (kilogram), dan waktu (sekon).', 'Besaran turunan diturunkan dari besaran pokok, misalnya kecepatan (m/s) dan luas (m²).'],
      contoh: { soal: 'Ubah 2,5 km ke meter.', langkah: ['1 km = 1.000 m.', '2,5 × 1.000 = 2.500 m.'] },
      latihan: [
        { q: 'Satuan SI untuk massa adalah…', opsi: ['gram', 'kilogram', 'newton'], jawab: 1, bahas: 'Satuan SI massa adalah kilogram (kg).' },
        { q: 'Manakah yang termasuk besaran turunan?', opsi: ['waktu', 'suhu', 'kecepatan'], jawab: 2, bahas: 'Kecepatan = panjang : waktu, jadi turunan.' },
        { q: '350 cm sama dengan…', opsi: ['3,5 m', '35 m', '0,35 m'], jawab: 0, bahas: '350 : 100 = 3,5 m.' }] },

    { id: 'smp8-pythagoras', kelas: 'smp-8', mapel: 'Matematika', judul: 'Teorema Pythagoras',
      ringkas: 'Hubungan sisi-sisi segitiga siku-siku.',
      poin: ['Berlaku pada segitiga siku-siku.', 'Sisi miring (c) adalah sisi terpanjang, di depan sudut siku-siku.', 'c² = a² + b².', 'Contoh tripel Pythagoras: 3-4-5, 5-12-13, 8-15-17.'],
      contoh: { soal: 'Sisi tegak a = 6 dan b = 8. Berapa sisi miring c?', langkah: ['c² = 6² + 8² = 36 + 64 = 100.', 'c = √100 = 10.'] },
      latihan: [
        { q: 'Segitiga siku-siku dengan sisi tegak 5 dan 12. Sisi miringnya…', opsi: ['13', '17', '15'], jawab: 0, bahas: '√(25 + 144) = √169 = 13.' },
        { q: 'Sisi miring 10, satu sisi tegak 6. Sisi tegak lainnya…', opsi: ['4', '8', '16'], jawab: 1, bahas: '√(100 − 36) = √64 = 8.' },
        { q: 'Manakah yang merupakan tripel Pythagoras?', opsi: ['4, 5, 6', '5, 6, 7', '6, 8, 10'], jawab: 2, bahas: '6² + 8² = 36 + 64 = 100 = 10².' }] },
    { id: 'smp8-gerak', kelas: 'smp-8', mapel: 'IPA', judul: 'Gerak lurus dan kecepatan',
      ringkas: 'Menghitung kecepatan, jarak, dan waktu.',
      poin: ['Kecepatan = jarak : waktu (v = s / t).', 'Gerak lurus beraturan (GLB): kecepatannya tetap.', 'Gerak lurus berubah beraturan (GLBB): kecepatannya bertambah atau berkurang secara teratur.'],
      contoh: { soal: 'Sepeda menempuh 300 m dalam 60 s. Berapa kecepatannya?', langkah: ['v = s / t = 300 / 60.', 'v = 5 m/s.'] },
      latihan: [
        { q: 'Mobil menempuh 150 km dalam 3 jam. Kecepatannya…', opsi: ['50 km/jam', '45 km/jam', '450 km/jam'], jawab: 0, bahas: '150 : 3 = 50 km/jam.' },
        { q: 'Pelari bergerak 4 m/s selama 25 s. Jarak tempuhnya…', opsi: ['29 m', '100 m', '6,25 m'], jawab: 1, bahas: 's = v × t = 4 × 25 = 100 m.' },
        { q: 'Bola menggelinding menuruni bidang miring makin cepat. Gerak ini termasuk…', opsi: ['GLB', 'diam', 'GLBB dipercepat'], jawab: 2, bahas: 'Kecepatannya bertambah secara teratur.' }] },

    { id: 'smp9-pangkat', kelas: 'smp-9', mapel: 'Matematika', judul: 'Perpangkatan dan bentuk akar',
      ringkas: 'Sifat-sifat pangkat dan menyederhanakan akar.',
      poin: ['aⁿ artinya a dikalikan dengan dirinya sebanyak n kali.', 'aᵐ × aⁿ = aᵐ⁺ⁿ dan aᵐ : aⁿ = aᵐ⁻ⁿ.', '(aᵐ)ⁿ = aᵐˣⁿ, dan a⁰ = 1 untuk a ≠ 0.', '√(a × b) = √a × √b, misalnya √12 = 2√3.'],
      contoh: { soal: 'Sederhanakan 2³ × 2⁴.', langkah: ['Basisnya sama, pangkat dijumlahkan: 2³⁺⁴ = 2⁷.', '2⁷ = 128.'] },
      latihan: [
        { q: '5⁶ : 5⁴ = ?', opsi: ['25', '5¹⁰', '1'], jawab: 0, bahas: '5⁶⁻⁴ = 5² = 25.' },
        { q: '(3²)³ = ?', opsi: ['3⁵', '3⁶', '9⁵'], jawab: 1, bahas: 'Pangkat dikalikan: 3²ˣ³ = 3⁶.' },
        { q: 'Bentuk sederhana √50 adalah…', opsi: ['2√5', '25√2', '5√2'], jawab: 2, bahas: '√50 = √(25 × 2) = 5√2.' }] },
    { id: 'smp9-listrik', kelas: 'smp-9', mapel: 'IPA', judul: 'Listrik dinamis dan hukum Ohm',
      ringkas: 'Arus, tegangan, hambatan, dan rangkaian seri.',
      poin: ['Arus listrik (I) mengalir pada rangkaian tertutup, satuannya ampere (A).', 'Hukum Ohm: V = I × R (tegangan = kuat arus × hambatan).', 'Pada rangkaian seri, hambatan dijumlahkan: R total = R₁ + R₂.'],
      contoh: { soal: 'Lampu 6 Ω dialiri arus 2 A. Berapa tegangannya?', langkah: ['V = I × R = 2 × 6.', 'V = 12 volt.'] },
      latihan: [
        { q: 'Tegangan 12 V, hambatan 4 Ω. Kuat arusnya…', opsi: ['3 A', '48 A', '8 A'], jawab: 0, bahas: 'I = V / R = 12 / 4 = 3 A.' },
        { q: 'Hambatan 3 Ω dan 5 Ω disusun seri. Hambatan totalnya…', opsi: ['2 Ω', '8 Ω', '15 Ω'], jawab: 1, bahas: 'Seri: 3 + 5 = 8 Ω.' },
        { q: 'Satuan hambatan listrik adalah…', opsi: ['volt', 'ampere', 'ohm'], jawab: 2, bahas: 'Hambatan diukur dalam ohm (Ω).' }] },

    /* ---------------- SMA/SMK ---------------- */
    { id: 'sma10-aritmetika', kelas: 'sma-10', mapel: 'Matematika', judul: 'Barisan dan deret aritmetika',
      ringkas: 'Pola bilangan dengan beda tetap dan jumlahnya.',
      poin: ['Barisan aritmetika memiliki beda (b) yang tetap antarsuku.', 'Suku ke-n: Uₙ = a + (n − 1)b.', 'Jumlah n suku pertama: Sₙ = n/2 × (2a + (n − 1)b).'],
      contoh: { soal: 'Barisan 3, 7, 11, … Tentukan U₁₀.', langkah: ['a = 3 dan b = 4.', 'U₁₀ = 3 + 9 × 4 = 39.'] },
      latihan: [
        { q: 'Beda barisan 5, 8, 11, 14 adalah…', opsi: ['3', '5', '4'], jawab: 0, bahas: '8 − 5 = 3.' },
        { q: 'Suku ke-20 dari 2, 5, 8, … adalah…', opsi: ['62', '59', '60'], jawab: 1, bahas: 'U₂₀ = 2 + 19 × 3 = 59.' },
        { q: 'Jumlah 10 suku pertama dari 1, 3, 5, … adalah…', opsi: ['90', '110', '100'], jawab: 2, bahas: 'S₁₀ = 10/2 × (2 + 9 × 2) = 5 × 20 = 100.' }] },
    { id: 'sma10-atom', kelas: 'sma-10', mapel: 'Kimia', judul: 'Struktur atom',
      ringkas: 'Proton, neutron, elektron, nomor atom, dan nomor massa.',
      poin: ['Inti atom berisi proton (+) dan neutron (netral); elektron (−) bergerak mengelilingi inti.', 'Nomor atom (Z) = jumlah proton. Pada atom netral, jumlah elektron = jumlah proton.', 'Nomor massa (A) = proton + neutron, sehingga neutron = A − Z.'],
      contoh: { soal: 'Atom Na memiliki Z = 11 dan A = 23.', langkah: ['Proton = 11 dan elektron = 11 (atom netral).', 'Neutron = 23 − 11 = 12.'] },
      latihan: [
        { q: 'Atom dengan Z = 8 dan A = 16 memiliki neutron sebanyak…', opsi: ['8', '16', '24'], jawab: 0, bahas: '16 − 8 = 8.' },
        { q: 'Partikel atom yang bermuatan negatif adalah…', opsi: ['proton', 'neutron', 'elektron'], jawab: 2, bahas: 'Elektron bermuatan negatif.' },
        { q: 'Nomor atom menunjukkan jumlah…', opsi: ['neutron', 'proton', 'nukleon'], jawab: 1, bahas: 'Z = jumlah proton.' }] },

    { id: 'sma11-matriks', kelas: 'sma-11', mapel: 'Matematika', judul: 'Matriks',
      ringkas: 'Ordo, penjumlahan, dan determinan matriks 2 × 2.',
      poin: ['Matriks adalah susunan bilangan dalam baris dan kolom; ordo m × n berarti m baris dan n kolom.', 'Penjumlahan matriks: jumlahkan elemen yang seletak (ordonya harus sama).', 'Determinan matriks [a b ; c d] adalah ad − bc. (Tanda ; memisahkan baris.)'],
      contoh: { soal: 'Tentukan determinan [3 2 ; 1 4].', langkah: ['ad − bc = 3 × 4 − 2 × 1.', '= 12 − 2 = 10.'] },
      latihan: [
        { q: 'Matriks dengan 2 baris dan 3 kolom berordo…', opsi: ['3 × 2', '2 × 3', '6'], jawab: 1, bahas: 'Ordo ditulis baris × kolom.' },
        { q: 'Determinan [5 2 ; 3 1] adalah…', opsi: ['−1', '11', '1'], jawab: 0, bahas: '5 × 1 − 2 × 3 = 5 − 6 = −1.' },
        { q: '[1 2 ; 3 4] + [2 0 ; 1 1] = …', opsi: ['[2 0 ; 3 4]', '[3 2 ; 4 4]', '[3 2 ; 4 5]'], jawab: 2, bahas: 'Jumlahkan yang seletak: 1+2, 2+0, 3+1, 4+1.' }] },
    { id: 'sma11-fluida', kelas: 'sma-11', mapel: 'Fisika', judul: 'Tekanan hidrostatis',
      ringkas: 'Tekanan zat cair diam pada kedalaman tertentu.',
      poin: ['Tekanan hidrostatis adalah tekanan zat cair diam akibat beratnya sendiri.', 'P = ρ × g × h (ρ massa jenis, g percepatan gravitasi, h kedalaman).', 'Makin dalam, tekanan makin besar; bentuk wadah tidak berpengaruh.'],
      contoh: { soal: 'Penyelam di kedalaman 5 m air (ρ = 1.000 kg/m³, g = 10 m/s²).', langkah: ['P = 1.000 × 10 × 5.', 'P = 50.000 Pa.'] },
      latihan: [
        { q: 'Tekanan hidrostatis di kedalaman 2 m air (ρ = 1.000 kg/m³, g = 10 m/s²) adalah…', opsi: ['20.000 Pa', '2.000 Pa', '200 Pa'], jawab: 0, bahas: '1.000 × 10 × 2 = 20.000 Pa.' },
        { q: 'Jika kedalaman dijadikan dua kali, tekanan hidrostatisnya…', opsi: ['tetap', 'menjadi dua kali', 'menjadi setengah'], jawab: 1, bahas: 'P sebanding dengan h.' },
        { q: 'Satuan SI untuk tekanan adalah…', opsi: ['newton', 'joule', 'pascal'], jawab: 2, bahas: '1 pascal = 1 N/m².' }] },

    { id: 'sma12-turunan', kelas: 'sma-12', mapel: 'Matematika', judul: 'Turunan fungsi aljabar',
      ringkas: 'Laju perubahan fungsi dan aturan pangkat.',
      poin: ['Turunan menyatakan laju perubahan suatu fungsi.', 'Jika f(x) = axⁿ, maka f′(x) = a·n·xⁿ⁻¹.', 'Turunan konstanta adalah 0; turunan jumlah sama dengan jumlah turunannya.'],
      contoh: { soal: 'Tentukan turunan f(x) = 3x² + 5x − 7.', langkah: ['Turunan 3x² = 6x, turunan 5x = 5, turunan −7 = 0.', 'f′(x) = 6x + 5.'] },
      latihan: [
        { q: 'Turunan f(x) = x⁴ adalah…', opsi: ['4x³', 'x³', '4x⁴'], jawab: 0, bahas: 'Pangkat turun ke depan, pangkat dikurangi 1.' },
        { q: 'Jika f(x) = 2x³ − x, maka f′(x) = …', opsi: ['2x² − 1', '6x² − 1', '6x² − x'], jawab: 1, bahas: '2 × 3x² − 1 = 6x² − 1.' },
        { q: 'Jika f(x) = x² + 3x, nilai f′(2) adalah…', opsi: ['10', '5', '7'], jawab: 2, bahas: 'f′(x) = 2x + 3, jadi f′(2) = 7.' }] },
    { id: 'sma12-mendel', kelas: 'sma-12', mapel: 'Biologi', judul: 'Pewarisan sifat (hukum Mendel)',
      ringkas: 'Gen, alel dominan-resesif, dan persilangan monohibrid.',
      poin: ['Gen adalah faktor pembawa sifat yang terletak pada kromosom.', 'Alel dominan (huruf besar) menutupi alel resesif (huruf kecil).', 'Persilangan monohibrid Tt × Tt menghasilkan perbandingan fenotipe 3 : 1.'],
      contoh: { soal: 'Kacang ercis tinggi heterozigot (Tt) disilangkan dengan sesamanya.', langkah: ['Gamet tiap induk: T dan t.', 'Keturunan: TT, Tt, Tt, tt.', 'Fenotipe: 3 tinggi : 1 pendek.'] },
      latihan: [
        { q: 'Perbandingan genotipe hasil Tt × Tt adalah…', opsi: ['1 : 2 : 1', '3 : 1', '1 : 1'], jawab: 0, bahas: 'TT : Tt : tt = 1 : 2 : 1.' },
        { q: 'Individu dengan genotipe tt bersifat…', opsi: ['dominan', 'resesif homozigot', 'heterozigot'], jawab: 1, bahas: 'Dua alel resesif yang sama.' },
        { q: 'Persilangan TT × tt menghasilkan keturunan…', opsi: ['semua tt', 'TT dan tt', 'semua Tt'], jawab: 2, bahas: 'Setiap keturunan mendapat T dari satu induk dan t dari induk lain.' }] },
  ],

  /* Video yang sudah ada. Satu entri = satu video. */
  VIDEOS: [
    { topik: 'sd5-pecahan', kelas: ['sd-5', 'sd-6'], mapel: 'Matematika',
      judul: 'Pecahan Senilai – Kognix Belajar Ep. 01',
      deskripsi: 'Mengenal pecahan, arti pecahan senilai, contoh 1/2 = 4/8, dan latihan 3/4 = …/12 bersama robot Kognix.',
      durasi: '5:19',
      file: 'kognix-ep01-pecahan-senilai-720p.mp4', poster: 'poster.jpg', subtitle: 'subtitle-id.vtt',
      youtube: '' },
    /* Contoh entri YouTube (hapus tanda komentar dan ganti tautannya):
    { topik: 'sd4-zat', kelas: ['sd-4'], mapel: 'IPAS', judul: 'Wujud Zat', deskripsi: '…', durasi: '4:30',
      youtube: 'https://www.youtube.com/watch?v=XXXXXXXXXXX' },
    */
     { topik: 'tk-angka', kelas: ['tk'], mapel: 'Matematika Awal',
  judul: 'Mengenal angka 1 sampai 10',
  deskripsi: '',
  durasi: '',
  file: 'kognix-ep01-pecahan-senilai.mp4', youtube: '' },
  ],
};
