// Semak kandungan bab.
//   node tools/semak.mjs                      struktur sahaja
//   node tools/semak.mjs --t4 buku4.pdf --t5 buku5-jilid1.pdf --t5b buku5-jilid2.pdf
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
  if (!d.ilustrasi?.tajuk || !d.ilustrasi.bukti?.length) r.push('ilustrasi tanpa tajuk atau bukti');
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
  for (const { sub, kisah } of d.nota.filter(n => n.kisah)) {
    const { tajuk, babak = [], dilema, berlaku = [] } = kisah;
    if (!tajuk || babak.length < 2 || babak.length > 4 || !berlaku.length) r.push(`kisah ${sub}: perlu tajuk, 2 hingga 4 babak dan penutup`);
    if (!dilema?.soalan || !(dilema.pilihan?.length >= 2 && dilema.pilihan.length <= 3)) r.push(`kisah ${sub}: dilema perlu soalan dan 2 atau 3 pilihan`);
    if ([...babak, ...berlaku].some(x => !x.teks || !x.bukti?.length)) r.push(`kisah ${sub}: teks tanpa bukti`);
  }
  for (const k of d.kertas2) {
    unik(k.id);
    if (k.contoh && !(k.soalan[0].skema[k.contoh.isi] && k.contoh.teks?.length === 3 && k.contoh.bukti?.length)) r.push(`${k.id}: contoh perenggan tidak sah`);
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
    ...d.nota.flatMap(n => n.kisah ? [...n.kisah.babak, ...n.kisah.berlaku].map(x => [`kisah ${n.sub}`, x.bukti]) : []),
    ...d.kertas2.map(k => [`contoh ${k.id}`, k.contoh?.bukti]),
    ...d.garisMasa.map(g => [`garis masa ${g.nama}`, g.bukti]),
    ['ilustrasi', d.ilustrasi?.bukti],
    ...d.tokoh.map(t => [`tokoh ${t.nama}`, t.bukti]),
    ...d.kertas2.flatMap(k => k.soalan.flatMap(s => s.skema.map(x => [k.id, x.bukti]))),
  ].flatMap(([nama, bukti]) => (bukti ?? []).map(b => ({ nama, ...b })));
  const salah = semua.filter(b => !ratakan(halaman(b.ms)).includes(ratakan(b.petikan)))
    .map(b => `${b.nama}: "${b.petikan}" tiada pada halaman ${b.ms}`);
  return { jumlah: semua.length, salah };
}

// Salinan yang disemak. anjakan = indeks halaman PDF tolak nombor muka surat bercetak.
// Buku Tingkatan 5 terbahagi kepada dua fail: hlm. 1–113 dan hlm. 114 ke atas.
export const JILID = {
  '--t4': { tingkatan: 4, dari: 1, hingga: Infinity, anjakan: 7 },
  '--t5': { tingkatan: 5, dari: 1, hingga: 113, anjakan: 9 },
  '--t5b': { tingkatan: 5, dari: 114, hingga: Infinity, anjakan: -114 },
};
export const pilihanUntuk = (tingkatan, ms) =>
  Object.keys(JILID).find(k => JILID[k].tingkatan === tingkatan && ms >= JILID[k].dari && ms <= JILID[k].hingga);
function bukaBuku(fail) {
  // Dua susunan teks, kerana kotak tepi boleh memecahkan ayat dalam salah satunya.
  const baca = mod => execFileSync('pdftotext', [mod, fail, '-'], { maxBuffer: 1 << 28 }).toString().split('\f');
  const a = baca('-layout'), b = baca('-raw');
  return i => `${a[i] ?? ''}\n@@\n${b[i] ?? ''}`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const buku = {};
  for (const k of Object.keys(JILID)) {
    const i = process.argv.indexOf(k);
    if (i > 0) buku[k] = bukaBuku(process.argv[i + 1]);
  }
  const dir = new URL('../data/', import.meta.url);
  let gagal = 0;
  for (const f of readdirSync(dir).filter(f => /^t[45]-b\d+\.json$/.test(f))) {
    const d = JSON.parse(readFileSync(new URL(f, dir)));
    const r = semakStruktur(d);
    // Jilid yang diperlukan tetapi tidak diberi dilaporkan, bukan dianggap lulus.
    const perlu = [...new Set(JSON.stringify(d).match(/"ms":\d+/g).map(x => pilihanUntuk(d.tingkatan, +x.slice(5))))];
    const tiada = perlu.filter(k => !buku[k]);
    let nota = `bukti tidak disemak (beri ${tiada.join(' dan ')})`;
    if (!tiada.length) {
      const b = semakBukti(d, ms => { const k = pilihanUntuk(d.tingkatan, ms); return buku[k](ms + JILID[k].anjakan); });
      r.push(...b.salah);
      nota = `${b.jumlah - b.salah.length}/${b.jumlah} petikan bukti ditemui`;
    }
    console.log(`${f}: ${d.soalan.length} soalan, ${r.length} masalah, ${nota}`);
    r.forEach(x => console.log('  ' + x));
    gagal += r.length;
  }
  process.exitCode = gagal ? 1 : 0;
}
