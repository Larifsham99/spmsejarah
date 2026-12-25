import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { semakStruktur, semakBukti, pilihanUntuk } from '../tools/semak.mjs';

const bab = () => JSON.parse(readFileSync(new URL('../data/t4-b01.json', import.meta.url)));

const baca = f => JSON.parse(readFileSync(new URL('../' + f, import.meta.url)));
const sedia = baca('data/bab.json').tingkatan.flatMap(t => t.bab.filter(b => b.fail));
const semua = sedia.map(b => baca('data/' + b.fail));

test('setiap bab yang sedia lulus semakan struktur', () => semua.forEach((d, i) => {
  assert.deepEqual(semakStruktur(d), []);
  assert.deepEqual([d.id, d.tajuk], [sedia[i].id, sedia[i].tajuk]);
}));
test('id soalan unik merentas semua bab', () => {
  const id = semua.flatMap(d => [...d.soalan, ...d.kertas2].map(q => q.id));
  assert.equal(new Set(id).size, id.length);
});
test('setiap bab yang sedia disimpan untuk kegunaan luar talian', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  sedia.forEach(b => assert.ok(sw.includes(`'data/${b.fail}'`), b.fail));
});
test('setiap bab ada gambar yang bersumber dan disimpan untuk kegunaan luar talian', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  sedia.forEach(({ id }) => {
    const f = `gambar/bab/${id}.webp`;
    assert.ok(existsSync(new URL('../' + f, import.meta.url)), f);
    assert.ok(sw.includes(`'${f}'`), f);
  });
  const d = bab(); delete d.ilustrasi;
  assert.match(semakStruktur(d).join(), /ilustrasi/);
});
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
test('jawapan betul tidak boleh diteka kerana ia pilihan yang paling panjang', () => semua.forEach(d => {
  const q = d.soalan.filter(x => !x.pernyataan);
  const nyata = q.filter(x => {
    const lain = Math.max(...x.pilihan.filter((_, i) => i !== x.jawapan).map(o => o.length));
    const n = x.pilihan[x.jawapan].length;
    return n > lain * 1.2 && n - lain >= 6;
  });
  assert.deepEqual(nyata.map(x => x.id), []);
}));

test('halaman Tingkatan 5 disemak dalam jilid yang betul', () => {
  assert.equal(pilihanUntuk(4, 146), '--t4');
  assert.equal(pilihanUntuk(5, 113), '--t5');
  assert.equal(pilihanUntuk(5, 114), '--t5b');
});
