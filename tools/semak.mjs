// Semak kandungan bab.
//   node tools/semak.mjs                      struktur sahaja
//   node tools/semak.mjs --t4 buku4.pdf --t5 buku5-jilid1.pdf
//                                             juga buktikan setiap petikan ada pada halamannya (perlu pdftotext)
import { readFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ARAS = ['rendah', 'sederhana', 'tinggi'];
const MARKAH = { A: 10, B: 20 };
const ratakan = t => t.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

export function semakStruktur(d) {
  const r = [], id = new Set();
  const unik = x => { if (id.has(x)) r.push(`${x}: id berulang`); id.add(x); };
  for (const q of d.soalan) {
    unik(q.id);
    if (!q.soalan || !q.huraian) r.push(`${q.id}: soalan atau huraian kosong`);
    if (!ARAS.includes(q.aras)) r.push(`${q.id}: aras tidak sah`);
    if (!d.nota.some(n => n.sub === q.sub)) r.push(`${q.id}: subtopik ${q.sub} tiada nota`);
    if (q.pilihan.length !== 4) r.push(`${q.id}: perlu 4 pilihan`);
    if (new Set(q.pilihan).size !== q.pilihan.length) r.push(`${q.id}: pilihan sama`);
    if (!Number.isInteger(q.jawapan) || q.jawapan < 0 || q.jawapan > 3) r.push(`${q.id}: jawapan luar julat`);
    if (q.pernyataan && !q.tetap) r.push(`${q.id}: soalan gabungan perlu "tetap"`);
    if (q.semakan && !(q.semakan.nama && /^\d{4}-\d{2}-\d{2}$/.test(q.semakan.tarikh ?? ''))) r.push(`${q.id}: semakan perlu nama dan tarikh`);
  }
  for (const k of d.kertas2) {
    unik(k.id);
    const jumlah = k.soalan.reduce((n, s) => n + s.markah, 0);
    if (jumlah !== MARKAH[k.bahagian]) r.push(`${k.id}: ${jumlah} markah, sepatutnya ${MARKAH[k.bahagian]}`);
    k.soalan.forEach((s, i) => {
      if (s.skema.length < s.markah) r.push(`${k.id}(${i + 1}): skema kurang daripada markah`);
      if (s.skema.some(x => !x.bukti?.length && x.jenis !== 'pendapat')) r.push(`${k.id}(${i + 1}): isi tanpa bukti`);
    });
  }
  return r;
}

export function semakBukti(d, halaman) {
  const semua = [
    ...d.soalan.map(q => [q.id, q.bukti]),
    ...d.nota.flatMap(n => n.poin.map(p => [`nota ${n.sub}`, p.bukti])),
    ...d.garisMasa.map(g => [`garis masa ${g.nama}`, g.bukti]),
    ...d.tokoh.map(t => [`tokoh ${t.nama}`, t.bukti]),
    ...d.kertas2.flatMap(k => k.soalan.flatMap(s => s.skema.map(x => [k.id, x.bukti]))),
  ].flatMap(([nama, bukti]) => (bukti ?? []).map(b => ({ nama, ...b })));
  const salah = semua.filter(b => !ratakan(halaman(b.ms)).includes(ratakan(b.petikan)))
    .map(b => `${b.nama}: "${b.petikan}" tiada pada halaman ${b.ms}`);
  return { jumlah: semua.length, salah };
}

// Beza antara nombor muka surat bercetak dengan indeks halaman PDF, bagi salinan yang disemak.
const ANJAKAN = { 4: 7, 5: 9 };
function bukaBuku(fail, tingkatan) {
  // Dua susunan teks, kerana kotak tepi boleh memecahkan ayat dalam salah satunya.
  const baca = mod => execFileSync('pdftotext', [mod, fail, '-'], { maxBuffer: 1 << 28 }).toString().split('\f');
  const a = baca('-layout'), b = baca('-raw'), n = ANJAKAN[tingkatan];
  return ms => `${a[ms + n]}\n@@\n${b[ms + n]}`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const buku = {};
  for (const t of [4, 5]) {
    const i = process.argv.indexOf(`--t${t}`);
    if (i > 0) buku[t] = bukaBuku(process.argv[i + 1], t);
  }
  const dir = new URL('../data/', import.meta.url);
  let gagal = 0;
  for (const f of readdirSync(dir).filter(f => /^t[45]-b\d+\.json$/.test(f))) {
    const d = JSON.parse(readFileSync(new URL(f, dir)));
    const r = semakStruktur(d);
    let nota = 'bukti tidak disemak (beri --t4 atau --t5)';
    if (buku[d.tingkatan]) {
      const b = semakBukti(d, buku[d.tingkatan]);
      r.push(...b.salah);
      nota = `${b.jumlah - b.salah.length}/${b.jumlah} petikan bukti ditemui`;
    }
    console.log(`${f}: ${d.soalan.length} soalan, ${r.length} masalah, ${nota}`);
    r.forEach(x => console.log('  ' + x));
    gagal += r.length;
  }
  process.exitCode = gagal ? 1 : 0;
}
