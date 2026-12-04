// =====================================================================
// Supabase Edge Function: ai-kamera
// Membaca foto soal tugas lalu meminta AI menuliskan langkah penyelesaian
// sampai jawaban akhir. Kunci API disimpan sebagai secret Supabase,
// tidak pernah dikirim ke browser.
//
// Secret yang dipakai (Edge Functions -> Secrets):
//   AI_PROVIDER        anthropic (bawaan) atau gemini
//   ANTHROPIC_API_KEY  kunci dari console.anthropic.com   (jika anthropic)
//   GEMINI_API_KEY     kunci dari Google AI Studio         (jika gemini)
//   AI_MODEL           nama model; bawaan claude-sonnet-5-5 untuk anthropic,
//                      wajib diisi untuk gemini (lihat daftar model Gemini)
//   AI_LIMIT_HARIAN    batas pertanyaan per mahasiswa per 24 jam (bawaan 20)
// SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY sudah disediakan Supabase.
// =====================================================================
import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const LIMIT = Math.max(1, Number(Deno.env.get('AI_LIMIT_HARIAN') ?? '20') || 20);
const PROVIDER = (Deno.env.get('AI_PROVIDER') ?? 'anthropic').trim().toLowerCase();
const MODEL = (Deno.env.get('AI_MODEL') ?? (PROVIDER === 'anthropic' ? 'claude-sonnet-5-5' : '')).trim();
const MIMES = ['image/jpeg', 'image/png', 'image/webp'];

const SYSTEM = `Kamu adalah AI Kamera di Kognix Belajar, asisten belajar untuk mahasiswa.
Kamu menerima foto soal tugas kuliah (bisa tulisan tangan atau cetak) dan/atau teks dari mahasiswa.
Aturan menjawab:
1. Baca soal dengan teliti. Jika ada beberapa nomor, kerjakan semuanya kecuali mahasiswa meminta nomor tertentu.
2. Tulis dalam Bahasa Indonesia yang jelas dan runtut.
3. Gunakan format ini untuk setiap soal:
### Soal
(tulis ulang singkat soal yang kamu baca)
### Konsep
(rumus atau teori yang dipakai, dalam poin)
### Langkah penyelesaian
(langkah bernomor, tampilkan perhitungannya)
### Jawaban akhir
(hasil akhir yang ringkas, lengkap dengan satuan bila ada)
4. Jangan memakai LaTeX. Tulis rumus dengan teks biasa dan simbol Unicode, misalnya x², √, π, ∫, ≤, ½.
5. Jika bagian foto tidak terbaca atau soal ambigu, sebutkan bagian tersebut dan nyatakan asumsimu.
6. Periksa ulang perhitungan sebelum menulis jawaban akhir.`;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

async function tanyaAnthropic(system: string, pesan: string, gambar: string, mime: string): Promise<string> {
  const key = Deno.env.get('ANTHROPIC_API_KEY');
  if (!key) throw new Error('KONFIG: secret ANTHROPIC_API_KEY belum diisi.');
  const content: unknown[] = [];
  if (gambar) content.push({ type: 'image', source: { type: 'base64', media_type: mime, data: gambar } });
  content.push({ type: 'text', text: pesan });
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: MODEL, max_tokens: 2048, system, messages: [{ role: 'user', content }] }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`AI ${r.status}: ${d?.error?.message ?? 'permintaan gagal'}`);
  return (d.content ?? []).filter((b: { type: string }) => b.type === 'text').map((b: { text: string }) => b.text).join('\n').trim();
}

async function tanyaGemini(system: string, pesan: string, gambar: string, mime: string): Promise<string> {
  const key = Deno.env.get('GEMINI_API_KEY');
  if (!key) throw new Error('KONFIG: secret GEMINI_API_KEY belum diisi.');
  if (!MODEL) throw new Error('KONFIG: isi secret AI_MODEL dengan nama model Gemini.');
  const parts: unknown[] = [];
  if (gambar) parts.push({ inline_data: { mime_type: mime, data: gambar } });
  parts.push({ text: pesan });
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent`, {
    method: 'POST',
    headers: { 'x-goog-api-key': key, 'content-type': 'application/json' },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts }], generationConfig: { maxOutputTokens: 2048 } }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`AI ${r.status}: ${d?.error?.message ?? 'permintaan gagal'}`);
  return (d.candidates?.[0]?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? '').join('').trim();
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'Metode tidak didukung.' }, 405);
  try {
    const url = Deno.env.get('SUPABASE_URL')!, anon = Deno.env.get('SUPABASE_ANON_KEY')!, service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const authHeader = req.headers.get('Authorization') ?? '';
    const userDb = createClient(url, anon, { global: { headers: { Authorization: authHeader } }, auth: { persistSession: false } });
    const { data: { user } } = await userDb.auth.getUser(authHeader.replace(/^Bearer\s+/i, ''));
    if (!user) return json({ error: 'Sesi berakhir. Silakan masuk lagi.' }, 401);
    const adm = createClient(url, service, { auth: { persistSession: false } });
    const { data: prof } = await adm.from('profiles').select('role, semester').eq('id', user.id).single();
    if (!prof) return json({ error: 'Profil tidak ditemukan.' }, 403);

    const body = await req.json().catch(() => ({}));
    const teks = String(body.teks ?? '').trim().slice(0, 2000);
    const gambar = typeof body.gambar === 'string' ? body.gambar : '';
    const mime = MIMES.includes(body.mime) ? body.mime : 'image/jpeg';
    if (!gambar && !teks) return json({ error: 'Foto soalnya dulu, atau ketik soal di kolom catatan.' }, 400);
    if (gambar.length > 7_000_000 || (gambar && !/^[A-Za-z0-9+/]+=*$/.test(gambar))) return json({ error: 'Foto terlalu besar atau tidak valid.' }, 400);

    const sejak = new Date(Date.now() - 86_400_000).toISOString();
    const { count } = await adm.from('ai_riwayat').select('id', { count: 'exact', head: true }).eq('user_id', user.id).gte('created_at', sejak);
    const used = count ?? 0;
    if (used >= LIMIT) return json({ error: `Batas ${LIMIT} pertanyaan AI per 24 jam sudah tercapai. Coba lagi besok.` }, 429);

    let mk: { id: number; kode: string; nama: string } | null = null;
    if (body.mk_id) {
      const { data } = await userDb.from('matakuliah').select('id, kode, nama').eq('id', Number(body.mk_id)).maybeSingle();
      mk = data;
    }
    const system = `${SYSTEM}\n\nKonteks: mahasiswa semester ${prof.semester ?? '-'}${mk ? `, mata kuliah ${mk.kode} ${mk.nama}` : ''}.`;
    const pesan = teks ? `${gambar ? 'Soal ada pada foto. ' : ''}Permintaan mahasiswa: ${teks}` : 'Kerjakan soal pada foto ini.';
    const jawaban = PROVIDER === 'gemini' ? await tanyaGemini(system, pesan, gambar, mime) : await tanyaAnthropic(system, pesan, gambar, mime);
    if (!jawaban) return json({ error: 'AI tidak memberi jawaban. Coba foto ulang dengan lebih jelas.' }, 502);

    const foto = typeof body.foto_path === 'string' && body.foto_path.startsWith(`${user.id}/`) ? body.foto_path : '';
    const { data: row, error } = await adm.from('ai_riwayat')
      .insert({ user_id: user.id, mk_id: mk?.id ?? null, pertanyaan: teks, foto_path: foto, jawaban, model: `${PROVIDER}:${MODEL}` })
      .select().single();
    if (error) throw error;
    return json({ row, sisa: Math.max(0, LIMIT - used - 1) });
  } catch (e) {
    const m = e instanceof Error ? e.message : String(e);
    console.error('ai-kamera:', m);
    return json({ error: m.startsWith('KONFIG:') ? `AI Kamera belum dikonfigurasi Admin:${m.slice(7)}` : 'AI sedang tidak dapat dihubungi. Coba lagi beberapa saat lagi.' }, 500);
  }
});
