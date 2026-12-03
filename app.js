/* Kognix Belajar: login, tampilan siswa, dan dashboard admin.
   Data dari Supabase (config.js terisi) atau pratinjau dari data.js (config.js kosong). */
{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const lines = s => String(s || '').split('\n').map(x => x.trim()).filter(Boolean);
let toastT;
const toast = m => { const t = $('toast'); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 2600); };

/* ================= jenjang & kelas (struktur tetap) ================= */
const JENJANG = [
  {id: 'paud', nama: 'PAUD/TK', usia: 'Usia 4–6 tahun', kelas: [{id: 'tk', label: 'PAUD/TK'}]},
  {id: 'sd', nama: 'SD', usia: 'Kelas 1–6', kelas: [1, 2, 3, 4, 5, 6].map(n => ({id: 'sd-' + n, label: 'Kelas ' + n}))},
  {id: 'smp', nama: 'SMP', usia: 'Kelas 7–9', kelas: [7, 8, 9].map(n => ({id: 'smp-' + n, label: 'Kelas ' + n}))},
  {id: 'sma', nama: 'SMA/SMK', usia: 'Kelas 10–12', kelas: [10, 11, 12].map(n => ({id: 'sma-' + n, label: 'Kelas ' + n}))}];
const CLASSES = JENJANG.flatMap(j => j.kelas.map(k => ({...k, lvl: j})));
const findClass = id => CLASSES.find(c => c.id === id);
const classIdx = id => CLASSES.findIndex(c => c.id === id);
const fullName = c => !c ? '?' : c.lvl.id === 'paud' ? 'PAUD/TK' : c.lvl.nama + ' · ' + c.label;
const ART = {
  paud: '<rect x="6" y="34" width="24" height="24" rx="4" fill="#f59e0b"/><rect x="34" y="34" width="24" height="24" rx="4" fill="#e84864"/><rect x="20" y="8" width="24" height="24" rx="4" fill="#1c86c8"/><text x="32" y="26" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="15" fill="#fff">A</text><text x="18" y="52" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="15" fill="#fff">1</text><text x="46" y="52" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="600" font-size="15" fill="#fff">B</text>',
  sd: '<g transform="rotate(-40 32 32)"><rect x="12" y="25" width="34" height="14" rx="2" fill="#f4c440"/><rect x="12" y="25" width="34" height="5" fill="#ffd96b"/><rect x="6" y="25" width="8" height="14" rx="2" fill="#e84864"/><path d="M46 25l12 7-12 7z" fill="#f6d7a8"/><path d="M54 29.7l4 2.3-4 2.3z" fill="#18302a"/></g>',
  smp: '<path d="M25 8h14v4h-2v14l13 22a5 5 0 0 1-4.3 7.5H18.3A5 5 0 0 1 14 48l13-22V12h-2z" fill="#fff" stroke="#18302a" stroke-width="3" stroke-linejoin="round"/><path d="M19.5 40h25l5 8.5a3 3 0 0 1-2.6 4.5H17.1a3 3 0 0 1-2.6-4.5z" fill="#1c86c8"/><circle cx="28" cy="45" r="2.5" fill="#fff"/><circle cx="36" cy="48" r="1.8" fill="#fff"/>',
  sma: '<ellipse cx="32" cy="32" rx="26" ry="10" fill="none" stroke="#6d5bd0" stroke-width="3"/><ellipse cx="32" cy="32" rx="26" ry="10" fill="none" stroke="#6d5bd0" stroke-width="3" transform="rotate(60 32 32)"/><ellipse cx="32" cy="32" rx="26" ry="10" fill="none" stroke="#6d5bd0" stroke-width="3" transform="rotate(-60 32 32)"/><circle cx="32" cy="32" r="6" fill="#e84864"/>'};
const LCOL = {paud: '#f59e0b', sd: '#e84864', smp: '#1c86c8', sma: '#6d5bd0'};

/* ================= penyimpanan data ================= */
const CFG = window.KOGNIX_CONFIG || {};
const ONLINE = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && window.supabase);
const friendly = e => {
  const m = (e && (e.message || e.error_description)) || String(e);
  if (/invalid login credentials/i.test(m)) return 'Email atau kata sandi salah.';
  if (/email not confirmed/i.test(m)) return 'Email belum dikonfirmasi. Buka email dari Supabase lalu klik tautan konfirmasinya.';
  if (/already registered|already been registered/i.test(m)) return 'Email ini sudah terdaftar. Silakan masuk.';
  if (/password should be at least/i.test(m)) return 'Kata sandi minimal 6 karakter.';
  if (/row-level security|permission denied|not authorized|unauthorized/i.test(m)) return 'Akses ditolak: hanya Admin yang boleh mengubah konten.';
  if (/failed to fetch|network/i.test(m)) return 'Tidak bisa terhubung ke server. Periksa koneksi internet.';
  if (/exceeded the maximum allowed size|payload too large/i.test(m)) return 'File terlalu besar untuk diunggah (batas paket gratis Supabase 50 MB).';
  return m;
};

function supaApi() {
  const sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);
  const ok = r => { if (r.error) throw r.error; return r.data; };
  return {
    async session() { const {data} = await sb.auth.getSession(); return data.session ? data.session.user : null; },
    onSignOut(cb) { sb.auth.onAuthStateChange(ev => { if (ev === 'SIGNED_OUT') cb(); }); },
    async signIn(email, password) { return ok(await sb.auth.signInWithPassword({email, password})).user; },
    async signUp(email, password, nama) { const d = ok(await sb.auth.signUp({email, password, options: {data: {nama}}})); return d.session ? d.user : null; },
    async signOut() { await sb.auth.signOut(); },
    async profile(user) { return ok(await sb.from('profiles').select('id,nama,role').eq('id', user.id).single()); },
    async content() {
      const [t, q, v] = await Promise.all([sb.from('topics').select('*').order('urutan'), sb.from('questions').select('*').order('urutan'), sb.from('videos').select('*').order('urutan')]);
      return {topics: ok(t), questions: ok(q), videos: ok(v)};
    },
    async insert(table, row) { return ok(await sb.from(table).insert(row).select().single()); },
    async update(table, id, row) { return ok(await sb.from(table).update(row).eq('id', id).select().single()); },
    async remove(table, id) { ok(await sb.from(table).delete().eq('id', id)); },
    async progress(uid) { const rows = ok(await sb.from('progress').select('kelas,data').eq('user_id', uid)); return Object.fromEntries(rows.map(r => [r.kelas, r.data])); },
    async saveProgress(uid, kelas, data) { ok(await sb.from('progress').upsert({user_id: uid, kelas, data, updated_at: new Date().toISOString()})); },
    async upload(file) {
      const path = Date.now() + '-' + file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-');
      ok(await sb.storage.from('videos').upload(path, file, {contentType: file.type, upsert: false}));
      return sb.storage.from('videos').getPublicUrl(path).data.publicUrl;
    },
    async countSiswa() { const r = await sb.from('profiles').select('id', {count: 'exact', head: true}).eq('role', 'siswa'); return r.error ? null : r.count; }
  };
}

function previewApi() {
  const D = window.KOGNIX || {TOPIK: [], VIDEOS: []};
  let qid = 1, vid = 1, user = null;
  const content = {
    topics: D.TOPIK.map((t, i) => ({id: t.id, kelas: t.kelas, mapel: t.mapel, judul: t.judul, ringkas: t.ringkas, poin: t.poin, contoh: t.contoh, alat: t.alat || null, gambar: t.gambar || null, urutan: i})),
    questions: D.TOPIK.flatMap(t => t.latihan.map((q, k) => ({id: qid++, topic_id: t.id, q: q.q, opsi: q.opsi, jawab: q.jawab, bahas: q.bahas, titik: q.titik || null, urutan: k}))),
    videos: D.VIDEOS.map((v, k) => ({id: vid++, topic_id: v.topik, kelas: v.kelas, mapel: v.mapel, judul: v.judul, deskripsi: v.deskripsi || '', durasi: v.durasi || '', youtube: v.youtube || '', file: v.file || '', poster: v.poster || '', subtitle: v.subtitle || '', urutan: k}))};
  const key = () => 'kognix-pratinjau-' + (user ? user.id : '');
  return {
    preview: true,
    async session() { return null; },
    onSignOut() {},
    async demo(role) { user = {id: 'demo-' + role, email: role + '@pratinjau'}; return user; },
    async signIn() { throw new Error('Login sungguhan belum aktif. Isi config.js dengan data Supabase, atau pakai tombol pratinjau di bawah.'); },
    async signUp() { throw new Error('Pendaftaran belum aktif. Isi config.js dengan data Supabase terlebih dahulu.'); },
    async signOut() { user = null; },
    async profile(u) { return {id: u.id, nama: u.id === 'demo-admin' ? 'Admin Pratinjau' : 'Siswa Pratinjau', role: u.id === 'demo-admin' ? 'admin' : 'siswa'}; },
    async content() { return JSON.parse(JSON.stringify(content)); },
    async insert(table, row) { const r = {...row, id: row.id || (table === 'videos' ? vid++ : qid++)}; return r; },
    async update(table, id, row) { return {...row, id}; },
    async remove() {},
    async progress() { try { return JSON.parse(localStorage.getItem(key())) || {}; } catch (e) { return {}; } },
    async saveProgress(uid, kelas, data) { try { const all = JSON.parse(localStorage.getItem(key()) || '{}'); all[kelas] = data; localStorage.setItem(key(), JSON.stringify(all)); } catch (e) {} },
    async upload(file) { return URL.createObjectURL(file); },
    async countSiswa() { return null; }
  };
}
const api = ONLINE ? supaApi() : previewApi();

/* ================= state & tampilan ================= */
let ME = null, C = {topics: [], questions: [], videos: []}, PROG = {}, asStudent = false;
const show = v => { document.body.dataset.view = v; window.scrollTo(0, 0); };
const topicsOf = k => C.topics.filter(t => t.kelas === k).sort((a, b) => a.urutan - b.urutan);
const questionsOf = tid => C.questions.filter(q => q.topic_id === tid).sort((a, b) => a.urutan - b.urutan || a.id - b.id);
const videosOfTopic = tid => C.videos.filter(v => v.topic_id === tid);
const topicById = id => C.topics.find(t => t.id === id);

async function enter(user) {
  show('loading');
  try {
    ME = await api.profile(user);
    if (!ME.nama) ME.nama = (user.email || '').split('@')[0];
    [C, PROG] = await Promise.all([api.content(), api.progress(user.id)]);
  } catch (e) { show('login'); $('aErr').textContent = friendly(e); return; }
  if (ME.role === 'admin' && !asStudent) openAdmin(); else openSiswa();
}
async function logout() { await api.signOut(); ME = null; asStudent = false; closeDrawer(); show('login'); }
document.querySelectorAll('[data-logout]').forEach(b => b.addEventListener('click', logout));

/* ================= LOGIN ================= */
let mode = 'in';
$('lTiles').innerHTML = JENJANG.map(j => `<div class="ltile"><svg viewBox="0 0 64 64" aria-hidden="true">${ART[j.id]}</svg>${esc(j.nama)}</div>`).join('');
function setMode(m) {
  mode = m; $('tabIn').setAttribute('aria-selected', m === 'in'); $('tabUp').setAttribute('aria-selected', m === 'up');
  $('namaWrap').hidden = m === 'in'; $('aBtn').textContent = m === 'in' ? 'Masuk' : 'Daftar sebagai siswa';
  $('aPass').autocomplete = m === 'in' ? 'current-password' : 'new-password'; $('aErr').textContent = ''; $('aErr').className = 'err';
}
$('tabIn').addEventListener('click', () => setMode('in'));
$('tabUp').addEventListener('click', () => setMode('up'));
$('authForm').addEventListener('submit', async e => {
  e.preventDefault();
  const email = $('aEmail').value.trim(), pass = $('aPass').value, nama = $('aNama').value.trim(), err = $('aErr');
  err.className = 'err';
  if (!/^\S+@\S+\.\S+$/.test(email)) { err.textContent = 'Tulis email yang valid.'; $('aEmail').focus(); return; }
  if (pass.length < 6) { err.textContent = 'Kata sandi minimal 6 karakter.'; $('aPass').focus(); return; }
  if (mode === 'up' && !nama) { err.textContent = 'Tulis namamu dulu.'; $('aNama').focus(); return; }
  $('aBtn').disabled = true; err.textContent = '';
  try {
    if (mode === 'in') await enter(await api.signIn(email, pass));
    else {
      const u = await api.signUp(email, pass, nama);
      if (u) await enter(u);
      else { setMode('in'); err.className = 'okmsg'; err.textContent = 'Akun dibuat! Buka email kamu dan klik tautan konfirmasi, lalu masuk di sini.'; }
    }
  } catch (ex) { err.textContent = friendly(ex); }
  $('aBtn').disabled = false;
});
if (api.preview) {
  $('setupNote').hidden = false; $('demoBox').hidden = false;
  $('demoSiswa').addEventListener('click', async () => enter(await api.demo('siswa')));
  $('demoAdmin').addEventListener('click', async () => enter(await api.demo('admin')));
}
api.onSignOut(() => { if (ME) { ME = null; show('login'); } });

/* ================= SISWA ================= */
let cls = null, lvlView = 'sd', quizTopic = null, vFilter = 'Semua';
const P = (k = cls.id) => (PROG[k] ||= {read: {}, quiz: {}});
const saveT = {};
function persist(k = cls.id) {
  clearTimeout(saveT[k]);
  saveT[k] = setTimeout(() => api.saveProgress(ME.id, k, P(k)).catch(e => toast('Progres belum tersimpan: ' + friendly(e))), 600);
}
function stat(k) {
  const ts = topicsOf(k), p = PROG[k] || {read: {}, quiz: {}};
  const read = ts.filter(t => p.read[t.id]).length;
  const done = ts.filter(t => { const qs = questionsOf(t.id); return qs.length && qs.every(q => (p.quiz[t.id] || {})[q.id] !== undefined); }).length;
  const withQ = ts.filter(t => questionsOf(t.id).length).length;
  const total = ts.length + withQ;
  return {read, done, n: ts.length, withQ, pct: total ? Math.round((read + done) / total * 100) : 0};
}
function setHash(id) { if (location.hash.slice(1) === id) return; try { history.replaceState(null, '', '#' + id); } catch (e) { location.hash = id; } }

function openSiswa() {
  $('adminPrev').hidden = !(ME.role === 'admin');
  $('sNama').textContent = ME.nama; $('sAvatar').textContent = (ME.nama[0] || '?').toUpperCase();
  $('hello').textContent = `Halo, ${ME.nama.split(' ')[0]}! Mau belajar apa hari ini?`;
  const started = Object.keys(PROG).filter(findClass).sort((a, b) => classIdx(a) - classIdx(b));
  cls = findClass(location.hash.slice(1)) || findClass(started[0]) || findClass('sd-5');
  lvlView = cls.lvl.id; quizTopic = null; vFilter = 'Semua';
  setHash(cls.id); show('siswa'); renderSiswa();
}
function choose(id) {
  const c = findClass(id); if (!c) return;
  cls = c; lvlView = c.lvl.id; quizTopic = null; vFilter = 'Semua'; setHash(id); renderSiswa();
}
window.addEventListener('hashchange', () => { if (document.body.dataset.view === 'siswa') { const c = findClass(location.hash.slice(1)); if (c && c !== cls) choose(c.id); } });
function renderSiswa() { document.body.dataset.level = cls.lvl.id; renderPicker(); renderBand(); renderTopics(); renderQuiz(); renderVideos(); renderAllProg(); }

function renderPicker() {
  $('levels').innerHTML = JENJANG.map(j => `<button class="lvl" role="tab" style="--c:${LCOL[j.id]}" aria-selected="${j.id === lvlView}" data-l="${j.id}"><svg viewBox="0 0 64 64" aria-hidden="true">${ART[j.id]}</svg><div><b>${esc(j.nama)}</b><span>${esc(j.usia)}</span></div></button>`).join('');
  const j = JENJANG.find(x => x.id === lvlView);
  $('classes').innerHTML = `<span class="lab">${j.kelas.length > 1 ? 'Pilih kelas:' : 'Kelas:'}</span>` + j.kelas.map(k => { const s = stat(k.id); return `<button type="button" data-c="${k.id}" aria-pressed="${k.id === cls.id}">${esc(k.label)}${PROG[k.id] && s.pct ? `<small>${s.pct}% selesai</small>` : ''}</button>`; }).join('');
}
$('levels').addEventListener('click', e => {
  const b = e.target.closest('[data-l]'); if (!b) return;
  lvlView = b.dataset.l; const j = JENJANG.find(x => x.id === lvlView);
  if (j.kelas.length === 1) choose(j.kelas[0].id); else { renderPicker(); $('classes').querySelector('button').focus(); }
});
$('classes').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) { choose(b.dataset.c); $('materi').scrollIntoView(); } });

function renderBand() {
  const ts = topicsOf(cls.id), maps = [...new Set(ts.map(t => t.mapel))];
  $('cTitle').textContent = fullName(cls); $('curBtn').textContent = fullName(cls);
  const nq = ts.reduce((a, t) => a + questionsOf(t.id).length, 0), nv = C.videos.filter(v => (v.kelas || []).includes(cls.id)).length;
  $('cTags').innerHTML = maps.map(m => `<span class="tag">${esc(m)}</span>`).join('') + `<span class="tag">${ts.length} topik</span><span class="tag">${nq} soal</span><span class="tag">${nv} video</span>`;
  renderProg();
}
function renderProg() {
  const s = stat(cls.id);
  $('pTxt').textContent = s.pct + '%'; $('pBar').style.width = s.pct + '%';
  $('pSub').textContent = `${s.read}/${s.n} materi dipahami · ${s.done}/${s.withQ} latihan selesai`;
}
function renderAllProg() {
  const ks = [...new Set([cls.id, ...Object.keys(PROG).filter(findClass)])].sort((a, b) => classIdx(a) - classIdx(b));
  $('pAll').innerHTML = ks.map(k => { const s = stat(k), c = findClass(k); return `<div class="pcard" style="--acc:${LCOL[c.lvl.id]}"><div class="prog" style="border:0;padding:0"><div class="row"><span>${esc(fullName(c))}</span><span>${s.pct}%</span></div><div class="meter"><i style="width:${s.pct}%"></i></div></div><p class="small">${s.read}/${s.n} materi · ${s.done}/${s.withQ} latihan</p>${k === cls.id ? '<span class="small"><b>Sedang dibuka</b></span>' : `<button class="btn line" data-open="${k}">Buka kelas ini</button>`}</div>`; }).join('');
}
$('pAll').addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) { choose(b.dataset.open); $('pilih').scrollIntoView(); } });

const dots = n => `<div class="dots" role="img" aria-label="${n} titik">${'<i></i>'.repeat(n)}</div>`;
function renderTopics() {
  const p = P();
  $('topics').innerHTML = topicsOf(cls.id).map((t, i) => {
    const c = t.contoh || {}, read = !!p.read[t.id];
    return `<article class="card" style="animation-delay:${i * 60}ms">
      <span class="mp">${esc(t.mapel)}</span><h3>${esc(t.judul)}</h3>
      ${t.ringkas ? `<p class="small" style="font-size:16px">${esc(t.ringkas)}</p>` : ''}
      ${(t.poin || []).length ? `<ul>${t.poin.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${t.alat === 'pecahan' ? '<div class="ftool" data-tool="pecahan"></div>' : ''}
      ${c.soal ? `<div class="ex"><b>Contoh:</b> ${esc(c.soal)}${c.titik ? dots(+c.titik) : ''}${(c.langkah || []).length ? `<ol>${c.langkah.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}</div>` : ''}
      ${t.gambar ? `<img src="${esc(t.gambar)}" alt="Ilustrasi untuk ${esc(t.judul)}" loading="lazy" width="1280" height="720" style="border-radius:16px;border:1px solid var(--line)">` : ''}
      <div class="act"><button class="btn ${read ? 'line' : 'acc'}" data-read="${esc(t.id)}" aria-pressed="${read}">${read ? 'Sudah dipahami ✓' : 'Tandai sudah paham'}</button>
      ${questionsOf(t.id).length ? `<button class="btn line" data-quiz="${esc(t.id)}">Latihan topik ini</button>` : ''}<button class="btn line" data-vid="${esc(t.mapel)}">Video</button></div>
    </article>`; }).join('') || '<p class="lead">Materi untuk kelas ini belum tersedia. Coba kelas lain dulu, ya.</p>';
  document.querySelectorAll('[data-tool=pecahan]').forEach(fractionTool);
}
$('topics').addEventListener('click', e => {
  const r = e.target.closest('[data-read]'), q = e.target.closest('[data-quiz]'), v = e.target.closest('[data-vid]');
  if (r) { const p = P(); p.read[r.dataset.read] = !p.read[r.dataset.read]; persist(); renderTopics(); renderProg(); renderPicker(); renderAllProg(); $('topics').querySelector(`[data-read="${CSS.escape(r.dataset.read)}"]`).focus(); }
  if (q) { quizTopic = q.dataset.quiz; renderQuiz(); $('latihan').scrollIntoView(); }
  if (v) { vFilter = v.dataset.vid; renderVideos(); $('video').scrollIntoView(); }
});

function disc(n, k) {
  if (n === 1) return `<circle r="96" fill="${k ? '#e84864' : '#fff'}" stroke="#1d4d3e" stroke-width="5"/>`;
  let s = '';
  for (let i = 0; i < n; i++) {
    const a0 = -Math.PI / 2 + i * 2 * Math.PI / n, a1 = a0 + 2 * Math.PI / n;
    s += `<path d="M0 0L${(96 * Math.cos(a0)).toFixed(1)} ${(96 * Math.sin(a0)).toFixed(1)}A96 96 0 0 1 ${(96 * Math.cos(a1)).toFixed(1)} ${(96 * Math.sin(a1)).toFixed(1)}Z" fill="${i < k ? '#e84864' : '#fff'}" stroke="#1d4d3e" stroke-width="${n > 16 ? 2.5 : 4}"/>`;
  }
  return s + '<circle r="96" fill="none" stroke="#1d4d3e" stroke-width="5"/>';
}
const fr = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
function fractionTool(el) {
  const bases = [[1, 2], [1, 3], [2, 3], [3, 4]]; let base = [1, 2]; const rid = 'kx' + Math.random().toString(36).slice(2, 7);
  el.innerHTML = `<b>Coba sendiri</b><div class="discs"><div><svg viewBox="-104 -104 208 208" class="dA" role="img"></svg><div class="flab dl"></div></div><span class="eq">=</span><div><svg viewBox="-104 -104 208 208" class="dB" role="img"></svg><div class="flab dr"></div></div></div>
    <div class="frow">${bases.map((b, i) => `<button type="button" class="btn line" data-b="${i}">${b[0]}/${b[1]}</button>`).join('')}</div>
    <div class="frow"><label for="${rid}" style="font-weight:700">Kalikan dengan <span class="kv">×4</span></label><input type="range" id="${rid}" min="1" max="6" value="4"></div>`;
  const draw = () => {
    const k = +el.querySelector('input').value, [a, b] = base;
    el.querySelector('.dA').innerHTML = disc(b, a); el.querySelector('.dA').setAttribute('aria-label', `${a} per ${b}`);
    el.querySelector('.dB').innerHTML = disc(b * k, a * k); el.querySelector('.dB').setAttribute('aria-label', `${a * k} per ${b * k}`);
    el.querySelector('.dl').innerHTML = fr(a, b); el.querySelector('.dr').innerHTML = fr(a * k, b * k); el.querySelector('.kv').textContent = '×' + k;
    el.querySelectorAll('[data-b]').forEach(x => x.setAttribute('aria-pressed', bases[x.dataset.b].join() === base.join()));
  };
  el.addEventListener('click', e => { const x = e.target.closest('[data-b]'); if (x) { base = bases[x.dataset.b]; draw(); } });
  el.querySelector('input').addEventListener('input', draw); draw();
}

function renderQuiz() {
  const ts = topicsOf(cls.id).filter(t => questionsOf(t.id).length);
  if (!ts.length) { $('qtabs').innerHTML = ''; $('qs').innerHTML = '<p class="lead">Latihan untuk kelas ini belum tersedia.</p>'; $('qScore').textContent = '–'; $('qNote').textContent = ''; return; }
  if (!ts.find(t => t.id === quizTopic)) quizTopic = ts[0].id;
  const t = topicById(quizTopic), qs = questionsOf(t.id), ans = P().quiz[t.id] || {};
  $('qtabs').innerHTML = ts.map(x => `<button role="tab" aria-selected="${x.id === t.id}" data-t="${esc(x.id)}">${esc(x.mapel)}: ${esc(x.judul)}</button>`).join('');
  $('qs').innerHTML = qs.map((q, i) => {
    const a = ans[q.id], done = a !== undefined;
    return `<div class="q"><p class="t">${i + 1}. ${esc(q.q)}</p>${q.titik ? dots(+q.titik) : ''}
      <div class="opts" role="group" aria-label="Pilihan jawaban soal ${i + 1}">${q.opsi.map((o, j) => `<button type="button" data-q="${q.id}" data-o="${j}" ${done ? 'disabled' : ''} class="${done && j === q.jawab ? 'right' : done && j === a ? 'wrong' : ''}">${esc(o)}</button>`).join('')}</div>
      ${done ? `<p class="fb ${a === q.jawab ? 'ok' : 'no'}">${a === q.jawab ? 'Benar! ' : 'Belum tepat. Jawabannya ' + esc(q.opsi[q.jawab]) + '. '}${esc(q.bahas)}</p>` : ''}</div>`;
  }).join('');
  const right = qs.filter(q => ans[q.id] === q.jawab).length, n = qs.filter(q => ans[q.id] !== undefined).length;
  $('qScore').textContent = `${right}/${qs.length}`;
  $('qNote').textContent = n < qs.length ? `${qs.length - n} soal lagi.` : right === qs.length ? 'Sempurna! Coba topik lain.' : 'Selesai. Ulangi untuk mendapat skor penuh.';
}
$('qtabs').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { quizTopic = b.dataset.t; renderQuiz(); } });
$('qs').addEventListener('click', e => {
  const b = e.target.closest('[data-o]'); if (!b || b.disabled) return;
  (P().quiz[quizTopic] ||= {})[b.dataset.q] = +b.dataset.o; persist(); renderQuiz(); renderProg(); renderAllProg();
});
$('qReset').addEventListener('click', () => { delete P().quiz[quizTopic]; persist(); renderQuiz(); renderProg(); renderAllProg(); });

const ytId = u => {
  try { const x = new URL(String(u).trim()); let id = null;
    if (/(^|\.)youtu\.be$/.test(x.hostname)) id = x.pathname.split('/')[1];
    else if (/(^|\.)youtube(-nocookie)?\.com$/.test(x.hostname)) { id = x.searchParams.get('v'); if (!id) { const m = x.pathname.match(/\/(embed|shorts|live)\/([\w-]+)/); id = m && m[2]; } }
    return id && /^[\w-]{6,20}$/.test(id) ? id : null; } catch (e) { return null; }
};
function player(v) {
  if (v.ph) return `<div class="ph"><div><b>Video belum tersedia</b><p class="small" style="margin-top:6px">Video untuk topik ini sedang disiapkan.</p></div></div>`;
  if (v.file) return `<video controls preload="none" playsinline ${v.poster ? `poster="${esc(v.poster)}"` : ''}><source src="${esc(v.file)}">${v.subtitle ? `<track kind="subtitles" src="${esc(v.subtitle)}" srclang="id" label="Indonesia">` : ''}</video>`;
  const id = ytId(v.youtube);
  if (id) return `<button class="facade" data-yt="${id}" aria-label="Putar video: ${esc(v.judul)}" style="background-image:url('https://i.ytimg.com/vi/${id}/hqdefault.jpg')"><span><svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="#fff"/></svg></span></button>`;
  return `<div class="ph"><div><b>Tautan video tidak valid</b></div></div>`;
}
function renderVideos() {
  const ts = topicsOf(cls.id), vs = C.videos.filter(v => (v.kelas || []).includes(cls.id)).sort((a, b) => a.urutan - b.urutan);
  ts.forEach(t => { if (!vs.some(v => v.topic_id === t.id)) vs.push({ph: true, topic_id: t.id, mapel: t.mapel, judul: t.judul, deskripsi: 'Video untuk topik ini belum tersedia.'}); });
  const maps = [...new Set([...ts.map(t => t.mapel), ...vs.map(v => v.mapel)])];
  if (vFilter !== 'Semua' && !maps.includes(vFilter)) vFilter = 'Semua';
  $('vFilter').innerHTML = ['Semua', ...maps].map(m => `<button class="btn line" aria-pressed="${m === vFilter}" data-f="${esc(m)}">${esc(m)}</button>`).join('');
  const shown = maps.filter(m => vFilter === 'Semua' || m === vFilter).flatMap(m => vs.filter(v => v.mapel === m));
  $('vList').innerHTML = shown.length ? `<div class="vgrid">${shown.map((v, i) => {
    const t = topicById(v.topic_id), other = t && t.kelas !== cls.id ? findClass(t.kelas) : null;
    return `<article class="vcard" style="animation-delay:${i * 60}ms"><div class="player">${player(v)}</div><div class="vbody">
      <span class="tp">${esc(v.mapel)} · ${esc(t ? t.judul : '')}${other ? ' · pengulangan materi ' + esc(other.label.toLowerCase()) : ''}</span>
      <h3 style="font-size:19px">${esc(v.judul)}</h3><p class="small">${esc(v.deskripsi)}</p>
      <div class="meta"><span class="tag">Durasi ${v.durasi ? esc(v.durasi) : 'belum ada'}</span>${v.ph ? '' : `<span class="tag">${v.file ? 'File video' : 'YouTube'}</span>`}</div></div></article>`; }).join('')}</div>` : '<p class="lead">Belum ada video untuk kelas ini.</p>';
}
$('vFilter').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { vFilter = b.dataset.f; renderVideos(); } });
$('vList').addEventListener('click', e => {
  const y = e.target.closest('[data-yt]'); if (!y) return;
  const f = document.createElement('iframe'); f.src = `https://www.youtube-nocookie.com/embed/${y.dataset.yt}?autoplay=1&rel=0`; f.title = y.getAttribute('aria-label');
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; y.replaceWith(f);
});
document.querySelectorAll('#vSiswa [data-go]').forEach(b => b.addEventListener('click', () => $(b.dataset.go).scrollIntoView()));
let armedReset = false;
$('reset').addEventListener('click', () => {
  if (!armedReset) { armedReset = true; $('reset').textContent = 'Tekan lagi untuk mengatur ulang'; setTimeout(() => { armedReset = false; $('reset').textContent = 'Atur ulang progres kelas ini'; }, 3000); return; }
  armedReset = false; PROG[cls.id] = {read: {}, quiz: {}}; persist(); $('reset').textContent = 'Atur ulang progres kelas ini'; renderSiswa();
});
$('backAdmin').addEventListener('click', () => { asStudent = false; openAdmin(); });

/* ================= ADMIN ================= */
const A = {tab: 'ringkasan', j: '', k: '', m: '', t: '', s: ''};
function openAdmin() {
  if (!ME || ME.role !== 'admin') return openSiswa();
  document.body.dataset.level = 'sd'; $('adNama').textContent = ME.nama + ' · Admin';
  show('admin'); renderAdmin();
}
$('toSiswa').addEventListener('click', () => { asStudent = true; closeDrawer(); openSiswa(); });
document.querySelectorAll('.aside [data-tab]').forEach(b => b.addEventListener('click', () => { A.tab = b.dataset.tab; closeDrawer(); renderAdmin(); }));

const classOpts = (sel, allLabel) => (allLabel ? `<option value="">${allLabel}</option>` : '') + JENJANG.map(j => `<optgroup label="${esc(j.nama)}">${j.kelas.map(k => `<option value="${k.id}" ${k.id === sel ? 'selected' : ''}>${esc(fullName({...k, lvl: j}))}</option>`).join('')}</optgroup>`).join('');
const inFilter = t => { const c = findClass(t.kelas); return (!A.j || (c && c.lvl.id === A.j)) && (!A.k || t.kelas === A.k) && (!A.m || t.mapel === A.m); };
const fTopics = () => C.topics.filter(inFilter).sort((a, b) => classIdx(a.kelas) - classIdx(b.kelas) || a.urutan - b.urutan);
const match = (...xs) => !A.s || xs.join(' ').toLowerCase().includes(A.s.toLowerCase());
const tLabel = t => t ? `${fullName(findClass(t.kelas))} · ${t.mapel} · ${t.judul}` : '(topik terhapus)';

function renderFilters() {
  $('aFil').hidden = A.tab === 'ringkasan';
  $('fTWrap').hidden = A.tab === 'materi';
  $('fJ').innerHTML = '<option value="">Semua jenjang</option>' + JENJANG.map(j => `<option value="${j.id}" ${j.id === A.j ? 'selected' : ''}>${esc(j.nama)}</option>`).join('');
  const ks = A.j ? JENJANG.find(j => j.id === A.j).kelas.map(k => findClass(k.id)) : CLASSES;
  if (A.k && !ks.some(k => k.id === A.k)) A.k = '';
  $('fK').innerHTML = '<option value="">Semua kelas</option>' + ks.map(k => `<option value="${k.id}" ${k.id === A.k ? 'selected' : ''}>${esc(fullName(k))}</option>`).join('');
  const maps = [...new Set(C.topics.filter(t => { const c = findClass(t.kelas); return (!A.j || (c && c.lvl.id === A.j)) && (!A.k || t.kelas === A.k); }).map(t => t.mapel))].sort();
  if (A.m && !maps.includes(A.m)) A.m = '';
  $('fM').innerHTML = '<option value="">Semua mapel</option>' + maps.map(m => `<option ${m === A.m ? 'selected' : ''}>${esc(m)}</option>`).join('');
  const ts = fTopics(); if (A.t && !ts.some(t => t.id === A.t)) A.t = '';
  $('fT').innerHTML = '<option value="">Semua topik</option>' + ts.map(t => `<option value="${esc(t.id)}" ${t.id === A.t ? 'selected' : ''}>${esc(t.judul)} (${esc(fullName(findClass(t.kelas)))})</option>`).join('');
  $('fS').value = A.s;
}
[['fJ', 'j'], ['fK', 'k'], ['fM', 'm'], ['fT', 't']].forEach(([id, key]) => $(id).addEventListener('change', e => { A[key] = e.target.value; renderAdmin(); }));
$('fS').addEventListener('input', e => { A.s = e.target.value; renderTable(); });

function renderAdmin() {
  document.querySelectorAll('.aside [data-tab]').forEach(b => b.dataset.tab === A.tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  $('nT').textContent = C.topics.length; $('nQ').textContent = C.questions.length; $('nV').textContent = C.videos.length;
  $('aTitle').textContent = {ringkasan: 'Ringkasan', materi: 'Materi', latihan: 'Latihan', video: 'Video pembelajaran'}[A.tab];
  $('aActs').innerHTML = {ringkasan: '', materi: '<button class="abtn pri" data-new="materi">+ Tambah materi</button>', latihan: '<button class="abtn pri" data-new="latihan">+ Tambah soal</button>', video: '<button class="abtn pri" data-new="video">+ Tambah video</button>'}[A.tab];
  renderFilters(); renderTable();
}
async function renderTable() {
  const B = $('aBody');
  if (A.tab === 'ringkasan') {
    B.innerHTML = `<div class="stats"><div class="stat"><b>${C.topics.length}</b><span>topik materi</span></div><div class="stat"><b>${C.questions.length}</b><span>soal latihan</span></div><div class="stat"><b>${C.videos.length}</b><span>video</span></div><div class="stat"><b id="nSiswa">…</b><span>akun siswa</span></div></div>
      <div class="tbl"><table><thead><tr><th>Kelas</th><th class="num">Topik</th><th class="num">Soal</th><th class="num">Video</th><th>Perlu dilengkapi</th><th></th></tr></thead><tbody>${CLASSES.map(k => {
        const ts = topicsOf(k.id), nq = ts.reduce((a, t) => a + questionsOf(t.id).length, 0), nv = C.videos.filter(v => v.kelas.includes(k.id)).length;
        const noV = ts.filter(t => !C.videos.some(v => v.topic_id === t.id)).length, noQ = ts.filter(t => !questionsOf(t.id).length).length;
        return `<tr><td class="cls"><b>${esc(fullName(k))}</b></td><td class="num">${ts.length}</td><td class="num">${nq}</td><td class="num">${nv}</td><td>${!ts.length ? '<span class="pill warn">belum ada materi</span> ' : ''}${noV ? `<span class="pill warn">${noV} topik tanpa video</span> ` : ''}${noQ ? `<span class="pill warn">${noQ} topik tanpa soal</span>` : ''}</td><td class="acts"><button class="abtn" data-goclass="${k.id}">Kelola</button></td></tr>`; }).join('')}</tbody></table></div>`;
    const n = await api.countSiswa(); const el = $('nSiswa'); if (el) el.textContent = n == null ? '—' : n;
    return;
  }
  if (A.tab === 'materi') {
    const rows = fTopics().filter(t => match(t.judul, t.ringkas, t.mapel, (t.poin || []).join(' ')));
    B.innerHTML = `<div class="tbl">${rows.length ? `<table><thead><tr><th>Kelas</th><th>Mapel</th><th>Judul</th><th class="num">Soal</th><th class="num">Video</th><th></th></tr></thead><tbody>${rows.map(t => { const nq = questionsOf(t.id).length, nv = videosOfTopic(t.id).length; return `<tr><td style="white-space:nowrap">${esc(fullName(findClass(t.kelas)))}</td><td>${esc(t.mapel)}</td><td><b>${esc(t.judul)}</b><div class="small">${esc(t.ringkas)}</div></td><td class="num">${nq || '<span class="pill warn">0</span>'}</td><td class="num">${nv || '<span class="pill warn">0</span>'}</td><td class="acts"><button class="abtn" data-edit="materi" data-id="${esc(t.id)}">Edit</button> <button class="abtn" data-soal="${esc(t.id)}">Soal</button> <button class="abtn dang" data-del="materi" data-id="${esc(t.id)}">Hapus</button></td></tr>`; }).join('')}</tbody></table>` : '<p class="empty">Tidak ada materi untuk filter ini.</p>'}</div>`;
  }
  if (A.tab === 'latihan') {
    const tids = new Set((A.t ? [topicById(A.t)] : fTopics()).filter(Boolean).map(t => t.id));
    const rows = C.questions.filter(q => tids.has(q.topic_id) && match(q.q, q.bahas, q.opsi.join(' '))).sort((a, b) => classIdx(topicById(a.topic_id).kelas) - classIdx(topicById(b.topic_id).kelas) || a.topic_id.localeCompare(b.topic_id) || a.urutan - b.urutan);
    B.innerHTML = `<div class="tbl">${rows.length ? `<table><thead><tr><th>Topik</th><th class="num">No</th><th>Pertanyaan</th><th>Jawaban benar</th><th></th></tr></thead><tbody>${rows.map(q => { const t = topicById(q.topic_id); return `<tr><td><span class="small">${esc(fullName(findClass(t.kelas)))} · ${esc(t.mapel)}</span><div>${esc(t.judul)}</div></td><td class="num">${q.urutan + 1}</td><td>${esc(q.q)}${q.titik ? ` <span class="pill">${q.titik} titik</span>` : ''}</td><td>${esc(q.opsi[q.jawab])}</td><td class="acts"><button class="abtn" data-edit="latihan" data-id="${q.id}">Edit</button> <button class="abtn dang" data-del="latihan" data-id="${q.id}">Hapus</button></td></tr>`; }).join('')}</tbody></table>` : '<p class="empty">Belum ada soal untuk filter ini.</p>'}</div>`;
  }
  if (A.tab === 'video') {
    const ts = (A.t ? [topicById(A.t)] : fTopics()).filter(Boolean), tids = new Set(ts.map(t => t.id));
    const rows = C.videos.filter(v => (tids.has(v.topic_id) || (A.k && v.kelas.includes(A.k))) && match(v.judul, v.deskripsi, v.mapel)).sort((a, b) => classIdx(a.kelas[0]) - classIdx(b.kelas[0]) || a.urutan - b.urutan);
    const missing = ts.filter(t => !C.videos.some(v => v.topic_id === t.id));
    B.innerHTML = `<div class="tbl">${rows.length ? `<table><thead><tr><th>Judul</th><th>Tampil di kelas</th><th>Topik</th><th class="num">Durasi</th><th>Sumber</th><th></th></tr></thead><tbody>${rows.map(v => `<tr><td><b>${esc(v.judul)}</b><div class="small">${esc(v.deskripsi)}</div></td><td>${v.kelas.map(k => `<span class="pill">${esc(fullName(findClass(k)))}</span>`).join(' ')}</td><td>${esc(v.mapel)} · ${esc((topicById(v.topic_id) || {}).judul)}</td><td class="num">${esc(v.durasi) || '–'}</td><td><span class="pill">${v.file ? (/supabase\.co\/storage/.test(v.file) ? 'File (Storage)' : 'File') : 'YouTube'}</span></td><td class="acts"><button class="abtn" data-edit="video" data-id="${v.id}">Edit</button> <button class="abtn dang" data-del="video" data-id="${v.id}">Hapus</button></td></tr>`).join('')}</tbody></table>` : '<p class="empty">Belum ada video untuk filter ini.</p>'}</div>
      ${missing.length ? `<h2 style="font:700 15px 'Plus Jakarta Sans',sans-serif;margin:18px 0 8px">Topik tanpa video (${missing.length})</h2><div class="tbl"><table><tbody>${missing.map(t => `<tr><td>${esc(tLabel(t))}</td><td class="acts"><button class="abtn" data-new="video" data-topic="${esc(t.id)}">+ Tambah video</button></td></tr>`).join('')}</tbody></table></div>` : ''}`;
  }
}

let armedDel = null;
$('vAdmin').addEventListener('click', async e => {
  const g = e.target.closest('[data-goclass]'), nw = e.target.closest('[data-new]'), ed = e.target.closest('[data-edit]'), sl = e.target.closest('[data-soal]'), dl = e.target.closest('[data-del]');
  if (g) { const c = findClass(g.dataset.goclass); A.tab = 'materi'; A.j = c.lvl.id; A.k = c.id; A.m = ''; A.t = ''; renderAdmin(); }
  if (nw) openForm(nw.dataset.new, null, nw.dataset.topic);
  if (ed) openForm(ed.dataset.edit, ed.dataset.id);
  if (sl) { A.tab = 'latihan'; const t = topicById(sl.dataset.soal); A.j = findClass(t.kelas).lvl.id; A.k = t.kelas; A.m = t.mapel; A.t = t.id; renderAdmin(); }
  if (dl) {
    if (armedDel !== dl) {
      if (armedDel) { armedDel.classList.remove('arm'); armedDel.textContent = 'Hapus'; }
      armedDel = dl; dl.classList.add('arm');
      const t = dl.dataset.del === 'materi' ? topicById(dl.dataset.id) : null;
      dl.textContent = t ? `Yakin? (+${questionsOf(t.id).length} soal, ${videosOfTopic(t.id).length} video)` : 'Yakin hapus?';
      setTimeout(() => { if (armedDel === dl) { dl.classList.remove('arm'); dl.textContent = 'Hapus'; armedDel = null; } }, 4000);
      return;
    }
    armedDel = null; dl.disabled = true;
    const kind = dl.dataset.del, id = kind === 'materi' ? dl.dataset.id : +dl.dataset.id;
    try {
      await api.remove({materi: 'topics', latihan: 'questions', video: 'videos'}[kind], id);
      if (kind === 'materi') { C.topics = C.topics.filter(t => t.id !== id); C.questions = C.questions.filter(q => q.topic_id !== id); C.videos = C.videos.filter(v => v.topic_id !== id); }
      if (kind === 'latihan') C.questions = C.questions.filter(q => q.id !== id);
      if (kind === 'video') C.videos = C.videos.filter(v => v.id !== id);
      toast('Terhapus'); renderAdmin();
    } catch (ex) { dl.disabled = false; toast(friendly(ex)); }
  }
});

/* ---------- formulir tambah / edit ---------- */
let F = null;
const closeDrawer = () => { $('drawer').hidden = true; F = null; };
$('dClose').addEventListener('click', closeDrawer); $('dCancel').addEventListener('click', closeDrawer);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('drawer').hidden) closeDrawer(); });
const topicOpts = sel => C.topics.slice().sort((a, b) => classIdx(a.kelas) - classIdx(b.kelas) || a.urutan - b.urutan).filter(t => inFilter(t) || t.id === sel)
  .map(t => `<option value="${esc(t.id)}" ${t.id === sel ? 'selected' : ''}>${esc(tLabel(t))}</option>`).join('');

function openForm(kind, id, topicPre) {
  F = {kind, id}; $('dErr').textContent = ''; $('drawer').hidden = false;
  const form = $('dForm');
  if (kind === 'materi') {
    const t = id ? topicById(id) : {kelas: A.k || '', mapel: A.m || '', judul: '', ringkas: '', poin: [], contoh: {}, alat: null, gambar: null, urutan: topicsOf(A.k).length};
    const c = t.contoh || {};
    $('dTitle').textContent = id ? 'Edit materi' : 'Tambah materi';
    form.innerHTML = `<label>Kelas<select id="d_kelas" required><option value="">Pilih kelas…</option>${classOpts(t.kelas)}</select></label>
      <label>Mata pelajaran<input id="d_mapel" list="mapelList" value="${esc(t.mapel)}" required maxlength="40"><datalist id="mapelList">${[...new Set(C.topics.map(x => x.mapel))].map(m => `<option value="${esc(m)}">`).join('')}</datalist></label>
      <label>Judul topik<input id="d_judul" value="${esc(t.judul)}" required maxlength="90"></label>
      <label>Ringkasan<input id="d_ringkas" value="${esc(t.ringkas)}" maxlength="160"></label>
      <label>Poin penting <span class="hint">satu poin per baris</span><textarea id="d_poin" required>${esc((t.poin || []).join('\n'))}</textarea></label>
      <fieldset><legend>Contoh soal</legend><div style="display:grid;gap:10px">
        <label>Soal contoh<input id="d_csoal" value="${esc(c.soal || '')}" maxlength="160"></label>
        <label>Langkah penyelesaian <span class="hint">satu langkah per baris</span><textarea id="d_clangkah">${esc((c.langkah || []).join('\n'))}</textarea></label>
        <label>Jumlah titik untuk dihitung <span class="hint">opsional, untuk PAUD</span><input id="d_ctitik" type="number" min="0" max="20" value="${c.titik || ''}"></label></div></fieldset>
      <div class="two"><label>Gambar <span class="hint">nama file / URL, opsional</span><input id="d_gambar" value="${esc(t.gambar || '')}"></label>
      <label>Alat interaktif<select id="d_alat"><option value="">Tidak ada</option><option value="pecahan" ${t.alat === 'pecahan' ? 'selected' : ''}>Pecahan senilai</option></select></label></div>
      <label>Urutan tampil <span class="hint">angka kecil tampil lebih dulu</span><input id="d_urutan" type="number" value="${t.urutan || 0}"></label>`;
  }
  if (kind === 'latihan') {
    const q = id ? C.questions.find(x => x.id === +id) : {topic_id: A.t || topicPre || '', q: '', opsi: ['', '', ''], jawab: 0, bahas: '', titik: null, urutan: A.t ? questionsOf(A.t).length : 0};
    $('dTitle').textContent = id ? 'Edit soal' : 'Tambah soal';
    form.innerHTML = `<label>Topik<select id="d_topic" required><option value="">Pilih topik…</option>${topicOpts(q.topic_id)}</select></label>
      <label>Pertanyaan<textarea id="d_q" required style="min-height:64px">${esc(q.q)}</textarea></label>
      <label>Pilihan jawaban <span class="hint">satu pilihan per baris, 2–6 pilihan</span><textarea id="d_opsi" required>${esc(q.opsi.join('\n'))}</textarea></label>
      <label>Jawaban yang benar<select id="d_jawab"></select></label>
      <label>Pembahasan<textarea id="d_bahas" style="min-height:64px">${esc(q.bahas)}</textarea></label>
      <div class="two"><label>Jumlah titik <span class="hint">opsional, untuk PAUD</span><input id="d_titik" type="number" min="0" max="20" value="${q.titik || ''}"></label>
      <label>Nomor urut<input id="d_urutan" type="number" min="1" value="${q.urutan + 1}"></label></div>`;
    const sync = () => { const o = lines($('d_opsi').value), cur = $('d_jawab').value === '' ? q.jawab : +$('d_jawab').value; $('d_jawab').innerHTML = o.map((x, i) => `<option value="${i}" ${i === cur ? 'selected' : ''}>${esc(x)}</option>`).join('') || '<option value="">Isi pilihan dulu</option>'; };
    $('d_opsi').addEventListener('input', sync); sync();
  }
  if (kind === 'video') {
    const v = id ? C.videos.find(x => x.id === +id) : {topic_id: topicPre || A.t || '', kelas: [], judul: '', deskripsi: '', durasi: '', youtube: '', file: '', poster: '', subtitle: '', urutan: 0};
    const srcMode = v.file ? 'url' : 'yt';
    $('dTitle').textContent = id ? 'Edit video' : 'Tambah video';
    form.innerHTML = `<label>Topik<select id="d_topic" required><option value="">Pilih topik…</option>${topicOpts(v.topic_id)}</select></label>
      <fieldset><legend>Tampil di kelas</legend><div class="chk" id="d_kelas"></div></fieldset>
      <label>Judul video<input id="d_judul" value="${esc(v.judul)}" required maxlength="90"></label>
      <label>Deskripsi singkat<textarea id="d_desk" style="min-height:60px" maxlength="240">${esc(v.deskripsi)}</textarea></label>
      <div class="two"><label>Durasi <span class="hint">menit:detik</span><input id="d_durasi" value="${esc(v.durasi)}" placeholder="4:30"></label><label>Urutan tampil<input id="d_urutan" type="number" value="${v.urutan || 0}"></label></div>
      <fieldset><legend>Sumber video</legend><div class="chk">
        <label><input type="radio" name="d_src" value="yt" ${srcMode === 'yt' ? 'checked' : ''}> Tautan YouTube</label>
        <label><input type="radio" name="d_src" value="up"> Unggah file</label>
        <label><input type="radio" name="d_src" value="url" ${srcMode === 'url' ? 'checked' : ''}> Nama file / URL</label></div>
        <label id="w_yt" style="margin-top:8px">Tautan YouTube<input id="d_yt" type="url" value="${esc(v.youtube)}" placeholder="https://www.youtube.com/watch?v=…"></label>
        <label id="w_up" style="margin-top:8px">File video <span class="hint">.mp4 / .webm, maks. 50 MB</span><input id="d_up" type="file" accept="video/mp4,video/webm"></label>
        <label id="w_url" style="margin-top:8px">Nama file atau URL<input id="d_url" value="${esc(v.file)}" placeholder="video-saya.mp4"></label></fieldset>
      <div class="two"><label>Gambar sampul <span class="hint">opsional</span><input id="d_poster" value="${esc(v.poster)}"></label><label>Subtitle .vtt <span class="hint">opsional</span><input id="d_sub" value="${esc(v.subtitle)}"></label></div>`;
    const syncSrc = () => { const m = form.querySelector('[name=d_src]:checked').value; $('w_yt').hidden = m !== 'yt'; $('w_up').hidden = m !== 'up'; $('w_url').hidden = m !== 'url'; };
    form.querySelectorAll('[name=d_src]').forEach(r => r.addEventListener('change', syncSrc)); syncSrc();
    const syncK = () => {
      const t = topicById($('d_topic').value), box = $('d_kelas');
      if (!t) { box.innerHTML = '<span class="small">Pilih topik dulu.</span>'; return; }
      const j = findClass(t.kelas).lvl, chosen = new Set([...(v.kelas || []), t.kelas]);
      box.innerHTML = j.kelas.map(k => `<label><input type="checkbox" value="${k.id}" ${chosen.has(k.id) ? 'checked' : ''} ${k.id === t.kelas ? 'disabled' : ''}> ${esc(fullName({...k, lvl: j}))}</label>`).join('');
      if (!$('d_judul').value) $('d_judul').value = t.judul;
    };
    $('d_topic').addEventListener('change', () => { v.kelas = []; syncK(); }); syncK();
  }
  setTimeout(() => { const f = form.querySelector('select,input,textarea'); f && f.focus(); }, 30);
}

$('dForm').addEventListener('submit', async e => {
  e.preventDefault(); if (!F) return;
  const err = $('dErr'), val = id => ($(id).value || '').trim(), fail = (m, id) => { err.textContent = m; if (id) $(id).focus(); };
  err.textContent = '';
  let table, row;
  if (F.kind === 'materi') {
    if (!val('d_kelas')) return fail('Pilih kelas.', 'd_kelas');
    if (!val('d_mapel')) return fail('Isi mata pelajaran.', 'd_mapel');
    if (!val('d_judul')) return fail('Isi judul topik.', 'd_judul');
    if (!lines(val('d_poin')).length) return fail('Isi minimal satu poin penting.', 'd_poin');
    const contoh = {soal: val('d_csoal'), langkah: lines(val('d_clangkah'))}; if (+val('d_ctitik')) contoh.titik = +val('d_ctitik');
    table = 'topics';
    row = {kelas: val('d_kelas'), mapel: val('d_mapel'), judul: val('d_judul'), ringkas: val('d_ringkas'), poin: lines(val('d_poin')), contoh, gambar: val('d_gambar') || null, alat: val('d_alat') || null, urutan: +val('d_urutan') || 0, updated_at: new Date().toISOString()};
    if (!F.id) row.id = (row.kelas + '-' + row.judul).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) + '-' + Math.random().toString(36).slice(2, 6);
  }
  if (F.kind === 'latihan') {
    const opsi = lines(val('d_opsi'));
    if (!val('d_topic')) return fail('Pilih topik.', 'd_topic');
    if (!val('d_q')) return fail('Tulis pertanyaannya.', 'd_q');
    if (opsi.length < 2 || opsi.length > 6) return fail('Isi 2 sampai 6 pilihan jawaban, satu per baris.', 'd_opsi');
    if (new Set(opsi).size !== opsi.length) return fail('Ada pilihan jawaban yang sama.', 'd_opsi');
    const jawab = +$('d_jawab').value; if (!(jawab >= 0 && jawab < opsi.length)) return fail('Pilih jawaban yang benar.', 'd_jawab');
    table = 'questions';
    row = {topic_id: val('d_topic'), q: val('d_q'), opsi, jawab, bahas: val('d_bahas'), titik: +val('d_titik') || null, urutan: Math.max(0, (+val('d_urutan') || 1) - 1)};
  }
  if (F.kind === 'video') {
    const t = topicById(val('d_topic')); if (!t) return fail('Pilih topik.', 'd_topic');
    if (!val('d_judul')) return fail('Isi judul video.', 'd_judul');
    if (val('d_durasi') && !/^(\d{1,2}:)?\d{1,2}:[0-5]\d$/.test(val('d_durasi'))) return fail('Tulis durasi seperti 4:30 atau 1:05:00.', 'd_durasi');
    const m = $('dForm').querySelector('[name=d_src]:checked').value;
    let youtube = '', file = '';
    if (m === 'yt') { if (!ytId(val('d_yt'))) return fail('Tautan YouTube belum dikenali. Contoh: https://youtu.be/… atau https://www.youtube.com/watch?v=…', 'd_yt'); youtube = val('d_yt'); }
    if (m === 'url') { if (!val('d_url')) return fail('Isi nama file atau URL video.', 'd_url'); file = val('d_url'); }
    if (m === 'up') {
      const f = $('d_up').files[0]; if (!f) return fail('Pilih file video.', 'd_up');
      if (f.size > 50 * 1024 * 1024) return fail('File lebih dari 50 MB. Kompres dulu atau gunakan YouTube.', 'd_up');
      $('dSave').disabled = true; $('dSave').textContent = 'Mengunggah…';
      try { file = await api.upload(f); } catch (ex) { $('dSave').disabled = false; $('dSave').textContent = 'Simpan'; return fail(friendly(ex)); }
    }
    const kelas = [t.kelas, ...[...$('d_kelas').querySelectorAll('input:checked:not(:disabled)')].map(x => x.value)];
    table = 'videos';
    row = {topic_id: t.id, kelas: [...new Set(kelas)], mapel: t.mapel, judul: val('d_judul'), deskripsi: val('d_desk'), durasi: val('d_durasi'), youtube, file, poster: val('d_poster'), subtitle: val('d_sub'), urutan: +val('d_urutan') || 0};
  }
  $('dSave').disabled = true; $('dSave').textContent = 'Menyimpan…';
  try {
    const old = F.id && F.kind === 'materi' ? topicById(F.id) : null;
    const saved = F.id ? await api.update(table, F.kind === 'materi' ? F.id : +F.id, row) : await api.insert(table, row);
    const key = {topics: 'topics', questions: 'questions', videos: 'videos'}[table];
    const i = C[key].findIndex(x => x.id === saved.id); if (i >= 0) C[key][i] = saved; else C[key].push(saved);
    if (old && old.kelas !== saved.kelas) {
      for (const v of videosOfTopic(saved.id).filter(v => v.kelas.includes(old.kelas))) {
        const nv = await api.update('videos', v.id, {kelas: [...new Set(v.kelas.map(k => k === old.kelas ? saved.kelas : k))]});
        C.videos[C.videos.findIndex(x => x.id === v.id)] = {...v, ...nv};
      }
    }
    if (old && old.mapel !== saved.mapel) for (const v of videosOfTopic(saved.id)) { const nv = await api.update('videos', v.id, {mapel: saved.mapel}); C.videos[C.videos.findIndex(x => x.id === v.id)] = {...v, ...nv}; }
    closeDrawer(); toast('Tersimpan'); renderAdmin();
  } catch (ex) { err.textContent = friendly(ex); }
  $('dSave').disabled = false; $('dSave').textContent = 'Simpan';
});

/* ================= mulai ================= */
(async () => {
  try { const u = await api.session(); if (u) await enter(u); else show('login'); }
  catch (e) { show('login'); $('aErr').textContent = friendly(e); }
})();
}
