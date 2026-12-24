// Logik tulen: tiada DOM, tiada storan. Diuji dalam tests/enjin.test.mjs.
const HARI = 86400000;
const JEDA = [0, 1, 3, 7]; // hari sebelum ulangan seterusnya, mengikut kotak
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
  else if (lama.ulang && kini >= lama.ulang.bila) {
    const kotak = lama.ulang.kotak + 1;
    if (kotak < JEDA.length) baru.ulang = { kotak, bila: kini + JEDA[kotak] * HARI };
    else delete baru.ulang;
  }
  return { ...kemajuan, [id]: baru };
}

export function perluUlang(kemajuan, bank, kini = Date.now()) {
  return bank.filter(q => kemajuan[q.id]?.ulang && kemajuan[q.id].ulang.bila <= kini)
    .sort((a, b) => kemajuan[a.id].ulang.bila - kemajuan[b.id].ulang.bila);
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
