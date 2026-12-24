import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { semakStruktur, semakBukti } from '../tools/semak.mjs';

const bab = () => JSON.parse(readFileSync(new URL('../data/t4-b01.json', import.meta.url)));

test('Bab 1 lulus semakan struktur', () => assert.deepEqual(semakStruktur(bab()), []));
test('mengesan id berulang, jawapan luar julat, pilihan sama dan markah skema kurang', () => {
  const d = bab();
  d.soalan[1].id = d.soalan[0].id;
  d.soalan[2].jawapan = 4;
  d.soalan[3].pilihan[1] = d.soalan[3].pilihan[0];
  d.kertas2[0].soalan[0].skema.length = 1;
  const r = semakStruktur(d).join('\n');
  for (const p of [/id berulang/, /jawapan/, /pilihan sama/, /skema kurang/]) assert.match(r, p);
});
test('semakan guru tanpa tarikh ditolak', () => {
  const d = bab();
  d.soalan[0].semakan = { nama: 'Cikgu' };
  assert.match(semakStruktur(d).join('\n'), /semakan/);
});
test('petikan yang tiada pada halaman dikesan', () => {
  const d = { nota: [], garisMasa: [], tokoh: [], kertas2: [], soalan: [{ id: 'a', bukti: [{ ms: 4, petikan: 'Undang-\nundang Laut' }] }, { id: 'b', bukti: [{ ms: 5, petikan: 'undang-undang laut' }] }] };
  const r = semakBukti(d, ms => ms === 4 ? 'tentang Undang-undang  Laut.' : 'lain');
  assert.equal(r.salah.length, 1);
  assert.match(r.salah[0], /^b: /);
  assert.equal(r.jumlah, 2);
});
