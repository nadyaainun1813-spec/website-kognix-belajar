/* =====================================================================
   BACKEND DEMO (tanpa server)
   Meniru Supabase di dalam browser agar seluruh alur bisa dicoba sebelum
   Supabase disiapkan. Aturan aksesnya sama dengan supabase-setup.sql.
   Data tersimpan di localStorage browser ini saja; file yang diunggah
   (video/bukti) hanya bertahan sampai halaman ditutup.
   Akun demo: admin@demo.id dan rani@demo.id, kata sandi: demo123
   ===================================================================== */
(function () {
  const KEY = 'kognix-kampus-demo-v2', SKEY = 'kognix-kampus-demo-session';
  const blobs = {};
  const clone = x => JSON.parse(JSON.stringify(x));
  const now = () => new Date().toISOString();
  const err = (message, code) => ({message, code: code || 'DEMO'});

  function seed() {
    const K = window.KOGNIX_SEED || {rumpun: [], fakultas: [], prodi: [], matakuliah: []};
    const db = {seq: 1000, files: {}, users: [], profiles: [], progress: [], nilai: [], targets: [], semester_requests: [], videos: [], pertemuan: [], soal: [], jawaban: [], bank_soal: [], bank_kunci: [], tryout_hasil: [], jadwal: [], ai_riwayat: [],
      rumpun: clone(K.rumpun), fakultas: clone(K.fakultas), prodi: K.prodi.map((p, i) => ({...p, urutan: i})), matakuliah: []};
    K.matakuliah.forEach((m, i) => {
      db.matakuliah.push({id: m.id, prodi_id: m.prodi_id, semester: m.semester, kode: m.kode, nama: m.nama, sks: m.sks, deskripsi: m.deskripsi, urutan: i});
      buatPertemuan(db, m.id);
      m.topik.forEach((t, k) => {
        const p = db.pertemuan.find(x => x.mk_id === m.id && x.urutan === (k < 7 ? k + 1 : k + 2));
        p.judul = t; p.ringkasan = (m.ringkasan || [])[k] || ''; p.poin = (m.poin || {})[k + 1] || [];
      });
    });
    const user = (id, email, nama, role, nim, angkatan, prodi_id, semester) => {
      db.users.push({id, email, password: 'demo123'});
      db.profiles.push({id, role, nama, nim, angkatan, prodi_id, semester, hp: '', bio: '', avatar_url: '', created_at: now()});
    };
    user('u-admin', 'admin@demo.id', 'Admin Akademik', 'admin', null, null, null, null);
    user('u-rani', 'rani@demo.id', 'Rani Putri Lestari', 'mahasiswa', '1102250017', 2025, 1, 3);
    user('u-bima', 'bima@demo.id', 'Bima Pratama', 'mahasiswa', '1301260042', 2026, 4, 1);
    user('u-dinda', 'dinda@demo.id', 'Dinda Maharani', 'mahasiswa', '1401260008', 2026, 10, 1);
    const prog = (uid, mk, upto, sedang) => db.pertemuan.filter(p => p.mk_id === mk && p.urutan <= upto + (sedang ? 1 : 0))
      .forEach(p => db.progress.push({user_id: uid, pertemuan_id: p.id, status: sedang && p.urutan === upto + 1 ? 'sedang' : 'selesai', updated_at: now()}));
    prog('u-rani', 1, 5, true); prog('u-rani', 2, 3, true); prog('u-rani', 3, 4, false); prog('u-rani', 4, 2, true);
    prog('u-bima', 7, 6, true); prog('u-bima', 8, 3, false); prog('u-dinda', 9, 2, false);
    const d = new Date(); d.setDate(d.getDate() + 10);
    db.targets.push({id: ++db.seq, user_id: 'u-rani', judul: 'Tuntaskan materi sebelum UTS Sinyal dan Sistem', mk_id: 1, jumlah_pertemuan: 7, tenggat: d.toISOString().slice(0, 10), selesai: false, catatan: '', created_at: now()});
    db.targets.push({id: ++db.seq, user_id: 'u-rani', judul: 'Rangkum catatan op-amp', mk_id: 2, jumlah_pertemuan: null, tenggat: null, selesai: false, catatan: 'Buat ringkasan 1 halaman untuk pertemuan 11–12.', created_at: now()});
    (K.soal || []).forEach((q, i) => {
      const m = db.matakuliah.find(x => x.kode === q.kode), p = m && db.pertemuan.find(x => x.mk_id === m.id && x.urutan === (q.pertemuan < 8 ? q.pertemuan : q.pertemuan + 1));
      if (p) db.soal.push({id: ++db.seq, pertemuan_id: p.id, pertanyaan: q.pertanyaan, petunjuk: q.petunjuk || '', urutan: i, created_at: now()});
    });
    const s1 = db.soal[0];
    if (s1) db.jawaban.push({id: ++db.seq, soal_id: s1.id, user_id: 'u-rani', teks: 'Periode cos(2πt) = 1 s dan sin(3πt) = 2/3 s. KPK-nya 2 s, jadi sinyal periodik dengan T0 = 2 s.', foto_path: '', status: 'dinilai', nilai: 90, komentar: 'Tepat dan runtut. Pertahankan!', created_at: now(), updated_at: now(), dinilai_at: now()});
    (K.bank || []).forEach(q => {
      const m = db.matakuliah.find(x => x.kode === q.kode), p = m && db.pertemuan.find(x => x.mk_id === m.id && x.urutan === (q.p < 8 ? q.p : q.p + 1));
      if (!p) return;
      const id = ++db.seq;
      db.bank_soal.push({id, pertemuan_id: p.id, pertanyaan: q.q, opsi: q.o.slice(), tingkat: q.t || 'sedang', created_at: now()});
      db.bank_kunci.push({soal_id: id, kunci: q.k, pembahasan: q.b || ''});
    });
    const ut = db.bank_soal.filter(b => { const p = db.pertemuan.find(x => x.id === b.pertemuan_id); return p.mk_id === 1 && p.urutan <= 8; });
    if (ut.length) {
      const rinci = ut.map((b, i) => { const k = db.bank_kunci.find(x => x.soal_id === b.id); const pil = i < 4 ? k.kunci : (k.kunci + 1) % b.opsi.length; return {id: b.id, pilihan: pil, kunci: k.kunci, benar: pil === k.kunci, pembahasan: k.pembahasan}; });
      const kemarin = new Date(Date.now() - 864e5).toISOString(), benar = rinci.filter(r => r.benar).length;
      db.tryout_hasil.push({id: ++db.seq, user_id: 'u-rani', mk_id: 1, jenis: 'uts', benar, total: rinci.length, skor: Math.round(benar / rinci.length * 10000) / 100, durasi_detik: 540, rincian: rinci, created_at: kemarin});
    }
    db.jadwal.push({id: ++db.seq, user_id: 'u-rani', judul: 'Belajar Sinyal dan Sistem', mk_id: 1, hari: [1, 3], tanggal: null, mulai: '19:00', selesai: '20:30', pengingat: 15, catatan: 'Kerjakan latihan bank soal setelah membaca materi.', created_at: now()});
    db.jadwal.push({id: ++db.seq, user_id: 'u-rani', judul: 'Praktik Arduino', mk_id: 4, hari: [6], tanggal: null, mulai: '09:00', selesai: '11:00', pengingat: 30, catatan: '', created_at: now()});
    const t = new Date(Date.now() + 60 * 6e4); t.setMinutes(t.getMinutes() < 30 ? 30 : 60, 0, 0);
    const hh = x => String(x).padStart(2, '0'), iso = d => `${d.getFullYear()}-${hh(d.getMonth() + 1)}-${hh(d.getDate())}`, e = new Date(t.getTime() + 60 * 6e4);
    db.jadwal.push({id: ++db.seq, user_id: 'u-rani', judul: 'Review materi Elektronika Analog', mk_id: 2, hari: [], tanggal: iso(t), mulai: `${hh(t.getHours())}:${hh(t.getMinutes())}`, selesai: e.getDate() === t.getDate() ? `${hh(e.getHours())}:${hh(e.getMinutes())}` : '23:59', pengingat: 10, catatan: '', created_at: now()});
    db.semester_requests.push({id: ++db.seq, user_id: 'u-bima', dari: 1, ke: 2, keterangan: 'Semester 1 selesai, IPS 3,52. KHS terlampir.', bukti_link: 'https://contoh.kampus.ac.id/khs/1301260042', bukti_path: '', status: 'menunggu', catatan_admin: '', created_at: now(), diputus_at: null});
    tambahKurikulumDasar(db);
    return db;
  }
  function buatPertemuan(db, mk_id) {
    for (let u = 1; u <= 16; u++) {
      if (db.pertemuan.some(p => p.mk_id === mk_id && p.urutan === u)) continue;
      db.pertemuan.push({id: ++db.seq, mk_id, urutan: u, jenis: u === 8 ? 'uts' : u === 16 ? 'uas' : 'kuliah', nomor: u < 8 ? u : u <= 15 ? u - 1 : null,
        judul: u === 8 ? 'Ujian Tengah Semester' : u === 16 ? 'Ujian Akhir Semester' : '', ringkasan: '', poin: []});
    }
  }

  function tambahKurikulumDasar(db) {
    const fakultas = new Set(db.fakultas.filter(f => ['Fakultas Teknik Elektro', 'Fakultas Informatika'].includes(f.nama)).map(f => f.id));
    for (const prodi of db.prodi.filter(p => fakultas.has(p.fakultas_id))) {
      for (const paket of window.KURIKULUM_DASAR) {
        let mk = db.matakuliah.find(m => m.prodi_id === prodi.id && m.kode === paket.kode);
        if (!mk) {
          const {materi, ...data} = paket;
          mk = {id: ++db.seq, prodi_id: prodi.id, urutan: 100, ...data};
          db.matakuliah.push(mk);
        }
        mk.semester = paket.semester;
        buatPertemuan(db, mk.id);
        for (const p of db.pertemuan.filter(p => p.mk_id === mk.id && p.jenis === 'kuliah')) {
          const isi = paket.materi[p.nomor - 1];
          if (!isi) continue;
          for (const kolom of ['judul', 'teori', 'rumus']) if (!p[kolom]) p[kolom] = isi[kolom];
        }
      }
    }
  }

  let db;
  try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
  if (!db || !db.users || !db.soal) db = seed();
  if (!db.ai_riwayat) db.ai_riwayat = [];
  if (!db.bank_soal) { const f = seed(); ['bank_soal', 'bank_kunci', 'tryout_hasil', 'jadwal'].forEach(t => db[t] = f[t]); db.seq = Math.max(db.seq, f.seq); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} };
  tambahKurikulumDasar(db);
  save();
  let session = null;
  try { session = JSON.parse(localStorage.getItem(SKEY)); } catch (e) {}
  if (session && !db.users.some(u => u.id === session.user.id)) session = null;
  const listeners = [];
  const setSession = s => { session = s; try { s ? localStorage.setItem(SKEY, JSON.stringify(s)) : localStorage.removeItem(SKEY); } catch (e) {} };

  /* ---------- aturan akses (sama dengan RLS di supabase-setup.sql) ---------- */
  const uid = () => session && session.user.id;
  const me = () => db.profiles.find(p => p.id === uid());
  const isAdmin = () => !!(me() && me().role === 'admin');
  const mkVisible = m => isAdmin() || (me() && m.prodi_id === me().prodi_id && m.semester <= me().semester);
  const ptVisible = p => { const m = db.matakuliah.find(x => x.id === p.mk_id); return !!m && mkVisible(m); };
  const ptCurrent = id => { const p = db.pertemuan.find(x => x.id === id), m = p && db.matakuliah.find(x => x.id === p.mk_id); return !!(m && me() && m.prodi_id === me().prodi_id && m.semester === me().semester); };
  const jadwalMk = r => r.mk_id == null || db.matakuliah.some(m => m.id === r.mk_id && mkVisible(m));
  const bankBoleh = mkId => isAdmin() || db.matakuliah.some(m => m.id === mkId && me() && m.prodi_id === me().prodi_id && m.semester <= me().semester);
  const RULES = {
    rumpun: {sel: () => true, ins: isAdmin, upd: isAdmin, del: isAdmin, anon: true},
    fakultas: {sel: () => true, ins: isAdmin, upd: isAdmin, del: isAdmin, anon: true},
    prodi: {sel: () => true, ins: isAdmin, upd: isAdmin, del: isAdmin, anon: true},
    profiles: {sel: r => r.id === uid() || isAdmin(), ins: () => false, upd: isAdmin, del: () => false},
    matakuliah: {sel: mkVisible, ins: isAdmin, upd: isAdmin, del: isAdmin},
    pertemuan: {sel: ptVisible, ins: isAdmin, upd: isAdmin, del: isAdmin},
    videos: {sel: v => { const p = db.pertemuan.find(x => x.id === v.pertemuan_id); return !!p && ptVisible(p); }, ins: isAdmin, upd: isAdmin, del: isAdmin},
    progress: {sel: r => r.user_id === uid() || isAdmin(), ins: r => r.user_id === uid() && ptCurrent(r.pertemuan_id), upd: (o, r) => o.user_id === uid() && r.user_id === uid() && ptCurrent(r.pertemuan_id), del: r => r.user_id === uid()},
    nilai: {sel: r => r.user_id === uid() || isAdmin(), ins: isAdmin, upd: isAdmin, del: isAdmin},
    targets: {sel: r => r.user_id === uid() || isAdmin(), ins: r => r.user_id === uid(), upd: (o, r) => o.user_id === uid() && r.user_id === uid(), del: r => r.user_id === uid()},
    soal: {sel: q => { const p = db.pertemuan.find(x => x.id === q.pertemuan_id); return !!p && ptVisible(p); }, ins: isAdmin, upd: isAdmin, del: isAdmin},
    jawaban: {sel: r => r.user_id === uid() || isAdmin(),
      ins: r => { const q = db.soal.find(x => x.id === r.soal_id); return r.user_id === uid() && r.status === 'dikirim' && r.nilai == null && !r.komentar && !!q && ptCurrent(q.pertemuan_id); },
      upd: (o, r) => isAdmin() || (o.user_id === uid() && o.status === 'dikirim' && r.user_id === uid() && r.status === 'dikirim' && r.nilai == null && !r.komentar),
      del: r => r.user_id === uid() && r.status === 'dikirim'},
    bank_soal: {sel: q => { const p = db.pertemuan.find(x => x.id === q.pertemuan_id); return !!p && ptVisible(p); }, ins: isAdmin, upd: isAdmin, del: isAdmin},
    bank_kunci: {sel: isAdmin, ins: isAdmin, upd: isAdmin, del: isAdmin},
    tryout_hasil: {sel: r => r.user_id === uid() || isAdmin(), ins: () => false, upd: () => false, del: isAdmin},
    ai_riwayat: {sel: r => r.user_id === uid() || isAdmin(), ins: () => false, upd: () => false, del: r => r.user_id === uid() || isAdmin()},
    jadwal: {sel: r => r.user_id === uid(), ins: r => r.user_id === uid() && jadwalMk(r), upd: (o, r) => o.user_id === uid() && r.user_id === uid() && jadwalMk(r), del: r => r.user_id === uid()},
    semester_requests: {sel: r => r.user_id === uid() || isAdmin(),
      ins: r => r.user_id === uid() && r.status === 'menunggu' && !r.catatan_admin && me() && r.dari === me().semester && r.ke === me().semester + 1 && !db.semester_requests.some(x => x.user_id === uid() && x.status === 'menunggu'),
      upd: () => false, del: r => r.user_id === uid() && r.status === 'menunggu'}
  };
  const PK = {progress: ['user_id', 'pertemuan_id'], nilai: ['user_id', 'pertemuan_id'], bank_kunci: ['soal_id']};
  const UNIQUE = {fakultas: [['nama']], prodi: [['fakultas_id', 'nama']], matakuliah: [['prodi_id', 'kode']], profiles: [['nim']], pertemuan: [['mk_id', 'urutan']], jawaban: [['soal_id', 'user_id']]};
  const DEFAULTS = {
    fakultas: {urutan: 0}, prodi: {jenjang: 'S1', urutan: 0}, matakuliah: {sks: 3, deskripsi: '', urutan: 0},
    videos: {deskripsi: '', durasi: '', youtube: '', file: '', urutan: 0}, targets: {selesai: false, catatan: '', mk_id: null, jumlah_pertemuan: null, tenggat: null},
    semester_requests: {keterangan: '', bukti_link: '', bukti_path: '', status: 'menunggu', catatan_admin: '', diputus_at: null},
    soal: {petunjuk: '', urutan: 0}, bank_soal: {tingkat: 'sedang'}, jadwal: {hari: [], tanggal: null, mk_id: null, pengingat: 10, catatan: ''}, jawaban: {teks: '', foto_path: '', status: 'dikirim', nilai: null, komentar: '', dinilai_at: null}
  };
  function checkRow(t, r, oldR) {
    for (const cols of UNIQUE[t] || []) {
      if (cols.some(c => r[c] == null)) continue;
      if (db[t].some(x => x !== oldR && cols.every(c => x[c] === r[c]))) return err('duplicate key value violates unique constraint "' + t + '_' + cols.join('_') + '_key"', '23505');
    }
    if (t === 'videos' && !r.youtube && !r.file) return err('Video harus punya tautan YouTube atau file.');
    if (t === 'fakultas' && !db.rumpun.some(x => x.id === r.rumpun_id)) return err('violates foreign key constraint: rumpun', '23503');
    if (t === 'prodi' && !db.fakultas.some(x => x.id === r.fakultas_id)) return err('violates foreign key constraint: fakultas', '23503');
    if (t === 'matakuliah' && !db.prodi.some(x => x.id === r.prodi_id)) return err('violates foreign key constraint: prodi', '23503');
    if (t === 'matakuliah' && !(r.semester >= 1 && r.semester <= 14)) return err('Semester harus 1 sampai 14.');
    if (t === 'nilai' && !(r.nilai >= 0 && r.nilai <= 100)) return err('Nilai harus 0 sampai 100.');
    if (t === 'jawaban' && !r.teks && !r.foto_path) return err('new row for relation "jawaban" violates check constraint "ada_isi"');
    if (t === 'jawaban' && r.nilai != null && !(r.nilai >= 0 && r.nilai <= 100)) return err('Nilai harus 0 sampai 100.');
    if (t === 'jadwal') {
      if (!String(r.judul || '').trim()) return err('new row for relation "jadwal" violates check constraint "jadwal_judul_check"');
      if (!Array.isArray(r.hari) || r.hari.some(h => !(Number.isInteger(h) && h >= 0 && h <= 6))) return err('new row for relation "jadwal" violates check constraint "jadwal_hari_check"');
      if (!r.tanggal && !r.hari.length) return err('new row for relation "jadwal" violates check constraint "ada_waktu"');
      if (!/^\d\d:\d\d/.test(r.mulai || '') || !/^\d\d:\d\d/.test(r.selesai || '') || r.selesai.slice(0, 5) <= r.mulai.slice(0, 5)) return err('new row for relation "jadwal" violates check constraint "jam_urut"');
      if (!(r.pengingat >= 0 && r.pengingat <= 1440)) return err('new row for relation "jadwal" violates check constraint "jadwal_pengingat_check"');
    }
    return null;
  }
  function cascadeDelete(t, r) {
    const drop = (tt, f) => db[tt].filter(f).forEach(x => cascadeDelete(tt, x)) || (db[tt] = db[tt].filter(x => !f(x)));
    if (t === 'rumpun' && db.fakultas.some(f => f.rumpun_id === r.id)) return err('update or delete on table "rumpun" violates RESTRICT setting of foreign key constraint', '23503');
    if (t === 'fakultas' && db.prodi.some(p => p.fakultas_id === r.id)) return err('update or delete on table "fakultas" violates RESTRICT setting of foreign key constraint', '23503');
    if (t === 'prodi') { db.profiles.forEach(p => { if (p.prodi_id === r.id) p.prodi_id = null; }); drop('matakuliah', m => m.prodi_id === r.id); }
    if (t === 'matakuliah') { db.targets.forEach(x => { if (x.mk_id === r.id) x.mk_id = null; }); db.jadwal.forEach(x => { if (x.mk_id === r.id) x.mk_id = null; }); db.tryout_hasil = db.tryout_hasil.filter(x => x.mk_id !== r.id); drop('pertemuan', p => p.mk_id === r.id); }
    if (t === 'pertemuan') { ['videos', 'progress', 'nilai'].forEach(tt => db[tt] = db[tt].filter(x => x.pertemuan_id !== r.id)); drop('soal', q => q.pertemuan_id === r.id); drop('bank_soal', q => q.pertemuan_id === r.id); }
    if (t === 'soal') db.jawaban = db.jawaban.filter(x => x.soal_id !== r.id);
    if (t === 'bank_soal') db.bank_kunci = db.bank_kunci.filter(x => x.soal_id !== r.id);
    return null;
  }

  /* ---------- pembangun kueri ala supabase-js ---------- */
  function from(t) {
    const st = {op: 'select', filters: [], orders: [], range: null, row: null, single: false, maybe: false, head: false, count: false, ret: false, onConflict: null};
    const b = {
      select(c, o) { if (st.op !== 'select') st.ret = true; if (o && o.head) st.head = true; if (o && o.count) st.count = true; return b; },
      insert(r) { st.op = 'insert'; st.row = r; return b; }, update(r) { st.op = 'update'; st.row = r; return b; },
      upsert(r, o) { st.op = 'upsert'; st.row = r; st.onConflict = o && o.onConflict; return b; }, delete() { st.op = 'delete'; return b; },
      eq(c, v) { st.filters.push(r => r[c] === v); return b; }, in(c, vs) { st.filters.push(r => vs.includes(r[c])); return b; }, gte(c, v) { st.filters.push(r => r[c] >= v); return b; },
      order(c, o) { st.orders.push([c, !(o && o.ascending === false)]); return b; },
      range(a, z) { st.range = [a, z]; return b; },
      single() { st.single = true; return b; }, maybeSingle() { st.single = true; st.maybe = true; return b; },
      then(res, rej) { let out; try { out = run(); } catch (e) { out = {data: null, error: err(e.message)}; } return Promise.resolve(out).then(res, rej); }
    };
    function finish(rows) {
      if (st.single) { if (rows.length !== 1 && !(st.maybe && !rows.length)) return {data: null, error: err(rows.length ? 'multiple rows returned' : 'no rows returned', 'PGRST116')}; return {data: rows[0] ? clone(rows[0]) : null, error: null}; }
      return {data: clone(rows), error: null};
    }
    function run() {
      const R = RULES[t]; if (!R) return {data: null, error: err('relation "' + t + '" does not exist')};
      if (!session && !R.anon) return {data: null, error: err('permission denied for table ' + t, '42501')};
      if (!session && st.op !== 'select') return {data: null, error: err('permission denied for table ' + t, '42501')};
      const match = r => st.filters.every(f => f(r));
      if (st.op === 'select') {
        let rows = db[t].filter(r => R.sel(r) && match(r));
        if (st.head) return {data: null, count: rows.length, error: null};
        st.orders.slice().reverse().forEach(([c, asc]) => rows.sort((a, z) => (a[c] > z[c] ? 1 : a[c] < z[c] ? -1 : 0) * (asc ? 1 : -1)));
        const total = rows.length; if (st.range) rows = rows.slice(st.range[0], st.range[1] + 1);
        const out = finish(rows); if (st.count) out.count = total; return out;
      }
      if (st.op === 'insert' || st.op === 'upsert') {
        const list = Array.isArray(st.row) ? st.row : [st.row], done = [];
        for (const raw of list) {
          const keyCols = st.onConflict ? st.onConflict.split(',') : PK[t] || ['id'];
          const old = st.op === 'upsert' && keyCols.every(c => raw[c] != null) ? db[t].find(x => keyCols.every(c => x[c] === raw[c])) : null;
          if (old) {
            const nr = {...old, ...raw};
            if (!R.upd(old, nr)) return {data: null, error: err('new row violates row-level security policy for table "' + t + '"', '42501')};
            const e = checkRow(t, nr, old); if (e) return {data: null, error: e};
            Object.assign(old, nr); done.push(old); continue;
          }
          const r = {...(DEFAULTS[t] || {}), ...raw};
          if (!PK[t] && r.id == null && t !== 'rumpun') r.id = ++db.seq;
          if (['targets', 'semester_requests', 'videos', 'soal', 'jawaban', 'bank_soal', 'jadwal'].includes(t) && !r.created_at) r.created_at = now();
          if (['progress', 'nilai'].includes(t)) r.updated_at = now();
          if (!R.ins(r)) return {data: null, error: err('new row violates row-level security policy for table "' + t + '"', '42501')};
          const e = checkRow(t, r, null); if (e) return {data: null, error: e};
          db[t].push(r); done.push(r);
          if (t === 'matakuliah') buatPertemuan(db, r.id);
        }
        save(); return st.ret || st.single ? finish(done) : {data: null, error: null};
      }
      if (st.op === 'update') {
        const rows = db[t].filter(r => R.sel(r) && match(r)), done = [];
        for (const old of rows) {
          const nr = {...old, ...st.row};
          if (!R.upd(old, nr)) continue;
          const e = checkRow(t, nr, old); if (e) return {data: null, error: e};
          Object.assign(old, nr); done.push(old);
        }
        save(); return st.ret || st.single ? finish(done) : {data: null, error: null};
      }
      if (st.op === 'delete') {
        const rows = db[t].filter(r => R.sel(r) && match(r) && R.del(r));
        for (const r of rows) { const e = cascadeDelete(t, r); if (e) return {data: null, error: e}; }
        db[t] = db[t].filter(r => !rows.includes(r)); save(); return {data: null, error: null};
      }
    }
    return b;
  }

  /* ---------- fungsi database (RPC) ---------- */
  const RPC = {
    lengkapi_profil({p_nama, p_nim, p_angkatan, p_prodi, p_semester}) {
      const p = me(); if (!p) throw new Error('Belum masuk.');
      if (!String(p_nama || '').trim() || !String(p_nim || '').trim()) throw new Error('Nama dan NIM wajib diisi.');
      if (!(p_semester >= 1 && p_semester <= 14)) throw new Error('Semester harus 1 sampai 14.');
      if (!db.prodi.some(x => x.id === p_prodi)) throw new Error('Program studi tidak ditemukan.');
      if (p.prodi_id != null && p.semester != null && p.nim != null) throw new Error('Profil akademik sudah lengkap. Perubahan data dilakukan oleh Admin.');
      if (db.profiles.some(x => x !== p && x.nim === String(p_nim).trim())) throw new Error('duplicate key value violates unique constraint "profiles_nim_key"');
      Object.assign(p, {nama: p_nama.trim(), nim: String(p_nim).trim(), angkatan: p_angkatan, prodi_id: p_prodi, semester: p_semester}); save();
    },
    ubah_profil({p_nama, p_nim, p_angkatan, p_hp, p_bio, p_avatar}) {
      const p = me(); if (!p) throw new Error('Belum masuk.');
      if (!String(p_nama || '').trim()) throw new Error('Nama wajib diisi.');
      if (!/^[0-9A-Za-z.\-]{5,20}$/.test(String(p_nim || '').trim())) throw new Error('NIM harus 5–20 karakter tanpa spasi.');
      if (p_angkatan != null && !(p_angkatan >= 1990 && p_angkatan <= 2100)) throw new Error('Tahun masuk tidak valid.');
      if (p_avatar && !/^(https:\/\/|data:image\/)/.test(p_avatar)) throw new Error('Alamat foto profil tidak valid.');
      if (db.profiles.some(x => x !== p && x.nim === String(p_nim).trim())) throw new Error('duplicate key value violates unique constraint "profiles_nim_key"');
      Object.assign(p, {nama: p_nama.trim(), nim: String(p_nim).trim(), angkatan: p_angkatan, hp: String(p_hp || '').trim().slice(0, 20), bio: String(p_bio || '').trim().slice(0, 300), avatar_url: p_avatar || ''}); save();
    },
    simpan_bank_soal({p_id, p_pertemuan, p_pertanyaan, p_opsi, p_kunci, p_pembahasan, p_tingkat}) {
      if (!isAdmin()) throw new Error('Hanya Admin yang dapat mengelola bank soal.');
      if (!String(p_pertanyaan || '').trim()) throw new Error('Tulis pertanyaannya.');
      if (!Array.isArray(p_opsi) || p_opsi.length < 2 || p_opsi.length > 5) throw new Error('Isi 2 sampai 5 pilihan jawaban.');
      if (p_opsi.some(o => typeof o !== 'string' || !o.trim())) throw new Error('Pilihan jawaban tidak boleh kosong.');
      if (!(Number.isInteger(p_kunci) && p_kunci >= 0 && p_kunci < p_opsi.length)) throw new Error('Pilih kunci jawaban.');
      if (!['mudah', 'sedang', 'sulit'].includes(p_tingkat || 'sedang')) throw new Error('Tingkat kesulitan tidak dikenal.');
      if (!db.pertemuan.some(p => p.id === p_pertemuan)) throw new Error('violates foreign key constraint: pertemuan');
      let b = p_id == null ? null : db.bank_soal.find(x => x.id === p_id);
      if (p_id != null && !b) throw new Error('Soal tidak ditemukan.');
      if (!b) { b = {id: ++db.seq, created_at: now()}; db.bank_soal.push(b); }
      Object.assign(b, {pertemuan_id: p_pertemuan, pertanyaan: p_pertanyaan.trim(), opsi: p_opsi.slice(), tingkat: p_tingkat || 'sedang'});
      db.bank_kunci = db.bank_kunci.filter(x => x.soal_id !== b.id).concat({soal_id: b.id, kunci: p_kunci, pembahasan: String(p_pembahasan || '').trim()});
      save(); return b.id;
    },
    cek_soal({p_id, p_pilihan}) {
      const b = db.bank_soal.find(x => x.id === p_id), p = b && db.pertemuan.find(x => x.id === b.pertemuan_id);
      if (!p || !bankBoleh(p.mk_id)) throw new Error('Soal tidak ditemukan.');
      const k = db.bank_kunci.find(x => x.soal_id === p_id); if (!k) throw new Error('Kunci jawaban soal ini belum diisi Admin.');
      return {benar: p_pilihan === k.kunci, kunci: k.kunci, pembahasan: k.pembahasan};
    },
    kirim_tryout({p_mk, p_jenis, p_jawaban, p_durasi}) {
      if (!me() || isAdmin()) throw new Error('Tryout hanya untuk akun mahasiswa.');
      if (!['uts', 'uas'].includes(p_jenis)) throw new Error('Jenis tryout tidak dikenal.');
      if (!bankBoleh(p_mk)) throw new Error('Mata kuliah tidak tersedia untuk akun ini.');
      if (!p_jawaban || typeof p_jawaban !== 'object' || Array.isArray(p_jawaban)) throw new Error('Format jawaban tidak valid.');
      const ids = Object.keys(p_jawaban).map(Number);
      if (!ids.length || ids.length > 60) throw new Error('Jumlah soal tryout tidak valid.');
      const okIds = ids.filter(id => { const b = db.bank_soal.find(x => x.id === id), p = b && db.pertemuan.find(x => x.id === b.pertemuan_id); return p && p.mk_id === p_mk && (p_jenis === 'uts' ? p.urutan <= 8 : p.urutan >= 9 && p.urutan <= 16); });
      if (okIds.length !== ids.length) throw new Error('Soal tryout tidak sesuai dengan mata kuliah atau cakupan ujian.');
      const rincian = ids.map(id => { const k = db.bank_kunci.find(x => x.soal_id === id) || {}, v = p_jawaban[String(id)], pil = typeof v === 'number' ? v : null; return {id, pilihan: pil, kunci: k.kunci ?? null, benar: pil != null && pil === k.kunci, pembahasan: k.pembahasan || ''}; });
      const benar = rincian.filter(r => r.benar).length;
      const row = {id: ++db.seq, user_id: uid(), mk_id: p_mk, jenis: p_jenis, benar, total: ids.length, skor: Math.round(benar / ids.length * 10000) / 100, durasi_detik: Math.max(0, Math.min(+p_durasi || 0, 86400)), rincian, created_at: now()};
      db.tryout_hasil.push(row); save(); return clone(row);
    },
    putuskan_pengajuan({p_id, p_setuju, p_catatan}) {
      if (!isAdmin()) throw new Error('Hanya Admin yang dapat memutuskan pengajuan.');
      const r = db.semester_requests.find(x => x.id === p_id); if (!r) throw new Error('Pengajuan tidak ditemukan.');
      if (r.status !== 'menunggu') throw new Error('Pengajuan ini sudah diputuskan.');
      r.status = p_setuju ? 'disetujui' : 'ditolak'; r.catatan_admin = p_catatan || ''; r.diputus_at = now();
      if (p_setuju) { const p = db.profiles.find(x => x.id === r.user_id); if (p) p.semester = r.ke; }
      save();
    }
  };

  window.KognixDemo = {
    reset() { db = seed(); save(); setSession(null); },
    createClient() {
      return {
        demo: true,
        auth: {
          async getSession() { return {data: {session}, error: null}; },
          onAuthStateChange(cb) { listeners.push(cb); return {data: {subscription: {unsubscribe() {}}}}; },
          async signInWithPassword({email, password}) {
            const u = db.users.find(x => x.email.toLowerCase() === String(email).toLowerCase());
            if (!u || u.password !== password) return {data: {user: null, session: null}, error: err('Invalid login credentials')};
            setSession({user: {id: u.id, email: u.email}}); listeners.forEach(f => f('SIGNED_IN', session));
            return {data: {user: session.user, session}, error: null};
          },
          async signUp({email, password, options}) {
            if (db.users.some(x => x.email.toLowerCase() === String(email).toLowerCase())) return {data: {}, error: err('User already registered')};
            if (String(password).length < 6) return {data: {}, error: err('Password should be at least 6 characters')};
            const m = (options && options.data) || {};
            if (m.nim && db.profiles.some(p => p.nim === m.nim)) return {data: {}, error: err('Database error saving new user (NIM sudah terdaftar)')};
            const id = 'u-' + Math.random().toString(36).slice(2, 10);
            db.users.push({id, email, password});
            db.profiles.push({id, role: 'mahasiswa', nama: m.nama || '', nim: m.nim || null, angkatan: m.angkatan ? +m.angkatan : null,
              prodi_id: db.prodi.some(p => p.id === +m.prodi_id) ? +m.prodi_id : null, semester: m.semester ? +m.semester : null, created_at: now()});
            save(); setSession({user: {id, email}}); listeners.forEach(f => f('SIGNED_IN', session));
            return {data: {user: session.user, session}, error: null};
          },
          async updateUser({password}) {
            const u = session && db.users.find(x => x.id === session.user.id); if (!u) return {data: null, error: err('Belum masuk.')};
            if (String(password || '').length < 6) return {data: null, error: err('Password should be at least 6 characters')};
            u.password = password; save(); return {data: {user: session.user}, error: null};
          },
          async signOut() { setSession(null); listeners.forEach(f => f('SIGNED_OUT', null)); return {error: null}; }
        },
        from,
        functions: {async invoke(name, opt) {
          const fail = (m, status) => ({data: null, error: {name: 'FunctionsHttpError', message: m, context: {status, json: async () => ({error: m})}}});
          if (name !== 'ai-kamera') return fail('Function not found', 404);
          const p = me(); if (!p) return fail('Sesi berakhir. Silakan masuk lagi.', 401);
          const b = (opt && opt.body) || {}, teks = String(b.teks || '').trim().slice(0, 2000);
          if (!b.gambar && !teks) return fail('Foto soalnya dulu, atau ketik soal di kolom catatan.', 400);
          const sejak = new Date(Date.now() - 864e5).toISOString(), used = db.ai_riwayat.filter(r => r.user_id === p.id && r.created_at >= sejak).length;
          if (used >= 20) return fail('Batas 20 pertanyaan AI per 24 jam sudah tercapai. Coba lagi besok.', 429);
          await new Promise(r => setTimeout(r, 1400));
          const mk = b.mk_id && db.matakuliah.find(m => m.id === b.mk_id && mkVisible(m));
          const jawaban = ['> Mode demo: AI belum terhubung, jadi fotomu belum benar-benar dibaca. Begini bentuk jawaban AI Kamera, dicontohkan dengan soal konvolusi.' + (teks ? ` Catatanmu: "${teks.replace(/\s+/g, ' ').slice(0, 160)}"` : ''),
            '', '### Soal', 'Hitung y(t) = x(t) * h(t) untuk x(t) = u(t) dan h(t) = e^(−2t) u(t).',
            '', '### Konsep', '- Konvolusi waktu kontinu: y(t) = ∫ x(τ) h(t − τ) dτ.', '- u(τ) bernilai 1 untuk τ ≥ 0, sedangkan u(t − τ) bernilai 1 untuk τ ≤ t.',
            '', '### Langkah penyelesaian', '1. Tulis dengan urutan yang lebih mudah: y(t) = ∫ h(τ) x(t − τ) dτ = ∫ e^(−2τ) u(τ) u(t − τ) dτ.', '2. Hasil kali u(τ) u(t − τ) bernilai 1 hanya saat 0 ≤ τ ≤ t, jadi untuk t < 0 nilai y(t) = 0.',
            '3. Untuk t ≥ 0: y(t) = ∫₀ᵗ e^(−2τ) dτ = [−½ e^(−2τ)]₀ᵗ = ½ (1 − e^(−2t)).', '4. Cek: saat t = 0 hasilnya 0, dan saat t → ∞ hasilnya mendekati ½. Masuk akal karena luas e^(−2t) u(t) = ½.',
            '', '### Jawaban akhir', '**y(t) = ½ (1 − e^(−2t)) u(t)**'].join('\n');
          const row = {id: ++db.seq, user_id: p.id, mk_id: mk ? mk.id : null, pertanyaan: teks, foto_path: typeof b.foto_path === 'string' && b.foto_path.startsWith(p.id + '/') ? b.foto_path : '', jawaban, model: 'demo', created_at: now()};
          db.ai_riwayat.push(row); save();
          return {data: {row: clone(row), sisa: Math.max(0, 20 - used - 1)}, error: null};
        }},
        async rpc(name, args) { try { if (!RPC[name]) throw new Error('function ' + name + ' does not exist'); const d = RPC[name](clone(args || {})); return {data: d === undefined ? null : d, error: null}; } catch (e) { return {data: null, error: err(e.message)}; } },
        storage: {from(bucket) {
          return {
            async upload(path, file) {
              if (!session) return {data: null, error: err('permission denied')};
              if (bucket === 'videos' && !isAdmin()) return {data: null, error: err('new row violates row-level security policy for table "objects"')};
              if (['bukti', 'jawaban', 'avatar', 'ai-foto'].includes(bucket) && path.split('/')[0] !== uid()) return {data: null, error: err('new row violates row-level security policy for table "objects"')};
              if (['jawaban', 'avatar'].includes(bucket)) {
                db.files[bucket + '/' + path] = await new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(file); });
                save(); return {data: {path}, error: null};
              }
              blobs[bucket + '/' + path] = URL.createObjectURL(file); return {data: {path}, error: null};
            },
            getPublicUrl(path) { return {data: {publicUrl: (db.files || {})[bucket + '/' + path] || blobs[bucket + '/' + path] || ''}}; },
            async remove(paths) { (paths || []).forEach(p => { if (p.split('/')[0] === uid()) delete db.files[bucket + '/' + p]; }); save(); return {data: null, error: null}; },
            async createSignedUrl(path) {
              if (!(isAdmin() || path.split('/')[0] === uid())) return {data: null, error: err('Object not found')};
              const u = (db.files || {})[bucket + '/' + path] || blobs[bucket + '/' + path];
              return u ? {data: {signedUrl: u}, error: null} : {data: null, error: err('File demo sudah tidak tersedia (file di mode demo hanya bertahan sampai halaman ditutup).')};
            }
          };
        }}
      };
    }
  };
})();
