import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { soalanTarikh, pilihanTarikh } from '../src/hafal.js';

const semua = soalanTarikh(JSON.parse(readFileSync(new URL('../data/hafal.json', import.meta.url))));

test('setiap soalan tarikh ada empat pilihan berbeza yang sama bentuk', () => {
  const bentuk = t => /^Abad/.test(t) ? 'abad' : t.replace(/\d+/g, m => m.length === 4 ? 'T' : 'h').replace(/^h \S+ T$/, 'penuh');
  for (const q of semua) for (let i = 0; i < 10; i++) {
    const p = pilihanTarikh(q, semua);
    assert.equal(new Set(p).size, 4, q.id);
    assert.ok(p.includes(q.jawapan), q.id);
    assert.equal(new Set(p.map(bentuk)).size, 1, `${q.id}: ${p}`);
  }
});
test('tarikh tanpa hari ditanya sebagai tahun', () => {
  const q = soalanTarikh({ 't4-b01': { tarikh: [{ bila: 'Julai 1947', peristiwa: 'x', petua: 'y', bukti: [{ ms: 1 }] }] } })[0];
  assert.deepEqual([q.jawapan, q.tahun, q.jenis], ['1947', 1947, 'tahun']);
});
