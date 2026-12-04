/* =====================================================================
   PENGATURAN KONEKSI SUPABASE
   Isi dua nilai di bawah dari Supabase: Project Settings > API
     - Project URL        -> SUPABASE_URL
     - anon public key    -> SUPABASE_ANON_KEY
   Kunci "anon" memang aman ditaruh di website; yang menjaga data adalah
   aturan akses di database (lihat supabase-setup.sql).
   JANGAN pernah menaruh kunci "service_role" di sini.

   Selama kedua nilai masih kosong, website berjalan dalam MODE DEMO:
   backend tiruan di browser (demo-backend.js) dengan data contoh dari data.js.
   Data demo hanya tersimpan di browser yang dipakai.
   ===================================================================== */
window.KOGNIX_CONFIG = {
  SUPABASE_URL: 'https://lzucpqcjrfcvytxndxig.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_psAimShqgWa4utpyDp7Y8w_MjicxJ0T',
};
