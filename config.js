/* =====================================================================
   PENGATURAN KONEKSI SUPABASE
   Isi dua nilai di bawah dari Supabase: Project Settings > API
     - Project URL        -> SUPABASE_URL
     - anon public key    -> SUPABASE_ANON_KEY
   Kunci "anon" memang aman ditaruh di website; yang menjaga data adalah
   aturan akses di database (lihat supabase-setup.sql).
   JANGAN pernah menaruh kunci "service_role" di sini.

   Selama kedua nilai masih kosong, website berjalan dalam MODE PRATINJAU:
   memakai contoh isi dari data.js, dan perubahan tidak disimpan.
   ===================================================================== */
window.KOGNIX_CONFIG = {
  SUPABASE_URL: 'https://lzucpqcjrfcvytxndxig.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_psAimShqgWa4utpyDp7Y8w_MjicxJ0T',
};
