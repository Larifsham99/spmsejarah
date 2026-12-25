import test from 'node:test';
import assert from 'node:assert/strict';
import * as e from '../src/enjin.js';
import { bukaStoran } from '../src/storan.js';

const HARI = 86400000;
const q = (id, aras = 'rendah', x = {}) => ({ id, sub: '1.1', aras, soalan: 's', pilihan: ['a', 'b', 'c', 'd'], jawapan: 0, bukti: [{ ms: 4, petikan: 'x' }], ...x });
const bank = [...Array(22)].map((_, i) => q('r' + i)).concat([...Array(13)].map((_, i) => q('s' + i, 'sederhana')), [...Array(9)].map((_, i) => q('t' + i, 'tinggi')));

test('sediaSoalan mengocok pilihan tetapi mengekalkan jawapan betul', () => {
  const letak = new Set();
  for (let i = 0; i < 50; i++) {
    const s = e.sediaSoalan(q('x'));
    assert.deepEqual([...s.pilihan].sort(), ['a', 'b', 'c', 'd']);
    assert.equal(s.pilihan[s.jawapan], 'a');
    letak.add(s.jawapan);
  }
  assert.ok(letak.size > 1);
});
test('pilihan gabungan I, II kekal mengikut susunan', () => {
  const s = e.sediaSoalan(q('x', 'rendah', { tetap: true, jawapan: 2 }));
  assert.deepEqual(s.pilihan, ['a', 'b', 'c', 'd']);
  assert.equal(s.jawapan, 2);
});
test('status guru memerlukan nama dan tarikh', () => {
  assert.equal(e.statusSoalan(q('x')), 'sumber');
  assert.equal(e.statusSoalan(q('x', 'rendah', { bukti: [] })), 'draf');
  assert.equal(e.statusSoalan(q('x', 'rendah', { semakan: { nama: 'Cikgu' } })), 'sumber');
  assert.equal(e.statusSoalan(q('x', 'rendah', { semakan: { nama: 'Cikgu', tarikh: '2026-12-24' } })), 'guru');
});
test('percubaan 40 soalan unik, nisbah 20/12/8, tanpa draf', () => {
  const p = e.pilihPercubaan([...bank, q('draf', 'tinggi', { bukti: [] })], 40);
  assert.equal(new Set(p.map(x => x.id)).size, 40);
  const n = a => p.filter(x => x.aras === a).length;
  assert.deepEqual([n('rendah'), n('sederhana'), n('tinggi')], [20, 12, 8]);
  assert.ok(!p.some(x => x.id === 'draf'));
});
test('percubaan gagal dengan jelas jika bank tidak cukup', () => {
  assert.throws(() => e.pilihPercubaan(bank.slice(0, 10), 40), /tidak cukup/i);
});
test('soalan tidak dijawab dikira salah', () => {
  const r = e.kiraMarkah([{ id: 'a', jawapan: 1 }, { id: 'b', jawapan: 0 }, { id: 'c', jawapan: 2 }], { a: 1, b: 3 });
  assert.deepEqual(r, { betul: 1, jumlah: 3, kosong: 1, peratus: 33 });
});
test('soalan salah masuk ulang kaji, kemudian keluar selepas 4 kali betul', () => {
  let k = {}, t = 1e12;
  k = e.catatJawapan(k, 'r0', false, t);
  assert.deepEqual(e.perluUlang(k, bank, t).map(x => x.id), ['r0']);
  for (const jeda of [1, 3, 7]) {
    k = e.catatJawapan(k, 'r0', true, t);
    assert.equal(e.perluUlang(k, bank, t + jeda * HARI - 1).length, 0);
    t += jeda * HARI;
    assert.equal(e.perluUlang(k, bank, t).length, 1);
  }
  k = e.catatJawapan(k, 'r0', true, t);
  assert.equal(e.perluUlang(k, bank, t + 99 * HARI).length, 0);
});
test('betul sebelum tarikh ulang tidak mempercepat kotak', () => {
  let k = e.catatJawapan({}, 'r0', false, 0);
  k = e.catatJawapan(k, 'r0', true, 0);
  const sebelum = k.r0.ulang;
  k = e.catatJawapan(k, 'r0', true, 10);
  assert.deepEqual(k.r0.ulang, sebelum);
});
test('soalan yang telah dibuang diabaikan', () => {
  const k = e.catatJawapan({}, 'hilang', false, 0);
  assert.deepEqual(e.perluUlang(k, bank, 1), []);
  assert.equal(e.pencapaian(k, bank)['1.1'].dijawab, 0);
});
test('pencapaian mengikut subtopik menggunakan jawapan terakhir', () => {
  let k = e.catatJawapan({}, 'r0', false, 0);
  k = e.catatJawapan(k, 'r1', true, 0);
  assert.deepEqual(e.pencapaian(k, bank)['1.1'], { jumlah: 44, dijawab: 2, betul: 1, peratus: 50 });
});
test('storan rosak atau disekat tidak menjatuhkan aplikasi', () => {
  const rosak = { getItem: () => '{bukan json', setItem() { throw new Error('penuh'); }, removeItem() {} };
  const s = bukaStoran(() => rosak);
  assert.deepEqual(s.baca('kemajuan', {}), {});
  assert.equal(s.tulis('kemajuan', { a: 1 }), false);
  assert.deepEqual(s.baca('kemajuan', {}), { a: 1 });
  const sekat = bukaStoran(() => { throw new Error('disekat'); });
  assert.deepEqual(sekat.baca('x', 5), 5);
});
test('storan menolak jenis nilai yang salah', () => {
  const s = bukaStoran(() => ({ getItem: () => 'null', setItem() {}, removeItem() {} }));
  assert.deepEqual(s.baca('kemajuan', {}), {});
});
test('pencapaian boleh dikumpul mengikut kunci lain supaya 2.1 T4 dan 2.1 T5 tidak bercampur', () => {
  const dua = [q('a', 'rendah', { sub: '2.1', bab: 't4-b02' }), q('b', 'rendah', { sub: '2.1', bab: 't5-b02' })];
  const k = e.catatJawapan({}, 'a', true, 0);
  const p = e.pencapaian(k, dua, x => x.bab);
  assert.deepEqual([p['t4-b02'].peratus, p['t5-b02'].peratus], [100, null]);
});
const babUji = (id, n = 6) => ({ id, nota: [{ sub: '1.1' }, { sub: '1.2' }], kertas2: [{ id: id + '-a1', bahagian: 'A' }, { id: id + '-b1', bahagian: 'B' }],
  soalan: ['1.1', '1.2'].flatMap(sub => [...Array(n)].map((_, i) => q(`${id}/${sub}/${i}`, 'rendah', { sub, bab: id }))) });
test('pelan murid baharu: nota, soalan bab pilihan, kemudian struktur', () => {
  const dua = [babUji('a'), babUji('b')];
  const t = e.binaPelan({}, dua, 'b', {}, 0);
  assert.deepEqual(t.map(x => x.jenis), ['nota', 'latih', 'kertas2']);
  assert.ok(t.every(x => x.bab === 'b' && !x.siap));
  assert.equal(t[1].sub, '1.1');
  assert.equal(t[1].ids.length, 8);
  assert.equal(t[2].id, 'b-a1');
});
test('pelan memilih ulangan dan subtopik paling lemah, bukan bab pilihan', () => {
  const dua = [babUji('a', 12), babUji('b')];
  let k = {};
  for (let i = 0; i < 8; i++) k = e.catatJawapan(k, 'a/1.2/' + i, i < 1, 0);
  k = e.catatJawapan(k, 'b/1.1/0', false, 0); // satu jawapan sahaja tidak cukup untuk menilai
  const t = e.binaPelan(k, dua, 'b', { 'a-a1': { buka: true }, 'a-b1': { langkah: 1 } }, 1);
  assert.deepEqual(t.map(x => x.jenis), ['ulang', 'latih', 'kertas2']);
  assert.equal(t[0].ids.length, 5);
  assert.deepEqual([t[1].bab, t[1].sub, t[1].ids.length, t[1].peratus], ['a', '1.2', 8, 13]);
  assert.ok(['8', '9', '10', '11'].every(n => t[1].ids.includes('a/1.2/' + n)), 'soalan belum dijawab didahulukan');
  assert.equal(t[2].id, 'b-a1');
});
test('pelan masih wujud apabila semua sudah dikuasai', () => {
  const satu = [babUji('a')];
  let k = {};
  satu[0].soalan.forEach(s => { k = e.catatJawapan(k, s.id, true, 0); });
  const t = e.binaPelan(k, satu, 'a', { 'a-a1': { buka: true }, 'a-b1': { buka: true } }, 1);
  assert.equal(t.find(x => x.jenis === 'latih').ids.length, 6);
  assert.equal(t.find(x => x.jenis === 'kertas2').id, 'a-a1');
});
test('tekaan betul diulang esok tanpa mengubah rekod betul', () => {
  const k = e.tandaTeka(e.catatJawapan({}, 'r0', true, 0), 'r0', 0);
  assert.equal(k.r0.akhir, true);
  assert.equal(e.perluUlang(k, bank, HARI - 1).length, 0);
  assert.equal(e.perluUlang(k, bank, HARI).length, 1);
  assert.deepEqual(e.tandaTeka({}, 'tiada', 0), {});
});
test('kunci hari menggunakan tarikh tempatan', () => {
  assert.equal(e.kunciHari(new Date(2026, 0, 5, 0, 1)), '2026-01-05');
  assert.notEqual(e.kunciHari(new Date(2026, 0, 5, 23, 59)), e.kunciHari(new Date(2026, 0, 6, 0, 0)));
});

test('betul pada kali pertama disemak sekali lagi selepas 14 hari sahaja', () => {
  let k = e.catatJawapan({}, 'r0', true, 0);
  assert.equal(e.perluUlang(k, bank, 14 * HARI - 1).length, 0);
  assert.equal(e.perluUlang(k, bank, 14 * HARI).length, 1);
  const salah = e.catatJawapan(k, 'r0', false, 14 * HARI);
  assert.deepEqual(salah.r0.ulang, { kotak: 0, bila: 14 * HARI });
  k = e.catatJawapan(k, 'r0', true, 14 * HARI);
  assert.equal(k.r0.ulang, undefined);
});
test('soalan salah didahulukan daripada semakan 14 hari', () => {
  let k = e.catatJawapan({}, 'r0', true, 0);
  k = e.catatJawapan(k, 'r1', false, 15 * HARI);
  assert.deepEqual(e.perluUlang(k, bank, 16 * HARI).map(q => q.id), ['r1', 'r0']);
});
const berkisah = () => { const b = babUji('a', 12); b.nota[0].kisah = {}; return b; };
const jenis = t => t.map(x => x.jenis);
test('pelan 5 minit: kisah dan 3 soalan, atau 5 soalan tanpa kisah', () => {
  const b = [berkisah()];
  const t = e.binaPelan({}, b, 'a', {}, 0, { minit: 5 });
  assert.deepEqual([jenis(t), t[1].ids.length, t.reduce((n, x) => n + x.minit, 0)], [['kisah', 'pantas'], 3, 5]);
  const k = e.catatJawapan({}, 'a/1.2/3', false, 0);
  const u = e.binaPelan(k, b, 'a', {}, 1, { minit: 5, kisah: { 'a/1.1': 0 } });
  assert.deepEqual([jenis(u), u[0].ids.length, u[0].ids[0]], [['pantas'], 5, 'a/1.2/3']);
});
test('pelan 20 minit: kisah menggantikan nota sehingga dibaca', () => {
  const b = [berkisah()];
  assert.deepEqual(jenis(e.binaPelan({}, b, 'a', {}, 0)), ['kisah', 'latih', 'kertas2']);
  assert.deepEqual(jenis(e.binaPelan({}, b, 'a', {}, 0, { kisah: { 'a/1.1': 2 } })), ['nota', 'latih', 'kertas2']);
});
test('struktur dan tangga esei berselang mengikut yang sudah dibuat', () => {
  const b = [babUji('a'), babUji('b')], akhir = esei => e.binaPelan({}, b, 'a', esei, 0).at(-1);
  assert.equal(akhir({}).id, 'a-a1');
  assert.deepEqual([akhir({ 'a-a1': { buka: true } }).id, akhir({ 'a-a1': { buka: true } }).hingga], ['a-b1', 1]);
  assert.equal(akhir({ 'a-a1': { buka: true }, 'a-b1': { langkah: 1 } }).id, 'b-a1');
  assert.equal(akhir({ 'a-a1': { buka: true }, 'b-a1': { buka: true }, 'a-b1': { langkah: 1 }, 'b-b1': { langkah: 1 } }).jenis, 'kertas2');
});
test('pelan 45 minit menyambung esei yang sudah dimulakan', () => {
  const b = [babUji('a', 20), babUji('b')], akhir = esei => { const { id, hingga, minit } = e.binaPelan({}, b, 'a', esei, 0, { minit: 45 }).at(-1); return [id, hingga, minit]; };
  assert.deepEqual(akhir({}), ['a-b1', 2, 15]);
  assert.deepEqual(akhir({ 'b-b1': { langkah: 2 } }), ['b-b1', 3, 30]);
  assert.deepEqual(akhir({ 'a-b1': { buka: true } }), ['b-b1', 2, 15]);
  assert.equal(e.binaPelan({}, b, 'a', {}, 0, { minit: 45 }).find(t => t.jenis === 'latih').ids.length, 20, 'nota 5 minit menggunakan sebahagian masa');
});
test('lebih 15 ulangan menggantikan soalan baharu', () => {
  const b = [babUji('a', 12)];
  let k = {};
  for (let i = 0; i < 16; i++) k = e.catatJawapan(k, b[0].soalan[i].id, false, 0);
  const t = e.binaPelan(k, b, 'a', {}, 1);
  assert.deepEqual([jenis(t), t[0].ids.length], [['ulang', 'kertas2'], 13]);
});
test('tukar masa mengekalkan tugas yang siap', () => {
  const lama = [{ jenis: 'kisah', siap: true }, { jenis: 'latih', siap: false, ids: ['x'] }];
  assert.deepEqual(e.tukarPelan(lama, [{ jenis: 'pantas', siap: false }]), [lama[0], { jenis: 'pantas', siap: false }]);
  assert.equal(e.tukarPelan([{ jenis: 'latih', siap: true }], [{ jenis: 'latih', siap: false }]).length, 1);
});
test('hari belajar dikira dalam minggu semasa sahaja, bermula Isnin', () => {
  const rabu = new Date(2026, 11, 23, 9);
  assert.equal(e.hariMingguIni(['2026-12-20', '2026-12-21', '2026-12-23', '2026-12-23'], rabu), 2);
  assert.equal(e.hariMingguIni(['2026-12-21'], new Date(2026, 11, 27, 9)), 1);
});
test('langkah esei: draf lama yang skemanya dibuka dikira penuh', () => {
  assert.deepEqual([undefined, {}, { langkah: 2 }, { buka: true }].map(e.langkahEsei), [0, 0, 2, 3]);
});

test('jumlah minit pelan hampir dengan masa yang dipilih, walaupun subtopik pendek', () => {
  const b = [babUji('a', 6), babUji('b', 20)]; b[0].soalan.push(...babUji('c', 20).soalan.map(x => ({ ...x, sub: '1.2' }))); b[0].nota[0].kisah = {};
  const jumlah = (minit, esei = {}, kisah = {}) => e.binaPelan({}, b, 'a', esei, 0, { minit, kisah }).reduce((n, t) => n + t.minit, 0);
  assert.deepEqual([jumlah(5), jumlah(20), jumlah(45), jumlah(45, { 'a-b1': { langkah: 2 } })], [5, 20, 42, 45]);
  assert.deepEqual([jumlah(5, {}, { 'a/1.1': 0 }), jumlah(20, {}, { 'a/1.1': 0 })], [5, 18]);
});
test('kisah subtopik yang sudah mula dijawab tidak terlepas', () => {
  const b = [babUji('a')]; b[0].nota.forEach(n => { n.kisah = {}; });
  const k = e.catatJawapan({}, 'a/1.2/0', true, 0);
  assert.equal(e.binaPelan(k, b, 'a', {}, 1, { kisah: { 'a/1.1': 0 } })[0].sub, '1.2');
  assert.equal(e.binaPelan({}, b, 'a', {}, 1, { kisah: { 'a/1.1': 0 } })[0].jenis, 'nota');
});
