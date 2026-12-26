// Pelayan dashboard admin: cadangan murid, tanda semakan soalan, rekod jualan manual dan halaman /admin.
// Awam:  POST /api/cadangan
// Admin: /api/admin/* perlu "Authorization: Bearer <sesi>". ADMIN_TOKEN hanya untuk log-masuk.
const JENIS = ['Soalan silap', 'Tak faham', 'Cadangan', 'Lain-lain'];
const SESI_HARI = 180, HARI = 864e5, MUKA = 50, HAD_BADAN = 32768;
const JADUAL = [
  "CREATE TABLE IF NOT EXISTS cadangan (id TEXT PRIMARY KEY, masa INTEGER NOT NULL, jenis TEXT NOT NULL, mesej TEXT NOT NULL, soalan TEXT, status TEXT NOT NULL DEFAULT 'baru', catatan TEXT NOT NULL DEFAULT '')",
  'CREATE INDEX IF NOT EXISTS cadangan_status ON cadangan(status, masa)',
  "CREATE TABLE IF NOT EXISTS semakan (id TEXT PRIMARY KEY, status TEXT NOT NULL, catatan TEXT NOT NULL DEFAULT '', cap TEXT NOT NULL, masa INTEGER NOT NULL)",
  'CREATE TABLE IF NOT EXISTS jualan (id TEXT PRIMARY KEY, nama TEXT NOT NULL, telefon TEXT NOT NULL, produk TEXT NOT NULL, harga_sen INTEGER NOT NULL, cara TEXT NOT NULL, status TEXT NOT NULL, tarikh TEXT NOT NULL, catatan TEXT NOT NULL, dicipta INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS jualan_tarikh ON jualan(tarikh)',
  'CREATE TABLE IF NOT EXISTS sesi_admin (hash TEXT PRIMARY KEY, dicipta INTEGER NOT NULL, terakhir INTEGER NOT NULL)',
];
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const ralat = (t, s = 400) => json({ ok: false, ralat: t }, s);
const str = (x, n) => typeof x === 'string' ? x.trim().slice(0, n) : '';
const heks = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const cincang = async t => heks(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
const hariIni = () => new Date(Date.now() + 8 * 36e5).toISOString().slice(0, 10); // waktu Malaysia
const tarikhSah = t => typeof t === 'string' && /^\d{4}-\d\d-\d\d$/.test(t) && !isNaN(Date.parse(t)) && new Date(t).toISOString().slice(0, 10) === t;
async function badan(req) {
  const t = await req.text();
  if (t.length > HAD_BADAN) return null;
  try { const b = JSON.parse(t); return b && typeof b === 'object' && !Array.isArray(b) ? b : null; } catch { return null; }
}

const lepasHad = async (had, req) => !had || (await had.limit({ key: req.headers.get('cf-connecting-ip') || 'tiada' })).success;

// Alamat IP tidak disimpan. Id yang sama diterima sekali sahaja, supaya hantar semula tidak menggandakan cadangan.
async function terima(req, env) {
  if (!await lepasHad(env.HAD, req)) return ralat('Terlalu banyak. Cuba lagi nanti.', 429);
  const b = await badan(req), id = str(b?.id, 80), mesej = str(b?.mesej, 1000), s = b?.soalan;
  if (!id || !mesej) return ralat('Cadangan tidak sah.');
  const soalan = s && typeof s === 'object' ? JSON.stringify({ rujuk: str(s.rujuk, 20), soalan: str(s.soalan, 4000), pilihan: (Array.isArray(s.pilihan) ? s.pilihan : []).slice(0, 4).map(p => str(p, 500)), jawapan: str(s.jawapan, 1), dipilih: str(s.dipilih, 1) }) : null;
  // Masa peranti digunakan supaya cadangan yang beratur menunjukkan bila ia ditulis, tetapi tidak boleh masa depan.
  const m = Date.parse(b.masa), masa = m > 0 && m < Date.now() ? m : Date.now();
  await env.DB.prepare('INSERT OR IGNORE INTO cadangan (id, masa, jenis, mesej, soalan) VALUES (?, ?, ?, ?, ?)').bind(id, masa, JENIS.includes(b.jenis) ? b.jenis : 'Lain-lain', mesej, soalan).run();
  return json({ ok: true });
}

const bearer = req => (req.headers.get('authorization') || '').replace(/^Bearer\s*/i, '');
async function sesiSah(req, env) {
  const t = bearer(req);
  if (!t.startsWith('s_')) return null;
  const hash = await cincang(t), kini = Date.now();
  const s = await env.DB.prepare('SELECT terakhir FROM sesi_admin WHERE hash = ?').bind(hash).first();
  if (!s || kini - s.terakhir > SESI_HARI * HARI) return null;
  if (kini - s.terakhir > 36e5) await env.DB.prepare('UPDATE sesi_admin SET terakhir = ? WHERE hash = ?').bind(kini, hash).run();
  return hash;
}
async function masuk(req, env) {
  if (!await lepasHad(env.HAD_MASUK, req)) return ralat('Terlalu banyak cubaan. Tunggu seminit.', 429);
  const T = env.ADMIN_TOKEN || '';
  if (T.length < 16) return ralat('ADMIN_TOKEN belum ditetapkan di pelayan, atau kurang daripada 16 aksara.', 401);
  if (await cincang(bearer(req)) !== await cincang(T)) return ralat('Kata laluan salah.', 401);
  const sesi = 's_' + heks(crypto.getRandomValues(new Uint8Array(32))), kini = Date.now();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sesi_admin WHERE terakhir < ?').bind(kini - SESI_HARI * HARI),
    env.DB.prepare('INSERT INTO sesi_admin (hash, dicipta, terakhir) VALUES (?, ?, ?)').bind(await cincang(sesi), kini, kini),
  ]);
  return json({ ok: true, sesi });
}

async function senarai(DB, S, jadual, tapis, medan, susun) {
  const di = [], v = [], q = str(S.get('q') || '', 100);
  for (const k of tapis) if (S.get(k)) { di.push(`${k} = ?`); v.push(S.get(k)); }
  if (q) {
    di.push(`(${medan.map(m => `${m} LIKE ? ESCAPE '\\'`).join(' OR ')})`);
    v.push(...medan.map(() => `%${q.replace(/[\\%_]/g, c => '\\' + c)}%`));
  }
  const had = S.get('semua') ? 5000 : MUKA;
  const { results } = await DB.prepare(`SELECT * FROM ${jadual}${di.length ? ' WHERE ' + di.join(' AND ') : ''} ORDER BY ${susun} LIMIT ? OFFSET ?`)
    .bind(...v, had + 1, Math.max(0, parseInt(S.get('langkau'), 10) || 0)).all();
  return { ok: true, senarai: results.slice(0, had), lagi: results.length > had };
}
async function senaraiCadangan(DB, S) {
  const r = await senarai(DB, S, 'cadangan', ['status', 'jenis'], ['mesej', 'catatan', 'soalan'], 'masa DESC, id');
  const kira = (await DB.prepare('SELECT status, COUNT(*) n FROM cadangan GROUP BY status').all()).results;
  return { ...r, senarai: r.senarai.map(z => ({ ...z, soalan: z.soalan && JSON.parse(z.soalan) })), kira: { baru: 0, buat: 0, siap: 0, ...Object.fromEntries(kira.map(k => [k.status, k.n])) } };
}
async function senaraiJualan(DB, S) {
  const r = await senarai(DB, S, 'jualan', ['status'], ['nama', 'telefon', 'produk', 'catatan'], 'tarikh DESC, dicipta DESC, id');
  const h = hariIni();
  const jumlah = await DB.prepare("SELECT COALESCE(SUM(CASE WHEN status='dibayar' AND tarikh=? THEN harga_sen END),0) hari, COALESCE(SUM(CASE WHEN status='dibayar' AND substr(tarikh,1,7)=? THEN harga_sen END),0) bulan, COALESCE(SUM(CASE WHEN status='dibayar' THEN harga_sen END),0) semua, COALESCE(SUM(status='belum'),0) belum, COALESCE(SUM(CASE WHEN status='belum' THEN harga_sen END),0) belum_sen FROM jualan").bind(h, h.slice(0, 7)).first();
  return { ...r, jumlah: { ...jumlah } };
}
async function simpanJualan(DB, b, kena) {
  const nama = str(b.nama, 100), h = String(b.harga ?? '').trim().replace(',', '.'), sen = Math.round(Number(h) * 100);
  if (!nama) return ralat('Isi nama pembeli.');
  if (!/^\d+(\.\d{1,2})?$/.test(h) || sen > 1e8) return ralat('Harga tidak sah. Contoh: 19.90');
  if (!['belum', 'dibayar', 'batal'].includes(b.status)) return ralat('Status tidak sah.');
  if (!tarikhSah(b.tarikh)) return ralat('Tarikh tidak sah.');
  const V = [nama, str(b.telefon, 30), str(b.produk, 100), sen, str(b.cara, 40), b.status, b.tarikh, str(b.catatan, 1000)];
  if (b.id) return kena(await DB.prepare('UPDATE jualan SET nama=?, telefon=?, produk=?, harga_sen=?, cara=?, status=?, tarikh=?, catatan=? WHERE id=?').bind(...V, str(b.id, 80)).run());
  const id = crypto.randomUUID();
  await DB.prepare('INSERT INTO jualan (nama, telefon, produk, harga_sen, cara, status, tarikh, catatan, id, dicipta) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(...V, id, Date.now()).run();
  return json({ ok: true, id });
}

async function admin(laluan, req, env, url, hash) {
  const DB = env.DB, kaedah = `${req.method} ${laluan}`;
  if (kaedah === 'GET semakan') return json({ ok: true, laman: env.LAMAN, senarai: (await DB.prepare('SELECT * FROM semakan').all()).results });
  if (kaedah === 'GET cadangan') return json(await senaraiCadangan(DB, url.searchParams));
  if (kaedah === 'GET jualan') return json(await senaraiJualan(DB, url.searchParams));
  if (req.method !== 'POST') return ralat('Tidak dijumpai.', 404);
  const b = await badan(req);
  if (!b) return ralat('Data tidak sah.');
  const kena = r => r.meta.changes ? json({ ok: true }) : ralat('Rekod tidak dijumpai.', 404);
  switch (laluan) {
    case 'semakan': {
      const r = { id: str(b.id, 20), status: b.status, catatan: str(b.catatan, 1000), cap: str(b.cap, 20), masa: Date.now() };
      if (!/^t[45]b\d\d-(\d+|[ab]\d+)$/.test(r.id) || !r.cap) return ralat('Soalan tidak sah.');
      if (!['belum', 'betul', 'baiki'].includes(r.status)) return ralat('Status tidak sah.');
      if (r.status === 'belum' && !r.catatan) await DB.prepare('DELETE FROM semakan WHERE id = ?').bind(r.id).run();
      else await DB.prepare('INSERT INTO semakan (id, status, catatan, cap, masa) VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET status = excluded.status, catatan = excluded.catatan, cap = excluded.cap, masa = excluded.masa').bind(r.id, r.status, r.catatan, r.cap, r.masa).run();
      return json({ ok: true, rekod: r });
    }
    case 'cadangan':
      if (!['baru', 'buat', 'siap'].includes(b.status)) return ralat('Status tidak sah.');
      return kena(await DB.prepare('UPDATE cadangan SET status = ?, catatan = ? WHERE id = ?').bind(b.status, str(b.catatan, 1000), str(b.id, 80)).run());
    case 'cadangan-padam': return kena(await DB.prepare('DELETE FROM cadangan WHERE id = ?').bind(str(b.id, 80)).run());
    case 'jualan': return simpanJualan(DB, b, kena);
    case 'jualan-padam': return kena(await DB.prepare('DELETE FROM jualan WHERE id = ?').bind(str(b.id, 80)).run());
    case 'log-keluar':
      await DB.prepare(`DELETE FROM sesi_admin WHERE hash ${b.lain ? '!=' : '='} ?`).bind(hash).run();
      return json({ ok: true });
    default: return ralat('Tidak dijumpai.', 404);
  }
}

export function buatPelayan(halaman) {
  let sedia = null;
  return { async fetch(req, env) {
    const url = new URL(req.url), p = url.pathname, asal = req.headers.get('origin');
    const awam = r => {
      r.headers.set('vary', 'origin');
      if (asal && (env.ASAL_DIBENARKAN || '').split(',').includes(asal)) r.headers.set('access-control-allow-origin', asal);
      return r;
    };
    try {
      if (p === '/' || p === '/admin/') return Response.redirect(url.origin + '/admin', 302);
      if (p === '/admin') {
        const csp = `default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; connect-src 'self' ${new URL(env.LAMAN).origin}; img-src data:; form-action 'none'; base-uri 'none'; frame-ancestors 'none'`;
        return new Response(halaman, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer', 'content-security-policy': csp } });
      }
      if (p !== '/api/cadangan' && !p.startsWith('/api/admin/')) return ralat('Tidak dijumpai.', 404);
      await (sedia ||= env.DB.batch(JADUAL.map(s => env.DB.prepare(s))).catch(e => { sedia = null; throw e; }));
      if (p === '/api/cadangan') return awam(req.method === 'POST' ? await terima(req, env) : ralat('Tidak dijumpai.', 404));
      if (p === '/api/admin/log-masuk' && req.method === 'POST') return await masuk(req, env);
      const hash = await sesiSah(req, env);
      return hash ? await admin(p.slice(11), req, env, url, hash) : ralat('Sila log masuk semula.', 401);
    } catch (e) {
      console.error(e);
      return awam(ralat('Ralat pelayan. Cuba lagi.', 500));
    }
  } };
}
