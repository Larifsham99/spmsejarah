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
  k = e.catatJawapan(k, 'r0', true, t);
  assert.equal(e.perluUlang(k, bank, t).length, 0);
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
