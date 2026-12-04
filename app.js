/* Kognix Belajar (mahasiswa) — aplikasi satu halaman.
   Data: Supabase bila config.js terisi; jika tidak, backend demo di browser (demo-backend.js). */
{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
let toastT;
const toast = m => { const t = $('toast'); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 2800); };

/* ================= pengaturan perangkat: tema, kamera, animasi ================= */
const SETKEY = 'kognix-pengaturan';
const SET = {tema: 'sistem', kamera: 'environment', gerak: 'normal', notif: 'mati', ingatJadwal: 'aktif', ingatTarget: 'aktif'};
try { Object.assign(SET, JSON.parse(localStorage.getItem(SETKEY)) || {}); } catch (e) {}
const SUN = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const MOON = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" fill="currentColor"/></svg>';
const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : {matches: false};
const isDark = () => SET.tema === 'gelap' || (SET.tema === 'sistem' && mq.matches);
function applySet() {
  const r = document.documentElement;
  if (SET.tema === 'terang') r.dataset.theme = 'light'; else if (SET.tema === 'gelap') r.dataset.theme = 'dark'; else delete r.dataset.theme;
  if (SET.gerak === 'kurang') r.dataset.motion = 'reduce'; else delete r.dataset.motion;
  document.querySelectorAll('[data-theme-toggle]').forEach(b => { b.innerHTML = isDark() ? SUN : MOON; b.setAttribute('aria-label', isDark() ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'); b.title = b.getAttribute('aria-label'); });
}
function saveSet() { try { localStorage.setItem(SETKEY, JSON.stringify(SET)); } catch (e) {} applySet(); }
document.addEventListener('click', e => { if (!e.target.closest('[data-theme-toggle]')) return; SET.tema = isDark() ? 'terang' : 'gelap'; saveSet(); if (location.hash === '#pengaturan' && document.body.dataset.view === 'mhs') route(); });
if (mq.addEventListener) mq.addEventListener('change', applySet);
applySet();
const safeImg = u => /^(https:\/\/|data:image\/)/.test(String(u || '')) ? String(u) : '';
const avHTML = p => p && safeImg(p.avatar_url) ? `<img src="${esc(safeImg(p.avatar_url))}" alt="">` : esc(initials((p && p.nama) || '') || '?');

/* ================= koneksi ================= */
const CFG = window.KOGNIX_CONFIG || {};
const ONLINE = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && window.supabase);
const sb = ONLINE ? window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY) : window.KognixDemo.createClient();
const ok = r => { if (r.error) throw r.error; return r.data; };
async function all(make) { // ambil semua baris (Supabase membatasi 1000 baris per permintaan)
  let out = [], from = 0;
  for (;;) { const rows = ok(await make().range(from, from + 999)); out = out.concat(rows); if (rows.length < 1000) return out; from += 1000; }
}
const friendly = e => {
  const m = (e && (e.message || e.error_description)) || String(e);
  if (/invalid login credentials/i.test(m)) return 'Email atau kata sandi salah.';
  if (/email not confirmed/i.test(m)) return 'Email belum dikonfirmasi. Buka email konfirmasi lalu klik tautannya.';
  if (/already registered/i.test(m)) return 'Email ini sudah terdaftar. Silakan masuk.';
  if (/at least 6/i.test(m)) return 'Kata sandi minimal 6 karakter.';
  if (/database error saving new user/i.test(m)) return 'Pendaftaran gagal: NIM mungkin sudah terdaftar atau data akademik tidak valid.';
  if (/profiles_nim_key|nim/i.test(m) && /duplicate/i.test(m)) return 'NIM ini sudah dipakai akun lain.';
  if (/duplicate key/i.test(m)) return 'Data dengan nama/kode yang sama sudah ada.';
  if (/restrict|foreign key/i.test(m)) return 'Tidak bisa dihapus karena masih dipakai. Pindahkan atau hapus isinya terlebih dahulu.';
  if (/row-level security|permission denied|not authorized/i.test(m)) return 'Akses ditolak untuk akun ini.';
  if (/failed to fetch|network/i.test(m)) return 'Tidak bisa terhubung ke server. Periksa koneksi internet.';
  if (/maximum allowed size|too large/i.test(m)) return 'File terlalu besar untuk diunggah.';
  return m;
};

/* ================= state & data bantu ================= */
let ME = null, EMAIL = '';
const S = {rumpun: [], fakultas: [], prodi: []};
let D = {mk: [], pt: [], vid: [], prog: [], nilai: [], targets: [], req: [], profiles: []};
const prodiById = id => S.prodi.find(p => p.id === id);
const fakById = id => S.fakultas.find(f => f.id === id);
const rumById = id => S.rumpun.find(r => r.id === id);
function akad(prodi_id) {
  const p = prodiById(prodi_id), f = p && fakById(p.fakultas_id), r = f && rumById(f.rumpun_id);
  return {prodi: p ? `${p.jenjang} ${p.nama}` : '—', fak: f ? f.nama : '—', rum: r ? r.nama : '—', p, f, r};
}
const mkById = id => D.mk.find(m => m.id === id);
const ptOf = mk => D.pt.filter(p => p.mk_id === mk).sort((a, b) => a.urutan - b.urutan);
const label = p => p.jenis === 'uts' ? 'UTS' : p.jenis === 'uas' ? 'UAS' : 'P' + p.nomor;
const labelL = p => p.jenis === 'uts' ? 'UTS' : p.jenis === 'uas' ? 'UAS' : 'Pertemuan ' + p.nomor;
const ptTitle = p => p.judul || (p.jenis === 'kuliah' ? 'Topik belum diisi' : labelL(p));
const statusOf = (uid, pid) => { const r = D.prog.find(x => x.user_id === uid && x.pertemuan_id === pid); return r ? r.status : 'belum'; };
const nilaiOf = (uid, pid) => { const r = D.nilai.find(x => x.user_id === uid && x.pertemuan_id === pid); return r ? +r.nilai : null; };
const soalOf = pid => (D.soal || []).filter(q => q.pertemuan_id === pid).sort((a, b) => a.urutan - b.urutan || a.id - b.id);
const jawabOf = (uid, sid) => (D.jaw || []).find(j => j.user_id === uid && j.soal_id === sid);
const nilaiPt = (uid, pid) => { const n = nilaiOf(uid, pid); if (n != null) return n; const xs = soalOf(pid).map(q => jawabOf(uid, q.id)).filter(j => j && j.status === 'dinilai' && j.nilai != null).map(j => +j.nilai); return xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length * 10) / 10 : null; };
function mkStat(uid, mk) {
  const ps = ptOf(mk), st = ps.map(p => statusOf(uid, p.id));
  const s = st.filter(x => x === 'selesai').length, d = st.filter(x => x === 'sedang').length;
  return {s, d, b: ps.length - s - d, n: ps.length, pct: ps.length ? Math.round(s / ps.length * 100) : 0};
}
const PAL = ['#b3121b', '#ea580c', '#7a0f12', '#d23a3a', '#c2410c', '#5e0b0e', '#dc2626', '#d97706'];
const mkColor = m => PAL[(m.id * 7 + m.kode.length) % PAL.length];
const initials = s => s.replace(/\b(dan|di|ke|untuk)\b/gi, '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const ico = m => `<span class="ico" style="background:${mkColor(m)}" aria-hidden="true">${esc(initials(m.nama))}</span>`;
const strip = (uid, mk) => `<div class="strip" aria-hidden="true">${ptOf(mk).map(p => { const s = statusOf(uid, p.id); return `<i class="${s === 'selesai' ? 's' : s === 'sedang' ? 'd' : ''} ${p.jenis !== 'kuliah' ? 'x' : ''}"></i>`; }).join('')}</div>`;
const todayD = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const parseD = s => { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const fmtD = s => { const d = typeof s === 'string' && s.length === 10 ? parseD(s) : new Date(s); return d ? `${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}` : '—'; };
const isoLocal = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const ytId = u => {
  try { const x = new URL(String(u).trim()); let id = null;
    if (/(^|\.)youtu\.be$/.test(x.hostname)) id = x.pathname.split('/')[1];
    else if (/(^|\.)youtube(-nocookie)?\.com$/.test(x.hostname)) { id = x.searchParams.get('v'); if (!id) { const m = x.pathname.match(/\/(embed|shorts|live)\/([\w-]+)/); id = m && m[2]; } }
    return id && /^[\w-]{6,20}$/.test(id) ? id : null; } catch (e) { return null; }
};
const safeUrl = u => /^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '';
const show = v => { document.body.dataset.view = v; $('toast').hidden = true; };

async function loadStruktur() {
  const [r, f, p] = await Promise.all([sb.from('rumpun').select('*').order('urutan'), sb.from('fakultas').select('*').order('urutan'), sb.from('prodi').select('*').order('urutan')]);
  S.rumpun = ok(r); S.fakultas = ok(f); S.prodi = ok(p);
}

/* ================= masuk & daftar ================= */
let authMode = 'masuk', reg = {step: 1};
function academicFields(v = {}) {
  const yr = new Date().getFullYear();
  return `<div class="field">Rumpun<div class="rumpun" role="radiogroup" aria-label="Rumpun">${S.rumpun.map(r => `<label><input type="radio" name="f_rumpun" value="${esc(r.id)}" ${v.rumpun === r.id ? 'checked' : ''}>${esc(r.nama)}<span>${S.fakultas.filter(f => f.rumpun_id === r.id).length} fakultas</span></label>`).join('')}</div></div>
    <label class="field">Fakultas<select id="f_fak" required></select></label>
    <label class="field">Jurusan / program studi<select id="f_prodi" required></select></label>
    <div class="two"><label class="field">NIM<input type="text" id="f_nim" inputmode="numeric" maxlength="20" value="${esc(v.nim || '')}" required></label>
    <label class="field">Tahun masuk<select id="f_angkatan">${Array.from({length: 10}, (_, i) => yr - i).map(y => `<option ${+v.angkatan === y ? 'selected' : ''}>${y}</option>`).join('')}</select></label></div>
    <label class="field">Semester saat ini<select id="f_sem">${Array.from({length: 14}, (_, i) => i + 1).map(n => `<option value="${n}" ${+v.semester === n ? 'selected' : ''}>Semester ${n}</option>`).join('')}</select></label>`;
}
function bindAcademic(root, v = {}) {
  const fill = () => {
    const r = (root.querySelector('[name=f_rumpun]:checked') || {}).value;
    const fs = S.fakultas.filter(f => f.rumpun_id === r);
    const fsel = root.querySelector('#f_fak'), keepF = +fsel.value || v.fakultas;
    fsel.innerHTML = r ? '<option value="">Pilih fakultas…</option>' + fs.map(f => `<option value="${f.id}" ${f.id === keepF ? 'selected' : ''}>${esc(f.nama)}</option>`).join('') : '<option value="">Pilih rumpun dulu</option>';
    fsel.disabled = !r; fillP();
  };
  const fillP = () => {
    const f = +root.querySelector('#f_fak').value, ps = S.prodi.filter(p => p.fakultas_id === f), psel = root.querySelector('#f_prodi'), keep = +psel.value || v.prodi;
    psel.innerHTML = f ? '<option value="">Pilih program studi…</option>' + ps.map(p => `<option value="${p.id}" ${p.id === keep ? 'selected' : ''}>${esc(p.jenjang + ' ' + p.nama)}</option>`).join('') : '<option value="">Pilih fakultas dulu</option>';
    psel.disabled = !f;
  };
  root.querySelectorAll('[name=f_rumpun]').forEach(x => x.addEventListener('change', fill));
  root.querySelector('#f_fak').addEventListener('change', fillP);
  fill();
}
function readAcademic(root) {
  const nim = root.querySelector('#f_nim').value.trim(), prodi = +root.querySelector('#f_prodi').value;
  if (!root.querySelector('[name=f_rumpun]:checked')) throw 'Pilih rumpun STEM atau Sosial.';
  if (!+root.querySelector('#f_fak').value) throw 'Pilih fakultas.';
  if (!prodi) throw 'Pilih jurusan / program studi.';
  if (!/^[0-9A-Za-z.\-]{5,20}$/.test(nim)) throw 'Tulis NIM yang valid (5–20 karakter, tanpa spasi).';
  return {nim, prodi_id: prodi, angkatan: +root.querySelector('#f_angkatan').value, semester: +root.querySelector('#f_sem').value};
}
const STORY = `<section class="astory">
  <span class="brand"><img src="kognix-maskot-96.png" width="48" height="48" alt="">Kognix <b>Belajar</b></span>
  <div><h1>Kuliah lebih terarah, satu semester satu peta</h1><p class="lead">Materi tiap pertemuan, video pembelajaran, latihan bisa dijawab lewat kamera, target belajar, dan laporan pencapaian per semester.</p></div><img class="mascot" src="kognix-maskot-512.webp" width="512" height="512" alt="Maskot Kognix membaca buku">
  <div class="feat">
    <div><svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><rect x="3" y="5" width="22" height="18" rx="4" fill="#fff" opacity=".9"/><path d="M12 10l6 4-6 4z" fill="#fbbf24"/></svg>Video di atas, materi per pertemuan di bawahnya</div>
    <div><svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><g fill="#fff">${Array.from({length: 8}, (_, i) => `<rect x="${3 + (i % 4) * 6}" y="${7 + Math.floor(i / 4) * 8}" width="4.5" height="6" rx="1.5" opacity="${i < 5 ? 1 : .45}"/>`).join('')}</g></svg>16 pertemuan per mata kuliah, progresnya tercatat</div>
    <div><svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><path d="M8 3h9l5 5v17H8z" fill="#fff"/><path d="M11 14h8M11 18h8M11 10h4" stroke="#a4161a" stroke-width="2" stroke-linecap="round"/></svg>Unduh laporan pencapaian semester (PDF)</div>
  </div></section>`;
function renderAuth(msg) {
  const isUp = authMode === 'daftar';
  $('vAuth').innerHTML = `<div class="auth">${STORY}<section class="aform"><div class="acard card" style="padding:clamp(20px,3vw,32px)">
    <div style="display:flex;justify-content:space-between;gap:10px;align-items:start"><h2>${isUp ? 'Buat akun mahasiswa' : 'Selamat datang kembali'}</h2><button class="btn line sm icon" type="button" data-theme-toggle></button></div>
    <p class="muted small" style="margin-top:4px">${isUp ? 'Data akademik dipakai untuk menampilkan mata kuliah yang sesuai.' : 'Masuk untuk melanjutkan belajar.'}</p>
    <div class="tabs2" role="tablist"><button role="tab" aria-selected="${!isUp}" data-mode="masuk">Masuk</button><button role="tab" aria-selected="${isUp}" data-mode="daftar">Daftar</button></div>
    <form id="authForm" class="stack" novalidate>
      ${!isUp ? `<label class="field">Email<input type="email" id="a_email" autocomplete="email" required></label>
        <label class="field">Kata sandi<input type="password" id="a_pass" autocomplete="current-password" required></label>`
      : reg.step === 1 ? `<div class="steps"><b class="on"><span>1</span> Akun</b><i></i><b><span>2</span> Data akademik</b></div>
        <label class="field">Nama lengkap<input type="text" id="a_nama" autocomplete="name" maxlength="80" value="${esc(reg.nama || '')}" required></label>
        <label class="field">Email<input type="email" id="a_email" autocomplete="email" value="${esc(reg.email || '')}" required></label>
        <label class="field">Kata sandi <span class="hint">minimal 6 karakter</span><input type="password" id="a_pass" autocomplete="new-password" value="${esc(reg.pass || '')}" required></label>`
      : `<div class="steps"><b><span>✓</span> Akun</b><i></i><b class="on"><span>2</span> Data akademik</b></div>${academicFields(reg)}`}
      <p class="err" id="aErr" aria-live="polite">${msg ? esc(msg) : ''}</p>
      <div style="display:flex;gap:10px">${isUp && reg.step === 2 ? '<button type="button" class="btn line" id="aBack">Kembali</button>' : ''}<button class="btn pri" style="flex:1" id="aBtn">${!isUp ? 'Masuk' : reg.step === 1 ? 'Lanjut' : 'Daftar'}</button></div>
    </form>
    ${!isUp ? `<p class="small muted" style="margin-top:14px">Akun baru otomatis menjadi akun mahasiswa. Akun Admin diatur oleh pengelola.</p>` : ''}
    ${!ONLINE && !isUp ? `<div class="demobox"><b class="small">Akun demo (kata sandi: demo123)</b>
      <div class="row"><span>Mahasiswa · Rani, S1 Teknik Elektro smt 3</span><button class="btn line sm" data-demo="rani@demo.id">Isi</button></div>
      <div class="row"><span>Admin akademik</span><button class="btn line sm" data-demo="admin@demo.id">Isi</button></div></div>` : ''}
  </div></section></div>`;
  const root = $('vAuth'); applySet();
  root.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => { authMode = b.dataset.mode; renderAuth(); }));
  root.querySelectorAll('[data-demo]').forEach(b => b.addEventListener('click', () => { $('a_email').value = b.dataset.demo; $('a_pass').value = 'demo123'; $('aBtn').focus(); }));
  if (isUp && reg.step === 2) { bindAcademic(root, {fakultas: reg.fakultas, prodi: reg.prodi_id}); $('aBack').addEventListener('click', () => { reg.step = 1; renderAuth(); }); }
  $('authForm').addEventListener('submit', async e => {
    e.preventDefault(); const er = $('aErr'); er.textContent = ''; er.className = 'err';
    try {
      if (!isUp) {
        const email = $('a_email').value.trim(), pass = $('a_pass').value;
        if (!email || !pass) throw 'Isi email dan kata sandi.';
        $('aBtn').disabled = true; ok(await sb.auth.signInWithPassword({email, password: pass})); await boot(); return;
      }
      if (reg.step === 1) {
        const nama = $('a_nama').value.trim(), email = $('a_email').value.trim(), pass = $('a_pass').value;
        if (!nama) throw 'Tulis nama lengkap.'; if (!/^\S+@\S+\.\S+$/.test(email)) throw 'Tulis email yang valid.'; if (pass.length < 6) throw 'Kata sandi minimal 6 karakter.';
        Object.assign(reg, {nama, email, pass, step: 2}); renderAuth(); return;
      }
      const a = readAcademic(root); Object.assign(reg, a, {fakultas: +$('f_fak').value});
      $('aBtn').disabled = true;
      const d = ok(await sb.auth.signUp({email: reg.email, password: reg.pass, options: {data: {nama: reg.nama, nim: a.nim, angkatan: String(a.angkatan), prodi_id: String(a.prodi_id), semester: String(a.semester)}}}));
      if (d.session) { reg = {step: 1}; await boot(); }
      else { authMode = 'masuk'; reg = {step: 1}; renderAuth(); $('aErr').className = 'okmsg'; $('aErr').textContent = 'Akun dibuat! Buka email kamu, klik tautan konfirmasi, lalu masuk di sini.'; }
    } catch (ex) { er.textContent = typeof ex === 'string' ? ex : friendly(ex); const b = $('aBtn'); if (b) b.disabled = false; }
  });
}
function renderLengkapi() {
  $('vLengkapi').innerHTML = `<div class="wrap" style="max-width:560px;padding-block:48px"><div class="card stack">
    <h2>Lengkapi profil akademik</h2><p class="muted small">Isi sekali saja. Setelah tersimpan, perubahan data akademik dan semester dilakukan melalui Admin.</p>
    <form id="lkForm" class="stack" novalidate><label class="field">Nama lengkap<input type="text" id="lk_nama" value="${esc(ME.nama)}" maxlength="80"></label>${academicFields({})}
    <p class="err" id="lkErr" aria-live="polite"></p><div style="display:flex;gap:10px"><button type="button" class="btn line" data-logout>Keluar</button><button class="btn pri" style="flex:1">Simpan profil</button></div></form></div></div>`;
  const root = $('vLengkapi'); bindAcademic(root);
  root.querySelector('[data-logout]').addEventListener('click', logout);
  $('lkForm').addEventListener('submit', async e => {
    e.preventDefault();
    try {
      const nama = $('lk_nama').value.trim(); if (!nama) throw 'Tulis nama lengkap.';
      const a = readAcademic(root);
      ok(await sb.rpc('lengkapi_profil', {p_nama: nama, p_nim: a.nim, p_angkatan: a.angkatan, p_prodi: a.prodi_id, p_semester: a.semester}));
      await boot();
    } catch (ex) { $('lkErr').textContent = typeof ex === 'string' ? ex : friendly(ex); }
  });
  show('lengkapi');
}
async function logout() { EX = null; if (!$('nPanel').hidden) togglePanel(false); await sb.auth.signOut(); ME = null; closeDrawer(); authMode = 'masuk'; renderAuth(); show('auth'); try { history.replaceState(null, '', location.pathname); } catch (e) {} }
document.querySelectorAll('[data-logout]').forEach(b => b.addEventListener('click', logout));

async function boot() {
  show('loading');
  try {
    await loadStruktur();
    const {data} = await sb.auth.getSession();
    if (!data.session) { renderAuth(); show('auth'); return; }
    EMAIL = data.session.user.email || '';
    ME = ok(await sb.from('profiles').select('*').eq('id', data.session.user.id).single());
    if (ME.role === 'admin') { await loadAdmin(); openAdmin(); return; }
    if (!ME.prodi_id || !ME.semester || !ME.nim) { renderLengkapi(); return; }
    await loadMhs(); openMhs();
  } catch (ex) { renderAuth(friendly(ex)); show('auth'); }
}

/* ================= MAHASISWA ================= */
async function loadMhs() {
  const uid = ME.id;
  D.mk = ok(await sb.from('matakuliah').select('*').order('urutan'));
  const ids = D.mk.map(m => m.id);
  D.pt = ids.length ? await all(() => sb.from('pertemuan').select('*').in('mk_id', ids).order('urutan')) : [];
  const pids = D.pt.map(p => p.id);
  const [v, pr, n, t, r] = await Promise.all([
    pids.length ? all(() => sb.from('videos').select('*').in('pertemuan_id', pids).order('urutan')) : [],
    all(() => sb.from('progress').select('*').eq('user_id', uid)), all(() => sb.from('nilai').select('*').eq('user_id', uid)),
    sb.from('targets').select('*').eq('user_id', uid).order('created_at'), sb.from('semester_requests').select('*').eq('user_id', uid).order('created_at', {ascending: false})]);
  D.vid = v; D.prog = pr; D.nilai = n; D.targets = ok(t); D.req = ok(r);
  D.soal = pids.length ? await all(() => sb.from('soal').select('*').in('pertemuan_id', pids).order('urutan')) : [];
  D.jaw = await all(() => sb.from('jawaban').select('*').eq('user_id', uid));
  const [bk, th, jd] = await Promise.all([pids.length ? all(() => sb.from('bank_soal').select('*').in('pertemuan_id', pids).order('id')) : [],
    all(() => sb.from('tryout_hasil').select('*').eq('user_id', uid).order('created_at', {ascending: false})), all(() => sb.from('jadwal').select('*').eq('user_id', uid).order('mulai'))]);
  D.bank = bk; D.tryout = th; D.jadwal = jd.map(normJ);
  D.ai = ok(await sb.from('ai_riwayat').select('*').eq('user_id', uid).order('created_at', {ascending: false}).range(0, 49));
}
const curMk = () => D.mk.filter(m => m.prodi_id === ME.prodi_id && m.semester === ME.semester).sort((a, b) => a.urutan - b.urutan || a.kode.localeCompare(b.kode));
function openMhs() {
  const a = akad(ME.prodi_id);
  $('mAv').innerHTML = avHTML(ME); $('mNama').textContent = ME.nama; $('mNim').textContent = `${ME.nim} · Smt ${ME.semester}`;
  show('mhs'); nsLoad(); route(); checkReminders();
}
window.addEventListener('hashchange', () => { if (document.body.dataset.view === 'mhs') route(); });
function route() {
  const h = location.hash.slice(1) || 'beranda', m = h.match(/^mk-(\d+)(?:-p(\d+))?$/), pf = h.match(/^profil(?:-(edit|laporan|target|semester))?$|^pengaturan$/);
  const bk = h.match(/^banksoal(?:-(\d+)(?:-(\d+))?)?$/), tr = h.match(/^tryout(?:-(uts|uas))?$/), uj = h.match(/^ujian-(\d+)-(uts|uas)$/), hs = h.match(/^hasil-(\d+)$/), ai = h.match(/^aikamera(?:-(\d+))?$/);
  const nav = m || h === 'matakuliah' ? 'matakuliah' : pf ? '' : 'beranda';
  document.querySelectorAll('#mNav a').forEach(a => a.dataset.p === nav ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (pf) $('mAv').setAttribute('aria-current', 'page'); else $('mAv').removeAttribute('aria-current');
  if (!$('nPanel').hidden) togglePanel(false);
  if (m) pMK(+m[1], m[2] ? +m[2] : null); else if (pf) pProfil(h === 'pengaturan' ? 'pengaturan' : pf[1] || 'ringkasan');
  else if (bk) pBank(bk[1] ? +bk[1] : null, bk[2] ? +bk[2] : null); else if (tr) pTryout(tr[1]); else if (uj) pUjian(+uj[1], uj[2]); else if (hs) pHasil(+hs[1]); else if (ai) pAI(ai[1] ? +ai[1] : null);
  else ({matakuliah: pMatakuliah, target: pTarget, laporan: pLaporan, jadwal: pJadwal})[h] ? ({matakuliah: pMatakuliah, target: pTarget, laporan: pLaporan, jadwal: pJadwal})[h]() : pBeranda();
  window.scrollTo(0, 0);
}
const go = h => { if (location.hash.slice(1) === h) route(); else location.hash = h; };
const nextPt = mk => ptOf(mk).find(p => statusOf(ME.id, p.id) !== 'selesai');
function mkCard(m, i) {
  const st = mkStat(ME.id, m.id), nx = nextPt(m.id);
  return `<a class="mk" href="#mk-${m.id}" style="animation-delay:${i * 50}ms"><div class="hd">${ico(m)}<div><div class="kd">${esc(m.kode)} · ${m.sks} SKS</div><h3>${esc(m.nama)}</h3></div></div>
    ${strip(ME.id, m.id)}
    <div class="ft"><span><b>${st.s}</b>/${st.n} pertemuan selesai</span><span class="pill ${st.pct === 100 ? 'ok' : ''}">${st.pct}%</span></div>
    <div class="small muted">${nx ? `Lanjut: <b style="color:var(--ink)">${esc(labelL(nx))}</b> · ${esc(ptTitle(nx))}` : 'Semua pertemuan selesai'}</div></a>`;
}
function targetState(t) {
  let pct = t.selesai ? 100 : 0, auto = false;
  if (t.mk_id && t.jumlah_pertemuan) { auto = true; const s = mkStat(t.user_id || ME.id, t.mk_id).s; pct = Math.min(100, Math.round(s / t.jumlah_pertemuan * 100)); }
  const done = t.selesai || (auto && pct >= 100);
  const due = parseD(t.tenggat), days = due ? Math.round((due - todayD()) / 864e5) : null;
  return {pct: done ? 100 : pct, done, auto, days, late: !done && days !== null && days < 0};
}
const tPill = s => s.done ? '<span class="pill ok">Tercapai</span>' : s.late ? '<span class="pill bad">Lewat tenggat</span>' : '<span class="pill wait">Berjalan</span>';
const daysTxt = s => s.days === null ? 'Tanpa tenggat' : s.days === 0 ? 'Tenggat hari ini' : s.days > 0 ? `${s.days} hari lagi` : `Lewat ${-s.days} hari`;

function pBeranda() {
  const a = akad(ME.prodi_id), mks = curMk(), pend = D.req.find(r => r.status === 'menunggu');
  const tot = mks.reduce((x, m) => { const s = mkStat(ME.id, m.id); x.s += s.s; x.n += s.n; x.d += s.d; return x; }, {s: 0, n: 0, d: 0});
  const pct = tot.n ? Math.round(tot.s / tot.n * 100) : 0;
  const last = D.prog.filter(p => D.pt.some(x => x.id === p.pertemuan_id && mks.some(m => m.id === x.mk_id))).sort((x, y) => String(y.updated_at).localeCompare(String(x.updated_at)))[0];
  const lp = last && D.pt.find(x => x.id === last.pertemuan_id), lm = lp && mkById(lp.mk_id);
  const tg = D.targets.map(t => ({t, s: targetState(t)})).sort((x, y) => (x.s.done - y.s.done) || ((x.s.days ?? 999) - (y.s.days ?? 999))).slice(0, 3);
  $('mPage').innerHTML = `<section class="band"><div class="wrap bandgrid"><div><p class="muted small">Semester ${ME.semester} · Angkatan ${ME.angkatan || '—'}</p><h1>Halo, ${esc(ME.nama.split(' ')[0])}! Siap lanjut belajar?</h1>
    <div class="chips"><span class="chip">${esc(a.rum)}</span><span class="chip">${esc(a.fak)}</span><span class="chip">${esc(a.prodi)}</span><span class="chip">NIM ${esc(ME.nim)}</span></div></div><img src="kognix-maskot-512.webp" width="512" height="512" alt=""></div></section>
    <div class="wrap searchcard"><div class="search" role="search"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16.5 16.5L21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
      <input type="search" id="q" placeholder="Mau belajar apa hari ini? Cari mata kuliah atau topik…" aria-label="Cari materi" autocomplete="off"><span class="pill" style="flex:none">Semester ${ME.semester}</span></div><div class="sres" id="qres" hidden></div></div>
    <div class="wrap page">
      ${EX ? `<div class="banner"><span>Tryout ${JEN[EX.jenis]} ${esc(mkById(EX.mk).nama)} sedang berjalan · sisa <b data-left>${mmss(Math.max(0, Math.ceil((EX.end - Date.now()) / 1000)))}</b></span><a class="btn acc sm" href="#ujian-${EX.mk}-${EX.jenis}">Lanjutkan tryout</a></div>` : ''}
      ${pend ? `<div class="banner"><span>Pengajuan naik ke semester ${pend.ke} sedang ditinjau Admin.</span><a class="btn line sm" href="#profil-semester">Lihat pengajuan</a></div>` : ''}
      ${fiturHTML(mks)}
      <div class="grid-dash"><div>
        <div class="sechead"><h2>Mata kuliah semester ${ME.semester}</h2><span class="small muted">${mks.length} mata kuliah · ${mks.reduce((x, m) => x + m.sks, 0)} SKS</span></div>
        ${mks.length ? `<div class="mkgrid">${mks.map(mkCard).join('')}</div>` : '<div class="empty">Belum ada mata kuliah untuk prodi dan semester kamu. Admin akan menambahkannya.</div>'}
      </div><aside class="side">
        ${jadwalCard()}
        <div class="card"><h3>Ringkasan semester</h3><div style="display:flex;gap:16px;align-items:center;margin-top:12px"><div class="ring" style="--p:${pct}"><b>${pct}%</b></div><p class="small muted">${tot.s} dari ${tot.n} pertemuan selesai di semester ${ME.semester}.</p></div>
          <div class="stats"><div><b>${mks.length}</b><span>mata kuliah</span></div><div><b>${tot.d}</b><span>sedang dipelajari</span></div><div><b>${D.targets.filter(t => targetState(t).done).length}/${D.targets.length}</b><span>target tercapai</span></div><div><b>${ME.semester}</b><span>semester aktif</span></div></div>
          <a class="btn line" href="#laporan" style="width:100%;margin-top:12px">Lihat laporan & unduh PDF</a></div>
        ${lm ? `<div class="card"><h3>Terakhir dipelajari</h3><p class="small muted" style="margin-top:6px">${esc(lm.nama)}</p><p style="font-weight:700;margin-top:2px">${esc(labelL(lp))} · ${esc(ptTitle(lp))}</p><a class="btn pri sm" style="margin-top:10px" href="#mk-${lm.id}-p${lp.urutan}">Lanjutkan</a></div>` : ''}
        <div class="card"><div class="sechead" style="margin:0 0 10px"><h3>Target belajar</h3><a class="small" href="#target">Kelola</a></div>
          ${tg.length ? `<div class="tlist">${tg.map(({t, s}) => `<div class="titem"><div class="r"><b class="small">${esc(t.judul)}</b>${tPill(s)}</div><div class="bar"><i style="width:${s.pct}%"></i></div><span class="tiny muted">${daysTxt(s)}</span></div>`).join('')}</div>` : '<p class="small muted">Belum ada target. Buat target agar belajarmu terarah.</p>'}
          <a class="btn line sm" href="#target" style="margin-top:10px">+ Target baru</a></div>
      </aside></div></div>`;
  const q = $('q'), res = $('qres');
  q.addEventListener('input', () => {
    const s = q.value.trim().toLowerCase(); if (s.length < 2) { res.hidden = true; return; }
    const hits = [];
    mks.forEach(m => { if ((m.nama + ' ' + m.kode).toLowerCase().includes(s)) hits.push(`<a href="#mk-${m.id}"><b>${esc(m.nama)}</b> <span class="small muted">${esc(m.kode)}</span></a>`);
      ptOf(m.id).forEach(p => { if ((p.judul + ' ' + p.ringkasan).toLowerCase().includes(s)) hits.push(`<a href="#mk-${m.id}-p${p.urutan}">${esc(ptTitle(p))} <span class="small muted">· ${esc(labelL(p))} · ${esc(m.nama)}</span></a>`); }); });
    res.innerHTML = hits.slice(0, 10).join('') || '<p class="small muted" style="padding:10px 12px">Tidak ditemukan di semester ini.</p>'; res.hidden = false;
  });
  q.addEventListener('keydown', e => { if (e.key === 'Escape') { res.hidden = true; } if (e.key === 'ArrowDown') { const f = res.querySelector('a'); if (f) { e.preventDefault(); f.focus(); } } });
  document.addEventListener('click', e => { if (!e.target.closest('.searchcard')) res.hidden = true; }, {once: true});
}
function fiturHTML(mks) {
  const L = latGet(), ids = new Set(mks.map(m => m.id)), bank = (D.bank || []).filter(b => { const p = ptById(b.pertemuan_id); return p && ids.has(p.mk_id); });
  const coba = bank.filter(b => L[b.id]).length, nx = nextSessions(1)[0], tg = D.targets.map(targetState);
  const best = j => { const xs = (D.tryout || []).filter(t => t.jenis === j && ids.has(t.mk_id)).map(t => +t.skor); return xs.length ? 'Terbaik ' + fmtSkor(Math.max(...xs)) : CAK[j]; };
  const T = [['aikamera', 'ai', 'AI Kamera', 'Foto soal, dapat jawaban'], ['banksoal', 'bank', 'Bank soal', `${bank.length} soal · ${coba} dicoba`], ['tryout-uts', 'uts', 'Tryout UTS', best('uts')], ['tryout-uas', 'uas', 'Tryout UAS', best('uas')],
    ['jadwal', 'jadwal', 'Jadwal belajar', nx ? `${relDay(nx.d)}, ${jamTxt(nx.j.mulai)}` : 'Atur waktu belajar'], ['target', 'target', 'Target belajar', `${tg.filter(x => x.done).length}/${tg.length} tercapai`], ['laporan', 'laporan', 'Laporan', 'Unduh PDF semester']];
  return `<section aria-labelledby="ftH" style="margin-bottom:26px"><div class="sechead"><h2 id="ftH">Fitur belajar</h2></div><div class="ftiles">${T.map(([h, k, t, s], i) => `<a class="ftile" href="#${h}" style="animation-delay:${i * 40}ms"><span class="fi" style="background:${KCOL[k]}">${IC[k]}</span><b>${t}</b><span>${esc(s)}</span></a>`).join('')}</div></section>`;
}
function jadwalCard() {
  const nx = nextSessions(3), now = new Date();
  return `<div class="card"><div class="sechead" style="margin:0 0 10px"><h3>Jadwal belajar</h3><a class="small" href="#jadwal">Kelola</a></div>
    ${nx.length ? `<div class="tlist">${nx.map(x => { const m = x.j.mk_id && mkById(x.j.mk_id); return `<div class="titem" style="border-left:4px solid ${jColor(x.j)};padding-left:10px"><b class="small">${esc(x.j.judul)}</b><span class="tiny muted">${relDay(x.d)} · ${jamTxt(x.j.mulai)}–${jamTxt(x.j.selesai)}${x.s <= now ? ' · sedang berlangsung' : ''}${m ? ' · ' + esc(m.kode) : ''}</span></div>`; }).join('')}</div>`
      : '<p class="small muted">Belum ada jadwal dalam dua minggu ke depan.</p>'}
    <a class="btn line sm" href="#jadwal" style="margin-top:10px">+ Atur jadwal</a></div>`;
}
function pMatakuliah() {
  const mks = curMk();
  $('mPage').innerHTML = `<div class="wrap page"><div class="sechead"><div><h1>Mata kuliah</h1><p class="muted" style="margin-top:6px">Semester ${ME.semester} · ${esc(akad(ME.prodi_id).prodi)}. Mata kuliah semester lain terbuka setelah pengajuan semester disetujui Admin.</p></div></div>
    <div class="legend" style="margin-bottom:14px"><span><i style="background:var(--done)"></i>Selesai</span><span><i style="background:var(--doing)"></i>Sedang dipelajari</span><span><i></i>Belum</span><span><i style="outline:1.5px solid var(--muted)"></i>UTS / UAS</span></div>
    ${mks.length ? `<div class="mkgrid">${mks.map(mkCard).join('')}</div>` : '<div class="empty">Belum ada mata kuliah untuk semester ini.</div>'}</div>`;
}

/* ---------- halaman mata kuliah: video di atas, materi per pertemuan ---------- */
let curVid = null;
function playerHTML(v) {
  if (!v) return `<div class="vph"><div><b>Video belum tersedia</b>Admin belum menambahkan video untuk pertemuan ini.</div></div>`;
  if (v.file) return `<video controls preload="metadata" playsinline src="${esc(v.file)}"></video>`;
  const id = ytId(v.youtube);
  if (id) return `<button class="facade" data-yt="${id}" aria-label="Putar video: ${esc(v.judul)}" style="background-image:url('https://i.ytimg.com/vi/${id}/hqdefault.jpg')"><span><svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="#fff"/></svg></span></button>`;
  return `<div class="vph"><div><b>Tautan video tidak valid</b></div></div>`;
}
function notesPanel(lesson, video) {
  const {formulas, theory} = KognixNotes.material(lesson);
  const list = (items, fallback) => items.length ? `<ul>${items.map(item => `<li>${esc(item)}</li>`).join('')}</ul>` : `<p class="muted small">${fallback}</p>`;
  return `<section aria-labelledby="studySummary" style="margin-top:20px"><h3 id="studySummary">Rumus &amp; teori</h3>
    <h4 style="margin-top:10px">Rumus</h4>${list(formulas, 'Belum ada rumus tertulis untuk pertemuan ini.')}
    <h4 style="margin-top:10px">Teori</h4>${list(theory, 'Belum ada teori yang ditambahkan untuk pertemuan ini.')}
    </section>
    ${video ? `<section aria-labelledby="notesTitle" style="margin-top:24px">
      <h3 id="notesTitle">Catatan dari video</h3>
      <p class="small muted">${esc(video.judul)} · Rangkuman dibuat di browser dari transkrip.</p>
      <label class="field">Transkrip video<textarea id="studyTranscript" maxlength="80000" rows="5" placeholder="Tempel transkrip video di sini.">${esc(video.transkrip || '')}</textarea></label>
      <label class="field">Atau masukkan file subtitle<input type="file" id="studySubtitle" accept=".txt,.srt,.vtt"></label>
      <button type="button" id="studyGenerate" class="btn pri sm">Buat catatan</button>
      <p id="studyNotice" class="small muted" role="status"></p>
      <div id="studyOutput" hidden>
        <label class="field">Catatan buku <span class="hint">Bisa diedit sebelum disalin atau diunduh.</span><textarea id="studyDraft" rows="10" maxlength="80000"></textarea></label>
        <div class="shot"><button type="button" id="studyCopy" class="btn line sm">Salin</button>
        <button type="button" id="studyDownload" class="btn line sm">Unduh TXT</button></div>
      </div>
    </section>` : ''}`;
}

function bindNotes(lesson, video) {
  if (!video) return;
  const source = $('studyTranscript'), draft = $('studyDraft'), output = $('studyOutput'), notice = $('studyNotice');
  const key = `kognix-notes:${ME.id}:${lesson.id}:${video.id}`;
  const save = () => {
    try { localStorage.setItem(key, draft.value); }
    catch { notice.textContent = 'Penyimpanan browser penuh. Salin atau unduh catatanmu.'; }
  };
  try {
    const saved = localStorage.getItem(key);
    if (saved) { draft.value = saved; output.hidden = false; }
  } catch { /* Catatan tetap bisa dibuat tanpa menyimpan otomatis. */ }
  draft.addEventListener('input', save);
  $('studySubtitle').addEventListener('change', async event => {
    const file = event.target.files[0];
    if (!file) return;
    if (file.size > 320000) { notice.textContent = 'File terlalu besar. Gunakan subtitle untuk satu video.'; return; }
    try {
      const content = await file.text();
      if (content.length > 80000) throw Error('Subtitle melebihi batas 80.000 karakter.');
      source.value = content;
      notice.textContent = 'Subtitle siap. Klik Buat catatan.';
    } catch (error) { notice.textContent = error.message; }
    finally { event.target.value = ''; }
  });
  $('studyGenerate').addEventListener('click', () => {
    try {
      const {formulas, theory} = KognixNotes.material(lesson);
      const title = video.judul || ptTitle(lesson);
      const notes = KognixNotes.summarize(source.value, title);
      const append = (heading, items) => items.length ? '\n\n' + heading + '\n' + items.map(item => '• ' + item).join('\n') : '';
      draft.value = notes + append('Rumus terkait dari materi', formulas) + append('Teori terkait dari materi', theory);
      output.hidden = false;
      notice.textContent = 'Catatan siap diperiksa dan diedit.';
      save();
    } catch (error) { notice.textContent = error.message; }
  });
  $('studyCopy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(draft.value); notice.textContent = 'Catatan disalin.'; }
    catch { draft.focus(); draft.select(); notice.textContent = 'Teks dipilih. Salin dari perangkatmu.'; }
  });
  $('studyDownload').addEventListener('click', () => {
    const href = URL.createObjectURL(new Blob([draft.value], {type: 'text/plain;charset=utf-8'}));
    const link = document.createElement('a');
    link.href = href; link.download = 'catatan-kognix.txt'; link.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  });
}

function pMK(id, urutan) {
  const m = mkById(id);
  if (!m || m.prodi_id !== ME.prodi_id || m.semester !== ME.semester) {
    $('mPage').innerHTML = `<div class="wrap page"><div class="empty">Mata kuliah ini tidak tersedia untuk semester kamu saat ini.<br><a class="btn line sm" style="margin-top:12px" href="#matakuliah">Kembali ke daftar</a></div></div>`; return;
  }
  const ps = ptOf(id), cur = ps.find(p => p.urutan === urutan) || nextPt(id) || ps[0];
  const vids = D.vid.filter(v => ps.some(p => p.id === v.pertemuan_id)).sort((a, b) => ps.find(p => p.id === a.pertemuan_id).urutan - ps.find(p => p.id === b.pertemuan_id).urutan || a.urutan - b.urutan);
  const curV = vids.find(v => v.id === curVid && v.pertemuan_id === cur.id) || vids.find(v => v.pertemuan_id === cur.id) || null;
  curVid = curV ? curV.id : null;
  const st = mkStat(ME.id, id), uts = ps.find(p => p.jenis === 'uts'), uas = ps.find(p => p.jenis === 'uas');
  const nu = uts && nilaiOf(ME.id, uts.id), na = uas && nilaiOf(ME.id, uas.id);
  const s = statusOf(ME.id, cur.id), idx = ps.indexOf(cur), nv = nilaiOf(ME.id, cur.id);
  $('mPage').innerHTML = `<div class="wrap page">
    <nav class="crumb" aria-label="Jejak"><a href="#matakuliah">Mata kuliah</a> / ${esc(m.nama)}</nav>
    <div class="card chead">${ico(m)}<div><div class="small muted" style="font-weight:700">${esc(m.kode)} · ${m.sks} SKS · Semester ${m.semester}</div><h1 style="font-size:clamp(22px,2.6vw,30px);margin-top:2px">${esc(m.nama)}</h1>${m.deskripsi ? `<p class="muted small" style="margin-top:6px">${esc(m.deskripsi)}</p>` : ''}</div>
      <div class="cp"><div style="display:flex;justify-content:space-between;font-weight:700;font-size:14px"><span>Progres</span><span>${st.pct}%</span></div><div class="bar" style="margin:6px 0 8px"><i style="width:${st.pct}%"></i></div>
        <div class="small muted">${st.s} selesai · ${st.d} sedang · ${st.b} belum</div>${nu != null || na != null ? `<div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap">${nu != null ? `<span class="pill">UTS ${nu}</span>` : ''}${na != null ? `<span class="pill">UAS ${na}</span>` : ''}</div>` : ''}</div></div>

    <section aria-labelledby="vh" style="margin-top:22px"><div class="sechead" style="margin:0"><h2 id="vh">Video pembelajaran</h2><span class="small muted">${vids.length} video di mata kuliah ini</span></div>
      ${!vids.length ? `<div class="novid"><svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true"><rect x="2" y="7" width="40" height="30" rx="8" fill="#ffffff" opacity=".14"/><path d="M18 15l11 7-11 7z" fill="#e9c46a"/></svg><div><b>Video pembelajaran belum tersedia</b><span class="small">Admin akan menambahkan video per pertemuan. Materi tiap pertemuan tetap bisa dipelajari di bawah.</span></div></div>` : `<div class="vsec"><div><div class="player" id="player">${playerHTML(curV)}</div>
        <div class="vinfo">${curV ? `<span class="pill">${esc(labelL(cur))}</span><h3 style="margin-top:6px">${esc(curV.judul)}</h3>${curV.deskripsi ? `<p class="muted small" style="margin-top:4px">${esc(curV.deskripsi)}</p>` : ''}${curV.durasi ? `<p class="tiny muted" style="margin-top:4px">Durasi ${esc(curV.durasi)}</p>` : ''}` : `<span class="pill">${esc(labelL(cur))}</span><p class="muted small" style="margin-top:6px">${esc(ptTitle(cur))}</p>`}</div></div>
        <div class="plist" aria-label="Daftar video">${vids.map(v => { const p = ps.find(x => x.id === v.pertemuan_id); return `<button type="button" data-v="${v.id}" data-u="${p.urutan}" aria-current="${v.id === curVid}"><span class="tag">${esc(label(p))}</span><span><b class="small" style="display:block">${esc(v.judul)}</b><span class="tiny muted">${v.durasi ? esc(v.durasi) + ' · ' : ''}${esc(ptTitle(p))}</span></span></button>`; }).join('')}</div></div>`}</section>

    <section class="msec" aria-labelledby="mh"><div><h2 id="mh" style="margin-bottom:12px">Materi per pertemuan</h2>
      <div class="plist2" role="list">${ps.map(p => { const ss = statusOf(ME.id, p.id); return `<button type="button" role="listitem" data-u="${p.urutan}" aria-current="${p.id === cur.id}"><span class="dot ${ss === 'selesai' ? 's' : ss === 'sedang' ? 'd' : ''}" aria-label="${ss}"></span><span class="lbl">${esc(label(p))}</span><span>${esc(ptTitle(p))}</span></button>`; }).join('')}</div></div>
      <article class="card pdetail" aria-live="polite"><span class="pill">${esc(labelL(cur))}${cur.jenis !== 'kuliah' ? ' · Ujian' : ''}</span><h2>${esc(ptTitle(cur))}</h2>
        ${cur.ringkasan ? `<p style="margin-top:10px">${esc(cur.ringkasan)}</p>` : cur.jenis === 'kuliah' ? '<p class="muted" style="margin-top:10px">Ringkasan materi belum ditambahkan Admin.</p>' : `<p style="margin-top:10px">${cur.jenis === 'uts' ? 'Ujian tengah semester mencakup pertemuan 1–7.' : 'Ujian akhir semester mencakup pertemuan 8–14.'} Tandai selesai setelah kamu mengikuti ujian.</p>`}
        ${(cur.poin || []).length ? `<h3 style="margin-top:16px">Poin penting</h3><ul>${cur.poin.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        ${D.vid.some(v => v.pertemuan_id === cur.id) ? `<button class="btn line sm" type="button" id="playThis" style="margin-top:14px">Putar video pertemuan ini</button>` : ''}
        ${cur.jenis === 'kuliah' ? notesPanel(cur, curV) : ''}
        ${soalSection(cur)}${bankLink(cur)}
        <h3 style="margin-top:20px">Status belajar</h3><div class="seg" role="group" aria-label="Status pertemuan" style="margin-top:8px">${[['belum', 'Belum'], ['sedang', 'Sedang dipelajari'], ['selesai', 'Selesai']].map(([k, t]) => `<button type="button" data-st="${k}" aria-pressed="${s === k}">${t}</button>`).join('')}</div>
        ${nv != null ? `<p style="margin-top:12px"><span class="pill ok">Nilai ${nv}</span></p>` : ''}
        <div class="pnav">${idx > 0 ? `<a class="btn line sm" href="#mk-${id}-p${ps[idx - 1].urutan}">← ${esc(labelL(ps[idx - 1]))}</a>` : '<span></span>'}${idx < ps.length - 1 ? `<a class="btn pri sm" href="#mk-${id}-p${ps[idx + 1].urutan}">${esc(labelL(ps[idx + 1]))} →</a>` : ''}</div>
      </article></section></div>`;
  const root = $('mPage');
  if (root.querySelector('.plist')) root.querySelector('.plist').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; curVid = +b.dataset.v; go(`mk-${id}-p${b.dataset.u}`); });
  root.querySelector('.plist2').addEventListener('click', e => { const b = e.target.closest('[data-u]'); if (b) { curVid = null; go(`mk-${id}-p${b.dataset.u}`); } });
  if ($('player')) $('player').addEventListener('click', e => { const y = e.target.closest('[data-yt]'); if (!y) return; const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${y.dataset.yt}?autoplay=1&rel=0`; f.title = y.getAttribute('aria-label'); f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; y.replaceWith(f); });
  if (cur.jenis === 'kuliah') bindNotes(cur, curV);
  bindSoal(root.querySelector('.pdetail'), id, cur);
  const pt = $('playThis'); if (pt) pt.addEventListener('click', () => { $('player').scrollIntoView({behavior: 'smooth', block: 'center'}); });
  root.querySelector('.seg').addEventListener('click', async e => {
    const b = e.target.closest('[data-st]'); if (!b || b.getAttribute('aria-pressed') === 'true') return;
    const row = {user_id: ME.id, pertemuan_id: cur.id, status: b.dataset.st, updated_at: new Date().toISOString()};
    try {
      ok(await sb.from('progress').upsert(row, {onConflict: 'user_id,pertemuan_id'}));
      const i = D.prog.findIndex(x => x.user_id === ME.id && x.pertemuan_id === cur.id); if (i >= 0) D.prog[i] = row; else D.prog.push(row);
      toast(b.dataset.st === 'selesai' ? 'Mantap! Pertemuan ditandai selesai.' : 'Status tersimpan.');
      const y = window.scrollY; pMK(id, cur.urutan); window.scrollTo(0, y);
    } catch (ex) { toast(friendly(ex)); }
  });
}

/* ---------- target belajar ---------- */
let tFilter = 'semua', tEdit = null;
function pTarget() {
  const mks = curMk(), list = D.targets.map(t => ({t, s: targetState(t)})).filter(({s}) => tFilter === 'semua' || (tFilter === 'berjalan' ? !s.done : s.done))
    .sort((x, y) => (x.s.done - y.s.done) || ((x.s.days ?? 999) - (y.s.days ?? 999)));
  const e = tEdit === 'baru' ? {judul: '', mk_id: null, jumlah_pertemuan: null, tenggat: '', catatan: ''} : D.targets.find(t => t.id === tEdit);
  $('mPage').innerHTML = `<div class="wrap page"><div class="sechead"><div><h1>Target belajar</h1><p class="muted" style="margin-top:6px">Target yang terhubung ke mata kuliah terpantau otomatis dari pertemuan yang kamu tandai selesai.</p></div><button class="btn pri" id="tNew">+ Target baru</button></div>
    ${e ? `<form class="card stack" id="tForm" novalidate style="margin-bottom:18px"><h2>${tEdit === 'baru' ? 'Target baru' : 'Ubah target'}</h2><div class="fgrid">
      <label class="field full">Judul target<input type="text" id="t_judul" maxlength="120" value="${esc(e.judul)}" placeholder="Contoh: Tuntaskan materi sebelum UTS" required></label>
      <label class="field">Mata kuliah <span class="hint">opsional</span><select id="t_mk"><option value="">Tidak terkait mata kuliah</option>${mks.map(m => `<option value="${m.id}" ${m.id === e.mk_id ? 'selected' : ''}>${esc(m.kode)} · ${esc(m.nama)}</option>`).join('')}</select></label>
      <label class="field">Jumlah pertemuan diselesaikan <span class="hint">dipantau otomatis</span><input type="number" id="t_n" min="1" max="16" value="${e.jumlah_pertemuan || ''}" placeholder="mis. 7"></label>
      <label class="field">Tenggat <span class="hint">opsional</span><input type="date" id="t_due" value="${esc(e.tenggat || '')}" min="${isoLocal(todayD())}"></label>
      <label class="field full">Catatan<textarea id="t_cat" maxlength="400" style="min-height:70px">${esc(e.catatan || '')}</textarea></label></div>
      <p class="err" id="tErr" aria-live="polite"></p><div style="display:flex;gap:10px;justify-content:flex-end"><button type="button" class="btn line" id="tCancel">Batal</button><button class="btn pri">Simpan target</button></div></form>` : ''}
    <div class="filt" role="group" aria-label="Saring target" style="margin-bottom:14px">${[['semua', 'Semua'], ['berjalan', 'Berjalan'], ['tercapai', 'Tercapai']].map(([k, t]) => `<button type="button" data-f="${k}" aria-pressed="${tFilter === k}">${t}</button>`).join('')}</div>
    ${list.length ? `<div class="tgrid">${list.map(({t, s}) => { const m = t.mk_id && mkById(t.mk_id), ms = m && mkStat(ME.id, m.id); return `<article class="card tcard"><div class="r"><h3>${esc(t.judul)}</h3>${tPill(s)}</div>
      ${m ? `<p class="small muted">${esc(m.kode)} · ${esc(m.nama)}</p>` : ''}<div><div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700"><span>${s.auto ? `${Math.min(ms.s, t.jumlah_pertemuan)}/${t.jumlah_pertemuan} pertemuan` : s.done ? 'Selesai' : 'Ditandai manual'}</span><span>${s.pct}%</span></div><div class="bar" style="margin-top:6px"><i style="width:${s.pct}%"></i></div></div>
      ${t.catatan ? `<p class="small">${esc(t.catatan)}</p>` : ''}<p class="tiny muted">${daysTxt(s)}${t.tenggat ? ' · ' + fmtD(t.tenggat) : ''}</p>
      <div style="display:flex;flex-wrap:wrap;gap:6px">${!s.auto ? `<button class="btn line sm" data-done="${t.id}">${t.selesai ? 'Tandai belum' : 'Tandai tercapai'}</button>` : ''}<button class="btn line sm" data-edit="${t.id}">Ubah</button><button class="btn ghost sm" data-del="${t.id}" style="color:var(--bad)">Hapus</button></div></article>`; }).join('')}</div>`
      : `<div class="empty">${D.targets.length ? 'Tidak ada target di filter ini.' : 'Belum ada target. Mulai dengan satu target kecil untuk minggu ini.'}</div>`}</div>`;
  const root = $('mPage');
  $('tNew').addEventListener('click', () => { tEdit = 'baru'; pTarget(); $('t_judul').focus(); });
  root.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => { tFilter = b.dataset.f; pTarget(); }));
  if (e) {
    $('tCancel').addEventListener('click', () => { tEdit = null; pTarget(); });
    $('tForm').addEventListener('submit', async ev => {
      ev.preventDefault(); const er = $('tErr');
      const row = {judul: $('t_judul').value.trim(), mk_id: +$('t_mk').value || null, jumlah_pertemuan: +$('t_n').value || null, tenggat: $('t_due').value || null, catatan: $('t_cat').value.trim()};
      if (!row.judul) { er.textContent = 'Tulis judul target.'; $('t_judul').focus(); return; }
      if (row.jumlah_pertemuan && !row.mk_id) { er.textContent = 'Pilih mata kuliah agar jumlah pertemuan bisa dipantau.'; $('t_mk').focus(); return; }
      if (row.jumlah_pertemuan && (row.jumlah_pertemuan < 1 || row.jumlah_pertemuan > 16)) { er.textContent = 'Jumlah pertemuan 1 sampai 16.'; return; }
      try {
        if (tEdit === 'baru') D.targets.push(ok(await sb.from('targets').insert({...row, user_id: ME.id}).select().single()));
        else { const r = ok(await sb.from('targets').update(row).eq('id', tEdit).select().single()); D.targets[D.targets.findIndex(t => t.id === tEdit)] = r; }
        tEdit = null; toast('Target tersimpan.'); pTarget();
      } catch (ex) { er.textContent = friendly(ex); }
    });
  }
  root.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => { tEdit = +b.dataset.edit; pTarget(); window.scrollTo(0, 0); }));
  root.querySelectorAll('[data-done]').forEach(b => b.addEventListener('click', async () => {
    const t = D.targets.find(x => x.id === +b.dataset.done);
    try { Object.assign(t, ok(await sb.from('targets').update({selesai: !t.selesai}).eq('id', t.id).select().single())); pTarget(); } catch (ex) { toast(friendly(ex)); }
  }));
  armDelete(root, '[data-del]', 'Yakin hapus?', async b => { ok(await sb.from('targets').delete().eq('id', +b.dataset.del)); D.targets = D.targets.filter(t => t.id !== +b.dataset.del); toast('Target dihapus.'); pTarget(); });
}
function armDelete(root, sel, txt, fn) {
  root.querySelectorAll(sel).forEach(b => b.addEventListener('click', async () => {
    if (!b.dataset.armed) { const orig = b.textContent; b.dataset.armed = '1'; b.textContent = txt; b.classList.add('arm'); setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.textContent = orig; b.classList.remove('arm'); } }, 3500); return; }
    b.disabled = true; try { await fn(b); } catch (ex) { b.disabled = false; toast(friendly(ex)); }
  }));
}

/* ---------- laporan ---------- */
let lapSem = null;
function semesterRows(uid, prodi_id, sem) {
  return D.mk.filter(m => m.prodi_id === prodi_id && m.semester === sem).sort((a, b) => a.urutan - b.urutan || a.kode.localeCompare(b.kode)).map(m => {
    const ps = ptOf(m.id), st = mkStat(uid, m.id);
    return {m, ps, st, uts: ps.find(p => p.jenis === 'uts'), uas: ps.find(p => p.jenis === 'uas')};
  });
}
function matrix(uid, rows) {
  if (!rows.length) return '<div class="empty">Tidak ada mata kuliah pada semester ini.</div>';
  const head = rows[0].ps.map(p => `<th class="num" style="text-align:center;padding:6px 2px">${esc(label(p))}</th>`).join('');
  return `<div class="scroll"><table class="mx"><thead><tr><th>Mata kuliah</th>${head}<th class="num">Progres</th><th class="num">UTS</th><th class="num">UAS</th></tr></thead><tbody>${rows.map(({m, ps, st, uts, uas}) => `<tr><td style="min-width:180px"><b>${esc(m.nama)}</b><div class="tiny muted">${esc(m.kode)} · ${m.sks} SKS</div></td>${ps.map(p => { const s = statusOf(uid, p.id); return `<td class="c"><span class="cell ${s === 'selesai' ? 's' : s === 'sedang' ? 'd' : ''}" title="${esc(labelL(p))}: ${s}">${s === 'selesai' ? '✓' : s === 'sedang' ? '…' : ''}</span></td>`; }).join('')}<td class="num"><b>${st.pct}%</b></td><td class="num">${uts && nilaiOf(uid, uts.id) != null ? nilaiOf(uid, uts.id) : '–'}</td><td class="num">${uas && nilaiOf(uid, uas.id) != null ? nilaiOf(uid, uas.id) : '–'}</td></tr>`).join('')}</tbody></table></div>`;
}
function pLaporan() {
  const sems = [...new Set(D.mk.filter(m => m.prodi_id === ME.prodi_id && m.semester <= ME.semester).map(m => m.semester))].sort((a, b) => b - a);
  if (!sems.includes(lapSem)) lapSem = sems[0] || ME.semester;
  const rows = semesterRows(ME.id, ME.prodi_id, lapSem), tot = rows.reduce((x, r) => (x.s += r.st.s, x.n += r.st.n, x.d += r.st.d, x), {s: 0, n: 0, d: 0});
  $('mPage').innerHTML = `<div class="wrap page"><div class="sechead"><div><h1>Laporan pencapaian</h1><p class="muted" style="margin-top:6px">Status setiap pertemuan, nilai ujian bila sudah diisi Admin, dan ringkasan per semester.</p></div>
    <div style="display:flex;gap:10px;align-items:end;flex-wrap:wrap"><label class="field" style="min-width:160px">Semester<select id="lapSem">${sems.map(s => `<option value="${s}" ${s === lapSem ? 'selected' : ''}>Semester ${s}${s === ME.semester ? ' (aktif)' : ''}</option>`).join('')}</select></label><button class="btn acc" id="pdfBtn">Unduh laporan PDF</button></div></div>
    <div class="kpi" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin-bottom:16px">${[[rows.length, 'mata kuliah'], [rows.reduce((x, r) => x + r.m.sks, 0), 'SKS'], [`${tot.s}/${tot.n}`, 'pertemuan selesai'], [(tot.n ? Math.round(tot.s / tot.n * 100) : 0) + '%', 'rata-rata progres']].map(([b, s]) => `<div class="card" style="padding:14px 16px"><b style="font-size:24px">${b}</b><div class="small muted">${s}</div></div>`).join('')}</div>
    <div class="card"><div class="legend" style="margin-bottom:10px"><span><i style="background:var(--done)"></i>Selesai</span><span><i style="background:var(--doing)"></i>Sedang</span><span><i></i>Belum</span></div>${matrix(ME.id, rows)}</div>
    <p class="small muted" style="margin-top:10px" id="pdfNote"></p></div>`;
  $('lapSem').addEventListener('change', e => { lapSem = +e.target.value; pLaporan(); });
  $('pdfBtn').addEventListener('click', () => downloadReport(ME, EMAIL, lapSem, D.targets, $('pdfBtn')));
}

/* ---------- PDF ---------- */
function loadScript(src) { return new Promise((res, rej) => { if (document.querySelector(`script[src="${src}"]`)) return res(); const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Gagal memuat pustaka PDF. Periksa koneksi internet.')); document.head.appendChild(s); }); }
async function pdfLib() {
  if (!(window.jspdf && window.jspdf.jsPDF)) await loadScript('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js');
  if (!window.jspdf.jsPDF.API.autoTable) await loadScript('https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.2/dist/jspdf.plugin.autotable.min.js');
  return window.jspdf.jsPDF;
}
async function downloadReport(p, email, sem, targets, btn) {
  const old = btn.textContent; btn.disabled = true; btn.textContent = 'Menyiapkan PDF…';
  try {
    const JsPDF = await pdfLib(), doc = new JsPDF({unit: 'pt', format: 'a4'}), W = doc.internal.pageSize.getWidth(), M = 40;
    const a = akad(p.prodi_id), rows = semesterRows(p.id, p.prodi_id, sem), green = [140, 18, 24], teal = [234, 108, 10];
    doc.setFillColor(...green); doc.rect(0, 0, W, 86, 'F');
    doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.text('Laporan Pencapaian Belajar', M, 40);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); doc.text(`Kognix Belajar · Semester ${sem} · Dibuat ${fmtD(new Date())}`, M, 60);
    doc.setTextColor(42, 18, 18);
    doc.autoTable({startY: 104, theme: 'plain', margin: {left: M, right: M}, styles: {fontSize: 10, cellPadding: 3},
      columnStyles: {0: {cellWidth: 110, textColor: [111, 90, 85]}, 2: {cellWidth: 90, textColor: [111, 90, 85]}},
      body: [['Nama', p.nama, 'NIM', p.nim || '—'], ['Program studi', a.prodi, 'Angkatan', String(p.angkatan || '—')], ['Fakultas', a.fak, 'Rumpun', a.rum], ['Email', email || '—', 'Semester laporan', `${sem}${sem === p.semester ? ' (aktif)' : ''}`]]});
    const tot = rows.reduce((x, r) => (x.s += r.st.s, x.d += r.st.d, x.n += r.st.n, x), {s: 0, d: 0, n: 0});
    const nil = rows.flatMap(r => [r.uts, r.uas].filter(Boolean).map(x => nilaiOf(p.id, x.id)).filter(v => v != null));
    const lat = rows.flatMap(r => r.ps.filter(x => x.jenis === 'kuliah').flatMap(x => soalOf(x.id).map(q => jawabOf(p.id, q.id)))).filter(j => j && j.status === 'dinilai' && j.nilai != null).map(j => +j.nilai);
    const tg = (targets || []).map(t => targetState({...t, user_id: p.id}));
    doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.text('Ringkasan pencapaian', M, doc.lastAutoTable.finalY + 26);
    doc.autoTable({startY: doc.lastAutoTable.finalY + 34, margin: {left: M, right: M}, theme: 'grid', styles: {fontSize: 10}, headStyles: {fillColor: teal},
      head: [['Mata kuliah', 'SKS', 'Pertemuan selesai', 'Total pertemuan', 'Rata-rata progres', 'Rata-rata nilai ujian', 'Rata-rata nilai latihan', 'Target tercapai']],
      body: [[rows.length, rows.reduce((x, r) => x + r.m.sks, 0), tot.s, tot.n, (tot.n ? Math.round(tot.s / tot.n * 100) : 0) + '%', nil.length ? (nil.reduce((x, v) => x + v, 0) / nil.length).toFixed(1) : '—', lat.length ? (lat.reduce((x, v) => x + v, 0) / lat.length).toFixed(1) + ` (${lat.length} soal)` : '—', tg.length ? `${tg.filter(x => x.done).length}/${tg.length}` : '—']]});
    doc.autoTable({startY: doc.lastAutoTable.finalY + 12, margin: {left: M, right: M}, theme: 'striped', styles: {fontSize: 9.5}, headStyles: {fillColor: green},
      head: [['Kode', 'Mata kuliah', 'SKS', 'Selesai', 'Sedang', 'Belum', 'Progres', 'UTS', 'UAS', 'Tryout UTS*', 'Tryout UAS*']],
      body: rows.map(r => [r.m.kode, r.m.nama, r.m.sks, r.st.s, r.st.d, r.st.b, r.st.pct + '%', r.uts && nilaiOf(p.id, r.uts.id) != null ? nilaiOf(p.id, r.uts.id) : '—', r.uas && nilaiOf(p.id, r.uas.id) != null ? nilaiOf(p.id, r.uas.id) : '—', fmtSkor(bestOf(p.id, r.m.id, 'uts')), fmtSkor(bestOf(p.id, r.m.id, 'uas'))])});
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(111, 90, 85); doc.text('* Nilai tryout terbaik (latihan mandiri di Kognix, bukan nilai resmi).', M, doc.lastAutoTable.finalY + 14);
    const ST = {belum: 'Belum', sedang: 'Sedang dipelajari', selesai: 'Selesai'};
    rows.forEach(r => {
      doc.addPage(); doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(42, 18, 18);
      doc.text(`${r.m.kode} · ${r.m.nama}`, M, 50); doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(111, 90, 85);
      doc.text(`${r.m.sks} SKS · Semester ${r.m.semester} · Progres ${r.st.pct}% (${r.st.s}/${r.st.n} pertemuan selesai)`, M, 68);
      doc.autoTable({startY: 82, margin: {left: M, right: M}, theme: 'grid', styles: {fontSize: 9.5, cellPadding: 4}, headStyles: {fillColor: green},
        columnStyles: {0: {cellWidth: 70}, 2: {cellWidth: 100}, 3: {cellWidth: 50, halign: 'right'}},
        head: [['Pertemuan', 'Topik', 'Status', 'Nilai']],
        body: r.ps.map(pt => { const s = statusOf(p.id, pt.id), n = nilaiPt(p.id, pt.id); return [labelL(pt), ptTitle(pt), ST[s], n != null ? String(n) : '—']; }),
        didParseCell: d => { if (d.section === 'body' && d.column.index === 2) { const s = d.cell.raw; d.cell.styles.textColor = s === 'Selesai' ? [164, 22, 26] : s === 'Belum' ? [140, 128, 122] : [194, 84, 0]; d.cell.styles.fontStyle = 'bold'; } }});
    });
    const n = doc.getNumberOfPages();
    for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setFontSize(8.5); doc.setTextColor(140, 128, 122); doc.text(`${p.nama} · ${p.nim || ''} · Semester ${sem}`, M, doc.internal.pageSize.getHeight() - 22); doc.text(`Halaman ${i} dari ${n}`, W - M, doc.internal.pageSize.getHeight() - 22, {align: 'right'}); }
    doc.save(`Laporan-Semester-${sem}-${(p.nim || p.nama).replace(/[^\w-]+/g, '-')}.pdf`);
    toast('Laporan PDF diunduh.');
  } catch (ex) { toast(friendly(ex)); }
  btn.disabled = false; btn.textContent = old;
}

/* ---------- kamera (foto jawaban & foto profil) ---------- */
let camStream = null, camFacing = 'environment', camResolve = null, camBlob = null, camLast = null;
function stopCam() { if (camStream) { camStream.getTracks().forEach(t => t.stop()); camStream = null; } }
function camFail(t) { $('camVideo').hidden = true; $('camMsg').textContent = t; $('camMsg').hidden = false; $('camSnap').disabled = true; $('camFlip').disabled = true; }
async function startCam() {
  $('camMsg').hidden = true; $('camVideo').hidden = false; $('camShot').hidden = true; $('camLive').hidden = false; $('camDone').hidden = true;
  stopCam();
  if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) return camFail('Kamera langsung tidak didukung di sini. Gunakan tombol "Pilih file" untuk memotret atau memilih foto.');
  try {
    camStream = await navigator.mediaDevices.getUserMedia({video: {facingMode: camFacing, width: {ideal: 1920}, height: {ideal: 1440}}, audio: false});
    if ($('cam').hidden) return stopCam();
    $('camVideo').srcObject = camStream; await $('camVideo').play().catch(() => {});
    $('camSnap').disabled = false; $('camFlip').disabled = false;
  } catch (e) {
    camFail(e && e.name === 'NotAllowedError' ? 'Izin kamera ditolak. Izinkan kamera di pengaturan browser, atau gunakan tombol "Pilih file".' : 'Kamera tidak dapat dibuka. Gunakan tombol "Pilih file" untuk memotret dengan kamera bawaan atau memilih foto.');
  }
}
function openCamera(title) {
  return new Promise(res => {
    camResolve = res; camBlob = null; camFacing = SET.kamera; camLast = document.activeElement;
    $('camTitle').textContent = title || 'Ambil foto'; $('cam').hidden = false; startCam();
    setTimeout(() => ($('camSnap').disabled ? $('camClose') : $('camSnap')).focus(), 80);
  });
}
function closeCam(result) { stopCam(); $('cam').hidden = true; const r = camResolve; camResolve = null; if (camLast && camLast.isConnected) camLast.focus(); if (r) r(result || null); }
function showShot(b) { stopCam(); const img = $('camShot'); img.src = URL.createObjectURL(b); img.hidden = false; $('camVideo').hidden = true; $('camMsg').hidden = true; $('camLive').hidden = true; $('camDone').hidden = false; $('camUse').focus(); }
$('camClose').addEventListener('click', () => closeCam(null));
$('camFlip').addEventListener('click', () => { camFacing = camFacing === 'environment' ? 'user' : 'environment'; startCam(); });
$('camSnap').addEventListener('click', () => {
  const v = $('camVideo'), c = $('camCanvas'); if (!v.videoWidth) return;
  c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0);
  c.toBlob(b => { camBlob = b; showShot(b); }, 'image/jpeg', 0.9);
});
$('camFile').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (!/^image\//.test(f.type)) { toast('Pilih file gambar (JPG/PNG).'); return; } camBlob = f; showShot(f); });
$('camRetake').addEventListener('click', startCam);
$('camUse').addEventListener('click', () => closeCam(camBlob));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('cam').hidden) closeCam(null); });
async function shrink(blob, max = 1600, q = 0.82, square = false) {
  const url = URL.createObjectURL(blob);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Gambar tidak bisa dibaca.')); i.src = url; });
    let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
    if (square) { const m = Math.min(sw, sh); sx = (sw - m) / 2; sy = (sh - m) / 2; sw = sh = m; }
    const k = Math.min(1, max / Math.max(sw, sh)), c = document.createElement('canvas');
    c.width = Math.round(sw * k); c.height = Math.round(sh * k); c.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return await new Promise(r => c.toBlob(r, 'image/jpeg', q));
  } finally { URL.revokeObjectURL(url); }
}
const urlCache = {};
async function fotoUrl(path) { if (!path) return ''; if (urlCache[path]) return urlCache[path]; const d = ok(await sb.storage.from('jawaban').createSignedUrl(path, 3600)); return (urlCache[path] = d.signedUrl); }
async function fillFotos(root) { for (const img of root.querySelectorAll('img[data-foto]')) { try { img.src = await fotoUrl(img.dataset.foto); } catch (e) { img.alt = 'Foto tidak tersedia'; } } }

/* ---------- soal latihan per pertemuan (jawab teks / foto) ---------- */
const drafts = {};
function soalSection(cur) {
  const qs = soalOf(cur.id); if (!qs.length) return '';
  return `<h3 style="margin-top:20px">Soal latihan</h3><p class="small muted">Jawab dengan mengetik, memotret jawaban tulisan tangan, atau keduanya. Jawaban bisa diubah sampai dinilai. Butuh bantuan? Foto soalnya ke <a href="#aikamera-${cur.mk_id}">AI Kamera</a>.</p>
    ${qs.map((q, i) => { const j = jawabOf(ME.id, q.id), d = drafts[q.id] || {};
      const head = `<div class="q">${qs.length > 1 ? `${i + 1}. ` : ''}${esc(q.pertanyaan)}</div>${q.petunjuk ? `<div class="small muted">${esc(q.petunjuk)}</div>` : ''}`;
      if (j && !d.edit) return `<div class="soal" data-soal="${q.id}">${head}
        <div>${j.status === 'dinilai' ? `<span class="pill ok">Dinilai · ${+j.nilai}</span>` : '<span class="pill wait">Terkirim · menunggu penilaian</span>'} <span class="tiny muted">${fmtD(j.updated_at || j.created_at)}</span></div>
        ${j.teks ? `<div class="answer">${esc(j.teks)}</div>` : ''}${j.foto_path ? `<div class="thumb" style="width:180px;height:135px"><img data-foto="${esc(j.foto_path)}" alt="Foto jawaban"></div>` : ''}
        ${j.komentar ? `<div class="small"><b>Komentar:</b> ${esc(j.komentar)}</div>` : ''}
        ${j.status === 'dikirim' ? `<div class="shot"><button type="button" class="btn line sm" data-sedit="${q.id}">Ubah jawaban</button><button type="button" class="btn ghost sm" data-sdel="${j.id}" style="color:var(--bad)">Tarik jawaban</button></div>` : ''}</div>`;
      const oldFoto = j && !d.removeOld ? j.foto_path : '';
      return `<div class="soal" data-soal="${q.id}">${head}
        <label class="field" style="font-size:13px">Jawaban tertulis<textarea data-steks="${q.id}" maxlength="4000" placeholder="Ketik jawaban di sini (boleh dikosongkan jika melampirkan foto)">${esc(d.teks != null ? d.teks : j ? j.teks : '')}</textarea></label>
        <div class="shot">${d.blobUrl ? `<div class="thumb"><img src="${d.blobUrl}" alt="Foto jawaban baru"><button type="button" data-srm="${q.id}" aria-label="Hapus foto">×</button></div>`
          : oldFoto ? `<div class="thumb"><img data-foto="${esc(oldFoto)}" alt="Foto jawaban"><button type="button" data-srm="${q.id}" aria-label="Hapus foto">×</button></div>` : ''}
          <button type="button" class="btn line sm" data-scam="${q.id}"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h3l2-2.5h6L17 7h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.6" fill="none" stroke="currentColor" stroke-width="2"/></svg>${d.blobUrl || oldFoto ? 'Ganti foto' : 'Foto jawaban'}</button></div>
        <p class="err" data-serr="${q.id}"></p>
        <div class="shot">${d.edit ? `<button type="button" class="btn line sm" data-scancel="${q.id}">Batal</button>` : ''}<button type="button" class="btn acc sm" data-ssend="${q.id}">${j ? 'Simpan perubahan' : 'Kirim jawaban'}</button></div></div>`; }).join('')}`;
}
function bindSoal(box, mkId, cur) {
  if (!box) return;
  fillFotos(box);
  const rerender = () => { const y = window.scrollY; pMK(mkId, cur.urutan); window.scrollTo(0, y); };
  const keepText = sid => { const t = box.querySelector(`[data-steks="${sid}"]`); if (t) (drafts[sid] ||= {}).teks = t.value; };
  box.addEventListener('click', async e => {
    const cam = e.target.closest('[data-scam]'), rm = e.target.closest('[data-srm]'), ed = e.target.closest('[data-sedit]'), cn = e.target.closest('[data-scancel]'), send = e.target.closest('[data-ssend]');
    if (cam) { const sid = +cam.dataset.scam; keepText(sid); const b = await openCamera('Foto jawaban'); if (b) { const d = (drafts[sid] ||= {}); d.blob = b; d.blobUrl = URL.createObjectURL(b); } rerender(); }
    if (rm) { const sid = +rm.dataset.srm; keepText(sid); const d = (drafts[sid] ||= {}); if (d.blob) { d.blob = null; d.blobUrl = null; } else d.removeOld = true; rerender(); }
    if (ed) { drafts[+ed.dataset.sedit] = {edit: true}; rerender(); }
    if (cn) { delete drafts[+cn.dataset.scancel]; rerender(); }
    if (send) {
      const sid = +send.dataset.ssend, d = drafts[sid] || {}, j = jawabOf(ME.id, sid), er = box.querySelector(`[data-serr="${sid}"]`);
      const teks = (box.querySelector(`[data-steks="${sid}"]`).value || '').trim();
      let foto = j && !d.removeOld ? j.foto_path : '';
      if (!teks && !foto && !d.blob) { er.textContent = 'Tulis jawaban atau lampirkan foto.'; return; }
      send.disabled = true; send.textContent = d.blob ? 'Mengunggah foto…' : 'Menyimpan…';
      try {
        if (d.blob) {
          const b = await shrink(d.blob, 1600, 0.82), path = `${ME.id}/${sid}-${Date.now()}.jpg`;
          ok(await sb.storage.from('jawaban').upload(path, b, {contentType: 'image/jpeg'}));
          if (foto) sb.storage.from('jawaban').remove([foto]).catch(() => {});
          foto = path;
        } else if (j && d.removeOld && j.foto_path) sb.storage.from('jawaban').remove([j.foto_path]).catch(() => {});
        const row = {teks, foto_path: foto, updated_at: new Date().toISOString()};
        const r = j ? ok(await sb.from('jawaban').update(row).eq('id', j.id).select().single()) : ok(await sb.from('jawaban').insert({...row, soal_id: sid, user_id: ME.id}).select().single());
        D.jaw = D.jaw.filter(x => x.id !== r.id).concat(r); delete drafts[sid];
        toast(j ? 'Jawaban diperbarui.' : 'Jawaban terkirim.'); rerender();
      } catch (ex) { er.textContent = typeof ex === 'string' ? ex : friendly(ex); send.disabled = false; send.textContent = j ? 'Simpan perubahan' : 'Kirim jawaban'; }
    }
  });
  armDelete(box, '[data-sdel]', 'Yakin tarik?', async b => {
    const j = D.jaw.find(x => x.id === +b.dataset.sdel);
    ok(await sb.from('jawaban').delete().eq('id', j.id)); if (j.foto_path) sb.storage.from('jawaban').remove([j.foto_path]).catch(() => {});
    D.jaw = D.jaw.filter(x => x.id !== j.id); toast('Jawaban ditarik.'); rerender();
  });
}

/* ---------- profil: ringkasan, edit, laporan, target, semester, pengaturan ---------- */
let avDraft = null;
function pProfil(tab) {
  const a = akad(ME.prodi_id), mks = curMk();
  const tot = mks.reduce((x, m) => { const s = mkStat(ME.id, m.id); x.s += s.s; x.n += s.n; return x; }, {s: 0, n: 0});
  const tg = D.targets.map(t => ({t, s: targetState(t)}));
  const TABS = [['ringkasan', 'Profil', 'profil'], ['edit', 'Edit profil', 'profil-edit'], ['laporan', 'Laporan', 'profil-laporan'], ['target', 'Target', 'profil-target'], ['semester', 'Semester', 'profil-semester'], ['pengaturan', 'Pengaturan', 'pengaturan']];
  let body = '';
  if (tab === 'ringkasan') body = `<div class="grid-dash"><div class="card"><h2>Data diri & akademik</h2><div class="idgrid" style="margin-top:14px">${[['NIM', ME.nim], ['Tahun masuk', ME.angkatan], ['Semester saat ini', 'Semester ' + ME.semester], ['Rumpun', a.rum], ['Fakultas', a.fak], ['Jurusan / prodi', a.prodi], ['Email', EMAIL], ['No. HP', ME.hp || '—']].map(([k, v]) => `<div><span>${k}</span><b style="overflow-wrap:anywhere">${esc(v ?? '—')}</b></div>`).join('')}</div>
      ${ME.bio ? `<p style="margin-top:14px">${esc(ME.bio)}</p>` : ''}<a class="btn line sm" href="#profil-edit" style="margin-top:14px">Edit profil</a></div>
    <aside class="side"><div class="card"><h3>Semester ${ME.semester}</h3><div class="stats"><div><b>${tot.n ? Math.round(tot.s / tot.n * 100) : 0}%</b><span>progres</span></div><div><b>${tot.s}/${tot.n}</b><span>pertemuan selesai</span></div><div><b>${tg.filter(x => x.s.done).length}/${tg.length}</b><span>target tercapai</span></div><div><b>${(D.jaw || []).filter(j => j.status === 'dinilai').length}</b><span>latihan dinilai</span></div></div>
      <button class="btn acc" id="pfPdf" style="width:100%;margin-top:12px">Unduh laporan semester ${ME.semester} (PDF)</button></div></aside></div>`;
  if (tab === 'edit') body = `<form class="card stack" id="pfForm" novalidate style="max-width:760px"><h2>Edit profil</h2>
      <div class="avedit"><span class="av" id="pfAv">${avDraft ? `<img src="${avDraft.url}" alt="">` : avHTML(ME)}</span><div class="shot"><button type="button" class="btn line sm" id="pfCam">Ambil foto</button><label class="btn line sm" style="cursor:pointer">Pilih foto<input type="file" id="pfFile" accept="image/*" hidden></label>${ME.avatar_url || avDraft ? '<button type="button" class="btn ghost sm" id="pfRm" style="color:var(--bad)">Hapus foto</button>' : ''}</div></div>
      <div class="fgrid"><label class="field full">Nama lengkap<input type="text" id="pf_nama" maxlength="80" value="${esc(ME.nama)}"></label>
      <label class="field">NIM<input type="text" id="pf_nim" maxlength="20" value="${esc(ME.nim)}"></label>
      <label class="field">Tahun masuk<input type="number" id="pf_ang" min="1990" max="2100" value="${ME.angkatan || ''}"></label>
      <label class="field">No. HP <span class="hint">opsional</span><input type="tel" id="pf_hp" maxlength="20" value="${esc(ME.hp || '')}" placeholder="08…"></label>
      <label class="field">Email<input type="email" value="${esc(EMAIL)}" disabled></label>
      <label class="field full">Tentang saya <span class="hint">opsional, maks. 300 karakter</span><textarea id="pf_bio" maxlength="300" style="min-height:70px">${esc(ME.bio || '')}</textarea></label></div>
      <div class="idgrid">${[['Rumpun', a.rum], ['Fakultas', a.fak], ['Jurusan / prodi', a.prodi], ['Semester', 'Semester ' + ME.semester]].map(([k, v]) => `<div><span>${k}</span><b>${esc(v)}</b></div>`).join('')}</div>
      <p class="small muted">Prodi dan semester tidak diubah di sini: semester naik lewat <a href="#profil-semester">pengajuan semester</a>, perubahan prodi lewat Admin akademik.</p>
      <p class="err" id="pfErr" aria-live="polite"></p><div style="display:flex;gap:10px;justify-content:flex-end"><a class="btn line" href="#profil">Batal</a><button class="btn pri" id="pfSave">Simpan profil</button></div></form>`;
  if (tab === 'laporan') {
    const sems = [...new Set(D.mk.filter(m => m.prodi_id === ME.prodi_id && m.semester <= ME.semester).map(m => m.semester))].sort((x, y) => y - x);
    if (!sems.includes(lapSem)) lapSem = sems[0] || ME.semester;
    const rows = semesterRows(ME.id, ME.prodi_id, lapSem), t2 = rows.reduce((x, r) => (x.s += r.st.s, x.n += r.st.n, x), {s: 0, n: 0});
    body = `<div class="card" style="max-width:760px"><h2>Unduh laporan pencapaian</h2><p class="small muted" style="margin-top:6px">PDF berisi identitas, ringkasan, status setiap pertemuan, nilai ujian dan latihan, serta capaian target.</p>
      <div style="display:flex;gap:10px;align-items:end;flex-wrap:wrap;margin-top:14px"><label class="field" style="min-width:180px">Semester<select id="pfSem">${sems.map(x => `<option value="${x}" ${x === lapSem ? 'selected' : ''}>Semester ${x}${x === ME.semester ? ' (aktif)' : ''}</option>`).join('')}</select></label><button class="btn acc" id="pfPdf">Unduh PDF</button><a class="btn line" href="#laporan">Lihat tabel lengkap</a></div>
      <div class="stats" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))"><div><b>${rows.length}</b><span>mata kuliah</span></div><div><b>${rows.reduce((x, r) => x + r.m.sks, 0)}</b><span>SKS</span></div><div><b>${t2.s}/${t2.n}</b><span>pertemuan selesai</span></div><div><b>${t2.n ? Math.round(t2.s / t2.n * 100) : 0}%</b><span>rata-rata progres</span></div></div></div>`;
  }
  if (tab === 'target') body = `<div class="sechead"><h2>Target belajarku</h2><a class="btn pri sm" href="#target">Kelola target</a></div>${tg.length ? `<div class="tgrid">${tg.map(({t, s}) => { const m = t.mk_id && mkById(t.mk_id); return `<article class="card tcard"><div class="r"><h3>${esc(t.judul)}</h3>${tPill(s)}</div>${m ? `<p class="small muted">${esc(m.kode)} · ${esc(m.nama)}</p>` : ''}<div class="bar"><i style="width:${s.pct}%"></i></div><p class="tiny muted">${s.pct}% · ${daysTxt(s)}${t.tenggat ? ' · ' + fmtD(t.tenggat) : ''}</p></article>`; }).join('')}</div>` : '<div class="empty">Belum ada target. <a href="#target">Buat target pertama</a>.</div>'}`;
  if (tab === 'semester') body = semesterHTML();
  if (tab === 'pengaturan') body = `<div class="grid-dash" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)"><div class="card"><h2>Tampilan</h2>
      <p class="small muted" style="margin:6px 0 12px">Tema berlaku di perangkat ini.</p>
      <div class="opts" role="radiogroup" aria-label="Tema">${[['terang', 'Terang', 'Latar putih hangat', '#fbf8f4'], ['gelap', 'Gelap', 'Nyaman di malam hari', '#1f1414'], ['sistem', 'Ikuti sistem', 'Sesuai pengaturan perangkat', 'linear-gradient(90deg,#fbf8f4 50%,#1f1414 50%)']].map(([k, t, d, c]) => `<label><span class="swatch" style="background:${c}"></span><input type="radio" name="set_tema" value="${k}" ${SET.tema === k ? 'checked' : ''}>${t}<span>${d}</span></label>`).join('')}</div>
      <div class="sw" style="margin-top:14px"><div><b>Kurangi animasi</b><div class="small muted">Matikan efek gerak di halaman.</div></div><label class="toggle"><input type="checkbox" id="set_gerak" ${SET.gerak === 'kurang' ? 'checked' : ''} aria-label="Kurangi animasi"><span></span></label></div>
      <h2 style="margin-top:18px">Kamera</h2><p class="small muted" style="margin:6px 0 12px">Kamera yang dibuka pertama kali saat memotret jawaban.</p>
      <div class="opts" role="radiogroup" aria-label="Kamera">${[['environment', 'Kamera belakang', 'Cocok untuk memotret kertas'], ['user', 'Kamera depan', 'Untuk laptop/webcam']].map(([k, t, d]) => `<label><input type="radio" name="set_kam" value="${k}" ${SET.kamera === k ? 'checked' : ''}>${t}<span>${d}</span></label>`).join('')}</div>
      <button type="button" class="btn line sm" id="set_test" style="margin-top:12px">Coba kamera</button></div>
    <div class="side"><div class="card"><h2>Notifikasi pembelajaran</h2>${(() => { const n = notifState(); return `<div class="nstat ${n.cls}" style="margin:12px 0 4px"><span>${IC.bell}</span><p class="small">${n.txt}</p></div>`; })()}
      <div class="sw"><div><b>Notifikasi browser</b><div class="small muted">Munculkan pengingat di luar halaman ini.</div></div><label class="toggle"><input type="checkbox" id="set_notif" ${SET.notif === 'aktif' && window.Notification && Notification.permission === 'granted' ? 'checked' : ''} aria-label="Notifikasi browser"><span></span></label></div>
      <div class="sw"><div><b>Pengingat jadwal belajar</b><div class="small muted">Sesuai waktu pengingat di tiap jadwal.</div></div><label class="toggle"><input type="checkbox" id="set_ij" ${SET.ingatJadwal !== 'mati' ? 'checked' : ''} aria-label="Pengingat jadwal belajar"><span></span></label></div>
      <div class="sw"><div><b>Pengingat tenggat target</b><div class="small muted">Tiga hari sebelum tenggat.</div></div><label class="toggle"><input type="checkbox" id="set_it" ${SET.ingatTarget !== 'mati' ? 'checked' : ''} aria-label="Pengingat tenggat target"><span></span></label></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" class="btn line sm" id="set_ntest">Kirim notifikasi uji</button><a class="btn ghost sm" href="#jadwal">Atur jadwal belajar</a></div></div>
    <div class="card"><h2>Keamanan akun</h2><form id="pwForm" class="stack" novalidate style="margin-top:12px"><label class="field">Kata sandi baru<input type="password" id="pw1" autocomplete="new-password" minlength="6"></label><label class="field">Ulangi kata sandi baru<input type="password" id="pw2" autocomplete="new-password"></label><p class="err" id="pwErr" aria-live="polite"></p><div><button class="btn pri">Ganti kata sandi</button></div></form>
      <div class="sw" style="margin-top:18px"><div><b>Keluar dari akun</b><div class="small muted">${esc(EMAIL)}</div></div><button type="button" class="btn line sm" data-logout2>Keluar</button></div></div></div></div>`;
  $('mPage').innerHTML = `<div class="wrap page"><div class="card phead"><span class="av">${avHTML(ME)}</span><div style="flex:1;min-width:200px"><h1 style="font-size:clamp(22px,2.6vw,30px)">${esc(ME.nama)}</h1><p class="muted small" style="margin-top:4px">NIM ${esc(ME.nim)} · ${esc(a.prodi)} · Semester ${ME.semester}</p>${ME.bio ? `<p class="small" style="margin-top:6px">${esc(ME.bio)}</p>` : ''}</div>${tab !== 'edit' ? '<a class="btn line sm" href="#profil-edit">Edit profil</a>' : ''}</div>
    <nav class="ptabs" aria-label="Bagian profil">${TABS.map(([k, t, h]) => `<a href="#${h}" ${k === tab ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>${body}</div>`;
  const root = $('mPage'), pdf = $('pfPdf');
  if (pdf) pdf.addEventListener('click', () => downloadReport(ME, EMAIL, tab === 'laporan' ? lapSem : ME.semester, D.targets, pdf));
  if (tab === 'laporan') $('pfSem').addEventListener('change', e => { lapSem = +e.target.value; pProfil('laporan'); });
  if (tab === 'semester') bindSemester();
  if (tab === 'edit') {
    const setAv = b => { avDraft = {blob: b, url: URL.createObjectURL(b)}; $('pfAv').innerHTML = `<img src="${avDraft.url}" alt="">`; };
    $('pfCam').addEventListener('click', async () => { const b = await openCamera('Foto profil'); if (b) setAv(b); });
    $('pfFile').addEventListener('change', e => { const f = e.target.files[0]; if (f && /^image\//.test(f.type)) setAv(f); });
    const rmb = $('pfRm'); if (rmb) rmb.addEventListener('click', () => { avDraft = {remove: true, url: ''}; $('pfAv').textContent = initials(ME.nama); rmb.remove(); });
    $('pfForm').addEventListener('submit', async e => {
      e.preventDefault(); const er = $('pfErr'), btn = $('pfSave');
      const nama = $('pf_nama').value.trim(), nim = $('pf_nim').value.trim(), ang = +$('pf_ang').value || null, hp = $('pf_hp').value.trim(), bio = $('pf_bio').value.trim();
      if (!nama) { er.textContent = 'Nama wajib diisi.'; $('pf_nama').focus(); return; }
      if (!/^[0-9A-Za-z.\-]{5,20}$/.test(nim)) { er.textContent = 'NIM harus 5–20 karakter tanpa spasi.'; $('pf_nim').focus(); return; }
      if (hp && !/^[0-9+\- ]{6,20}$/.test(hp)) { er.textContent = 'Nomor HP hanya angka, +, atau -.'; $('pf_hp').focus(); return; }
      btn.disabled = true; btn.textContent = 'Menyimpan…';
      try {
        let avatar = ME.avatar_url || '';
        if (avDraft && avDraft.remove) avatar = '';
        if (avDraft && avDraft.blob) {
          const b = await shrink(avDraft.blob, 320, 0.85, true), path = `${ME.id}/avatar-${Date.now()}.jpg`;
          ok(await sb.storage.from('avatar').upload(path, b, {contentType: 'image/jpeg', upsert: true}));
          avatar = sb.storage.from('avatar').getPublicUrl(path).data.publicUrl;
        }
        ok(await sb.rpc('ubah_profil', {p_nama: nama, p_nim: nim, p_angkatan: ang, p_hp: hp, p_bio: bio, p_avatar: avatar}));
        Object.assign(ME, {nama, nim, angkatan: ang, hp, bio, avatar_url: avatar}); avDraft = null;
        $('mAv').innerHTML = avHTML(ME); $('mNama').textContent = ME.nama; $('mNim').textContent = `${ME.nim} · Smt ${ME.semester}`;
        toast('Profil tersimpan.'); go('profil');
      } catch (ex) { er.textContent = friendly(ex); btn.disabled = false; btn.textContent = 'Simpan profil'; }
    });
  }
  if (tab === 'pengaturan') {
    root.querySelectorAll('[name=set_tema]').forEach(r => r.addEventListener('change', () => { SET.tema = r.value; saveSet(); }));
    root.querySelectorAll('[name=set_kam]').forEach(r => r.addEventListener('change', () => { SET.kamera = r.value; saveSet(); toast('Pengaturan kamera disimpan.'); }));
    $('set_gerak').addEventListener('change', e => { SET.gerak = e.target.checked ? 'kurang' : 'normal'; saveSet(); });
    $('set_test').addEventListener('click', () => openCamera('Coba kamera'));
    $('set_notif').addEventListener('change', async e => { if (e.target.checked) await enableNotif(); else { SET.notif = 'mati'; saveSet(); toast('Notifikasi browser dimatikan.'); } pProfil('pengaturan'); });
    $('set_ij').addEventListener('change', e => { SET.ingatJadwal = e.target.checked ? 'aktif' : 'mati'; saveSet(); renderBell(); });
    $('set_it').addEventListener('change', e => { SET.ingatTarget = e.target.checked ? 'aktif' : 'mati'; saveSet(); renderBell(); });
    $('set_ntest').addEventListener('click', async () => { if (SET.notif !== 'aktif' || !window.Notification || Notification.permission !== 'granted') { if (!(await enableNotif())) return; pProfil('pengaturan'); return; } await pushNotif('Tes notifikasi Kognix', 'Notifikasi berfungsi. Selamat belajar!', 'jadwal', 'kognix-tes'); toast('Notifikasi uji dikirim.'); });
    root.querySelector('[data-logout2]').addEventListener('click', logout);
    $('pwForm').addEventListener('submit', async e => {
      e.preventDefault(); const er = $('pwErr'), a1 = $('pw1').value, a2 = $('pw2').value;
      er.className = 'err';
      if (a1.length < 6) { er.textContent = 'Kata sandi minimal 6 karakter.'; return; }
      if (a1 !== a2) { er.textContent = 'Kedua kata sandi belum sama.'; return; }
      try { ok(await sb.auth.updateUser({password: a1})); $('pwForm').reset(); er.className = 'okmsg'; er.textContent = 'Kata sandi berhasil diganti.'; }
      catch (ex) { er.textContent = friendly(ex); }
    });
  }
}
function semesterHTML() {
  const pend = D.req.find(r => r.status === 'menunggu');
  const SP = {menunggu: '<span class="pill wait">Menunggu</span>', disetujui: '<span class="pill ok">Disetujui</span>', ditolak: '<span class="pill bad">Ditolak</span>'};
  return `<div class="card"><h2>Pembaruan semester</h2>
      ${pend ? `<div class="banner" style="margin:12px 0 0"><span>Pengajuan ke semester ${pend.ke} dikirim ${fmtD(pend.created_at)} dan sedang ditinjau.</span><button class="btn line sm" id="cancelReq">Batalkan pengajuan</button></div>`
      : ME.semester >= 14 ? '<p class="muted" style="margin-top:8px">Kamu sudah di semester maksimal.</p>'
      : `<p class="muted small" style="margin-top:6px">Sudah naik semester? Ajukan pembaruan ke <b>semester ${ME.semester + 1}</b> beserta bukti (misalnya KHS atau bukti registrasi). Materi semester baru terbuka setelah disetujui Admin.</p>
        <form id="rqForm" class="stack" novalidate style="margin-top:14px"><div class="fgrid">
          <label class="field">Dari semester<input type="text" value="Semester ${ME.semester}" disabled></label><label class="field">Ke semester<input type="text" value="Semester ${ME.semester + 1}" disabled></label>
          <label class="field full">Laporan / keterangan<textarea id="rq_ket" maxlength="800" placeholder="Contoh: Semester ${ME.semester} selesai, IPS 3,45, seluruh mata kuliah lulus." required></textarea></label>
          <label class="field">Unggah bukti <span class="hint">PDF/JPG/PNG, maks. 5 MB</span><input type="file" id="rq_file" accept="application/pdf,image/jpeg,image/png"></label>
          <label class="field">atau tautan bukti <span class="hint">mis. Google Drive</span><input type="url" id="rq_link" placeholder="https://…"></label></div>
          <p class="err" id="rqErr" aria-live="polite"></p><div><button class="btn pri" id="rqBtn">Kirim pengajuan</button></div></form>`}
      ${D.req.length ? `<h3 style="margin-top:22px">Riwayat pengajuan</h3><div class="scroll" style="margin-top:8px"><table><thead><tr><th>Tanggal</th><th>Perubahan</th><th>Keterangan</th><th>Status</th><th>Catatan Admin</th></tr></thead><tbody>${D.req.map(r => `<tr><td style="white-space:nowrap">${fmtD(r.created_at)}</td><td style="white-space:nowrap">Smt ${r.dari} → ${r.ke}</td><td>${esc(r.keterangan)}</td><td>${SP[r.status]}</td><td>${esc(r.catatan_admin) || '—'}</td></tr>`).join('')}</tbody></table></div>` : ''}</div>`;
}
function bindSemester() {
  const pend = D.req.find(r => r.status === 'menunggu');
  if ($('cancelReq')) armDelete($('mPage'), '#cancelReq', 'Yakin batalkan?', async () => { ok(await sb.from('semester_requests').delete().eq('id', pend.id)); D.req = D.req.filter(r => r.id !== pend.id); toast('Pengajuan dibatalkan.'); pProfil('semester'); });
  const f = $('rqForm');
  if (f) f.addEventListener('submit', async e => {
    e.preventDefault(); const er = $('rqErr'), ket = $('rq_ket').value.trim(), file = $('rq_file').files[0], link = $('rq_link').value.trim();
    if (!ket) { er.textContent = 'Tulis laporan atau keterangan singkat.'; $('rq_ket').focus(); return; }
    if (!file && !link) { er.textContent = 'Lampirkan bukti: unggah file atau tempel tautan.'; return; }
    if (link && !safeUrl(link)) { er.textContent = 'Tautan harus diawali https://'; $('rq_link').focus(); return; }
    if (file && file.size > 5 * 1024 * 1024) { er.textContent = 'File lebih dari 5 MB.'; return; }
    if (file && !/^(application\/pdf|image\/(jpeg|png))$/.test(file.type)) { er.textContent = 'Format bukti harus PDF, JPG, atau PNG.'; return; }
    $('rqBtn').disabled = true; $('rqBtn').textContent = 'Mengirim…';
    try {
      let path = '';
      if (file) { path = `${ME.id}/${Date.now()}-${file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-')}`; ok(await sb.storage.from('bukti').upload(path, file, {contentType: file.type})); }
      D.req.unshift(ok(await sb.from('semester_requests').insert({user_id: ME.id, dari: ME.semester, ke: ME.semester + 1, keterangan: ket, bukti_link: link, bukti_path: path}).select().single()));
      toast('Pengajuan terkirim. Admin akan meninjaunya.'); pProfil('semester');
    } catch (ex) { er.textContent = friendly(ex); $('rqBtn').disabled = false; $('rqBtn').textContent = 'Kirim pengajuan'; }
  });
}

/* ---------- ikon kecil untuk fitur beranda & notifikasi ---------- */
const svgI = d => `<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const IC = {
  bank: svgI('<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/><path d="M9 8h5M9 12h5"/>'),
  uts: svgI('<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h4"/>'),
  uas: svgI('<path d="M12 3l8 4-8 4-8-4z"/><path d="M6 9v5c0 1.7 2.7 3 6 3s6-1.3 6-3V9"/><path d="M20 7v6"/>'),
  jadwal: svgI('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8 14h3"/>'),
  target: svgI('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor"/>'),
  laporan: svgI('<path d="M6 3h9l3 3v15H6z"/><path d="M9 13l2 2 4-4"/>'),
  nilai: svgI('<path d="M5 13l4 4L19 7"/>'),
  semester: svgI('<path d="M4 20h16M6 16V9M10 16V5M14 16v-6M18 16v-9"/>'),
  video: svgI('<rect x="3" y="5" width="13" height="14" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>'),
  ai: svgI('<path d="M4 8h3l2-2.5h4"/><path d="M20 12v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V8"/><circle cx="12" cy="14" r="3.4"/><path d="M18 2.5l.8 1.7 1.7.8-1.7.8L18 7.5l-.8-1.7-1.7-.8 1.7-.8z" fill="currentColor"/>'),
  bell: svgI('<path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9"/><path d="M10 20a2 2 0 0 0 4 0"/>')
};
const KCOL = {ai: '#f97316', bank: '#b3121b', uts: '#ea580c', uas: '#7a0f12', jadwal: '#d97706', target: '#dc2626', laporan: '#5e0b0e', nilai: '#15803d', semester: '#7a0f12', video: '#ea580c'};
const crumb = t => `<nav class="crumb small" aria-label="Lokasi"><a href="#beranda">Beranda</a> / ${t}</nav>`;
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
const LT = 'ABCDE';
const TRY_MAX = 10, TRY_MENIT = 2;
const ptById = id => D.pt.find(p => p.id === id);
const inScope = (p, jenis) => jenis === 'uts' ? p.urutan <= 8 : p.urutan >= 9 && p.urutan <= 16;
const bankOfPt = pid => (D.bank || []).filter(b => b.pertemuan_id === pid);
const bankScope = (mkId, jenis) => (D.bank || []).filter(b => { const p = ptById(b.pertemuan_id); return p && p.mk_id === mkId && (!jenis || inScope(p, jenis)); });
const JEN = {uts: 'UTS', uas: 'UAS'}, CAK = {uts: 'Pertemuan 1–7', uas: 'Pertemuan 8–14'};
const mmss = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const durTxt = s => s >= 60 ? `${Math.floor(s / 60)} mnt ${s % 60} dtk` : `${s} dtk`;
const fmtDT = s => { const d = new Date(s); return `${fmtD(d)}, ${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`; };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const bestOf = (uid, mk, j) => { const xs = (D.tryout || []).filter(t => t.user_id === uid && t.mk_id === mk && t.jenis === j).map(t => +t.skor); return xs.length ? Math.max(...xs) : null; };
const fmtSkor = v => v == null ? '—' : (Math.round(+v * 10) / 10).toLocaleString('id-ID');

/* ---------- bank soal: latihan pilihan ganda dengan pembahasan ---------- */
const latKey = () => 'kognix-latihan-' + ME.id;
const latGet = () => { try { return JSON.parse(localStorage.getItem(latKey())) || {}; } catch (e) { return {}; } };
const latSet = v => { try { localStorage.setItem(latKey(), JSON.stringify(v)); } catch (e) {} };
const BK = {mk: '', cak: '', pt: '', tk: '', st: '', q: ''};
const bankMks = () => D.mk.filter(m => m.prodi_id === ME.prodi_id && m.semester <= ME.semester).sort((a, b) => b.semester - a.semester || a.urutan - b.urutan || a.kode.localeCompare(b.kode));
function bqHTML(b, n, L) {
  const p = ptById(b.pertemuan_id), m = mkById(p.mk_id), r = L[b.id];
  return `<article class="bq" data-bq="${b.id}" data-n="${n}"><div class="meta"><span class="pill">${esc(m.kode)}</span><span>${esc(labelL(p))} · ${esc(ptTitle(p))}</span><span class="pill ${b.tingkat === 'sulit' ? 'bad' : b.tingkat === 'mudah' ? 'ok' : 'wait'}">${cap(b.tingkat)}</span>${r ? (r.benar ? '<span class="pill right">Benar</span>' : '<span class="pill bad">Belum tepat</span>') : ''}</div>
    <p class="qtext"><b>${n}.</b> ${esc(b.pertanyaan)}</p>
    <div class="choice ${r ? 'locked' : ''}" role="radiogroup" aria-label="Pilihan jawaban soal ${n}">${b.opsi.map((o, i) => `<label class="${r ? (i === r.kunci ? 'right' : i === r.pilihan ? 'wrong' : '') : ''}"><input type="radio" name="bq${b.id}" value="${i}" ${r && i === r.pilihan ? 'checked' : ''} ${r ? 'disabled' : ''}><span class="lt">${LT[i]}</span><span>${esc(o)}</span></label>`).join('')}</div>
    ${r ? `<div class="bahas"><b>${r.benar ? 'Jawabanmu benar.' : `Jawabanmu ${r.pilihan != null ? LT[r.pilihan] : '—'}, kunci ${LT[r.kunci]}.`}</b> ${esc(r.pembahasan || 'Belum ada pembahasan dari Admin.')}</div><div><button type="button" class="btn line sm" data-bqre="${b.id}">Coba lagi</button></div>`
      : `<p class="err" data-bqerr="${b.id}"></p><div><button type="button" class="btn pri sm" data-bqcek="${b.id}">Cek jawaban</button></div>`}</article>`;
}
function pBank(mkParam, ptParam) {
  if (mkParam) { BK.mk = String(mkParam); BK.pt = ptParam ? String(ptParam) : ''; BK.cak = ''; }
  const mks = bankMks(), L = latGet();
  if (BK.mk && !mks.some(m => m.id === +BK.mk)) BK.mk = '';
  const base = (D.bank || []).filter(b => { const p = ptById(b.pertemuan_id); return p && mks.some(m => m.id === p.mk_id); });
  const list = base.filter(b => { const p = ptById(b.pertemuan_id), r = L[b.id];
    return (!BK.mk || p.mk_id === +BK.mk) && (!BK.cak || inScope(p, BK.cak)) && (!BK.pt || p.id === +BK.pt) && (!BK.tk || b.tingkat === BK.tk)
      && (!BK.st || (BK.st === 'belum' ? !r : BK.st === 'benar' ? r && r.benar : r && !r.benar)) && (!BK.q || (b.pertanyaan + ' ' + ptTitle(p)).toLowerCase().includes(BK.q.toLowerCase())); })
    .sort((a, b) => { const pa = ptById(a.pertemuan_id), pb = ptById(b.pertemuan_id), ma = mkById(pa.mk_id), mb = mkById(pb.mk_id); return mb.semester - ma.semester || ma.urutan - mb.urutan || pa.urutan - pb.urutan || a.id - b.id; });
  const done = base.filter(b => L[b.id]), right = done.filter(b => L[b.id].benar);
  const pts = BK.mk ? ptOf(+BK.mk).filter(p => bankOfPt(p.id).length) : [];
  const sel = (id, lab, opts, v) => `<label>${lab}<select id="${id}">${opts.map(([k, t]) => `<option value="${k}" ${String(v) === String(k) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  $('mPage').innerHTML = `<div class="wrap page">${crumb('Bank soal')}
    <div class="sechead" style="margin-top:8px"><div><h1>Bank soal</h1><p class="muted" style="margin-top:6px">Latihan pilihan ganda per pertemuan, lengkap dengan pembahasan. Soal yang sama dipakai untuk <a href="#tryout">tryout UTS dan UAS</a>.</p></div></div>
    <div class="stats" id="bkStats" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr));margin:0 0 16px">${bkStats(base, L)}</div>
    <div class="afil bfil">${sel('bkMk', 'Mata kuliah', [['', 'Semua mata kuliah'], ...mks.map(m => [m.id, `${m.kode} · ${m.nama}${m.semester !== ME.semester ? ` (smt ${m.semester})` : ''}`])], BK.mk)}
      ${sel('bkCak', 'Cakupan', [['', 'Semua'], ['uts', 'UTS · pertemuan 1–7'], ['uas', 'UAS · pertemuan 8–14']], BK.cak)}
      ${BK.mk ? sel('bkPt', 'Pertemuan', [['', 'Semua pertemuan'], ...pts.map(p => [p.id, `${labelL(p)} · ${ptTitle(p)}`])], BK.pt) : ''}
      ${sel('bkTk', 'Tingkat', [['', 'Semua'], ['mudah', 'Mudah'], ['sedang', 'Sedang'], ['sulit', 'Sulit']], BK.tk)}
      ${sel('bkSt', 'Status', [['', 'Semua'], ['belum', 'Belum dicoba'], ['salah', 'Belum tepat'], ['benar', 'Sudah benar']], BK.st)}
      <label class="grow">Cari<input type="search" id="bkQ" value="${esc(BK.q)}" placeholder="Kata kunci soal atau topik"></label></div>
    <div class="sechead"><span class="small muted">${list.length} soal ditampilkan</span>${done.length ? '<button type="button" class="btn ghost sm" id="bkReset">Ulangi semua latihan</button>' : ''}</div>
    ${list.length ? `<div class="bqlist">${list.map((b, i) => bqHTML(b, i + 1, L)).join('')}</div>` : `<div class="empty">${base.length ? 'Tidak ada soal untuk filter ini.' : 'Bank soal untuk prodi dan semester kamu belum diisi Admin.'}</div>`}</div>`;
  const root = $('mPage').firstElementChild;
  [['bkMk', 'mk'], ['bkCak', 'cak'], ['bkPt', 'pt'], ['bkTk', 'tk'], ['bkSt', 'st']].forEach(([id, k]) => { const e = $(id); if (e) e.addEventListener('change', () => { BK[k] = e.value; if (k === 'mk') BK.pt = ''; pBank(); }); });
  let qt; $('bkQ').addEventListener('input', e => { clearTimeout(qt); qt = setTimeout(() => { BK.q = e.target.value; pBank(); const q = $('bkQ'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }, 250); });
  if ($('bkReset')) armDelete(root, '#bkReset', 'Yakin? Klik lagi', async () => { latSet({}); toast('Progres latihan direset.'); pBank(); });
  const redraw = id => { const card = root.querySelector(`[data-bq="${id}"]`), b = D.bank.find(x => x.id === id), L2 = latGet(); card.outerHTML = bqHTML(b, +card.dataset.n, L2); $('bkStats').innerHTML = bkStats(base, L2); };
  root.addEventListener('click', async e => {
    const c = e.target.closest('[data-bqcek]'), re = e.target.closest('[data-bqre]');
    if (c) {
      const id = +c.dataset.bqcek, pick = root.querySelector(`[name="bq${id}"]:checked`), er = root.querySelector(`[data-bqerr="${id}"]`);
      if (!pick) { er.textContent = 'Pilih salah satu jawaban dulu.'; return; }
      c.disabled = true; c.textContent = 'Memeriksa…';
      try {
        const r = ok(await sb.rpc('cek_soal', {p_id: id, p_pilihan: +pick.value})), L2 = latGet();
        L2[id] = {pilihan: +pick.value, benar: !!r.benar, kunci: +r.kunci, pembahasan: r.pembahasan || ''}; latSet(L2); redraw(id);
        const card = root.querySelector(`[data-bq="${id}"] .bahas`); if (card) card.setAttribute('tabindex', '-1'), card.focus({preventScroll: true});
      } catch (ex) { er.textContent = friendly(ex); c.disabled = false; c.textContent = 'Cek jawaban'; }
    }
    if (re) { const id = +re.dataset.bqre, L2 = latGet(); delete L2[id]; latSet(L2); redraw(id); }
  });
}
function bkStats(base, L) {
  const done = base.filter(b => L[b.id]), right = done.filter(b => L[b.id].benar);
  return `<div><b>${base.length}</b><span>soal tersedia</span></div><div><b>${done.length}</b><span>sudah dicoba</span></div><div><b>${right.length}</b><span>dijawab benar</span></div><div><b>${done.length ? Math.round(right.length / done.length * 100) : 0}%</b><span>ketepatan</span></div>`;
}
const bankLink = cur => { const n = bankOfPt(cur.id).length; return n ? `<div class="banner" style="margin:16px 0 0"><span>${n} soal pilihan ganda untuk ${esc(labelL(cur))} ada di bank soal.</span><a class="btn line sm" href="#banksoal-${cur.mk_id}-${cur.id}">Latihan sekarang</a></div>` : ''; };

/* ---------- tryout UTS & UAS (waktu dibatasi, dinilai di server) ---------- */
let TJ = 'uts', EX = null;
function pTryout(j) {
  if (j) TJ = j;
  const mks = curMk(), mine = (D.tryout || []).filter(t => t.user_id === ME.id);
  const hist = mine.filter(t => t.jenis === TJ);
  $('mPage').innerHTML = `<div class="wrap page">${crumb('Tryout UTS & UAS')}
    <div class="sechead" style="margin-top:8px"><div><h1>Tryout ${JEN[TJ]}</h1><p class="muted" style="margin-top:6px">Simulasi ujian dengan waktu terbatas: ${TRY_MAX} soal acak dari bank soal (${CAK[TJ].toLowerCase()}), ${TRY_MENIT} menit per soal. Nilai dan pembahasan muncul setelah jawaban dikumpulkan.</p></div>
      <div class="seg" role="group" aria-label="Jenis tryout">${['uts', 'uas'].map(k => `<button type="button" data-tj="${k}" aria-pressed="${k === TJ}">Tryout ${JEN[k]}</button>`).join('')}</div></div>
    ${EX ? `<div class="banner"><span>Tryout ${JEN[EX.jenis]} ${esc(mkById(EX.mk).nama)} sedang berjalan · sisa <b data-left>${mmss(Math.max(0, Math.ceil((EX.end - Date.now()) / 1000)))}</b></span><a class="btn acc sm" href="#ujian-${EX.mk}-${EX.jenis}">Lanjutkan</a></div>` : ''}
    ${mks.length ? `<div class="tgrid">${mks.map(m => { const n = bankScope(m.id, TJ).length, q = Math.min(n, TRY_MAX), at = mine.filter(t => t.mk_id === m.id && t.jenis === TJ), best = bestOf(ME.id, m.id, TJ);
      return `<article class="card tocard"><div class="hd">${ico(m)}<div><div class="kd">${esc(m.kode)} · ${CAK[TJ]}</div><h3>${esc(m.nama)}</h3></div></div>
        <div class="stats" style="grid-template-columns:repeat(3,minmax(0,1fr));margin:0"><div><b>${n}</b><span>soal di bank</span></div><div><b>${at.length}</b><span>percobaan</span></div><div><b>${fmtSkor(best)}</b><span>nilai terbaik</span></div></div>
        ${n ? `<p class="small muted">${q} soal · ${q * TRY_MENIT} menit</p><a class="btn pri" href="#ujian-${m.id}-${TJ}">${at.length ? 'Coba lagi' : 'Mulai tryout'}</a>` : '<p class="small muted">Belum ada soal untuk cakupan ini. Admin akan menambahkannya.</p>'}</article>`; }).join('')}</div>`
      : '<div class="empty">Belum ada mata kuliah di semester ini.</div>'}
    <h2 style="margin:28px 0 12px">Riwayat tryout ${JEN[TJ]}</h2>
    ${hist.length ? `<div class="tbl"><table><thead><tr><th>Waktu</th><th>Mata kuliah</th><th>Nilai</th><th>Benar</th><th>Durasi</th><th></th></tr></thead><tbody>${hist.map(t => { const m = mkById(t.mk_id); return `<tr><td style="white-space:nowrap">${fmtDT(t.created_at)}</td><td>${m ? esc(m.nama) : '—'}</td><td><b>${fmtSkor(t.skor)}</b></td><td>${t.benar}/${t.total}</td><td>${durTxt(t.durasi_detik)}</td><td class="acts"><a class="ab" href="#hasil-${t.id}">Pembahasan</a></td></tr>`; }).join('')}</tbody></table></div>` : '<div class="empty">Belum ada tryout yang dikerjakan.</div>'}</div>`;
  $('mPage').querySelectorAll('[data-tj]').forEach(b => b.addEventListener('click', () => go('tryout-' + b.dataset.tj)));
}
function pUjian(mkId, jenis) {
  const m = mkById(mkId);
  if (!m || !bankMks().some(x => x.id === mkId)) { $('mPage').innerHTML = `<div class="wrap page"><div class="empty">Mata kuliah tidak ditemukan. <a href="#tryout">Kembali ke tryout</a></div></div>`; return; }
  if (EX && (EX.mk !== mkId || EX.jenis !== jenis)) {
    $('mPage').innerHTML = `<div class="wrap page">${crumb('<a href="#tryout">Tryout</a> / ' + esc(m.nama))}<div class="card" style="max-width:640px;margin-top:12px"><h2>Masih ada tryout yang berjalan</h2><p class="muted" style="margin-top:8px">Selesaikan dulu tryout ${JEN[EX.jenis]} ${esc(mkById(EX.mk).nama)} sebelum memulai yang baru.</p><a class="btn pri" style="margin-top:14px" href="#ujian-${EX.mk}-${EX.jenis}">Lanjutkan tryout</a></div></div>`; return;
  }
  if (!EX) {
    const n = Math.min(bankScope(mkId, jenis).length, TRY_MAX);
    $('mPage').innerHTML = `<div class="wrap page">${crumb('<a href="#tryout-' + jenis + '">Tryout ' + JEN[jenis] + '</a> / ' + esc(m.nama))}
      <div class="card" style="max-width:720px;margin-top:12px"><span class="pill">${esc(m.kode)} · ${CAK[jenis]}</span><h1 style="margin-top:10px">Tryout ${JEN[jenis]} ${esc(m.nama)}</h1>
      ${n ? `<div class="stats" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div><b>${n}</b><span>soal acak</span></div><div><b>${n * TRY_MENIT} menit</b><span>batas waktu</span></div><div><b>${fmtSkor(bestOf(ME.id, mkId, jenis))}</b><span>nilai terbaikmu</span></div></div>
        <ul class="small" style="margin:14px 0 0;padding-left:18px;display:grid;gap:4px"><li>Soal diambil acak dari bank soal ${CAK[jenis].toLowerCase()}.</li><li>Kamu bisa berpindah soal dan menandai soal yang masih ragu-ragu.</li><li>Saat waktu habis, jawaban dikumpulkan otomatis. Soal kosong dihitung salah.</li><li>Nilai dan pembahasan tampil setelah dikumpulkan, dan tersimpan di riwayat.</li></ul>
        <div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap"><button class="btn acc" id="exStart">Mulai sekarang</button><a class="btn line" href="#tryout-${jenis}">Kembali</a></div>`
        : `<p class="muted" style="margin-top:10px">Belum ada soal untuk cakupan ini.</p><a class="btn line" style="margin-top:14px" href="#tryout-${jenis}">Kembali</a>`}</div></div>`;
    if ($('exStart')) $('exStart').addEventListener('click', () => {
      const ids = shuffle(bankScope(mkId, jenis).map(b => b.id)).slice(0, TRY_MAX), t = Date.now();
      EX = {mk: mkId, jenis, ids, ans: {}, flag: {}, cur: 0, start: t, end: t + ids.length * TRY_MENIT * 60000, sending: false, confirm: false};
      pUjian(mkId, jenis); window.scrollTo(0, 0);
    });
    return;
  }
  const n = EX.ids.length, i = EX.cur, b = D.bank.find(x => x.id === EX.ids[i]), p = ptById(b.pertemuan_id), answered = EX.ids.filter(id => EX.ans[id] != null).length;
  const kosong = n - answered, ragu = EX.ids.filter(id => EX.flag[id]).length;
  $('mPage').innerHTML = `<div class="wrap page"><div class="tbar"><div style="min-width:0"><b>Tryout ${JEN[EX.jenis]} · ${esc(m.nama)}</b><div class="tiny muted"><span id="exCount">${answered}</span>/${n} terjawab</div></div>
      <div class="timer" id="exTimer" role="timer" aria-label="Sisa waktu">${mmss(Math.max(0, Math.ceil((EX.end - Date.now()) / 1000)))}</div><button type="button" class="btn acc sm" id="exSubmit">Kumpulkan</button></div>
    ${EX.confirm ? `<div class="banner" role="alertdialog" aria-labelledby="exCf"><span id="exCf">${kosong ? `Masih ada <b>${kosong}</b> soal kosong` : 'Semua soal sudah dijawab'}${ragu ? ` dan ${ragu} ditandai ragu-ragu` : ''}. Kumpulkan sekarang?</span><span style="display:flex;gap:8px"><button type="button" class="btn line sm" id="exNo">Periksa lagi</button><button type="button" class="btn pri sm" id="exYes">Ya, kumpulkan</button></span></div>` : ''}
    <div class="exam"><section class="card exq"><div class="meta small muted">Soal ${i + 1} dari ${n} · ${esc(labelL(p))} · ${esc(ptTitle(p))}</div>
      <p class="qtext" style="font-size:17px">${esc(b.pertanyaan)}</p>
      <div class="choice" role="radiogroup" aria-label="Pilihan jawaban">${b.opsi.map((o, k) => `<label><input type="radio" name="exo" value="${k}" ${EX.ans[b.id] === k ? 'checked' : ''}><span class="lt">${LT[k]}</span><span>${esc(o)}</span></label>`).join('')}</div>
      <div class="exnav"><button type="button" class="btn line sm" id="exPrev" ${i === 0 ? 'disabled' : ''}>← Sebelumnya</button><button type="button" class="btn ghost sm" id="exFlag" aria-pressed="${!!EX.flag[b.id]}">${EX.flag[b.id] ? 'Batal ragu-ragu' : 'Tandai ragu-ragu'}</button>${EX.ans[b.id] != null ? '<button type="button" class="btn ghost sm" id="exClear">Kosongkan</button>' : ''}<span style="flex:1"></span>${i < n - 1 ? '<button type="button" class="btn pri sm" id="exNext">Berikutnya →</button>' : '<button type="button" class="btn acc sm" id="exEnd">Selesai</button>'}</div></section>
    <aside class="card"><h3>Nomor soal</h3><div class="qnav" style="margin-top:10px">${EX.ids.map((id, k) => `<button type="button" data-go="${k}" class="${EX.flag[id] ? 'flag' : EX.ans[id] != null ? 'ans' : ''}" ${k === i ? 'aria-current="true"' : ''} aria-label="Soal ${k + 1}${EX.ans[id] != null ? ', terjawab' : ''}${EX.flag[id] ? ', ragu-ragu' : ''}">${k + 1}</button>`).join('')}</div>
      <div class="legend tiny" style="margin-top:12px"><span><i style="background:var(--brand)"></i>Terjawab</span><span><i style="background:var(--doing)"></i>Ragu-ragu</span><span><i></i>Kosong</span></div>
      <p class="tiny muted" style="margin-top:10px">Jika waktu habis, jawaban dikumpulkan otomatis.</p></aside></div></div>`;
  const re = () => pUjian(mkId, jenis);
  $('mPage').querySelectorAll('[name=exo]').forEach(r => r.addEventListener('change', () => {
    EX.ans[b.id] = +r.value;
    const nav = $('mPage').querySelector(`[data-go="${i}"]`); if (nav && !EX.flag[b.id]) nav.className = 'ans';
    $('exCount').textContent = EX.ids.filter(id => EX.ans[id] != null).length;
    if (!$('exClear')) { const c = document.createElement('button'); c.type = 'button'; c.className = 'btn ghost sm'; c.id = 'exClear'; c.textContent = 'Kosongkan'; c.addEventListener('click', () => { delete EX.ans[b.id]; re(); }); $('exFlag').after(c); }
  }));
  $('mPage').querySelectorAll('[data-go]').forEach(x => x.addEventListener('click', () => { EX.cur = +x.dataset.go; re(); }));
  if ($('exPrev')) $('exPrev').addEventListener('click', () => { EX.cur--; re(); });
  if ($('exNext')) $('exNext').addEventListener('click', () => { EX.cur++; re(); });
  $('exFlag').addEventListener('click', () => { EX.flag[b.id] = !EX.flag[b.id]; re(); });
  if ($('exClear')) $('exClear').addEventListener('click', () => { delete EX.ans[b.id]; re(); });
  [$('exSubmit'), $('exEnd')].forEach(x => x && x.addEventListener('click', () => { EX.confirm = true; re(); window.scrollTo(0, 0); }));
  if ($('exNo')) $('exNo').addEventListener('click', () => { EX.confirm = false; re(); });
  if ($('exYes')) $('exYes').addEventListener('click', e => { e.target.disabled = true; e.target.textContent = 'Mengirim…'; submitExam(false); });
}
async function submitExam(auto) {
  if (!EX || EX.sending) return; EX.sending = true;
  const ans = {}; EX.ids.forEach(id => { ans[id] = EX.ans[id] != null ? EX.ans[id] : null; });
  try {
    const r = ok(await sb.rpc('kirim_tryout', {p_mk: EX.mk, p_jenis: EX.jenis, p_jawaban: ans, p_durasi: Math.round((Math.min(Date.now(), EX.end) - EX.start) / 1000)}));
    D.tryout = [r].concat(D.tryout || []); EX = null;
    toast(auto ? 'Waktu habis. Jawaban dikumpulkan otomatis.' : 'Jawaban terkumpul.'); go('hasil-' + r.id);
  } catch (ex) { EX.sending = false; toast(friendly(ex)); const y = $('exYes'); if (y) { y.disabled = false; y.textContent = 'Ya, kumpulkan'; } }
}
let hsSalah = false;
function pHasil(id) {
  const t = (D.tryout || []).find(x => x.id === id);
  if (!t) { $('mPage').innerHTML = '<div class="wrap page"><div class="empty">Hasil tryout tidak ditemukan. <a href="#tryout">Kembali ke tryout</a></div></div>'; return; }
  const m = mkById(t.mk_id), sk = Math.round(+t.skor), urut = r => { const b = (D.bank || []).find(x => x.id === r.id), p = b && ptById(b.pertemuan_id); return p ? p.urutan : 99; };
  const rAll = (t.rincian || []).slice().sort((a, b) => urut(a) - urut(b) || a.id - b.id), rows = rAll.filter(r => !hsSalah || !r.benar);
  const msg = sk >= 85 ? 'Luar biasa! Kamu siap menghadapi ujian.' : sk >= 70 ? 'Bagus! Perkuat sedikit lagi topik yang masih salah.' : sk >= 50 ? 'Lumayan. Pelajari pembahasan lalu coba lagi.' : 'Jangan menyerah. Ulangi materinya, lalu coba lagi.';
  $('mPage').innerHTML = `<div class="wrap page">${crumb('<a href="#tryout-' + t.jenis + '">Tryout ' + JEN[t.jenis] + '</a> / Hasil')}
    <div class="card hres" style="margin-top:12px"><div class="ring big" style="--p:${sk}"><b>${fmtSkor(t.skor)}</b></div>
      <div style="flex:1;min-width:220px"><span class="pill">${m ? esc(m.kode) : ''} · Tryout ${JEN[t.jenis]}</span><h1 style="margin-top:8px;font-size:clamp(22px,2.8vw,30px)">${m ? esc(m.nama) : 'Mata kuliah'}</h1><p class="muted" style="margin-top:6px">${msg}</p>
        <div class="chips" style="margin-top:10px"><span class="chip">${t.benar} benar dari ${t.total} soal</span><span class="chip">Durasi ${durTxt(t.durasi_detik)}</span><span class="chip">${fmtDT(t.created_at)}</span></div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><a class="btn acc" href="#ujian-${t.mk_id}-${t.jenis}">Ulangi tryout</a><a class="btn line" href="#banksoal-${t.mk_id}">Latihan bank soal</a><a class="btn ghost" href="#tryout-${t.jenis}">Daftar tryout</a></div></div></div>
    <div class="sechead" style="margin-top:24px"><h2>Pembahasan</h2><label class="sw" style="border:0;padding:0;gap:10px"><span class="small">Hanya yang salah</span><span class="toggle"><input type="checkbox" id="hsSalah" ${hsSalah ? 'checked' : ''} aria-label="Tampilkan hanya soal yang salah"><span></span></span></label></div>
    ${rows.length ? `<div class="bqlist">${rows.map(r => { const b = (D.bank || []).find(x => x.id === r.id), n = rAll.indexOf(r) + 1;
      if (!b) return `<article class="bq"><p class="qtext"><b>${n}.</b> <span class="muted">Soal ini sudah dihapus Admin.</span></p></article>`;
      const p = ptById(b.pertemuan_id);
      return `<article class="bq"><div class="meta">${p ? `<span>${esc(labelL(p))} · ${esc(ptTitle(p))}</span>` : ''}${r.benar ? '<span class="pill right">Benar</span>' : r.pilihan == null ? '<span class="pill wait">Kosong</span>' : '<span class="pill bad">Salah</span>'}</div>
        <p class="qtext"><b>${n}.</b> ${esc(b.pertanyaan)}</p><div class="choice locked">${b.opsi.map((o, k) => `<label class="${k === r.kunci ? 'right' : k === r.pilihan ? 'wrong' : ''}"><span class="lt">${LT[k]}</span><span>${esc(o)}</span>${k === r.pilihan ? '<span class="tiny muted" style="margin-left:auto">jawabanmu</span>' : ''}</label>`).join('')}</div>
        <div class="bahas"><b>Kunci ${r.kunci != null ? LT[r.kunci] : '—'}.</b> ${esc(r.pembahasan || 'Belum ada pembahasan.')}</div></article>`; }).join('')}</div>` : '<div class="empty">Semua jawaban benar. Mantap!</div>'}</div>`;
  $('hsSalah').addEventListener('change', e => { hsSalah = e.target.checked; pHasil(id); });
}

/* ---------- jadwal belajar ---------- */
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], HR = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const URUT_HARI = [1, 2, 3, 4, 5, 6, 0];
const normJ = j => ({...j, mulai: String(j.mulai || '').slice(0, 5), selesai: String(j.selesai || '').slice(0, 5), hari: (j.hari || []).map(Number), mk_id: j.mk_id ?? null});
const occOn = d => (D.jadwal || []).filter(j => j.tanggal ? j.tanggal === isoLocal(d) : j.hari.includes(d.getDay())).sort((a, b) => a.mulai.localeCompare(b.mulai));
const atTime = (d, hm) => { const [h, m] = hm.split(':').map(Number); return new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m); };
const jamTxt = hm => hm.replace(':', '.');
const polaTxt = j => j.tanggal ? fmtD(j.tanggal) : j.hari.length === 7 ? 'Setiap hari' : 'Setiap ' + URUT_HARI.filter(h => j.hari.includes(h)).map(h => HARI[h]).join(', ');
const ingatTxt = n => n === 0 ? 'Saat mulai' : n >= 1440 ? `${n / 1440} hari sebelum` : n >= 60 ? `${n / 60} jam sebelum` : `${n} menit sebelum`;
function nextSessions(n = 5, days = 14) {
  const out = [], t = todayD(), now = new Date();
  for (let i = 0; i < days && out.length < n; i++) { const d = new Date(t); d.setDate(t.getDate() + i); occOn(d).forEach(j => { const s = atTime(d, j.mulai), e = atTime(d, j.selesai); if (e > now) out.push({j, d, s, e}); }); }
  return out.slice(0, n);
}
const relDay = d => { const k = Math.round((d - todayD()) / 864e5); return k === 0 ? 'Hari ini' : k === 1 ? 'Besok' : `${HARI[d.getDay()]}, ${fmtD(d)}`; };
const jColor = j => j.mk_id && mkById(j.mk_id) ? mkColor(mkById(j.mk_id)) : '#d97706';
let JW = 0;
function notifState() {
  if (!('Notification' in window)) return {cls: 'wait', txt: 'Browser ini tidak mendukung notifikasi. Pengingat tetap muncul di ikon lonceng saat Kognix dibuka.', btn: false};
  if (Notification.permission === 'denied') return {cls: 'bad', txt: 'Notifikasi diblokir browser. Izinkan dari ikon gembok di bilah alamat, lalu muat ulang halaman.', btn: false};
  if (Notification.permission === 'granted' && SET.notif === 'aktif') return {cls: 'ok', txt: 'Notifikasi browser aktif. Pengingat muncul selama Kognix terbuka (boleh di tab lain).', btn: false};
  return {cls: 'wait', txt: 'Notifikasi browser belum aktif. Pengingat hanya muncul di ikon lonceng.', btn: true};
}
function pJadwal() {
  const t0 = todayD(), mon = new Date(t0); mon.setDate(t0.getDate() - ((t0.getDay() + 6) % 7) + JW * 7);
  const days = [...Array(7)].map((_, k) => { const d = new Date(mon); d.setDate(mon.getDate() + k); return d; });
  const now = new Date(), nx = nextSessions(4), ns = notifState();
  const sun = days[6], rng = mon.getMonth() === sun.getMonth() ? `${mon.getDate()}–${sun.getDate()} ${BULAN[sun.getMonth()]} ${sun.getFullYear()}` : `${mon.getDate()} ${BULAN[mon.getMonth()]} – ${fmtD(sun)}`;
  $('mPage').innerHTML = `<div class="wrap page">${crumb('Jadwal belajar')}
    <div class="sechead" style="margin-top:8px"><div><h1>Jadwal belajar</h1><p class="muted" style="margin-top:6px">Atur waktu belajar rutin atau sekali jalan, lalu dapatkan pengingat sebelum mulai.</p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn line sm" id="jdIcs">Tambahkan ke kalender HP (.ics)</button><button type="button" class="btn pri sm" id="jdAdd">+ Tambah jadwal</button></div></div>
    <div class="nstat ${ns.cls}"><span>${IC.bell}</span><p class="small">${ns.txt}</p>${ns.btn ? '<button type="button" class="btn acc sm" id="jdNotif">Aktifkan notifikasi</button>' : '<a class="small" href="#pengaturan">Atur notifikasi</a>'}</div>
    <div class="weekbar"><button type="button" class="btn line sm" id="jdPrev" aria-label="Minggu sebelumnya">‹</button><b>${rng}</b><button type="button" class="btn line sm" id="jdNext" aria-label="Minggu berikutnya">›</button>${JW ? '<button type="button" class="btn ghost sm" id="jdNow">Minggu ini</button>' : ''}</div>
    <div class="week">${days.map(d => { const isT = isoLocal(d) === isoLocal(t0), oc = occOn(d);
      return `<section class="day ${isT ? 'today' : ''}" aria-label="${HARI[d.getDay()]} ${fmtD(d)}"><h3><span>${HR[d.getDay()]}</span><span>${d.getDate()} ${BULAN[d.getMonth()]}</span></h3>
        ${oc.map(j => { const m = j.mk_id && mkById(j.mk_id), past = atTime(d, j.selesai) < now; return `<button type="button" class="sess ${past ? 'past' : ''}" style="--c:${jColor(j)}" data-jed="${j.id}"><span class="tiny">${jamTxt(j.mulai)}–${jamTxt(j.selesai)}</span><b>${esc(j.judul)}</b>${m ? `<span class="tiny muted">${esc(m.kode)}</span>` : ''}</button>`; }).join('')}
        <button type="button" class="dadd" data-jday="${isoLocal(d)}" aria-label="Tambah jadwal ${HARI[d.getDay()]} ${fmtD(d)}">+</button></section>`; }).join('')}</div>
    <div class="grid-dash" style="margin-top:24px"><div><h2 style="margin-bottom:12px">Semua jadwal</h2>
      ${D.jadwal.length ? `<div class="tbl"><table><thead><tr><th>Kegiatan</th><th>Waktu</th><th>Jam</th><th>Pengingat</th><th></th></tr></thead><tbody>${D.jadwal.slice().sort((a, b) => (a.tanggal ? 1 : 0) - (b.tanggal ? 1 : 0) || a.mulai.localeCompare(b.mulai)).map(j => { const m = j.mk_id && mkById(j.mk_id); return `<tr><td><b>${esc(j.judul)}</b>${m ? `<div class="tiny muted">${esc(m.kode)} · ${esc(m.nama)}</div>` : ''}</td><td>${esc(polaTxt(j))}</td><td style="white-space:nowrap">${jamTxt(j.mulai)}–${jamTxt(j.selesai)}</td><td class="small">${ingatTxt(j.pengingat)}</td><td class="acts"><button class="ab" data-jed="${j.id}">Ubah</button><button class="ab dang" data-jdel="${j.id}">Hapus</button></td></tr>`; }).join('')}</tbody></table></div>`
        : '<div class="empty">Belum ada jadwal. Mulai dengan menambahkan jadwal belajar mingguan.</div>'}</div>
      <aside class="side"><div class="card"><h3>Sesi berikutnya</h3>${nx.length ? `<div class="tlist" style="margin-top:10px">${nx.map(x => `<div class="titem" style="border-left:4px solid ${jColor(x.j)};padding-left:10px"><b class="small">${esc(x.j.judul)}</b><span class="tiny muted">${relDay(x.d)} · ${jamTxt(x.j.mulai)}–${jamTxt(x.j.selesai)}${x.s <= now ? ' · sedang berlangsung' : ''}</span></div>`).join('')}</div>` : '<p class="small muted" style="margin-top:8px">Tidak ada sesi dalam dua minggu ke depan.</p>'}</div>
        <div class="card"><h3>Tips</h3><p class="small muted" style="margin-top:6px">Pengingat browser hanya muncul saat Kognix terbuka. Agar tetap diingatkan ketika browser ditutup, unduh file .ics lalu buka di Google Calendar atau aplikasi kalender HP.</p></div></aside></div></div>`;
  const root = $('mPage');
  $('jdAdd').addEventListener('click', () => jadwalForm(null));
  $('jdIcs').addEventListener('click', downloadIcs);
  if ($('jdNotif')) $('jdNotif').addEventListener('click', async () => { await enableNotif(); pJadwal(); });
  $('jdPrev').addEventListener('click', () => { JW--; pJadwal(); }); $('jdNext').addEventListener('click', () => { JW++; pJadwal(); });
  if ($('jdNow')) $('jdNow').addEventListener('click', () => { JW = 0; pJadwal(); });
  root.querySelectorAll('[data-jed]').forEach(b => b.addEventListener('click', () => jadwalForm(+b.dataset.jed)));
  root.querySelectorAll('[data-jday]').forEach(b => b.addEventListener('click', () => jadwalForm(null, b.dataset.jday)));
  armDelete(root, '[data-jdel]', 'Yakin?', async b => { ok(await sb.from('jadwal').delete().eq('id', +b.dataset.jdel)); D.jadwal = D.jadwal.filter(x => x.id !== +b.dataset.jdel); toast('Jadwal dihapus.'); pJadwal(); renderBell(); });
}
function jadwalForm(id, preDate) {
  const j = id ? D.jadwal.find(x => x.id === id) : {judul: '', mk_id: null, hari: preDate ? [] : [todayD().getDay()], tanggal: preDate || null, mulai: '19:00', selesai: '20:30', pengingat: 10, catatan: ''};
  const mode = j.tanggal ? 'sekali' : 'mingguan';
  openDrawer(id ? 'Ubah jadwal belajar' : 'Tambah jadwal belajar', `
    <label class="field">Kegiatan<input type="text" id="jd_j" maxlength="80" value="${esc(j.judul)}" placeholder="Contoh: Latihan soal Sinyal dan Sistem"></label>
    <label class="field">Mata kuliah <span class="hint">opsional</span><select id="jd_mk"><option value="">Umum (tanpa mata kuliah)</option>${curMk().map(m => `<option value="${m.id}" ${m.id === j.mk_id ? 'selected' : ''}>${esc(m.kode)} · ${esc(m.nama)}</option>`).join('')}</select></label>
    <fieldset class="field" style="border:0;padding:0;margin:0"><legend>Pengulangan</legend><div class="radios"><label><input type="radio" name="jd_pola" value="mingguan" ${mode === 'mingguan' ? 'checked' : ''}>Setiap minggu</label><label><input type="radio" name="jd_pola" value="sekali" ${mode === 'sekali' ? 'checked' : ''}>Sekali saja</label></div></fieldset>
    <fieldset class="field" id="jd_hariBox" style="border:0;padding:0;margin:0" ${mode === 'sekali' ? 'hidden' : ''}><legend>Hari</legend><div class="dchk">${URUT_HARI.map(h => `<label><input type="checkbox" value="${h}" ${j.hari.includes(h) ? 'checked' : ''}><span>${HR[h]}</span></label>`).join('')}</div></fieldset>
    <label class="field" id="jd_tglBox" ${mode === 'mingguan' ? 'hidden' : ''}>Tanggal<input type="date" id="jd_tgl" value="${j.tanggal || isoLocal(todayD())}"></label>
    <div class="two"><label class="field">Mulai<input type="time" id="jd_m" value="${j.mulai}"></label><label class="field">Selesai<input type="time" id="jd_s" value="${j.selesai}"></label></div>
    <label class="field">Pengingat<select id="jd_r">${[0, 5, 10, 15, 30, 60, 120, 1440].map(n => `<option value="${n}" ${n === j.pengingat ? 'selected' : ''}>${ingatTxt(n)}</option>`).join('')}</select></label>
    <label class="field">Catatan <span class="hint">opsional</span><textarea id="jd_c" maxlength="500" style="min-height:70px">${esc(j.catatan || '')}</textarea></label>
    ${id ? '<div><button type="button" class="btn ghost sm" id="jd_del" style="color:var(--bad)">Hapus jadwal ini</button></div>' : ''}`,
  async () => {
    const pola = document.querySelector('[name=jd_pola]:checked').value, hari = [...document.querySelectorAll('#jd_hariBox input:checked')].map(x => +x.value);
    const row = {judul: $('jd_j').value.trim(), mk_id: $('jd_mk').value ? +$('jd_mk').value : null, hari: pola === 'mingguan' ? hari : [], tanggal: pola === 'sekali' ? $('jd_tgl').value : null,
      mulai: $('jd_m').value, selesai: $('jd_s').value, pengingat: +$('jd_r').value, catatan: $('jd_c').value.trim()};
    if (!row.judul) throw 'Tulis nama kegiatannya.';
    if (pola === 'mingguan' && !hari.length) throw 'Pilih minimal satu hari.';
    if (pola === 'sekali' && !row.tanggal) throw 'Pilih tanggal.';
    if (!row.mulai || !row.selesai) throw 'Isi jam mulai dan selesai.';
    if (row.selesai <= row.mulai) throw 'Jam selesai harus setelah jam mulai.';
    const r = id ? ok(await sb.from('jadwal').update(row).eq('id', id).select().single()) : ok(await sb.from('jadwal').insert({...row, user_id: ME.id}).select().single());
    D.jadwal = D.jadwal.filter(x => x.id !== r.id).concat(normJ(r));
    NS.fired = NS.fired.filter(k => !k.startsWith(`rm-${r.id}-`));
    toast('Jadwal tersimpan.'); if (location.hash === '#jadwal') pJadwal(); else route(); renderBell(); checkReminders();
  });
  const sync = () => { const s = document.querySelector('[name=jd_pola]:checked').value === 'sekali'; $('jd_hariBox').hidden = s; $('jd_tglBox').hidden = !s; };
  document.querySelectorAll('[name=jd_pola]').forEach(r => r.addEventListener('change', sync));
  if ($('jd_del')) armDelete($('dForm'), '#jd_del', 'Yakin hapus?', async () => { ok(await sb.from('jadwal').delete().eq('id', id)); D.jadwal = D.jadwal.filter(x => x.id !== id); closeDrawer(); toast('Jadwal dihapus.'); pJadwal(); renderBell(); });
}
function downloadIcs() {
  if (!D.jadwal.length) { toast('Belum ada jadwal untuk diunduh.'); return; }
  const BD = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'], stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const ie = s => String(s || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
  const dt = (d, hm) => `${isoLocal(d).replace(/-/g, '')}T${hm.replace(':', '')}00`;
  const fold = l => { const o = []; while (l.length > 73) { o.push(l.slice(0, 73)); l = ' ' + l.slice(73); } o.push(l); return o.join('\r\n'); };
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kognix Belajar//Jadwal belajar//ID', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Jadwal belajar Kognix'];
  D.jadwal.forEach(j => {
    let d0; if (j.tanggal) d0 = parseD(j.tanggal); else { d0 = todayD(); while (!j.hari.includes(d0.getDay())) d0.setDate(d0.getDate() + 1); }
    const m = j.mk_id && mkById(j.mk_id), desc = [m ? `${m.kode} · ${m.nama}` : '', j.catatan].filter(Boolean).join('\n');
    L.push('BEGIN:VEVENT', `UID:jadwal-${j.id}-${ME.id}@kognix-belajar`, `DTSTAMP:${stamp}`, `DTSTART:${dt(d0, j.mulai)}`, `DTEND:${dt(d0, j.selesai)}`, `SUMMARY:${ie(j.judul)}`);
    if (!j.tanggal) L.push(`RRULE:FREQ=WEEKLY;BYDAY=${URUT_HARI.filter(h => j.hari.includes(h)).map(h => BD[h]).join(',')}`);
    if (desc) L.push(`DESCRIPTION:${ie(desc)}`);
    L.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${ie('Waktunya belajar: ' + j.judul)}`, `TRIGGER:-PT${j.pengingat}M`, 'END:VALARM', 'END:VEVENT');
  });
  L.push('END:VCALENDAR');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([L.map(fold).join('\r\n') + '\r\n'], {type: 'text/calendar;charset=utf-8'}));
  a.download = 'jadwal-belajar-kognix.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  toast('File kalender diunduh. Buka file itu untuk menambahkan jadwal ke kalender.');
}

/* ---------- notifikasi pembelajaran ---------- */
let NS = {read: [], fired: []};
const nsKey = () => 'kognix-notif-' + ME.id;
function nsLoad() { try { NS = Object.assign({read: [], fired: []}, JSON.parse(localStorage.getItem(nsKey())) || {}); } catch (e) { NS = {read: [], fired: []}; } }
function nsSave() { NS.read = NS.read.slice(-400); NS.fired = NS.fired.slice(-400); try { localStorage.setItem(nsKey(), JSON.stringify(NS)); } catch (e) {} }
function notifs() {
  if (!ME || ME.role === 'admin') return [];
  const out = [], now = new Date(), t0 = todayD(), recent = (s, days) => s && now - new Date(s) < days * 864e5;
  if (SET.ingatJadwal !== 'mati') occOn(t0).forEach(j => { const s = atTime(t0, j.mulai), e = atTime(t0, j.selesai), m = j.mk_id && mkById(j.mk_id); if (e < now) return;
    out.push({key: `jd-${j.id}-${isoLocal(t0)}`, kind: 'jadwal', top: 2, title: s <= now ? 'Sesi belajar sedang berlangsung' : `Jadwal belajar hari ini, ${jamTxt(j.mulai)}`, text: j.judul + (m ? ` · ${m.nama}` : ''), at: s, href: 'jadwal'}); });
  if (SET.ingatTarget !== 'mati') (D.targets || []).forEach(t => { const s = targetState(t); if (s.done || s.days === null || s.days > 3) return;
    out.push({key: `tg-${t.id}-${t.tenggat}-${s.days < 0 ? 'lewat' : s.days}`, kind: 'target', top: 1, title: s.days < 0 ? 'Target lewat tenggat' : s.days === 0 ? 'Tenggat target hari ini' : `Tenggat target ${s.days} hari lagi`, text: t.judul, at: parseD(t.tenggat), href: 'target'}); });
  (D.jaw || []).forEach(j => { if (j.status !== 'dinilai' || !recent(j.dinilai_at, 30)) return; const q = (D.soal || []).find(x => x.id === j.soal_id), p = q && ptById(q.pertemuan_id), m = p && mkById(p.mk_id); if (!m) return;
    out.push({key: `jw-${j.id}-${j.dinilai_at}`, kind: 'nilai', top: 0, title: `Jawaban latihan dinilai: ${+j.nilai}`, text: `${m.nama} · ${labelL(p)}${j.komentar ? ` · “${j.komentar}”` : ''}`, at: new Date(j.dinilai_at), href: `mk-${m.id}-p${p.urutan}`}); });
  (D.req || []).forEach(r => { if (r.status === 'menunggu' || !recent(r.diputus_at, 30)) return;
    out.push({key: `rq-${r.id}-${r.status}`, kind: 'semester', top: 0, title: `Pengajuan semester ${r.ke} ${r.status}`, text: r.catatan_admin || (r.status === 'disetujui' ? 'Materi semester baru sudah terbuka.' : 'Lihat catatan dari Admin.'), at: new Date(r.diputus_at), href: 'profil-semester'}); });
  const cm = curMk().map(m => m.id);
  (D.vid || []).forEach(v => { const p = ptById(v.pertemuan_id); if (!p || !cm.includes(p.mk_id) || !recent(v.created_at, 14)) return; const m = mkById(p.mk_id);
    out.push({key: `vd-${v.id}`, kind: 'video', top: 0, title: 'Video pembelajaran baru', text: `${v.judul} · ${m.nama}`, at: new Date(v.created_at), href: `mk-${m.id}-p${p.urutan}`}); });
  return out.sort((a, b) => b.top - a.top || (a.top === 2 ? a.at - b.at : b.at - a.at));
}
function renderBell() {
  const b = $('nBadge'); if (!b || !ME) return;
  const n = notifs().filter(x => !NS.read.includes(x.key)).length;
  b.textContent = n > 9 ? '9+' : n; b.hidden = !n; $('bell').setAttribute('aria-label', n ? `Notifikasi, ${n} belum dibaca` : 'Notifikasi');
  if (!$('nPanel').hidden) renderPanel();
}
function renderPanel() {
  const xs = notifs();
  $('nPanel').innerHTML = `<header><b>Notifikasi</b>${xs.some(x => !NS.read.includes(x.key)) ? '<button type="button" class="ab" id="nAll">Tandai semua dibaca</button>' : ''}</header>
    ${xs.length ? xs.map(x => `<a class="nitem ${NS.read.includes(x.key) ? '' : 'unread'}" href="#${x.href}" data-nk="${esc(x.key)}"><span class="ni" style="background:${KCOL[x.kind]}">${IC[x.kind]}</span><span style="min-width:0"><b>${esc(x.title)}</b><span class="small muted" style="display:block">${esc(x.text)}</span></span></a>`).join('')
      : '<p class="small muted" style="padding:18px 14px">Belum ada notifikasi. Jadwal belajar hari ini, tenggat target, nilai latihan, dan video baru akan muncul di sini.</p>'}
    <footer><a href="#jadwal" class="small">Jadwal belajar</a><a href="#pengaturan" class="small">Atur notifikasi</a></footer>`;
  if ($('nAll')) $('nAll').addEventListener('click', () => { xs.forEach(x => { if (!NS.read.includes(x.key)) NS.read.push(x.key); }); nsSave(); renderBell(); });
}
function togglePanel(open) {
  const p = $('nPanel'), o = open ?? p.hidden; p.hidden = !o; $('bell').setAttribute('aria-expanded', o);
  p.style.top = o && innerWidth <= 640 ? Math.max(8, document.querySelector('#vMhs .top').getBoundingClientRect().bottom + 6) + 'px' : '';
  if (o) { renderPanel(); const f = p.querySelector('a,button'); if (f) f.focus(); }
}
$('bell').addEventListener('click', e => { e.stopPropagation(); togglePanel(); });
$('nPanel').addEventListener('click', e => { const a = e.target.closest('[data-nk]'); if (a) { if (!NS.read.includes(a.dataset.nk)) NS.read.push(a.dataset.nk); nsSave(); togglePanel(false); renderBell(); } else if (e.target.closest('footer a')) togglePanel(false); e.stopPropagation(); });
document.addEventListener('click', () => { if (!$('nPanel').hidden) togglePanel(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('nPanel').hidden) { togglePanel(false); $('bell').focus(); } });
async function pushNotif(title, body, hash, tag) {
  if (SET.notif !== 'aktif' || !('Notification' in window) || Notification.permission !== 'granted') return false;
  const opts = {body, icon: 'kognix-maskot-96.png', badge: 'kognix-maskot-96.png', tag: tag || title, data: {url: location.pathname + '#' + hash}};
  try { const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (reg) { await reg.showNotification(title, opts); return true; } } catch (e) {}
  try { const n = new Notification(title, opts); n.onclick = () => { window.focus(); location.hash = hash; n.close(); }; return true; } catch (e) { return false; }
}
async function enableNotif() {
  if (!('Notification' in window)) { toast('Browser ini tidak mendukung notifikasi.'); return false; }
  let p = Notification.permission;
  if (p === 'default') { try { p = await Notification.requestPermission(); } catch (e) { p = 'denied'; } }
  if (p !== 'granted') { SET.notif = 'mati'; saveSet(); toast('Izin notifikasi tidak diberikan. Pengingat tetap muncul di ikon lonceng.'); return false; }
  SET.notif = 'aktif'; saveSet(); await pushNotif('Notifikasi Kognix aktif', 'Pengingat jadwal belajar akan muncul seperti ini.', 'jadwal', 'kognix-tes');
  toast('Notifikasi browser aktif.'); return true;
}
function checkReminders() {
  if (!ME || ME.role === 'admin' || document.body.dataset.view !== 'mhs') return;
  const now = new Date(), t0 = todayD();
  if (SET.ingatJadwal !== 'mati') occOn(t0).forEach(j => {
    const s = atTime(t0, j.mulai), r = new Date(s.getTime() - j.pengingat * 6e4), key = `rm-${j.id}-${isoLocal(t0)}`;
    if (now >= r && now < new Date(s.getTime() + 10 * 6e4) && !NS.fired.includes(key)) {
      NS.fired.push(key); nsSave();
      const m = j.mk_id && mkById(j.mk_id), mnt = Math.round((s - now) / 6e4), when = mnt > 0 ? `mulai ${jamTxt(j.mulai)} (${mnt} menit lagi)` : `dimulai pukul ${jamTxt(j.mulai)}`;
      toast(`Pengingat: ${j.judul} ${when}`); pushNotif(`Waktunya belajar: ${j.judul}`, `${m ? m.nama + ' · ' : ''}${when}`, 'jadwal', key);
    }
  });
  if (SET.ingatTarget !== 'mati') (D.targets || []).forEach(t => { const s = targetState(t), key = `rt-${t.id}-${isoLocal(t0)}`;
    if (!s.done && s.days === 0 && !NS.fired.includes(key)) { NS.fired.push(key); nsSave(); pushNotif('Tenggat target hari ini', t.judul, 'target', key); } });
  renderBell();
}
let tickN = 0;
setInterval(() => {
  if (EX) {
    const left = Math.max(0, Math.ceil((EX.end - Date.now()) / 1000));
    const tm = $('exTimer'); if (tm) { tm.textContent = mmss(left); tm.classList.toggle('low', left <= 60); }
    document.querySelectorAll('[data-left]').forEach(x => { x.textContent = mmss(left); });
    if (!left && !EX.sending) submitExam(true);
  }
  if (++tickN % 20 === 0) checkReminders();
}, 1000);
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { if (e.data && typeof e.data.kognixHash === 'string' && /^[\w-]*$/.test(e.data.kognixHash)) location.hash = e.data.kognixHash; });

/* ---------- AI Kamera: foto soal tugas, AI menuliskan penyelesaiannya ---------- */
const localAIKey = () => 'kognix-camera:' + ME.id;
const localAIHistory = () => {
  try { return JSON.parse(localStorage.getItem(localAIKey()) || '[]'); } catch { return []; }
};
const AIK = {reviewedBlob: null, blob: null, url: '', mk: '', teks: '', busy: false, cur: null, err: ''};
function mdLite(t) {
  const inl = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
  const out = []; let list = null;
  const close = () => { if (list) { out.push(`</${list}>`); list = null; } };
  String(t || '').replace(/\r/g, '').split('\n').forEach(line => {
    const l = line.trimEnd(); let m;
    if (!l.trim()) { close(); return; }
    if ((m = l.match(/^\s*#{1,6}\s+(.*)$/))) { close(); out.push(`<h4>${inl(m[1])}</h4>`); return; }
    if ((m = l.match(/^\s*[-*•]\s+(.*)$/))) { if (list !== 'ul') { close(); out.push('<ul>'); list = 'ul'; } out.push(`<li>${inl(m[1])}</li>`); return; }
    if ((m = l.match(/^\s*(\d+)[.)]\s+(.*)$/))) { if (list !== 'ol') { close(); out.push(`<ol start="${+m[1]}">`); list = 'ol'; } out.push(`<li>${inl(m[2])}</li>`); return; }
    if ((m = l.match(/^>\s?(.*)$/))) { close(); out.push(`<p class="ainote">${inl(m[1])}</p>`); return; }
    close(); out.push(`<p>${inl(l)}</p>`);
  });
  close(); return out.join('');
}
const judulAI = h => {
  const s = (h.pertanyaan || '').split('\n')[0].trim() || ((h.jawaban || '').split(/###\s*Soal\s*\n/)[1] || '').split('\n').find(x => x.trim()) || 'Foto soal';
  return s.length > 80 ? s.slice(0, 80) + '…' : s;
};
const aiUrlCache = {};
async function fillAiFotos(root) {
  for (const img of root.querySelectorAll('img[data-aifoto]')) {
    const p = img.dataset.aifoto;
    try { aiUrlCache[p] ||= ok(await sb.storage.from('ai-foto').createSignedUrl(p, 3600)).signedUrl; img.src = aiUrlCache[p]; }
    catch (e) { img.replaceWith(Object.assign(document.createElement('span'), {className: 'aiic', innerHTML: IC.ai})); }
  }
}
function aiResult(h) {
  const m = h.mk_id && mkById(h.mk_id);
  return `<div class="sechead" style="margin:0 0 10px"><div><h2>Jawaban AI</h2><p class="tiny muted" style="margin-top:4px">${fmtDT(h.created_at)}${m ? ` · ${esc(m.kode)} ${esc(m.nama)}` : ''}</p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn line sm" id="aiCopy">Salin jawaban</button><button type="button" class="btn ghost sm" id="aiNew">Soal baru</button></div></div>
    ${h.foto_path ? `<details class="aiq"><summary class="small">Lihat foto soal</summary><img data-aifoto="${esc(h.foto_path)}" alt="Foto soal"></details>` : ''}
    ${h.pertanyaan ? `<p class="small muted" style="margin-bottom:8px"><b>Catatanmu:</b> ${esc(h.pertanyaan)}</p>` : ''}
    <div class="aiout">${mdLite(h.jawaban)}</div>
    <p class="tiny muted" style="margin-top:14px">AI bisa keliru membaca foto atau menghitung. Cocokkan dengan materi kuliah sebelum dipakai.</p>`;
}
function pAI(mkParam) {
  if (mkParam) AIK.mk = String(mkParam);
  const mks = curMk(), hist = [...localAIHistory(), ...(D.ai || [])], cur = AIK.cur && hist.find(x => x.id === AIK.cur);
  const sk = '<div class="aiwait"><span class="spin big"></span><b>AI sedang membaca dan mengerjakan soal…</b><span class="small muted">Biasanya selesai dalam beberapa detik.</span></div>' + [90, 70, 82, 60, 76].map(w => `<div class="sk" style="width:${w}%"></div>`).join('');
  $('mPage').innerHTML = `<div class="wrap page">${crumb('AI Kamera')}
    <div class="sechead" style="margin-top:8px"><div><h1>AI Kamera</h1><p class="muted" style="margin-top:6px">Foto soal tugas kuliahmu. AI membaca soalnya, lalu menuliskan konsep, langkah penyelesaian, dan jawaban akhir.</p></div></div>
    <div class="banner"><span>Model Kognix memproses foto cetak di perangkat ini. Periksa teks hasil baca sebelum menghitung. Riwayat baru tersimpan di browser ini.</span></div>
    <div class="aigrid"><section class="card aiform" aria-labelledby="aiH"><h2 id="aiH">Soal</h2>
      <div>${AIK.url ? `<img class="aiprev" src="${AIK.url}" alt="Foto soal yang akan dibaca"><div class="shot"><button type="button" class="btn line sm" id="aiRetake" ${AIK.busy ? 'disabled' : ''}>Ganti foto</button><button type="button" class="btn ghost sm" id="aiRm" style="color:var(--bad)" ${AIK.busy ? 'disabled' : ''}>Hapus foto</button></div>`
        : `<div class="aidrop">${IC.ai}<b>Foto soal tugas</b><p class="small muted">Pastikan soal terlihat jelas, cukup terang, dan tidak terpotong.</p><div class="shot" style="justify-content:center"><button type="button" class="btn acc" id="aiCam">Buka kamera</button><label class="btn line" style="cursor:pointer">Pilih dari galeri<input type="file" id="aiFile" accept="image/*" hidden></label></div></div>`}</div>
      <label class="field">Mata kuliah <span class="hint">opsional, untuk menandai riwayat</span><select id="aiMk"><option value="">Tidak spesifik</option>${mks.map(m => `<option value="${m.id}" ${String(m.id) === AIK.mk ? 'selected' : ''}>${esc(m.kode)} · ${esc(m.nama)}</option>`).join('')}</select></label>
      <label class="field">Teks soal <span class="hint">Periksa angka, simbol, dan satuannya setelah foto dibaca.</span><textarea id="aiTeks" maxlength="2000" placeholder="Contoh: 2x + 5 = 17. Kamu juga bisa mengetik soal tanpa foto.">${esc(AIK.teks)}</textarea></label>
      <p class="err" id="aiErr" aria-live="polite">${esc(AIK.err)}</p>
      <button type="button" class="btn pri" id="aiGo" style="width:100%" ${AIK.busy ? 'disabled' : ''}>${AIK.busy ? '<span class="spin"></span>AI sedang mengerjakan…' : AIK.blob && AIK.reviewedBlob !== AIK.blob ? 'Baca foto' : 'Hitung dan bahas'}</button></section>
    <section class="card aires" id="aiRes" aria-live="polite" aria-busy="${AIK.busy}">${AIK.busy ? sk : cur ? aiResult(cur) : `<div class="aiempty">${IC.ai}<b>Jawaban akan muncul di sini</b><p class="small muted">Baca foto atau ketik soalnya, lalu tekan <b>Hitung dan bahas</b>.</p></div>`}</section></div>
    <h2 style="margin:28px 0 12px">Riwayat AI Kamera</h2>
    ${hist.length ? `<div class="aihist">${hist.map(h => { const m = h.mk_id && mkById(h.mk_id); return `<article class="aih ${h.id === AIK.cur ? 'on' : ''}"><button type="button" class="aiopen" data-aio="${h.id}">${h.foto_path ? `<img data-aifoto="${esc(h.foto_path)}" alt="">` : `<span class="aiic">${IC.ai}</span>`}<span style="min-width:0"><b>${esc(judulAI(h))}</b><span class="tiny muted">${fmtDT(h.created_at)}${m ? ' · ' + esc(m.kode) : ''}</span></span></button><button type="button" class="ab dang" data-aidel="${h.id}">Hapus</button></article>`; }).join('')}</div>`
      : '<div class="empty">Belum ada riwayat. Pertanyaan yang sudah dijawab AI tersimpan di sini.</div>'}</div>`;
  AIK.err = '';
  const root = $('mPage').firstElementChild;
  const setBlob = b => { if (!b) return; if (!/^image\//.test(b.type || 'image/jpeg')) { AIK.err = 'Pilih file gambar (JPG/PNG).'; pAI(); return; } if (AIK.url) URL.revokeObjectURL(AIK.url); AIK.blob = b; AIK.reviewedBlob = null; AIK.url = URL.createObjectURL(b); pAI(); };
  const keep = () => { AIK.teks = $('aiTeks').value; AIK.mk = $('aiMk').value; };
  [$('aiCam'), $('aiRetake')].forEach(x => x && x.addEventListener('click', async () => { keep(); setBlob(await openCamera('Foto soal tugas')); }));
  if ($('aiFile')) $('aiFile').addEventListener('change', e => { keep(); setBlob(e.target.files[0]); });
  if ($('aiRm')) $('aiRm').addEventListener('click', () => { keep(); URL.revokeObjectURL(AIK.url); AIK.blob = AIK.reviewedBlob = null; AIK.url = ''; pAI(); });
  $('aiTeks').addEventListener('input', e => { AIK.teks = e.target.value; });
  $('aiMk').addEventListener('change', e => { AIK.mk = e.target.value; });
  $('aiGo').addEventListener('click', askAI);
  if ($('aiCopy')) $('aiCopy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(cur.jawaban); toast('Jawaban disalin.'); } catch (e) { toast('Tidak bisa menyalin otomatis. Blok teksnya lalu salin manual.'); } });
  if ($('aiNew')) $('aiNew').addEventListener('click', () => { AIK.cur = null; pAI(); $('aiH').scrollIntoView({behavior: 'smooth', block: 'start'}); });
  root.querySelectorAll('[data-aio]').forEach(b => b.addEventListener('click', () => { keep(); AIK.cur = +b.dataset.aio; pAI(); $('aiRes').scrollIntoView({behavior: 'smooth', block: 'start'}); }));
  armDelete(root, '[data-aidel]', 'Yakin?', async b => {
    const id = +b.dataset.aidel;
    if (id < 0) {
      localStorage.setItem(localAIKey(), JSON.stringify(localAIHistory().filter(row => row.id !== id)));
      if (AIK.cur === id) AIK.cur = null;
      toast('Riwayat dihapus.'); pAI(); return;
    }
    const h = D.ai.find(x => x.id === id);
    ok(await sb.from('ai_riwayat').delete().eq('id', id)); if (h.foto_path) sb.storage.from('ai-foto').remove([h.foto_path]).catch(() => {});
    D.ai = D.ai.filter(x => x.id !== id); if (AIK.cur === id) AIK.cur = null; toast('Riwayat dihapus.'); pAI();
  });
  fillAiFotos(root);
}
async function askAI() {
  AIK.teks = $('aiTeks').value.trim(); AIK.mk = $('aiMk').value;
  if (!AIK.blob && !AIK.teks) { $('aiErr').textContent = 'Foto soalnya dulu, atau ketik soal di kolom catatan.'; return; }
  AIK.busy = true; pAI(); if (innerWidth < 1000) $('aiRes').scrollIntoView({behavior: 'smooth', block: 'start'});
  try {
    if (AIK.blob && AIK.reviewedBlob !== AIK.blob) {
      AIK.teks = await KognixCamera.readPhoto(AIK.blob);
      AIK.reviewedBlob = AIK.blob;
      toast('Periksa hasil baca kamera sebelum menghitung.');
    } else {
      if (!AIK.teks || AIK.teks.includes('□')) throw Error('Lengkapi atau perbaiki teks yang dibaca kamera.');
      const row = {id: -Date.now(), created_at: new Date().toISOString(),
        mk_id: AIK.mk ? +AIK.mk : null, pertanyaan: AIK.teks, jawaban: KognixCamera.solve(AIK.teks)};
      localStorage.setItem(localAIKey(), JSON.stringify([row, ...localAIHistory()].slice(0, 50)));
      AIK.cur = row.id;
      if (AIK.url) URL.revokeObjectURL(AIK.url);
      AIK.blob = AIK.reviewedBlob = null; AIK.url = ''; AIK.teks = '';
      toast('Pembahasan siap.');
    }
  } catch (error) { AIK.err = error.message || String(error); }
  AIK.busy = false;
  if (/^#aikamera/.test(location.hash)) pAI();
}

/* ================= ADMIN ================= */
const A = {tab: 'ringkasan', rum: '', fak: '', prodi: '', sem: '', q: '', mk: '', rqStatus: 'menunggu', mkEdit: null, selRum: null, selFak: null};
async function loadAdmin() {
  const [pf, mk, pt, v, pr, n, rq] = await Promise.all([all(() => sb.from('profiles').select('*').order('nama')), all(() => sb.from('matakuliah').select('*').order('urutan')),
    all(() => sb.from('pertemuan').select('*').order('urutan')), all(() => sb.from('videos').select('*').order('urutan')), all(() => sb.from('progress').select('*')),
    all(() => sb.from('nilai').select('*')), all(() => sb.from('semester_requests').select('*').order('created_at', {ascending: false}))]);
  const [sq, jw] = await Promise.all([all(() => sb.from('soal').select('*').order('urutan')), all(() => sb.from('jawaban').select('*').order('created_at', {ascending: false}))]);
  const aic = await sb.from('ai_riwayat').select('id', {count: 'exact', head: true});
  const [bk, kc, th] = await Promise.all([all(() => sb.from('bank_soal').select('*').order('id')), all(() => sb.from('bank_kunci').select('*').order('soal_id')), all(() => sb.from('tryout_hasil').select('*').order('created_at', {ascending: false}))]);
  D = {profiles: pf, mk, pt, vid: v, prog: pr, nilai: n, req: rq, targets: [], soal: sq, jaw: jw, bank: bk, kunci: kc, tryout: th, jadwal: [], aiCount: aic.count || 0};
}
const TABS = [['ringkasan', 'Ringkasan'], ['mahasiswa', 'Mahasiswa'], ['pengajuan', 'Pengajuan semester'], ['jawaban', 'Jawaban latihan'], ['banksoal', 'Bank soal & tryout'], ['struktur', 'Struktur akademik'], ['matakuliah', 'Mata kuliah'], ['video', 'Video']];
function openAdmin() { $('aNama').textContent = ME.nama + ' · Admin'; show('admin'); renderAdmin(); }
function renderAdmin() {
  const pend = D.req.filter(r => r.status === 'menunggu').length, mhs = D.profiles.filter(p => p.role === 'mahasiswa').length;
  const nj = D.jaw.filter(j => j.status === 'dikirim').length;
  const cnt = {mahasiswa: mhs, pengajuan: pend, jawaban: nj, banksoal: D.bank.length, matakuliah: D.mk.length, video: D.vid.length};
  $('aNav').innerHTML = TABS.map(([k, t]) => `<button type="button" data-tab="${k}" ${A.tab === k ? 'aria-current="page"' : ''}>${t}${cnt[k] != null ? `<span class="badge ${(k === 'pengajuan' && pend) || (k === 'jawaban' && nj) ? 'hot' : ''}">${cnt[k]}</span>` : ''}</button>`).join('');
  $('aNav').querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => { A.tab = b.dataset.tab; A.mkEdit = null; A.q = ''; closeDrawer(); renderAdmin(); }));
  ({ringkasan: aRingkasan, mahasiswa: aMahasiswa, pengajuan: aPengajuan, jawaban: aJawaban, banksoal: aBank, struktur: aStruktur, matakuliah: aMatakuliah, video: aVideo})[A.tab]();
}
const prodiOpts = (sel, all) => (all ? `<option value="">${all}</option>` : '') + S.rumpun.map(r => S.fakultas.filter(f => f.rumpun_id === r.id).map(f => `<optgroup label="${esc(r.nama + ' · ' + f.nama)}">${S.prodi.filter(p => p.fakultas_id === f.id).map(p => `<option value="${p.id}" ${p.id === sel ? 'selected' : ''}>${esc(p.jenjang + ' ' + p.nama)}</option>`).join('')}</optgroup>`).join('')).join('');
function filterBar(opts = {}) {
  const fs = S.fakultas.filter(f => !A.rum || f.rumpun_id === A.rum); if (A.fak && !fs.some(f => f.id === +A.fak)) A.fak = '';
  const ps = S.prodi.filter(p => (!A.fak || p.fakultas_id === +A.fak) && fs.some(f => f.id === p.fakultas_id)); if (A.prodi && !ps.some(p => p.id === +A.prodi)) A.prodi = '';
  const mks = D.mk.filter(m => ps.some(p => p.id === m.prodi_id) && (!A.prodi || m.prodi_id === +A.prodi) && (!A.sem || m.semester === +A.sem)); if (A.mk && !mks.some(m => m.id === +A.mk)) A.mk = '';
  return `<div class="afil">
    <label>Rumpun<select data-a="rum"><option value="">Semua</option>${S.rumpun.map(r => `<option value="${esc(r.id)}" ${r.id === A.rum ? 'selected' : ''}>${esc(r.nama)}</option>`).join('')}</select></label>
    <label>Fakultas<select data-a="fak"><option value="">Semua</option>${fs.map(f => `<option value="${f.id}" ${f.id === +A.fak ? 'selected' : ''}>${esc(f.nama)}</option>`).join('')}</select></label>
    <label>Prodi<select data-a="prodi"><option value="">Semua</option>${ps.map(p => `<option value="${p.id}" ${p.id === +A.prodi ? 'selected' : ''}>${esc(p.jenjang + ' ' + p.nama)}</option>`).join('')}</select></label>
    <label>Semester<select data-a="sem"><option value="">Semua</option>${Array.from({length: 14}, (_, i) => i + 1).map(n => `<option ${n === +A.sem ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    ${opts.mk ? `<label>Mata kuliah<select data-a="mk"><option value="">Semua</option>${mks.map(m => `<option value="${m.id}" ${m.id === +A.mk ? 'selected' : ''}>${esc(m.kode + ' · ' + m.nama)}</option>`).join('')}</select></label>` : ''}
    <label>Cari<input type="search" data-a="q" value="${esc(A.q)}" placeholder="${esc(opts.ph || 'Cari…')}"></label></div>`;
}
function bindFilters(rerender) {
  $('aMain').querySelectorAll('[data-a]').forEach(el => el.addEventListener(el.type === 'search' ? 'input' : 'change', () => {
    A[el.dataset.a] = el.value; if (el.type === 'search') { const pos = el.selectionStart; rerender(); const n = $('aMain').querySelector('[data-a=q]'); n.focus(); n.setSelectionRange(pos, pos); } else rerender();
  }));
}
const inProdiFilter = prodi_id => { const p = prodiById(prodi_id), f = p && fakById(p.fakultas_id); return (!A.rum || (f && f.rumpun_id === A.rum)) && (!A.fak || (p && p.fakultas_id === +A.fak)) && (!A.prodi || prodi_id === +A.prodi); };
const matchQ = (...x) => !A.q || x.join(' ').toLowerCase().includes(A.q.toLowerCase());
const curAvg = p => { const ms = D.mk.filter(m => m.prodi_id === p.prodi_id && m.semester === p.semester); return ms.length ? Math.round(ms.reduce((x, m) => x + mkStat(p.id, m.id).pct, 0) / ms.length) : null; };
const head = (t, acts = '') => `<div class="ahead"><h1>${t}</h1><div style="display:flex;gap:8px">${acts}</div></div>`;

function aRingkasan() {
  const mhs = D.profiles.filter(p => p.role === 'mahasiswa'), pend = D.req.filter(r => r.status === 'menunggu');
  $('aMain').innerHTML = head('Ringkasan') + `<div class="kpi">${[[mhs.length, 'mahasiswa terdaftar'], [D.mk.length, 'mata kuliah'], [D.vid.length, 'video pembelajaran'], [pend.length, 'pengajuan menunggu'], [D.jaw.filter(j => j.status === 'dikirim').length, 'jawaban perlu dinilai'], [D.bank.length, 'soal di bank soal'], [D.tryout.length, 'tryout dikerjakan'], [D.aiCount, 'pertanyaan AI Kamera']].map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join('')}</div>
    <h2 style="font-size:15px;margin:16px 0 8px">Pengajuan semester menunggu keputusan</h2>
    <div class="tbl">${pend.length ? `<table><thead><tr><th>Mahasiswa</th><th>Prodi</th><th>Perubahan</th><th>Diajukan</th><th></th></tr></thead><tbody>${pend.map(r => { const p = D.profiles.find(x => x.id === r.user_id) || {}; return `<tr><td><b>${esc(p.nama)}</b><div class="tiny muted">${esc(p.nim)}</div></td><td>${esc(akad(p.prodi_id).prodi)}</td><td>Smt ${r.dari} → ${r.ke}</td><td>${fmtD(r.created_at)}</td><td class="acts"><button class="ab pri" data-rq="${r.id}">Tinjau</button></td></tr>`; }).join('')}</tbody></table>` : '<p class="empty" style="border:0">Tidak ada pengajuan yang menunggu.</p>'}</div>
    <h2 style="font-size:15px;margin:18px 0 8px">Per program studi</h2>
    <div class="tbl"><table><thead><tr><th>Program studi</th><th>Fakultas</th><th>Rumpun</th><th class="num">Mahasiswa</th><th class="num">Mata kuliah</th><th class="num">Video</th><th class="num">Materi terisi</th></tr></thead><tbody>${S.prodi.map(p => {
      const a = akad(p.id), ms = D.mk.filter(m => m.prodi_id === p.id), pts = D.pt.filter(x => ms.some(m => m.id === x.mk_id) && x.jenis === 'kuliah');
      return `<tr><td><b>${esc(a.prodi)}</b></td><td>${esc(a.fak)}</td><td>${esc(a.rum)}</td><td class="num">${mhs.filter(x => x.prodi_id === p.id).length}</td><td class="num">${ms.length}</td><td class="num">${D.vid.filter(v => pts.some(x => x.id === v.pertemuan_id) || D.pt.some(x => x.id === v.pertemuan_id && ms.some(m => m.id === x.mk_id))).length}</td><td class="num">${pts.length ? Math.round(pts.filter(x => x.judul).length / pts.length * 100) + '%' : '–'}</td></tr>`; }).join('')}</tbody></table></div>`;
  $('aMain').querySelectorAll('[data-rq]').forEach(b => b.addEventListener('click', () => reviewRequest(+b.dataset.rq)));
}

function aMahasiswa() {
  const rows = D.profiles.filter(p => p.role === 'mahasiswa' && inProdiFilter(p.prodi_id) && (!A.sem || p.semester === +A.sem) && matchQ(p.nama, p.nim));
  $('aMain').innerHTML = head('Mahasiswa') + filterBar({ph: 'Nama atau NIM'}) + `<div class="tbl">${rows.length ? `<table><thead><tr><th>NIM</th><th>Nama</th><th>Program studi</th><th class="num">Smt</th><th class="num">Angkatan</th><th>Progres semester aktif</th><th></th></tr></thead><tbody>${rows.map(p => { const v = curAvg(p); return `<tr><td>${esc(p.nim || '—')}</td><td><b>${esc(p.nama)}</b></td><td>${esc(akad(p.prodi_id).prodi)}</td><td class="num">${p.semester || '—'}</td><td class="num">${p.angkatan || '—'}</td><td style="min-width:150px">${v == null ? '<span class="tiny muted">Belum ada MK</span>' : `<div style="display:flex;gap:8px;align-items:center"><div class="bar" style="flex:1"><i style="width:${v}%"></i></div><span class="tiny" style="font-variant-numeric:tabular-nums">${v}%</span></div>`}</td><td class="acts"><button class="ab" data-mhs="${esc(p.id)}">Detail</button></td></tr>`; }).join('')}</tbody></table>` : '<p class="empty" style="border:0">Tidak ada mahasiswa untuk filter ini.</p>'}</div>
    <p class="tiny muted" style="margin-top:8px">${rows.length} mahasiswa. Akun Admin tidak ditampilkan.</p>`;
  bindFilters(aMahasiswa);
  $('aMain').querySelectorAll('[data-mhs]').forEach(b => b.addEventListener('click', () => studentDetail(b.dataset.mhs)));
}
async function studentDetail(id) {
  const p = D.profiles.find(x => x.id === id); if (!p) return;
  let targets = [];
  try { targets = ok(await sb.from('targets').select('*').eq('user_id', id)); } catch (e) {}
  const rows = p.prodi_id && p.semester ? semesterRows(id, p.prodi_id, p.semester) : [];
  const sems = [...new Set(D.mk.filter(m => m.prodi_id === p.prodi_id && m.semester <= (p.semester || 0)).map(m => m.semester))].sort((a, b) => b - a);
  openDrawer(`${p.nama}`, `
    <fieldset><legend>Data mahasiswa</legend><div class="stack" style="gap:10px">
      <label class="field">Nama<input type="text" id="m_nama" value="${esc(p.nama)}"></label>
      <div class="two"><label class="field">NIM<input type="text" id="m_nim" value="${esc(p.nim || '')}"></label><label class="field">Tahun masuk<input type="number" id="m_ang" value="${p.angkatan || ''}" min="1990" max="2100"></label></div>
      <label class="field">Program studi<select id="m_prodi">${prodiOpts(p.prodi_id, 'Belum dipilih')}</select></label>
      <div class="two"><label class="field">Semester<select id="m_sem">${Array.from({length: 14}, (_, i) => i + 1).map(n => `<option ${n === p.semester ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="field">Peran<select id="m_role"><option value="mahasiswa">Mahasiswa</option><option value="admin" ${p.role === 'admin' ? 'selected' : ''}>Admin</option></select></label></div></div></fieldset>
    <fieldset><legend>Progres & nilai semester ${p.semester || '—'}</legend>${rows.length ? `<div class="scroll"><table><thead><tr><th>Mata kuliah</th><th class="num">Progres</th><th>UTS</th><th>UAS</th></tr></thead><tbody>${rows.map(r => `<tr><td><b>${esc(r.m.nama)}</b><div class="tiny muted">${r.st.s}/${r.st.n} selesai</div></td><td class="num">${r.st.pct}%</td>
      <td><input type="number" min="0" max="100" step="0.5" style="width:76px;min-height:32px" data-nilai="${r.uts.id}" value="${nilaiOf(id, r.uts.id) ?? ''}" aria-label="Nilai UTS ${esc(r.m.nama)}"></td>
      <td><input type="number" min="0" max="100" step="0.5" style="width:76px;min-height:32px" data-nilai="${r.uas.id}" value="${nilaiOf(id, r.uas.id) ?? ''}" aria-label="Nilai UAS ${esc(r.m.nama)}"></td></tr>`).join('')}</tbody></table></div><p class="tiny muted" style="margin-top:6px">Nilai ikut tersimpan saat menekan Simpan. Kosongkan untuk menghapus nilai.</p>` : '<p class="small muted">Belum ada mata kuliah pada semester ini.</p>'}</fieldset>
    <fieldset><legend>Laporan pencapaian</legend><div style="display:flex;gap:8px;align-items:end;flex-wrap:wrap"><label class="field">Semester<select id="m_lap">${sems.map(s => `<option value="${s}">Semester ${s}</option>`).join('') || '<option value="">—</option>'}</select></label><button type="button" class="ab" id="m_pdf" ${sems.length ? '' : 'disabled'}>Unduh PDF</button></div>
      <p class="tiny muted" style="margin-top:6px">Target belajar: ${targets.length ? `${targets.filter(t => targetState(t).done).length}/${targets.length} tercapai` : 'belum ada'}.</p></fieldset>`,
  async () => {
    const row = {nama: $('m_nama').value.trim(), nim: $('m_nim').value.trim() || null, angkatan: +$('m_ang').value || null, prodi_id: +$('m_prodi').value || null, semester: +$('m_sem').value, role: $('m_role').value};
    if (!row.nama) throw 'Nama wajib diisi.';
    const vals = [...$('dForm').querySelectorAll('[data-nilai]')].map(el => ({pid: +el.dataset.nilai, v: el.value.trim()}));
    for (const x of vals) if (x.v !== '' && !(+x.v >= 0 && +x.v <= 100)) throw 'Nilai harus 0 sampai 100.';
    Object.assign(p, ok(await sb.from('profiles').update(row).eq('id', id).select().single()));
    for (const x of vals) {
      const cur = nilaiOf(id, x.pid);
      if (x.v === '' && cur != null) { ok(await sb.from('nilai').delete().eq('user_id', id).eq('pertemuan_id', x.pid)); D.nilai = D.nilai.filter(n => !(n.user_id === id && n.pertemuan_id === x.pid)); }
      else if (x.v !== '' && +x.v !== cur) { const r = ok(await sb.from('nilai').upsert({user_id: id, pertemuan_id: x.pid, nilai: +x.v, updated_at: new Date().toISOString()}, {onConflict: 'user_id,pertemuan_id'}).select().single()); D.nilai = D.nilai.filter(n => !(n.user_id === id && n.pertemuan_id === x.pid)); D.nilai.push(r); }
    }
    toast('Data mahasiswa tersimpan.'); renderAdmin();
  });
  $('m_pdf').addEventListener('click', () => downloadReport(p, '', +$('m_lap').value, targets, $('m_pdf')));
}

function aPengajuan() {
  const rows = D.req.filter(r => A.rqStatus === 'semua' || r.status === A.rqStatus);
  const SP = {menunggu: '<span class="pill wait">Menunggu</span>', disetujui: '<span class="pill ok">Disetujui</span>', ditolak: '<span class="pill bad">Ditolak</span>'};
  $('aMain').innerHTML = head('Pengajuan perubahan semester') + `<div class="afil"><label>Status<select id="rqS">${[['menunggu', 'Menunggu'], ['disetujui', 'Disetujui'], ['ditolak', 'Ditolak'], ['semua', 'Semua']].map(([k, t]) => `<option value="${k}" ${A.rqStatus === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
    <div class="tbl">${rows.length ? `<table><thead><tr><th>Diajukan</th><th>Mahasiswa</th><th>Perubahan</th><th>Keterangan</th><th>Bukti</th><th>Status</th><th></th></tr></thead><tbody>${rows.map(r => { const p = D.profiles.find(x => x.id === r.user_id) || {}; return `<tr><td style="white-space:nowrap">${fmtD(r.created_at)}</td><td><b>${esc(p.nama)}</b><div class="tiny muted">${esc(p.nim)} · ${esc(akad(p.prodi_id).prodi)}</div></td><td style="white-space:nowrap">Smt ${r.dari} → ${r.ke}</td><td style="max-width:280px">${esc(r.keterangan)}${r.catatan_admin ? `<div class="tiny muted">Catatan: ${esc(r.catatan_admin)}</div>` : ''}</td><td>${buktiLinks(r)}</td><td>${SP[r.status]}</td><td class="acts">${r.status === 'menunggu' ? `<button class="ab pri" data-rq="${r.id}">Tinjau</button>` : ''}</td></tr>`; }).join('')}</tbody></table>` : '<p class="empty" style="border:0">Tidak ada pengajuan.</p>'}</div>`;
  $('rqS').addEventListener('change', e => { A.rqStatus = e.target.value; aPengajuan(); });
  $('aMain').querySelectorAll('[data-rq]').forEach(b => b.addEventListener('click', () => reviewRequest(+b.dataset.rq)));
  bindBukti($('aMain'));
}
const buktiLinks = r => [r.bukti_path ? `<button type="button" class="ab" data-bukti="${esc(r.bukti_path)}">Buka file</button>` : '', safeUrl(r.bukti_link) ? `<a class="ab" href="${esc(safeUrl(r.bukti_link))}" target="_blank" rel="noopener noreferrer">Buka tautan</a>` : ''].filter(Boolean).join(' ') || '<span class="tiny muted">—</span>';
function bindBukti(root) {
  root.querySelectorAll('[data-bukti]').forEach(b => b.addEventListener('click', async () => {
    try { const d = ok(await sb.storage.from('bukti').createSignedUrl(b.dataset.bukti, 600)); const a = document.createElement('a'); a.href = d.signedUrl; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); }
    catch (ex) { toast(friendly(ex)); }
  }));
}
function reviewRequest(id) {
  const r = D.req.find(x => x.id === id), p = D.profiles.find(x => x.id === r.user_id) || {};
  openDrawer('Tinjau pengajuan semester', `<div class="idgrid">${[['Mahasiswa', p.nama], ['NIM', p.nim], ['Program studi', akad(p.prodi_id).prodi], ['Perubahan', `Semester ${r.dari} → ${r.ke}`], ['Diajukan', fmtD(r.created_at)]].map(([k, v]) => `<div><span>${k}</span><b>${esc(v ?? '—')}</b></div>`).join('')}</div>
    <div><b class="small">Laporan mahasiswa</b><p style="margin-top:4px">${esc(r.keterangan) || '—'}</p></div><div><b class="small">Bukti</b><div style="margin-top:6px">${buktiLinks(r)}</div></div>
    <fieldset><legend>Keputusan</legend><div class="radios"><label><input type="radio" name="kep" value="1" checked> Setujui (semester menjadi ${r.ke})</label><label><input type="radio" name="kep" value="0"> Tolak</label></div>
    <label class="field" style="margin-top:8px">Catatan untuk mahasiswa<textarea id="rq_cat" style="min-height:70px" placeholder="Opsional saat menyetujui, disarankan saat menolak"></textarea></label></fieldset>`,
  async () => {
    const setuju = $('dForm').querySelector('[name=kep]:checked').value === '1', cat = $('rq_cat').value.trim();
    if (!setuju && !cat) throw 'Tulis alasan penolakan agar mahasiswa tahu yang perlu diperbaiki.';
    ok(await sb.rpc('putuskan_pengajuan', {p_id: id, p_setuju: setuju, p_catatan: cat}));
    Object.assign(r, {status: setuju ? 'disetujui' : 'ditolak', catatan_admin: cat, diputus_at: new Date().toISOString()});
    if (setuju) p.semester = r.ke;
    toast(setuju ? `Disetujui. ${p.nama} kini semester ${r.ke}.` : 'Pengajuan ditolak.'); renderAdmin();
  }, {save: 'Simpan keputusan'});
  bindBukti($('dForm'));
}

function aStruktur() {
  if (A.selRum && !rumById(A.selRum)) A.selRum = null; if (!A.selRum) A.selRum = (S.rumpun[0] || {}).id;
  const fs = S.fakultas.filter(f => f.rumpun_id === A.selRum); if (!fs.some(f => f.id === A.selFak)) A.selFak = (fs[0] || {}).id;
  const ps = S.prodi.filter(p => p.fakultas_id === A.selFak);
  const li = (cur, attrs, name, sub, kind, id) => `<div class="li" ${attrs} aria-current="${cur}" tabindex="0"><span><b>${esc(name)}</b>${sub ? `<div class="tiny muted">${esc(sub)}</div>` : ''}</span><span style="display:flex;gap:4px;flex:none"><button type="button" class="ab" data-ed="${kind}" data-id="${esc(id)}">Edit</button><button type="button" class="ab dang" data-del="${kind}" data-id="${esc(id)}">Hapus</button></span></div>`;
  $('aMain').innerHTML = head('Struktur akademik') + `<p class="small muted" style="margin:-4px 0 12px">Rumpun dan fakultas tampil di formulir pendaftaran mahasiswa. Pilih rumpun untuk melihat fakultasnya, lalu pilih fakultas untuk melihat prodinya.</p>
    <div class="cols3">
      <div class="panel"><header>Rumpun<button class="ab pri" data-add="rumpun">+ Tambah</button></header>${S.rumpun.map(r => li(r.id === A.selRum, `data-selrum="${esc(r.id)}"`, r.nama, `${S.fakultas.filter(f => f.rumpun_id === r.id).length} fakultas · kode ${r.id}`, 'rumpun', r.id)).join('') || '<p class="empty" style="border:0">Kosong</p>'}</div>
      <div class="panel"><header>Fakultas${A.selRum ? ` · ${esc(rumById(A.selRum).nama)}` : ''}<button class="ab pri" data-add="fakultas" ${A.selRum ? '' : 'disabled'}>+ Tambah</button></header>${fs.map(f => li(f.id === A.selFak, `data-selfak="${f.id}"`, f.nama, `${S.prodi.filter(p => p.fakultas_id === f.id).length} prodi`, 'fakultas', f.id)).join('') || '<p class="empty" style="border:0">Belum ada fakultas</p>'}</div>
      <div class="panel"><header>Jurusan / prodi<button class="ab pri" data-add="prodi" ${A.selFak ? '' : 'disabled'}>+ Tambah</button></header>${ps.map(p => li(false, '', `${p.jenjang} ${p.nama}`, `${D.profiles.filter(x => x.prodi_id === p.id && x.role === 'mahasiswa').length} mahasiswa · ${D.mk.filter(m => m.prodi_id === p.id).length} mata kuliah`, 'prodi', p.id)).join('') || '<p class="empty" style="border:0">Belum ada prodi</p>'}</div>
    </div>`;
  const root = $('aMain');
  root.querySelectorAll('[data-selrum]').forEach(el => el.addEventListener('click', e => { if (e.target.closest('button')) return; A.selRum = el.dataset.selrum; A.selFak = null; aStruktur(); }));
  root.querySelectorAll('[data-selfak]').forEach(el => el.addEventListener('click', e => { if (e.target.closest('button')) return; A.selFak = +el.dataset.selfak; aStruktur(); }));
  root.querySelectorAll('.li').forEach(el => el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target === el) el.click(); }));
  root.querySelectorAll('[data-add]').forEach(b => b.addEventListener('click', () => strukturForm(b.dataset.add, null)));
  root.querySelectorAll('[data-ed]').forEach(b => b.addEventListener('click', () => strukturForm(b.dataset.ed, b.dataset.ed === 'rumpun' ? b.dataset.id : +b.dataset.id)));
  armDelete(root, '[data-del]', 'Yakin?', async b => {
    const t = b.dataset.del, id = t === 'rumpun' ? b.dataset.id : +b.dataset.id;
    ok(await sb.from(t).delete().eq('id', id)); await loadStruktur(); await loadAdmin(); toast('Terhapus.'); renderAdmin();
  });
}
function strukturForm(kind, id) {
  const cur = id == null ? null : S[kind].find(x => x.id === id);
  const html = kind === 'rumpun' ? `<label class="field">Kode <span class="hint">huruf besar tanpa spasi, tidak bisa diubah</span><input type="text" id="s_id" value="${esc(cur ? cur.id : '')}" ${cur ? 'disabled' : ''} maxlength="20"></label><label class="field">Nama rumpun<input type="text" id="s_nama" value="${esc(cur ? cur.nama : '')}" maxlength="60"></label><label class="field">Urutan tampil<input type="number" id="s_urut" value="${cur ? cur.urutan : S.rumpun.length + 1}"></label>`
    : kind === 'fakultas' ? `<label class="field">Rumpun<select id="s_parent">${S.rumpun.map(r => `<option value="${esc(r.id)}" ${r.id === (cur ? cur.rumpun_id : A.selRum) ? 'selected' : ''}>${esc(r.nama)}</option>`).join('')}</select></label><label class="field">Nama fakultas<input type="text" id="s_nama" value="${esc(cur ? cur.nama : '')}" maxlength="90" placeholder="Fakultas …"></label><label class="field">Urutan tampil<input type="number" id="s_urut" value="${cur ? cur.urutan : 0}"></label>`
    : `<label class="field">Fakultas<select id="s_parent">${S.fakultas.map(f => `<option value="${f.id}" ${f.id === (cur ? cur.fakultas_id : A.selFak) ? 'selected' : ''}>${esc(f.nama)}</option>`).join('')}</select></label><div class="two"><label class="field">Jenjang<select id="s_jenjang">${['D3', 'D4', 'S1', 'S2', 'S3'].map(j => `<option ${j === (cur ? cur.jenjang : 'S1') ? 'selected' : ''}>${j}</option>`).join('')}</select></label><label class="field">Urutan tampil<input type="number" id="s_urut" value="${cur ? cur.urutan : 0}"></label></div><label class="field">Nama jurusan / prodi<input type="text" id="s_nama" value="${esc(cur ? cur.nama : '')}" maxlength="90"></label>`;
  openDrawer(`${cur ? 'Ubah' : 'Tambah'} ${kind === 'prodi' ? 'jurusan / prodi' : kind}`, html, async () => {
    const nama = $('s_nama').value.trim(); if (!nama) throw 'Nama wajib diisi.';
    const row = {nama, urutan: +$('s_urut').value || 0};
    if (kind === 'rumpun' && !cur) { row.id = $('s_id').value.trim().toUpperCase(); if (!/^[A-Z0-9_]{2,20}$/.test(row.id)) throw 'Kode 2–20 huruf besar/angka tanpa spasi.'; }
    if (kind === 'fakultas') row.rumpun_id = $('s_parent').value;
    if (kind === 'prodi') { row.fakultas_id = +$('s_parent').value; row.jenjang = $('s_jenjang').value; }
    if (cur) ok(await sb.from(kind).update(row).eq('id', id).select().single()); else ok(await sb.from(kind).insert(row).select().single());
    await loadStruktur(); toast('Tersimpan.'); renderAdmin();
  });
}

function aMatakuliah() {
  if (A.mkEdit) return mkEditor(A.mkEdit);
  const rows = D.mk.filter(m => inProdiFilter(m.prodi_id) && (!A.sem || m.semester === +A.sem) && matchQ(m.kode, m.nama)).sort((a, b) => a.prodi_id - b.prodi_id || a.semester - b.semester || a.urutan - b.urutan);
  $('aMain').innerHTML = head('Mata kuliah & pertemuan', '<button class="ab pri" id="mkNew">+ Tambah mata kuliah</button>') + filterBar({ph: 'Kode atau nama'}) + `<div class="tbl">${rows.length ? `<table><thead><tr><th>Kode</th><th>Mata kuliah</th><th>Program studi</th><th class="num">Smt</th><th class="num">SKS</th><th class="num">Materi terisi</th><th class="num">Video</th><th></th></tr></thead><tbody>${rows.map(m => { const ps = ptOf(m.id).filter(p => p.jenis === 'kuliah'), filled = ps.filter(p => p.judul).length; return `<tr><td>${esc(m.kode)}</td><td><b>${esc(m.nama)}</b></td><td>${esc(akad(m.prodi_id).prodi)}</td><td class="num">${m.semester}</td><td class="num">${m.sks}</td><td class="num">${filled < 14 ? `<span class="pill wait">${filled}/14</span>` : '14/14'}</td><td class="num">${D.vid.filter(v => ptOf(m.id).some(p => p.id === v.pertemuan_id)).length}</td><td class="acts"><button class="ab pri" data-pt="${m.id}">Pertemuan</button> <button class="ab" data-ed="${m.id}">Edit</button> <button class="ab dang" data-del="${m.id}">Hapus</button></td></tr>`; }).join('')}</tbody></table>` : '<p class="empty" style="border:0">Tidak ada mata kuliah untuk filter ini.</p>'}</div>`;
  bindFilters(aMatakuliah);
  const root = $('aMain');
  $('mkNew').addEventListener('click', () => mkForm(null));
  root.querySelectorAll('[data-ed]').forEach(b => b.addEventListener('click', () => mkForm(+b.dataset.ed)));
  root.querySelectorAll('[data-pt]').forEach(b => b.addEventListener('click', () => { A.mkEdit = +b.dataset.pt; aMatakuliah(); }));
  armDelete(root, '[data-del]', 'Yakin? 16 pertemuan & video ikut terhapus', async b => { ok(await sb.from('matakuliah').delete().eq('id', +b.dataset.del)); await loadAdmin(); toast('Mata kuliah dihapus.'); renderAdmin(); });
}
function mkForm(id) {
  const m = id ? mkById(id) : {prodi_id: +A.prodi || null, semester: +A.sem || 1, kode: '', nama: '', sks: 3, deskripsi: '', urutan: 0};
  openDrawer(id ? 'Ubah mata kuliah' : 'Tambah mata kuliah', `<label class="field">Program studi<select id="k_prodi">${prodiOpts(m.prodi_id, 'Pilih program studi…')}</select></label>
    <div class="two"><label class="field">Semester<select id="k_sem">${Array.from({length: 14}, (_, i) => i + 1).map(n => `<option ${n === m.semester ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label class="field">SKS<input type="number" id="k_sks" min="0" max="12" value="${m.sks}"></label></div>
    <div class="two"><label class="field">Kode<input type="text" id="k_kode" maxlength="20" value="${esc(m.kode)}" placeholder="EL2101"></label><label class="field">Urutan tampil<input type="number" id="k_urut" value="${m.urutan}"></label></div>
    <label class="field">Nama mata kuliah<input type="text" id="k_nama" maxlength="120" value="${esc(m.nama)}"></label>
    <label class="field">Deskripsi singkat<textarea id="k_desk" maxlength="400" style="min-height:70px">${esc(m.deskripsi)}</textarea></label>
    ${id ? '' : '<p class="tiny muted">16 pertemuan (P1–P7, UTS, P8–P14, UAS) dibuat otomatis. Isi topiknya lewat tombol Pertemuan.</p>'}`,
  async () => {
    const row = {prodi_id: +$('k_prodi').value, semester: +$('k_sem').value, sks: +$('k_sks').value, kode: $('k_kode').value.trim().toUpperCase(), nama: $('k_nama').value.trim(), deskripsi: $('k_desk').value.trim(), urutan: +$('k_urut').value || 0};
    if (!row.prodi_id) throw 'Pilih program studi.'; if (!row.kode) throw 'Isi kode mata kuliah.'; if (!row.nama) throw 'Isi nama mata kuliah.'; if (!(row.sks >= 0 && row.sks <= 12)) throw 'SKS 0 sampai 12.';
    const r = id ? ok(await sb.from('matakuliah').update(row).eq('id', id).select().single()) : ok(await sb.from('matakuliah').insert(row).select().single());
    await loadAdmin(); toast('Mata kuliah tersimpan.'); if (!id) A.mkEdit = r.id; renderAdmin();
  });
}
function mkEditor(id) {
  const m = mkById(id); if (!m) { A.mkEdit = null; return aMatakuliah(); }
  const ps = ptOf(id);
  $('aMain').innerHTML = head(`${esc(m.kode)} · ${esc(m.nama)}`, `<button class="ab" id="mkBack">← Semua mata kuliah</button><button class="ab" id="mkEdit">Edit mata kuliah</button>`) +
    `<p class="small muted" style="margin:-4px 0 12px">${esc(akad(m.prodi_id).prodi)} · Semester ${m.semester} · ${m.sks} SKS. Setiap mata kuliah punya 16 pertemuan: P1–P7, UTS, P8–P14, UAS.</p>
    <div class="tbl"><table><thead><tr><th>Pertemuan</th><th>Topik & materi</th><th>Video</th><th>Soal latihan</th><th></th></tr></thead><tbody>${ps.map(p => { const vs = D.vid.filter(v => v.pertemuan_id === p.id), qs = soalOf(p.id); return `<tr><td style="white-space:nowrap"><b>${esc(labelL(p))}</b></td>
      <td><b>${p.judul ? esc(p.judul) : '<span class="pill wait">Topik belum diisi</span>'}</b>${p.ringkasan ? `<div class="tiny muted">${esc(p.ringkasan.slice(0, 140))}${p.ringkasan.length > 140 ? '…' : ''}</div>` : ''}${(p.poin || []).length ? `<div class="tiny muted">${p.poin.length} poin penting</div>` : ''}</td>
      <td style="min-width:190px">${vs.map(v => `<div style="display:flex;gap:4px;align-items:center;margin-bottom:4px"><span class="small" style="flex:1">${esc(v.judul)}</span><button class="ab" data-ved="${v.id}">Edit</button><button class="ab dang" data-vdel="${v.id}">Hapus</button></div>`).join('')}<button class="ab" data-vadd="${p.id}">+ Video</button></td>
      <td style="min-width:210px">${qs.map((q, i) => `<div style="display:flex;gap:4px;align-items:center;margin-bottom:4px"><span class="small" style="flex:1">${i + 1}. ${esc(q.pertanyaan.slice(0, 60))}${q.pertanyaan.length > 60 ? '…' : ''}</span><button class="ab" data-qed="${q.id}">Edit</button><button class="ab dang" data-qdel="${q.id}">Hapus</button></div>`).join('')}<button class="ab" data-qadd="${p.id}">+ Soal</button></td>
      <td class="acts"><button class="ab pri" data-ped="${p.id}">Edit materi</button></td></tr>`; }).join('')}</tbody></table></div>`;
  const root = $('aMain');
  $('mkBack').addEventListener('click', () => { A.mkEdit = null; aMatakuliah(); });
  $('mkEdit').addEventListener('click', () => mkForm(id));
  root.querySelectorAll('[data-ped]').forEach(b => b.addEventListener('click', () => ptForm(+b.dataset.ped)));
  root.querySelectorAll('[data-vadd]').forEach(b => b.addEventListener('click', () => videoForm(null, +b.dataset.vadd)));
  root.querySelectorAll('[data-ved]').forEach(b => b.addEventListener('click', () => videoForm(+b.dataset.ved)));
  armDelete(root, '[data-vdel]', 'Yakin?', async b => { ok(await sb.from('videos').delete().eq('id', +b.dataset.vdel)); D.vid = D.vid.filter(v => v.id !== +b.dataset.vdel); toast('Video dihapus.'); renderAdmin(); });
  root.querySelectorAll('[data-qadd]').forEach(b => b.addEventListener('click', () => soalForm(null, +b.dataset.qadd)));
  root.querySelectorAll('[data-qed]').forEach(b => b.addEventListener('click', () => soalForm(+b.dataset.qed)));
  armDelete(root, '[data-qdel]', 'Yakin? Jawaban ikut terhapus', async b => { ok(await sb.from('soal').delete().eq('id', +b.dataset.qdel)); D.soal = D.soal.filter(q => q.id !== +b.dataset.qdel); D.jaw = D.jaw.filter(j => j.soal_id !== +b.dataset.qdel); toast('Soal dihapus.'); renderAdmin(); });
}
function soalForm(id, pid) {
  const q = id ? D.soal.find(x => x.id === id) : {pertemuan_id: pid, pertanyaan: '', petunjuk: '', urutan: soalOf(pid).length};
  const p = D.pt.find(x => x.id === q.pertemuan_id), m = mkById(p.mk_id);
  openDrawer(`${id ? 'Ubah' : 'Tambah'} soal · ${labelL(p)}`, `<p class="small muted">${esc(m.kode)} · ${esc(m.nama)} · ${esc(ptTitle(p))}</p>
    <label class="field">Pertanyaan<textarea id="q_tanya" maxlength="2000" style="min-height:110px">${esc(q.pertanyaan)}</textarea></label>
    <label class="field">Petunjuk menjawab <span class="hint">opsional, mis. "foto langkah pengerjaanmu"</span><textarea id="q_tunjuk" maxlength="500" style="min-height:60px">${esc(q.petunjuk)}</textarea></label>
    <label class="field">Urutan<input type="number" id="q_urut" value="${q.urutan}"></label>
    <p class="tiny muted">Mahasiswa menjawab dengan teks dan/atau foto dari kamera. Jawaban dinilai di menu Jawaban latihan.</p>`,
  async () => {
    const row = {pertemuan_id: q.pertemuan_id, pertanyaan: $('q_tanya').value.trim(), petunjuk: $('q_tunjuk').value.trim(), urutan: +$('q_urut').value || 0};
    if (!row.pertanyaan) throw 'Tulis pertanyaannya.';
    const r = id ? ok(await sb.from('soal').update(row).eq('id', id).select().single()) : ok(await sb.from('soal').insert(row).select().single());
    D.soal = D.soal.filter(x => x.id !== r.id).concat(r); toast('Soal tersimpan.'); renderAdmin();
  });
}
function aJawaban() {
  A.jwStatus ||= 'dikirim';
  const rows = D.jaw.map(j => { const q = D.soal.find(x => x.id === j.soal_id), p = q && D.pt.find(x => x.id === q.pertemuan_id), m = p && mkById(p.mk_id), u = D.profiles.find(x => x.id === j.user_id) || {}; return {j, q, p, m, u}; })
    .filter(({j, m, u}) => m && inProdiFilter(m.prodi_id) && (!A.sem || m.semester === +A.sem) && (!A.mk || m.id === +A.mk) && (A.jwStatus === 'semua' || j.status === A.jwStatus) && matchQ(u.nama, u.nim, j.teks));
  $('aMain').innerHTML = head('Jawaban latihan') + filterBar({mk: true, ph: 'Nama, NIM, atau isi jawaban'}) +
    `<div class="afil" style="margin-top:-4px"><label>Status<select id="jwS">${[['dikirim', 'Perlu dinilai'], ['dinilai', 'Sudah dinilai'], ['semua', 'Semua']].map(([k, t]) => `<option value="${k}" ${A.jwStatus === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
    <div class="tbl">${rows.length ? `<table><thead><tr><th>Dikirim</th><th>Mahasiswa</th><th>Mata kuliah · pertemuan</th><th>Soal</th><th>Jawaban</th><th>Status</th><th></th></tr></thead><tbody>${rows.map(({j, q, p, m, u}) => `<tr><td style="white-space:nowrap">${fmtD(j.updated_at || j.created_at)}</td><td><b>${esc(u.nama)}</b><div class="tiny muted">${esc(u.nim || '')}</div></td><td>${esc(m.kode)} · ${esc(labelL(p))}<div class="tiny muted">${esc(m.nama)}</div></td><td style="max-width:240px" class="small">${esc(q.pertanyaan.slice(0, 90))}${q.pertanyaan.length > 90 ? '…' : ''}</td><td style="max-width:220px" class="small">${j.teks ? esc(j.teks.slice(0, 80)) + (j.teks.length > 80 ? '…' : '') : ''}${j.foto_path ? ' <span class="pill">Foto</span>' : ''}</td><td>${j.status === 'dinilai' ? `<span class="pill ok">${+j.nilai}</span>` : '<span class="pill wait">Perlu dinilai</span>'}</td><td class="acts"><button class="ab pri" data-grade="${j.id}">${j.status === 'dinilai' ? 'Ubah nilai' : 'Nilai'}</button></td></tr>`).join('')}</tbody></table>` : '<p class="empty" style="border:0">Tidak ada jawaban untuk filter ini.</p>'}</div>`;
  bindFilters(aJawaban);
  $('jwS').addEventListener('change', e => { A.jwStatus = e.target.value; aJawaban(); });
  $('aMain').querySelectorAll('[data-grade]').forEach(b => b.addEventListener('click', () => gradeForm(+b.dataset.grade)));
}
function gradeForm(id) {
  const j = D.jaw.find(x => x.id === id), q = D.soal.find(x => x.id === j.soal_id), p = D.pt.find(x => x.id === q.pertemuan_id), m = mkById(p.mk_id), u = D.profiles.find(x => x.id === j.user_id) || {};
  openDrawer(`Nilai jawaban · ${u.nama || ''}`, `<p class="small muted">${esc(m.kode)} · ${esc(m.nama)} · ${esc(labelL(p))}</p>
    <div><b class="small">Soal</b><p style="margin-top:4px">${esc(q.pertanyaan)}</p></div>
    <div><b class="small">Jawaban tertulis</b><div class="answer" style="margin-top:4px">${j.teks ? esc(j.teks) : '<span class="muted">—</span>'}</div></div>
    ${j.foto_path ? `<div><b class="small">Foto jawaban</b><img class="photo-full" data-foto="${esc(j.foto_path)}" alt="Foto jawaban ${esc(u.nama || '')}" style="margin-top:6px"></div>` : ''}
    <div class="two"><label class="field">Nilai (0–100)<input type="number" id="g_nilai" min="0" max="100" step="0.5" value="${j.nilai ?? ''}"></label><span></span></div>
    <label class="field">Komentar untuk mahasiswa<textarea id="g_kom" maxlength="1000" style="min-height:80px">${esc(j.komentar || '')}</textarea></label>`,
  async () => {
    const v = $('g_nilai').value.trim(); if (v === '' || !(+v >= 0 && +v <= 100)) throw 'Isi nilai 0 sampai 100.';
    const r = ok(await sb.from('jawaban').update({status: 'dinilai', nilai: +v, komentar: $('g_kom').value.trim(), dinilai_at: new Date().toISOString()}).eq('id', id).select().single());
    Object.assign(j, r); toast('Nilai tersimpan.'); renderAdmin();
  }, {save: 'Simpan nilai'});
  fillFotos($('dForm'));
}
function aBank() {
  A.bkView ||= 'soal';
  const rq = D.bank.map(b => { const p = ptById(b.pertemuan_id), m = p && mkById(p.mk_id); return {b, p, m, k: D.kunci.find(x => x.soal_id === b.id)}; })
    .filter(({b, m}) => m && inProdiFilter(m.prodi_id) && (!A.sem || m.semester === +A.sem) && (!A.mk || m.id === +A.mk) && matchQ(b.pertanyaan, m.nama, m.kode))
    .sort((x, y) => x.m.prodi_id - y.m.prodi_id || x.m.semester - y.m.semester || x.m.urutan - y.m.urutan || x.p.urutan - y.p.urutan || x.b.id - y.b.id);
  const rt = D.tryout.map(t => ({t, m: mkById(t.mk_id), u: D.profiles.find(x => x.id === t.user_id) || {}}))
    .filter(({m, u}) => m && inProdiFilter(m.prodi_id) && (!A.sem || m.semester === +A.sem) && (!A.mk || m.id === +A.mk) && matchQ(u.nama, u.nim, m.nama, m.kode));
  $('aMain').innerHTML = head('Bank soal & tryout', '<button class="ab pri" id="bkAdd">+ Soal pilihan ganda</button>') + filterBar({mk: true, ph: 'Cari soal, mata kuliah, atau mahasiswa'}) +
    `<div class="seg" role="group" aria-label="Tampilan" style="margin-bottom:12px"><button type="button" data-bkv="soal" aria-pressed="${A.bkView === 'soal'}">Soal (${rq.length})</button><button type="button" data-bkv="hasil" aria-pressed="${A.bkView === 'hasil'}">Hasil tryout (${rt.length})</button></div>
    <p class="small muted" style="margin:-4px 0 10px">Soal pertemuan 1–7 dipakai tryout UTS, pertemuan 8–14 dipakai tryout UAS. Kunci jawaban hanya terlihat oleh Admin.</p>` +
    (A.bkView === 'soal' ? `<div class="tbl">${rq.length ? `<table><thead><tr><th>Mata kuliah · pertemuan</th><th>Cakupan</th><th>Pertanyaan</th><th>Kunci</th><th>Tingkat</th><th></th></tr></thead><tbody>${rq.map(({b, p, m, k}) => `<tr><td><b>${esc(m.kode)}</b> · ${esc(labelL(p))}<div class="tiny muted">${esc(m.nama)} · Smt ${m.semester}</div></td><td>${inScope(p, 'uts') ? 'UTS' : 'UAS'}</td><td style="max-width:340px" class="small">${esc(b.pertanyaan.slice(0, 120))}${b.pertanyaan.length > 120 ? '…' : ''}<div class="tiny muted">${b.opsi.length} pilihan</div></td><td>${k ? `<b>${LT[k.kunci]}</b>` : '<span class="pill bad">Belum ada</span>'}</td><td>${cap(b.tingkat)}</td><td class="acts"><button class="ab" data-bked="${b.id}">Edit</button><button class="ab dang" data-bkdel="${b.id}">Hapus</button></td></tr>`).join('')}</tbody></table>` : '<p class="empty" style="border:0">Belum ada soal untuk filter ini.</p>'}</div>`
      : `<div class="tbl">${rt.length ? `<table><thead><tr><th>Waktu</th><th>Mahasiswa</th><th>Mata kuliah</th><th>Jenis</th><th class="num">Nilai</th><th class="num">Benar</th><th>Durasi</th><th></th></tr></thead><tbody>${rt.map(({t, m, u}) => `<tr><td style="white-space:nowrap">${fmtDT(t.created_at)}</td><td><b>${esc(u.nama || '—')}</b><div class="tiny muted">${esc(u.nim || '')}</div></td><td>${esc(m.kode)} · ${esc(m.nama)}</td><td>${JEN[t.jenis]}</td><td class="num"><b>${fmtSkor(t.skor)}</b></td><td class="num">${t.benar}/${t.total}</td><td>${durTxt(t.durasi_detik)}</td><td class="acts"><button class="ab dang" data-thdel="${t.id}">Hapus</button></td></tr>`).join('')}</tbody></table>` : '<p class="empty" style="border:0">Belum ada hasil tryout untuk filter ini.</p>'}</div>`);
  bindFilters(aBank);
  const root = $('aMain');
  root.querySelectorAll('[data-bkv]').forEach(b => b.addEventListener('click', () => { A.bkView = b.dataset.bkv; aBank(); }));
  $('bkAdd').addEventListener('click', () => bankForm(null));
  root.querySelectorAll('[data-bked]').forEach(b => b.addEventListener('click', () => bankForm(+b.dataset.bked)));
  armDelete(root, '[data-bkdel]', 'Yakin?', async b => { const id = +b.dataset.bkdel; ok(await sb.from('bank_soal').delete().eq('id', id)); D.bank = D.bank.filter(x => x.id !== id); D.kunci = D.kunci.filter(x => x.soal_id !== id); toast('Soal dihapus.'); renderAdmin(); });
  armDelete(root, '[data-thdel]', 'Yakin?', async b => { const id = +b.dataset.thdel; ok(await sb.from('tryout_hasil').delete().eq('id', id)); D.tryout = D.tryout.filter(x => x.id !== id); toast('Hasil tryout dihapus.'); renderAdmin(); });
}
function bankForm(id) {
  const b = id ? D.bank.find(x => x.id === id) : null, k = (b && D.kunci.find(x => x.soal_id === id)) || {}, p0 = b ? ptById(b.pertemuan_id) : null;
  const mk0 = p0 ? p0.mk_id : A.mk ? +A.mk : null;
  const mks = D.mk.filter(m => inProdiFilter(m.prodi_id) && (!A.sem || m.semester === +A.sem)).sort((x, y) => x.prodi_id - y.prodi_id || x.semester - y.semester || x.urutan - y.urutan);
  if (mk0 && !mks.some(m => m.id === mk0)) mks.unshift(mkById(mk0));
  if (!mks.length) { toast('Belum ada mata kuliah untuk filter ini.'); return; }
  const opsi = b ? b.opsi.slice() : ['', '', '', '']; while (opsi.length < 5) opsi.push('');
  openDrawer(id ? 'Ubah soal pilihan ganda' : 'Tambah soal pilihan ganda', `
    <label class="field">Mata kuliah<select id="bk_mk">${mks.map(m => `<option value="${m.id}" ${m.id === mk0 ? 'selected' : ''}>${esc(m.kode)} · ${esc(m.nama)} (Smt ${m.semester} · ${esc(akad(m.prodi_id).prodi)})</option>`).join('')}</select></label>
    <label class="field">Pertemuan / topik<select id="bk_pt"></select><span class="hint">Pertemuan 1–7 masuk tryout UTS, 8–14 masuk tryout UAS.</span></label>
    <label class="field">Pertanyaan<textarea id="bk_q" maxlength="2000" style="min-height:90px">${esc(b ? b.pertanyaan : '')}</textarea></label>
    <fieldset class="field" style="border:0;padding:0;margin:0"><legend>Pilihan jawaban <span class="hint">tandai bulatan pada kunci jawaban; D dan E boleh dikosongkan</span></legend>
      <div class="bkopts">${opsi.map((o, i) => `<div class="bkopt"><input type="radio" name="bk_k" value="${i}" ${k.kunci === i ? 'checked' : ''} aria-label="Jadikan ${LT[i]} kunci jawaban"><b>${LT[i]}</b><input type="text" id="bk_o${i}" maxlength="500" value="${esc(o)}" placeholder="${i < 2 ? 'Wajib diisi' : 'Opsional'}" aria-label="Pilihan ${LT[i]}"></div>`).join('')}</div></fieldset>
    <label class="field">Tingkat kesulitan<select id="bk_t">${['mudah', 'sedang', 'sulit'].map(t => `<option value="${t}" ${(b ? b.tingkat : 'sedang') === t ? 'selected' : ''}>${cap(t)}</option>`).join('')}</select></label>
    <label class="field">Pembahasan <span class="hint">tampil setelah mahasiswa menjawab</span><textarea id="bk_b" maxlength="2000" style="min-height:80px">${esc(k.pembahasan || '')}</textarea></label>`,
  async () => {
    const all5 = [0, 1, 2, 3, 4].map(i => $('bk_o' + i).value.trim()); let n = 5; while (n > 0 && !all5[n - 1]) n--; const o = all5.slice(0, n);
    const q = $('bk_q').value.trim(), kc = document.querySelector('[name=bk_k]:checked'), ptId = +$('bk_pt').value, tk = $('bk_t').value, bh = $('bk_b').value.trim();
    if (!q) throw 'Tulis pertanyaannya.';
    if (o.length < 2) throw 'Isi minimal dua pilihan jawaban (A dan B).';
    if (o.some(x => !x)) throw 'Ada pilihan kosong di antara pilihan yang terisi.';
    if (!kc) throw 'Tandai kunci jawaban dengan bulatan di samping pilihan.';
    if (+kc.value >= o.length) throw 'Kunci jawaban menunjuk pilihan yang kosong.';
    if (!ptId) throw 'Pilih pertemuan.';
    const nid = +ok(await sb.rpc('simpan_bank_soal', {p_id: id || null, p_pertemuan: ptId, p_pertanyaan: q, p_opsi: o, p_kunci: +kc.value, p_pembahasan: bh, p_tingkat: tk}));
    const row = {...(b || {created_at: new Date().toISOString()}), id: nid, pertemuan_id: ptId, pertanyaan: q, opsi: o, tingkat: tk};
    D.bank = D.bank.filter(x => x.id !== nid).concat(row); D.kunci = D.kunci.filter(x => x.soal_id !== nid).concat({soal_id: nid, kunci: +kc.value, pembahasan: bh});
    toast('Soal tersimpan.'); renderAdmin();
  });
  const fill = () => { const mid = +$('bk_mk').value; $('bk_pt').innerHTML = ptOf(mid).map(p => `<option value="${p.id}" ${b && p.id === b.pertemuan_id ? 'selected' : ''}>${esc(labelL(p))} · ${esc(ptTitle(p))}</option>`).join(''); };
  $('bk_mk').addEventListener('change', fill); fill();
}
function ptForm(pid) {
  const p = D.pt.find(x => x.id === pid), m = mkById(p.mk_id);
  openDrawer(`${labelL(p)} · ${m.nama}`, `<label class="field">Judul / topik<input type="text" id="p_judul" maxlength="160" value="${esc(p.judul)}"></label>
    <label class="field">Ringkasan materi<textarea id="p_ring" maxlength="2000">${esc(p.ringkasan)}</textarea></label>
    <label class="field">Poin penting <span class="hint">satu poin per baris</span><textarea id="p_poin">${esc((p.poin || []).join('\n'))}</textarea></label>
    <label class="field">Rumus <span class="hint">Satu rumus per baris. Sertakan arti simbol atau satuan jika perlu.</span><textarea id="p_rumus" maxlength="10000">${esc(p.rumus || '')}</textarea></label>
    <label class="field">Teori <span class="hint">Satu konsep per baris.</span><textarea id="p_teori" maxlength="10000">${esc(p.teori || '')}</textarea></label>`,
  async () => {
    const row = {judul: $('p_judul').value.trim(), ringkasan: $('p_ring').value.trim(), poin: lines($('p_poin').value), rumus: $('p_rumus').value.trim(), teori: $('p_teori').value.trim()};
    if (p.jenis === 'kuliah' && !row.judul) throw 'Isi judul/topik pertemuan.';
    Object.assign(p, ok(await sb.from('pertemuan').update(row).eq('id', pid).select().single())); toast('Materi pertemuan tersimpan.'); renderAdmin();
  });
}
function aVideo() {
  const mkOk = m => inProdiFilter(m.prodi_id) && (!A.sem || m.semester === +A.sem) && (!A.mk || m.id === +A.mk);
  const rows = D.vid.map(v => { const p = D.pt.find(x => x.id === v.pertemuan_id), m = p && mkById(p.mk_id); return {v, p, m}; })
    .filter(({m, v}) => m && mkOk(m) && matchQ(v.judul, v.deskripsi, m.nama)).sort((a, b) => a.m.id - b.m.id || a.p.urutan - b.p.urutan || a.v.urutan - b.v.urutan);
  $('aMain').innerHTML = head('Video pembelajaran', '<button class="ab pri" id="vNew">+ Tambah video</button>') + filterBar({mk: true, ph: 'Judul video'}) + `<div class="tbl">${rows.length ? `<table><thead><tr><th>Judul</th><th>Mata kuliah</th><th>Pertemuan</th><th class="num">Durasi</th><th>Sumber</th><th></th></tr></thead><tbody>${rows.map(({v, p, m}) => `<tr><td><b>${esc(v.judul)}</b>${v.deskripsi ? `<div class="tiny muted">${esc(v.deskripsi)}</div>` : ''}</td><td>${esc(m.kode)} · ${esc(m.nama)}<div class="tiny muted">${esc(akad(m.prodi_id).prodi)} · Smt ${m.semester}</div></td><td style="white-space:nowrap">${esc(labelL(p))}</td><td class="num">${esc(v.durasi) || '–'}</td><td><span class="pill">${v.file ? 'File' : 'YouTube'}</span></td><td class="acts"><button class="ab" data-ved="${v.id}">Edit</button> <button class="ab dang" data-vdel="${v.id}">Hapus</button></td></tr>`).join('')}</tbody></table>` : '<p class="empty" style="border:0">Belum ada video untuk filter ini. Tambahkan tautan YouTube atau file video untuk pertemuan tertentu.</p>'}</div>`;
  bindFilters(aVideo);
  const root = $('aMain');
  $('vNew').addEventListener('click', () => videoForm(null));
  root.querySelectorAll('[data-ved]').forEach(b => b.addEventListener('click', () => videoForm(+b.dataset.ved)));
  armDelete(root, '[data-vdel]', 'Yakin?', async b => { ok(await sb.from('videos').delete().eq('id', +b.dataset.vdel)); D.vid = D.vid.filter(v => v.id !== +b.dataset.vdel); toast('Video dihapus.'); renderAdmin(); });
}
function videoForm(id, prePt) {
  const v = id ? D.vid.find(x => x.id === id) : {pertemuan_id: prePt || null, judul: '', deskripsi: '', durasi: '', youtube: '', file: '', urutan: 0};
  const p0 = v.pertemuan_id && D.pt.find(x => x.id === v.pertemuan_id), mk0 = p0 ? p0.mk_id : +A.mk || (A.mkEdit || null);
  const mks = D.mk.slice().sort((a, b) => a.prodi_id - b.prodi_id || a.semester - b.semester || a.urutan - b.urutan);
  openDrawer(id ? 'Ubah video' : 'Tambah video', `<label class="field">Mata kuliah<select id="v_mk"><option value="">Pilih mata kuliah…</option>${mks.map(m => `<option value="${m.id}" ${m.id === mk0 ? 'selected' : ''}>${esc(m.kode + ' · ' + m.nama)} (${esc(akad(m.prodi_id).prodi)}, smt ${m.semester})</option>`).join('')}</select></label>
    <label class="field">Pertemuan<select id="v_pt"></select></label>
    <label class="field">Judul video<input type="text" id="v_judul" maxlength="140" value="${esc(v.judul)}"></label>
    <label class="field">Deskripsi singkat<textarea id="v_desk" maxlength="500" style="min-height:64px">${esc(v.deskripsi)}</textarea></label>
    <label class="field">Transkrip video <span class="hint">Opsional. Tempel teks atau isi subtitle VTT/SRT.</span><textarea id="v_transkrip" maxlength="80000">${esc(v.transkrip || '')}</textarea></label>
    <div class="two"><label class="field">Durasi <span class="hint">menit:detik</span><input type="text" id="v_dur" value="${esc(v.durasi)}" placeholder="12:30"></label><label class="field">Urutan<input type="number" id="v_urut" value="${v.urutan}"></label></div>
    <fieldset><legend>Sumber video</legend><div class="radios"><label><input type="radio" name="v_src" value="yt" ${!v.file ? 'checked' : ''}> Tautan YouTube</label><label><input type="radio" name="v_src" value="up"> Unggah file</label><label><input type="radio" name="v_src" value="url" ${v.file ? 'checked' : ''}> URL / nama file</label></div>
      <label class="field" id="w_yt" style="margin-top:8px">Tautan YouTube<input type="url" id="v_yt" value="${esc(v.youtube)}" placeholder="https://www.youtube.com/watch?v=…"></label>
      <label class="field" id="w_up" style="margin-top:8px">File video <span class="hint">MP4/WebM, maks. 50 MB (paket gratis Supabase)</span><input type="file" id="v_up" accept="video/mp4,video/webm"></label>
      <label class="field" id="w_url" style="margin-top:8px">URL atau nama file<input type="text" id="v_url" value="${esc(v.file)}" placeholder="https://… atau video.mp4"></label></fieldset>`,
  async () => {
    const pid = +$('v_pt').value, src = $('dForm').querySelector('[name=v_src]:checked').value;
    const row = {pertemuan_id: pid, judul: $('v_judul').value.trim(), deskripsi: $('v_desk').value.trim(), transkrip: $('v_transkrip').value.trim(), durasi: $('v_dur').value.trim(), urutan: +$('v_urut').value || 0, youtube: '', file: ''};
    if (!pid) throw 'Pilih mata kuliah dan pertemuan.'; if (!row.judul) throw 'Isi judul video.';
    if (row.durasi && !/^(\d{1,2}:)?\d{1,3}:[0-5]\d$/.test(row.durasi)) throw 'Tulis durasi seperti 12:30 atau 1:05:00.';
    if (src === 'yt') { if (!ytId($('v_yt').value)) throw 'Tautan YouTube belum dikenali.'; row.youtube = $('v_yt').value.trim(); }
    if (src === 'url') { row.file = $('v_url').value.trim(); if (!row.file) throw 'Isi URL atau nama file video.'; if (/^\s*javascript:/i.test(row.file)) throw 'URL tidak valid.'; }
    if (src === 'up') {
      const f = $('v_up').files[0]; if (!f) throw 'Pilih file video.'; if (f.size > 50 * 1024 * 1024) throw 'File lebih dari 50 MB. Kompres dulu atau gunakan YouTube.';
      $('dSave').textContent = 'Mengunggah…';
      const path = `${Date.now()}-${f.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-')}`; ok(await sb.storage.from('videos').upload(path, f, {contentType: f.type}));
      row.file = sb.storage.from('videos').getPublicUrl(path).data.publicUrl;
    }
    const r = id ? ok(await sb.from('videos').update(row).eq('id', id).select().single()) : ok(await sb.from('videos').insert(row).select().single());
    const i = D.vid.findIndex(x => x.id === r.id); if (i >= 0) D.vid[i] = r; else D.vid.push(r);
    toast('Video tersimpan.'); renderAdmin();
  });
  const fillPt = () => { const mk = +$('v_mk').value; $('v_pt').innerHTML = mk ? ptOf(mk).map(p => `<option value="${p.id}" ${p.id === v.pertemuan_id ? 'selected' : ''}>${esc(labelL(p))} · ${esc(ptTitle(p))}</option>`).join('') : '<option value="">Pilih mata kuliah dulu</option>'; };
  const syncSrc = () => { const s = $('dForm').querySelector('[name=v_src]:checked').value; $('w_yt').hidden = s !== 'yt'; $('w_up').hidden = s !== 'up'; $('w_url').hidden = s !== 'url'; };
  $('v_mk').addEventListener('change', fillPt); $('dForm').querySelectorAll('[name=v_src]').forEach(r => r.addEventListener('change', syncSrc)); fillPt(); syncSrc();
}

/* ---------- laci formulir (drawer) ---------- */
let onSave = null, lastFocus = null;
function openDrawer(title, html, save, o = {}) {
  lastFocus = document.activeElement;
  $('dTitle').textContent = title; $('dForm').innerHTML = html; $('dErr').textContent = ''; onSave = save;
  $('dSave').textContent = o.save || 'Simpan'; $('dSave').disabled = false; $('drawer').hidden = false; $('scrim').hidden = false;
  setTimeout(() => { const f = $('dForm').querySelector('input:not([disabled]),select,textarea'); (f || $('dClose')).focus(); }, 30);
}
function closeDrawer() { $('drawer').hidden = true; $('scrim').hidden = true; onSave = null; if (lastFocus && lastFocus.isConnected) lastFocus.focus(); }
$('dClose').addEventListener('click', closeDrawer); $('dCancel').addEventListener('click', closeDrawer); $('scrim').addEventListener('click', closeDrawer);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('drawer').hidden) closeDrawer(); });
$('dForm').addEventListener('submit', async e => {
  e.preventDefault(); if (!onSave) return;
  const b = $('dSave'), t = b.textContent; b.disabled = true; $('dErr').textContent = '';
  try { await onSave(); closeDrawer(); } catch (ex) { $('dErr').textContent = typeof ex === 'string' ? ex : friendly(ex); }
  b.disabled = false; b.textContent = t;
});

/* ================= mulai ================= */
if (!ONLINE) {
  $('demoNote').hidden = false;
  $('demoReset').addEventListener('click', () => { window.KognixDemo.reset(); location.hash = ''; location.reload(); });
}
sb.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT' && ME) { ME = null; renderAuth(); show('auth'); } });
boot();
}
