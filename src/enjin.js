// Logik tulen: tiada DOM, tiada storan. Diuji dalam tests/enjin.test.mjs.
const HARI = 86400000;
const JEDA = [0, 1, 3, 7]; // hari sebelum ulangan seterusnya, mengikut kotak
const SEMAK = 14; // hari sebelum soalan yang betul pada kali pertama disemak sekali lagi
const NISBAH = { rendah: 0.5, sederhana: 0.3, tinggi: 0.2 }; // 5:3:2, format 1249/1

export function kocok(senarai, rawak = Math.random) {
  const s = [...senarai];
  for (let i = s.length - 1; i > 0; i--) {
    const j = Math.floor(rawak() * (i + 1));
    [s[i], s[j]] = [s[j], s[i]];
  }
  return s;
}

export function sediaSoalan(q, rawak = Math.random) {
  if (q.tetap) return { ...q };
  const susunan = kocok(q.pilihan.map((_, i) => i), rawak);
  return { ...q, pilihan: susunan.map(i => q.pilihan[i]), jawapan: susunan.indexOf(q.jawapan) };
}

export function statusSoalan(q) {
  if (!q.bukti?.length) return 'draf';
  return q.semakan?.nama && q.semakan?.tarikh ? 'guru' : 'sumber';
}

export function pilihPercubaan(bank, jumlah = 40, rawak = Math.random) {
  const layak = bank.filter(q => statusSoalan(q) !== 'draf');
  const pilih = Object.entries(NISBAH).flatMap(([aras, n]) => {
    const perlu = Math.round(jumlah * n);
    const ada = layak.filter(q => q.aras === aras);
    if (ada.length < perlu) throw new Error(`Soalan aras ${aras} tidak cukup: perlu ${perlu}, ada ${ada.length}.`);
    return kocok(ada, rawak).slice(0, perlu);
  });
  return kocok(pilih, rawak).map(q => sediaSoalan(q, rawak));
}

export function kiraMarkah(soalan, jawapan) {
  const betul = soalan.filter(q => jawapan[q.id] === q.jawapan).length;
  const kosong = soalan.filter(q => jawapan[q.id] === undefined).length;
  return { betul, jumlah: soalan.length, kosong, peratus: soalan.length ? Math.round(betul / soalan.length * 100) : 0 };
}

export function catatJawapan(kemajuan, id, betul, kini = Date.now()) {
  const lama = kemajuan[id] ?? { cubaan: 0, betul: 0 };
  const baru = { ...lama, cubaan: lama.cubaan + 1, betul: lama.betul + (betul ? 1 : 0), akhir: betul };
  if (!betul) baru.ulang = { kotak: 0, bila: kini };
  else if (!lama.cubaan) baru.ulang = { kotak: JEDA.length - 1, semak: true, bila: kini + SEMAK * HARI };
  else if (lama.ulang && kini >= lama.ulang.bila) {
    const kotak = lama.ulang.kotak + 1;
    if (kotak < JEDA.length) baru.ulang = { kotak, bila: kini + JEDA[kotak] * HARI };
    else delete baru.ulang;
  }
  return { ...kemajuan, [id]: baru };
}

// Yang salah atau diteka dahulu, kemudian semakan 14 hari.
export function perluUlang(kemajuan, bank, kini = Date.now()) {
  return bank.filter(q => kemajuan[q.id]?.ulang && kemajuan[q.id].ulang.bila <= kini)
    .map(q => [q, kemajuan[q.id].ulang])
    .sort(([, a], [, b]) => !!a.semak - !!b.semak || a.bila - b.bila).map(([q]) => q);
}

export function pencapaian(kemajuan, bank, kunci = q => q.sub) {
  const h = {};
  for (const q of bank) {
    const s = h[kunci(q)] ??= { jumlah: 0, dijawab: 0, betul: 0, peratus: null };
    s.jumlah++;
    const k = kemajuan[q.id];
    if (!k) continue;
    s.dijawab++;
    if (k.akhir) s.betul++;
    s.peratus = Math.round(s.betul / s.dijawab * 100);
  }
  return h;
}

// Jawapan betul yang diteka: rekod kekal betul, tetapi soalan diulang esok.
export function tandaTeka(kemajuan, id, kini = Date.now()) {
  const k = kemajuan[id];
  return k ? { ...kemajuan, [id]: { ...k, ulang: { kotak: 1, bila: kini + JEDA[1] * HARI } } } : kemajuan;
}

export const kunciHari = (d = new Date()) =>
  [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');

// Bilangan hari belajar dalam minggu semasa, bermula Isnin.
export function hariMingguIni(senarai, kini = new Date()) {
  const isnin = new Date(kini.getFullYear(), kini.getMonth(), kini.getDate() - (kini.getDay() + 6) % 7);
  return new Set(senarai.filter(h => h >= kunciHari(isnin) && h <= kunciHari(kini))).size;
}

export const kunciKisah = (bab, sub) => `${bab}/${sub}`;
// Bilangan langkah tangga esei yang siap: ingat isi, satu perenggan, esei penuh.
export const langkahEsei = d => d?.buka ? 3 : d?.langkah ?? 0;

// Pelan harian mengikut masa yang ada (5, 20 atau 45 minit). Kira-kira satu minit bagi satu soalan.
export function binaPelan(kemajuan, semuaBab, babPilihan, esei = {}, kini = Date.now(), { minit = 20, kisah = {} } = {}) {
  const subtopik = semuaBab.flatMap(b => {
    const p = pencapaian(kemajuan, b.soalan);
    return b.nota.map(n => ({ bab: b.id, sub: n.sub, kisah: n.kisah, ...p[n.sub] })).filter(s => s.jumlah);
  });
  const lemah = subtopik.filter(s => s.dijawab >= 3 && s.peratus < 80).sort((a, b) => a.peratus - b.peratus)[0];
  const belum = s => s.dijawab < s.jumlah;
  const sasaran = lemah ?? subtopik.find(s => s.bab === babPilihan && belum(s)) ?? subtopik.find(belum)
    ?? subtopik.find(s => s.bab === babPilihan) ?? subtopik[0];

  // Kertas 2: bab sasaran dahulu, kemudian bab pilihan.
  const giliran = bahagian => [...semuaBab].sort((a, b) => (b.id === sasaran.bab) - (a.id === sasaran.bab) || (b.id === babPilihan) - (a.id === babPilihan))
    .flatMap(b => b.kertas2.filter(k => k.bahagian === bahagian).map(k => ({ bab: b.id, id: k.id, langkah: langkahEsei(esei[k.id]) })));
  const struktur = giliran('A'), panjang = giliran('B');
  const tugasEsei = (k, hingga) => ({ jenis: 'esei', bab: k.bab, id: k.id, hingga, minit: [5, 15, 30][hingga - 1] });
  let k2;
  if (minit >= 45 && panjang.length) {
    const k = panjang.find(x => x.langkah > 0 && x.langkah < 3) ?? panjang.find(x => !x.langkah) ?? panjang[0];
    k2 = tugasEsei(k, k.langkah < 2 ? 2 : 3);
  } else if (minit >= 20) {
    // Struktur dan tangga berselang mengikut bilangan yang sudah dibuat.
    const s = struktur.find(k => k.langkah < 3), t = panjang.find(k => !k.langkah);
    const giliranStruktur = struktur.filter(k => k.langkah === 3).length <= panjang.filter(k => k.langkah).length;
    const pilih = s && (giliranStruktur || !t) ? s : t ? null : struktur[0];
    k2 = pilih ? { jenis: 'kertas2', bab: pilih.bab, id: pilih.id, minit: 5 } : t && tugasEsei(t, 1);
  }

  // Kisah subtopik sasaran, atau subtopik lain dalam bab itu yang soalannya sudah mula dijawab.
  const c = [sasaran, ...subtopik.filter(s => s.bab === sasaran.bab && s.dijawab)].find(s => s.kisah && kisah[kunciKisah(s.bab, s.sub)] === undefined);
  const cerita = c ? [{ jenis: 'kisah', bab: c.bab, sub: c.sub, minit: 2 }] : [];
  const tunggu = perluUlang(kemajuan, semuaBab.flatMap(b => b.soalan), kini).map(q => q.id);
  const [nUlang, nLatih] = k2?.hingga === 2 ? [10, 15] : [5, 8];
  const sesak = tunggu.length > 15; // kosongkan ulangan dahulu sebelum menambah soalan baharu
  const ulang = tunggu.slice(0, sesak ? nUlang + nLatih : nUlang);
  // Belum dijawab dahulu, kemudian yang salah, kemudian yang sudah betul. Yang sudah ada dalam ulangan di belakang sekali.
  const utama = q => (ulang.includes(q.id) ? 3 : 0) + (!kemajuan[q.id] ? 0 : kemajuan[q.id].akhir ? 2 : 1);
  // Subtopik yang pendek dipenuhkan dengan soalan bab itu yang belum dijawab.
  const soalanBab = semuaBab.find(b => b.id === sasaran.bab).soalan;
  const baharu = [
    ...soalanBab.filter(q => q.sub === sasaran.sub && (lemah || utama(q) < 2)).sort((a, b) => utama(a) - utama(b)),
    ...soalanBab.filter(q => q.sub !== sasaran.sub && !kemajuan[q.id]),
    ...soalanBab.filter(q => q.sub === sasaran.sub && !lemah && utama(q) >= 2).sort((a, b) => utama(a) - utama(b)),
  ].map(q => q.id);

  let tugas;
  if (minit < 20) {
    const n = cerita.length ? 3 : 5;
    const ids = [...new Set([...tunggu, ...baharu])].slice(0, n);
    tugas = [...cerita, { jenis: 'pantas', ids, minit: ids.length }];
  } else {
    const nota = !ulang.length && !cerita.length;
    const ids = baharu.slice(0, nLatih + nUlang - (nota ? 5 : ulang.length));
    tugas = [
      ...cerita,
      ...(ulang.length ? [{ jenis: 'ulang', ids: ulang, minit: ulang.length }] : nota ? [{ jenis: 'nota', bab: sasaran.bab, minit: 5 }] : []),
      ...(sesak ? [] : [{ jenis: 'latih', bab: sasaran.bab, sub: sasaran.sub, ids, peratus: lemah ? sasaran.peratus : null, minit: ids.length }]),
      ...(k2 ? [k2] : []),
    ];
  }
  return tugas.map(t => ({ ...t, siap: false }));
}

// Tukar masa di tengah hari: tugas yang sudah siap kekal dan tidak diberikan semula.
export function tukarPelan(lama, baru) {
  const siap = lama.filter(t => t.siap);
  return [...siap, ...baru.filter(t => !siap.some(s => s.jenis === t.jenis))];
}
