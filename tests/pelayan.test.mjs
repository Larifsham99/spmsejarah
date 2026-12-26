import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { buatPelayan } from '../server/src/api.js';
import { kotak, butirSoalan, HAD } from '../src/cadangan.js';

// D1 palsu di atas SQLite sebenar.
const d1 = () => {
  const db = new DatabaseSync(':memory:');
  const prepare = sql => {
    let v = [];
    const s = {
      bind: (...a) => { v = a; return s; },
      run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...v).changes) } }),
      first: async () => db.prepare(sql).get(...v) ?? null,
      all: async () => ({ results: db.prepare(sql).all(...v) }),
    };
    return s;
  };
  return { prepare, batch: async L => { for (const s of L) await s.run(); } };
};
const ASAL = 'https://laman.test', TOKEN = 'token-ujian-0123456789';
const sedia = (lain = {}) => {
  const env = { DB: d1(), ADMIN_TOKEN: TOKEN, LAMAN: 'https://laman.test/app/', ASAL_DIBENARKAN: ASAL, ...lain }, w = buatPelayan('<h1>admin</h1>');
  const minta = async (l, t, b, asal = ASAL) => {
    const r = await w.fetch(new Request('https://s.test' + l, { method: b === undefined ? 'GET' : 'POST', body: b === undefined ? undefined : typeof b === 'string' ? b : JSON.stringify(b), headers: { origin: asal, ...(t ? { authorization: 'Bearer ' + t } : {}) } }), env);
    return { status: r.status, kepala: r.headers, ...(r.headers.get('content-type')?.includes('json') ? await r.json() : {}) };
  };
  return { minta, masuk: async () => (await minta('/api/admin/log-masuk', TOKEN, {})).sesi };
};

test('admin tertutup tanpa log masuk, dan token salah atau pendek ditolak', async () => {
  const { minta } = sedia();
  for (const l of ['semakan', 'jualan', 'cadangan']) for (const t of [undefined, 'salah', 's_salah', TOKEN]) {
    assert.equal((await minta('/api/admin/' + l, t)).status, 401);
    assert.equal((await minta('/api/admin/' + l, t, {})).status, 401);
  }
  assert.equal((await minta('/api/admin/log-masuk', 'salah', {})).status, 401);
  for (const T of ['', 'pendek']) assert.equal((await sedia({ ADMIN_TOKEN: T }).minta('/api/admin/log-masuk', T, {})).status, 401);
  assert.equal((await sedia({ HAD_MASUK: { limit: async () => ({ success: false }) } }).minta('/api/admin/log-masuk', TOKEN, {})).status, 429);
});
test('halaman admin hanya boleh menghubungi pelayan dan laman aplikasi', async () => {
  const r = await sedia().minta('/admin');
  assert.equal(r.status, 200);
  assert.match(r.kepala.get('content-security-policy'), /connect-src 'self' https:\/\/laman\.test;/);
  assert.match(r.kepala.get('content-security-policy'), /frame-ancestors 'none'/);
});
test('log keluar menamatkan sesi ini atau semua sesi lain', async () => {
  const { minta, masuk } = sedia(), a = await masuk(), b = await masuk(), s = async t => (await minta('/api/admin/semakan', t)).status;
  await minta('/api/admin/log-keluar', a, { lain: true });
  assert.deepEqual([await s(a), await s(b)], [200, 401]);
  await minta('/api/admin/log-keluar', a, {});
  assert.equal(await s(a), 401);
});
test('semakan: simpan, ganti, kosongkan dan tolak data tidak sah', async () => {
  const { minta, masuk } = sedia(), t = await masuk(), simpan = b => minta('/api/admin/semakan', t, { id: 't4b01-01', cap: 'x1', status: 'betul', ...b });
  const baca = async () => (await minta('/api/admin/semakan', t)).senarai.map(({ masa, ...r }) => r);
  assert.equal((await simpan({})).rekod.status, 'betul');
  await simpan({ status: 'baiki', catatan: 'halaman salah', cap: 'x2' });
  assert.deepEqual(await baca(), [{ id: 't4b01-01', status: 'baiki', catatan: 'halaman salah', cap: 'x2' }]);
  await simpan({ status: 'belum', catatan: 'tanya guru' });
  assert.equal((await baca())[0].catatan, 'tanya guru');
  await simpan({ status: 'belum' });
  assert.deepEqual(await baca(), []);
  for (const b of [{ id: 'x' }, { id: 5 }, { cap: '' }, { status: 'entah' }]) assert.equal((await simpan(b)).status, 400, JSON.stringify(b));
  for (const b of ['rosak', 'null', '[]', 'a'.repeat(40000)]) assert.equal((await minta('/api/admin/semakan', t, b)).status, 400);
});
test('setiap id soalan dalam aplikasi diterima oleh semakan', async () => {
  const { minta, masuk } = sedia(), t = await masuk(), data = new URL('../data/', import.meta.url);
  const id = readdirSync(data).filter(f => /^t\d-b\d\d\.json$/.test(f)).flatMap(f => { const d = JSON.parse(readFileSync(new URL(f, data))); return [...d.soalan, ...d.kertas2].map(q => q.id); });
  assert.ok(id.length > 800);
  for (const i of id) assert.equal((await minta('/api/admin/semakan', t, { id: i, cap: 'c', status: 'betul' })).status, 200, i);
});
test('jualan: jumlah ikut tarikh Malaysia, ubah, cari, muka seterusnya dan padam', async () => {
  const { minta, masuk } = sedia(), t = await masuk(), hari = new Date(Date.now() + 288e5).toISOString().slice(0, 10);
  const J = { nama: 'Ali', telefon: '012-345 6789', produk: 'Sejarah', harga: '19.90', cara: 'Tunai', status: 'dibayar', tarikh: hari, catatan: '' };
  const simpan = b => minta('/api/admin/jualan', t, { ...J, ...b }), ambil = (q = '') => minta('/api/admin/jualan' + q, t);
  const { id } = await simpan({});
  await simpan({ nama: 'Abu', status: 'belum', harga: '10' });
  await simpan({ nama: 'Lama 100%', tarikh: '2020-01-01', harga: '5' });
  assert.deepEqual((await ambil()).jumlah, { hari: 1990, bulan: 1990, semua: 2490, belum: 1, belum_sen: 1000 });
  await simpan({ id, harga: '29,90' });
  assert.equal((await ambil()).jumlah.hari, 2990);
  assert.deepEqual((await ambil('?status=belum')).senarai.map(z => z.nama), ['Abu']);
  assert.deepEqual((await ambil('?q=100%25')).senarai.map(z => z.nama), ['Lama 100%']);
  for (const x of [{ nama: ' ' }, { harga: '-1' }, { harga: 'abc' }, { harga: '' }, { status: 'x' }, { tarikh: '2026-02-31' }, { tarikh: 5 }]) assert.equal((await simpan(x)).status, 400, JSON.stringify(x));
  assert.equal((await simpan({ id: 'tiada' })).status, 404);
  assert.equal((await minta('/api/admin/jualan-padam', t, { id })).status, 200);
  assert.equal((await minta('/api/admin/jualan-padam', t, { id })).status, 404);
  for (let i = 0; i < 50; i++) await simpan({ nama: 'n' + i });
  const a = await ambil(), b = await ambil('?langkau=50');
  assert.deepEqual([a.senarai.length, a.lagi, b.senarai.length, b.lagi], [50, true, 2, false]);
});

const simpanan = () => { const m = {}; return { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }; };
const C = (id, x = {}) => ({ id, masa: '2026-12-26T01:00:00.000Z', jenis: 'Cadangan', mesej: 'hai', soalan: null, ...x });
test('laporan daripada aplikasi sampai ke admin, dan hantar dua kali tidak berganda', async () => {
  const { minta, masuk } = sedia();
  const p = kotak({ alamat: 'https://s.test/api/cadangan', simpanan: simpanan(), ambil: async (_, o) => { await minta('/api/cadangan', null, o.body); const r = await minta('/api/cadangan', null, o.body); return { ok: r.status === 200, status: r.status }; } });
  const q = { id: 't4b01-23', soalan: 'S?', pernyataan: ['Raja', 'Rakyat'], pilihan: ['w', 'x', 'y', 'z'], jawapan: 1 };
  assert.equal(await p.tambah('Soalan silap', '<b>salah</b>', butirSoalan(q, 0)), 'sampai');
  assert.deepEqual(p.baca(), []);
  const r = await minta('/api/admin/cadangan', await masuk());
  assert.equal(r.senarai.length, 1);
  assert.deepEqual([r.senarai[0].mesej, r.senarai[0].status, r.senarai[0].soalan], ['<b>salah</b>', 'baru', { rujuk: 't4b01-23', soalan: 'S?\nI. Raja\nII. Rakyat', pilihan: ['w', 'x', 'y', 'z'], jawapan: 'B', dipilih: 'A' }]);
});
test('cadangan: asal, had kadar, data rosak dan mesej panjang', async () => {
  const { minta, masuk } = sedia(), kepala = async asal => (await minta('/api/cadangan', null, C('a'), asal)).kepala.get('access-control-allow-origin');
  assert.deepEqual([await kepala(ASAL), await kepala('https://jahat.test')], [ASAL, null]);
  for (const b of ['rosak', 'null', '[]', C(''), C('x', { mesej: ' ' }), C('x', { mesej: 5 }), 'a'.repeat(40000)]) assert.equal((await minta('/api/cadangan', null, b)).status, 400);
  await minta('/api/cadangan', null, C('p', { mesej: 'a'.repeat(5000), jenis: 'Entah', masa: '2999-01-01' }));
  const [z] = (await minta('/api/admin/cadangan?q=aaa', await masuk())).senarai;
  assert.deepEqual([z.mesej.length, z.jenis], [1000, 'Lain-lain']); assert.ok(z.masa <= Date.now());
  assert.equal((await minta('/api/cadangan')).status, 404);
  assert.equal((await sedia({ HAD: { limit: async () => ({ success: false }) } }).minta('/api/cadangan', null, C('a'))).status, 429);
});
test('cadangan: status, catatan, tapis, muka seterusnya dan padam', async () => {
  const { minta, masuk } = sedia(), t = await masuk(), ambil = (q = '') => minta('/api/admin/cadangan' + q, t);
  for (let i = 0; i < 55; i++) await minta('/api/cadangan', null, C('i' + i, { jenis: i ? 'Cadangan' : 'Tak faham' }));
  const a = await ambil(), b = await ambil('?langkau=50');
  assert.deepEqual([a.senarai.length, a.lagi, b.senarai.length, b.lagi], [50, true, 5, false]);
  assert.equal((await ambil('?jenis=Tak+faham')).senarai.length, 1);
  assert.equal((await minta('/api/admin/cadangan', t, { id: 'i7', status: 'siap', catatan: 'dibetulkan' })).status, 200);
  assert.equal((await minta('/api/admin/cadangan', t, { id: 'i7', status: 'entah' })).status, 400);
  const s = await ambil('?status=siap');
  assert.deepEqual([s.senarai[0].id, s.senarai[0].catatan, s.kira], ['i7', 'dibetulkan', { baru: 54, buat: 0, siap: 1 }]);
  assert.equal((await minta('/api/admin/cadangan-padam', t, { id: 'i7' })).status, 200);
  assert.equal((await minta('/api/admin/cadangan-padam', t, { id: 'i7' })).status, 404);
});
test('kotak cadangan: kekal apabila gagal, dihantar kemudian, dan mesej ditolak tidak menyekat yang lain', async () => {
  const sampai = [];
  let mod = 'putus';
  const p = kotak({ alamat: 'https://x', simpanan: simpanan(), ambil: async (_, o) => {
    const z = JSON.parse(o.body);
    if (mod === 'putus') throw new Error();
    if (mod === 500 || z.mesej === 'tolak') return { ok: false, status: mod === 500 ? 500 : 400 };
    sampai.push(z.mesej); return { ok: true, status: 200 };
  } });
  assert.equal(await p.tambah('Cadangan', 'tolak'), 'simpan'); mod = 500;
  assert.equal(await p.tambah('Cadangan', 'a'.repeat(HAD + 5)), 'simpan'); mod = 'ok';
  await p.hantar();
  assert.deepEqual([sampai.length, sampai[0].length, p.baca().length], [1, HAD, 1]);
  assert.deepEqual(await Promise.all([p.tambah('Cadangan', '1'), p.tambah('Cadangan', '2')]), ['sampai', 'sampai']);
  assert.deepEqual(sampai.slice(1), ['1', '2']);
  assert.equal(await kotak({ alamat: '', simpanan: simpanan(), ambil: () => assert.fail() }).tambah('Cadangan', 'x'), 'simpan');
  assert.equal(await kotak({ alamat: '', simpanan: null }).tambah('Cadangan', 'x'), 'gagal');
});
