begin;
alter table public.pertemuan add column if not exists rumus text not null default '';
alter table public.pertemuan add column if not exists teori text not null default '';
alter table public.videos add column if not exists transkrip text not null default '';

do $kurikulum$
declare
  paket jsonb;
  prodi_id_target bigint;
  mk_id_target bigint;
  isi jsonb;
  nomor_materi integer;
begin
  for paket in select value from jsonb_array_elements($rps$
[
  {
    "kode": "SCA1113",
    "nama": "Fisika 1",
    "semester": 1,
    "sks": 3,
    "deskripsi": "Paket materi bersama berdasarkan RPS fisika-1.",
    "materi": [
      {
        "judul": "Vektor, turunan, dan integral",
        "teori": "Uraikan vektor menjadi komponen. Turunan menyatakan laju perubahan dan integral menyatakan akumulasi.",
        "rumus": "A · B = |A| |B| cos θ\nv = dr/dt\nΔr = ∫ v dt"
      },
      {
        "judul": "Kinematika satu dimensi",
        "teori": "Analisis posisi, kecepatan, dan percepatan gerak lurus. Persamaan di bawah berlaku untuk percepatan konstan.",
        "rumus": "v = v₀ + at\nx = x₀ + v₀t + ½at²"
      },
      {
        "judul": "Kinematika dua dimensi",
        "teori": "Pisahkan gerak menjadi komponen horizontal dan vertikal. Pada gerak peluru tanpa hambatan, percepatan hanya vertikal.",
        "rumus": "x = x₀ + v₀ₓt\ny = y₀ + v₀ᵧt − ½gt²"
      },
      {
        "judul": "Hukum Newton",
        "teori": "Gunakan diagram benda bebas. Resultan gaya pada benda bermassa tetap menentukan percepatannya.",
        "rumus": "ΣF = ma\nw = mg"
      },
      {
        "judul": "Aplikasi dinamika dan gesekan",
        "teori": "Bedakan gesekan statis dengan gesekan kinetis. Untuk lintasan melingkar, resultan radial mengarah ke pusat.",
        "rumus": "fₛ ≤ μₛN\nfₖ = μₖN\naᵣ = v²/r"
      },
      {
        "judul": "Usaha dan energi",
        "teori": "Usaha total mengubah energi kinetik. Energi mekanik kekal jika hanya gaya konservatif yang melakukan usaha.",
        "rumus": "W = ∫ F · dr\nK = ½mv²\nW_total = ΔK"
      },
      {
        "judul": "Pusat massa, impuls, dan momentum",
        "teori": "Momentum total terjaga bila impuls eksternal nol. Energi kinetik juga kekal pada tumbukan elastis.",
        "rumus": "r_CM = Σmᵢrᵢ/Σmᵢ\nJ = Δp\np = mv"
      },
      {
        "judul": "Kinematika rotasi",
        "teori": "Hubungkan posisi, kecepatan, dan percepatan sudut dengan besaran tangensial.",
        "rumus": "ω = dθ/dt\nα = dω/dt\nvₜ = rω"
      },
      {
        "judul": "Dinamika rotasi",
        "teori": "Torsi menghasilkan percepatan sudut terhadap sumbu tetap. Momen inersia bergantung pada sebaran massa terhadap sumbu.",
        "rumus": "Στ = Iα\nI = Σmᵢrᵢ²\nK_rot = ½Iω²"
      },
      {
        "judul": "Osilasi harmonik",
        "teori": "Gaya pemulih linear menghasilkan osilasi harmonik. Bandul sederhana mendekati model harmonik pada simpangan kecil.",
        "rumus": "x(t) = A cos(ωt + φ)\nT_pegas = 2π√(m/k)\nT_bandul ≈ 2π√(L/g)"
      },
      {
        "judul": "Gerak gelombang",
        "teori": "Bedakan arah getar dan arah rambat. Panjang gelombang, frekuensi, dan cepat rambat saling berkaitan.",
        "rumus": "v = λf\nk = 2π/λ\nω = 2πf"
      },
      {
        "judul": "Energi gelombang, pantulan, dan transmisi",
        "teori": "Gelombang memindahkan energi. Di batas dua medium, gelombang dapat terpantul dan diteruskan dengan frekuensi yang tetap.",
        "rumus": "I = P/A\nλ₂ = v₂/f"
      },
      {
        "judul": "Superposisi, interferensi, dan difraksi",
        "teori": "Untuk gelombang koheren sefase, beda lintasan menentukan interferensi. Celah sempit menimbulkan pola difraksi.",
        "rumus": "y = y₁ + y₂\nΔs = mλ (maksimum interferensi sefase)\na sin θ = mλ (minimum celah tunggal, m ≠ 0)"
      },
      {
        "judul": "Gelombang berdiri dan resonansi",
        "teori": "Gelombang berlawanan arah membentuk simpul dan perut. Pada tali terikat di kedua ujung, panjang tali memuat kelipatan setengah panjang gelombang.",
        "rumus": "λₙ = 2L/n\nfₙ = nv/(2L)"
      }
    ]
  },
  {
    "kode": "MUG1A4",
    "nama": "Kalkulus 1",
    "semester": 1,
    "sks": 4,
    "deskripsi": "Paket materi bersama berdasarkan RPS MUG1A4 Kalkulus 1.",
    "materi": [
      {
        "judul": "Bilangan real dan pertidaksamaan",
        "teori": "Gunakan interval dan nilai mutlak untuk menyatakan himpunan solusi.",
        "rumus": "∣x − a∣ < r ⇔ a − r < x < a + r, r > 0"
      },
      {
        "judul": "Fungsi dan grafik",
        "teori": "Tentukan domain, range, simetri, dan komposisi fungsi. Domain komposisi harus memenuhi syarat kedua fungsi.",
        "rumus": "(f ∘ g)(x) = f(g(x))\nf(−x) = ±f(x) untuk fungsi genap atau ganjil"
      },
      {
        "judul": "Limit fungsi",
        "teori": "Bandingkan limit kiri dan kanan. Gunakan aljabar limit jika limit komponennya ada dan penyebut tidak menuju nol.",
        "rumus": "limₓ→ₐ f(x) = L jika kedua limit sepihak sama dengan L"
      },
      {
        "judul": "Kekontinuan dan turunan",
        "teori": "Kontinuitas membandingkan nilai fungsi dengan limitnya. Turunan menyatakan kemiringan garis singgung.",
        "rumus": "limₓ→ₐ f(x) = f(a)\nf′(x) = limₕ→₀ [f(x+h) − f(x)]/h"
      },
      {
        "judul": "Aturan diferensiasi dan keterdiferensialan",
        "teori": "Fungsi yang dapat diturunkan di suatu titik kontinu di titik itu. Gunakan aturan hasil kali dan aturan rantai.",
        "rumus": "(fg)′ = f′g + fg′\n(f ∘ g)′ = (f′ ∘ g)g′"
      },
      {
        "judul": "Turunan trigonometri, implisit, dan tingkat tinggi",
        "teori": "Diferensiasikan kedua ruas untuk relasi implisit. Terapkan aturan rantai pada y yang bergantung pada x.",
        "rumus": "(sin x)′ = cos x\n(cos x)′ = −sin x\ny″ = d(y′)/dx"
      },
      {
        "judul": "Grafik fungsi dan optimasi",
        "teori": "Turunan pertama menentukan interval naik atau turun. Periksa titik kritis dan ujung interval saat mencari ekstrem global.",
        "rumus": "f′(x) = 0 pada ekstrem interior yang terdiferensialkan\nf″(x) > 0 menunjukkan cekung ke atas"
      },
      {
        "judul": "Integral tak tentu dan tentu",
        "teori": "Integral tak tentu adalah keluarga antiturunan. Teorema dasar kalkulus menghubungkan integral tentu dan antiturunan.",
        "rumus": "∫ f(x) dx = F(x) + C\n∫ₐᵇ f(x) dx = F(b) − F(a)"
      },
      {
        "judul": "Aplikasi integral tentu",
        "teori": "Luas menggunakan selisih kurva atas dan bawah. Metode cakram dan cincin menggunakan luas penampang putar.",
        "rumus": "A = ∫ₐᵇ (f_atas − f_bawah) dx\nV = π∫ₐᵇ (R² − r²) dx"
      },
      {
        "judul": "Fungsi invers, logaritma, dan eksponen",
        "teori": "Invers menukar domain dan range pada fungsi satu ke satu. Logaritma natural didefinisikan untuk bilangan positif.",
        "rumus": "(ln x)′ = 1/x, x > 0\n(eˣ)′ = eˣ\nf⁻¹(f(x)) = x"
      },
      {
        "judul": "Fungsi hiperbolik dan bentuk tak tentu",
        "teori": "Definisikan fungsi hiperbolik dari eksponensial. Terapkan aturan L’Hôpital pada bentuk 0/0 atau ∞/∞ jika syaratnya terpenuhi.",
        "rumus": "sinh x = (eˣ − e⁻ˣ)/2\ncosh²x − sinh²x = 1"
      },
      {
        "judul": "Integral parsial dan integral trigonometri",
        "teori": "Pilih u yang menyederhana ketika diturunkan. Gunakan identitas trigonometri untuk menyederhanakan pangkat.",
        "rumus": "∫u dv = uv − ∫v du\nsin²x + cos²x = 1"
      },
      {
        "judul": "Substitusi trigonometri dan pecahan parsial",
        "teori": "Gunakan substitusi sesuai bentuk akar dan pecahan parsial untuk fungsi rasional yang sesuai.",
        "rumus": "x = a sin θ untuk √(a² − x²)\nA/(x − r) untuk faktor linear sederhana"
      },
      {
        "judul": "Integral tak wajar",
        "teori": "Ganti batas tak hingga atau singularitas dengan limit. Periksa setiap bagian secara terpisah.",
        "rumus": "∫₁^∞ x⁻ᵖ dx konvergen jika p > 1\n∫ₐ^∞ f = limᵦ→∞ ∫ₐᵇ f"
      }
    ]
  },
  {
    "kode": "FUH1D3",
    "nama": "Fisika 2",
    "semester": 2,
    "sks": 3,
    "deskripsi": "Paket materi bersama berdasarkan RPS fisika2.",
    "materi": [
      {
        "judul": "Muatan listrik dan Hukum Coulomb",
        "teori": "Muatan sejenis saling tolak. Untuk banyak muatan, jumlahkan setiap gaya sebagai vektor.",
        "rumus": "F = kₑ |q₁q₂|/r²\nkₑ = 1/(4πε₀)"
      },
      {
        "judul": "Medan listrik dan superposisi",
        "teori": "Medan adalah gaya per muatan uji positif. Integrasikan kontribusi dq pada distribusi kontinu.",
        "rumus": "E = F/q\ndE = kₑ dq r̂/r²"
      },
      {
        "judul": "Fluks listrik dan Hukum Gauss",
        "teori": "Fluks permukaan tertutup bergantung pada muatan di dalamnya. Manfaatkan simetri untuk memperoleh medan.",
        "rumus": "Φ_E = ∯ E · dA = Q_dalam/ε₀"
      },
      {
        "judul": "Potensial listrik",
        "teori": "Potensial dijumlahkan secara skalar. Medan menunjuk ke arah potensial yang berkurang paling cepat.",
        "rumus": "V = kₑq/r\nΔV = −∫ E · dl\nE = −∇V"
      },
      {
        "judul": "Kapasitor dan energi listrik",
        "teori": "Kapasitansi menghubungkan muatan dengan beda potensial. Rangkaian paralel memiliki tegangan yang sama.",
        "rumus": "C = Q/ΔV\nU = ½C(ΔV)²\nC_par = ΣCᵢ\n1/C_seri = Σ1/Cᵢ"
      },
      {
        "judul": "Dielektrik dan polarisasi",
        "teori": "Polarisasi medium memengaruhi medan. Dielektrik homogen yang mengisi celah pelat sejajar menaikkan kapasitansi.",
        "rumus": "C = κε₀A/d\nD = ε₀E + P"
      },
      {
        "judul": "Rangkaian arus searah",
        "teori": "Hukum Kirchhoff menerapkan kekekalan muatan pada simpul dan beda potensial pada loop tertutup.",
        "rumus": "V = IR\nP = IV = I²R\nΣI_simpul = 0\nΣΔV_loop = 0"
      },
      {
        "judul": "Medan magnet dan Biot–Savart",
        "teori": "Arus menghasilkan medan magnet. Arah kontribusi medan ditentukan dengan aturan tangan kanan.",
        "rumus": "dB = (μ₀/4π) I(dl × r̂)/r²\nB_pusat_loop = μ₀I/(2R)"
      },
      {
        "judul": "Hukum Ampère dan gaya Lorentz",
        "teori": "Simetri memudahkan penggunaan Hukum Ampère pada arus tunak. Gaya magnet tegak lurus arah gerak muatan.",
        "rumus": "∮B · dl = μ₀I_dalam\nF = q(v × B)\nF_kawat = I(L × B)"
      },
      {
        "judul": "Fluks magnet dan induksi Faraday",
        "teori": "Perubahan fluks menimbulkan ggl. Arah arus induksi menentang perubahan fluks menurut hukum Lenz.",
        "rumus": "Φ_B = ∫B · dA\nε = −N dΦ_B/dt"
      },
      {
        "judul": "GGL gerak, motor, dan generator",
        "teori": "Gerak konduktor dalam medan dapat menimbulkan ggl. Loop berarus mengalami torsi dalam medan magnet.",
        "rumus": "ε = Bℓv (saling tegak lurus)\nτ = NIAB sin θ"
      },
      {
        "judul": "Induktansi dan energi magnet",
        "teori": "Induktor menentang perubahan arus dan menyimpan energi dalam medan magnet. Induktansi bersama menghubungkan dua rangkaian.",
        "rumus": "ε_L = −L di/dt\nε₂ = −M di₁/dt\nU_L = ½Li²"
      },
      {
        "judul": "Transien RC dan RL",
        "teori": "Respons rangkaian orde pertama mendekati keadaan tunak secara eksponensial.",
        "rumus": "τ_RC = RC\nτ_RL = L/R\nx(t) = x_akhir + (x_awal − x_akhir)e^(−t/τ)"
      },
      {
        "judul": "Rangkaian AC dan resonansi RLC",
        "teori": "Reaktansi induktif dan kapasitif bergantung pada frekuensi. Pada RLC seri, keduanya sama besar saat resonansi.",
        "rumus": "I_rms = I_puncak/√2 (sinusoidal)\nZ = √[R² + (ωL − 1/(ωC))²]\nω₀ = 1/√(LC)"
      }
    ]
  },
  {
    "kode": "MUG1B4",
    "nama": "Kalkulus 2",
    "semester": 2,
    "sks": 4,
    "deskripsi": "Paket materi bersama berdasarkan RPS MUG1B4 Kalkulus 2.",
    "materi": [
      {
        "judul": "Barisan dan deret tak hingga",
        "teori": "Konvergensi deret didefinisikan lewat limit jumlah parsial. Suku yang menuju nol adalah syarat perlu.",
        "rumus": "Sₙ = Σₖ₌₁ⁿ aₖ\nΣaₖ = limₙ→∞ Sₙ jika limit ada"
      },
      {
        "judul": "Deret geometri dan uji konvergensi",
        "teori": "Deret geometri konvergen jika besar r kurang dari satu. Gunakan uji integral atau perbandingan sesuai bentuk suku positif.",
        "rumus": "Σₙ₌₀^∞ arⁿ = a/(1 − r), |r| < 1\nΣ1/nᵖ konvergen jika p > 1"
      },
      {
        "judul": "Deret ganti tanda dan deret pangkat",
        "teori": "Deret ganti tanda konvergen jika besaran sukunya menurun ke nol. Uji kedua ujung interval konvergensi deret pangkat secara terpisah.",
        "rumus": "|Rₙ| ≤ bₙ₊₁ untuk deret alternatif yang memenuhi syarat\nL = lim |aₙ₊₁/aₙ| pada uji rasio"
      },
      {
        "judul": "Operasi deret pangkat dan Taylor",
        "teori": "Deret pangkat dapat diturunkan atau diintegralkan per suku di dalam radius konvergensi. Deret Taylor memakai turunan di pusat ekspansi.",
        "rumus": "Σₙ₌₀^∞ f⁽ⁿ⁾(a)(x − a)ⁿ/n!"
      },
      {
        "judul": "Persamaan diferensial orde satu",
        "teori": "Pisahkan variabel jika bentuknya memungkinkan. Untuk persamaan linear, gunakan faktor integrasi.",
        "rumus": "y′ + P(x)y = Q(x)\nμ(x) = e^(∫P(x)dx)"
      },
      {
        "judul": "Trajektori ortogonal dan PD orde dua",
        "teori": "Kurva yang ortogonal memiliki garis singgung tegak lurus pada perpotongan. PD linear homogen koefisien konstan memakai persamaan karakteristik.",
        "rumus": "m₂ = −1/m₁ untuk kemiringan terhingga tak nol\nar² + br + c = 0"
      },
      {
        "judul": "Variasi parameter dan PD tak homogen",
        "teori": "Solusi umum adalah jumlah solusi homogen dan satu solusi partikular. Variasi parameter mengganti konstanta dengan fungsi.",
        "rumus": "y = y_h + y_p\ny_p = u₁y₁ + u₂y₂"
      },
      {
        "judul": "Permukaan dan fungsi dua variabel",
        "teori": "Gunakan irisan dan kurva level untuk memahami grafik permukaan. Limit multivariabel harus konsisten untuk semua lintasan.",
        "rumus": "z = f(x,y)\nkurva level f(x,y) = c"
      },
      {
        "judul": "Turunan parsial dan aturan rantai",
        "teori": "Turunan parsial menahan variabel lain tetap. Diferensial total mendekati perubahan fungsi lokal.",
        "rumus": "df = fₓdx + fᵧdy\ndz/dt = fₓx′(t) + fᵧy′(t)"
      },
      {
        "judul": "Turunan berarah dan bidang singgung",
        "teori": "Gradien menunjukkan arah kenaikan tercepat. Gradien fungsi implisit tegak lurus permukaan level pada titik reguler.",
        "rumus": "Dᵤf = ∇f · u, |u| = 1\nz − z₀ = fₓ(x₀,y₀)(x − x₀) + fᵧ(x₀,y₀)(y − y₀)"
      },
      {
        "judul": "Titik stasioner dan ekstrem bersyarat",
        "teori": "Klasifikasikan titik stasioner dengan Hessian jika uji konklusif. Untuk kendala reguler, gunakan pengali Lagrange.",
        "rumus": "D = fₓₓfᵧᵧ − fₓᵧ²\n∇f = λ∇g"
      },
      {
        "judul": "Integral lipat dua",
        "teori": "Integral pada persegi panjang dapat ditulis sebagai integral berulang untuk fungsi kontinu. Fungsi satu memberi luas daerah.",
        "rumus": "∬ᴰ f dA\nA = ∬ᴰ 1 dA"
      },
      {
        "judul": "Urutan integrasi dan koordinat polar",
        "teori": "Gambar daerah sebelum menukar urutan. Faktor Jacobian polar adalah r.",
        "rumus": "x = r cos θ\ny = r sin θ\ndA = r dr dθ"
      },
      {
        "judul": "Integral lipat tiga",
        "teori": "Integral tiga dimensi menghitung volume, massa, atau besaran terakumulasi. Pilih koordinat yang sesuai dengan simetri daerah.",
        "rumus": "V = ∭ᴱ 1 dV\nm = ∭ᴱ ρ dV\ndV_silinder = r dr dθ dz"
      }
    ]
  }
]
$rps$::jsonb) loop
    for prodi_id_target in
      select p.id from public.prodi p
      join public.fakultas f on f.id = p.fakultas_id
      where f.nama in ('Fakultas Teknik Elektro', 'Fakultas Informatika')
    loop
      insert into public.matakuliah (prodi_id, kode, nama, semester, sks, deskripsi, urutan)
      values (prodi_id_target, paket->>'kode', paket->>'nama', (paket->>'semester')::int,
              (paket->>'sks')::int, paket->>'deskripsi', 100)
      on conflict (prodi_id, kode) do update set semester = excluded.semester
      returning id into mk_id_target;

      for isi, nomor_materi in
        select value, ordinality::int from jsonb_array_elements(paket->'materi') with ordinality
      loop
        insert into public.pertemuan as p (mk_id, urutan, jenis, nomor, judul, teori, rumus)
        values (mk_id_target, nomor_materi + case when nomor_materi > 7 then 1 else 0 end,
                'kuliah', nomor_materi, isi->>'judul', isi->>'teori', isi->>'rumus')
        on conflict (mk_id, urutan) do update set
          judul = coalesce(nullif(p.judul, ''), excluded.judul),
          teori = coalesce(nullif(p.teori, ''), excluded.teori),
          rumus = coalesce(nullif(p.rumus, ''), excluded.rumus);
      end loop;
    end loop;
  end loop;
end;
$kurikulum$;
commit;
