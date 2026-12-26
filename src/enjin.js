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

// Jawapan betul yang diteka: rekod kekal betul, tetapi soalan diulang esok.
export function tandaTeka(kemajuan, id, kini = Date.now()) {
  const k = kemajuan[id];
  return k ? { ...kemajuan, [id]: { ...k, ulang: { kotak: 1, bila: kini + JEDA[1] * HARI } } } : kemajuan;
}

export const kunciHari = (d = new Date()) =>
  [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');

// Pelan harian kira-kira 20 minit: ulangan (atau nota), subtopik sasaran, satu struktur Kertas 2.
export function binaPelan(kemajuan, semuaBab, babPilihan, esei = {}, kini = Date.now()) {
  const subtopik = semuaBab.flatMap(b => {
    const p = pencapaian(kemajuan, b.soalan);
    return b.nota.map(n => ({ bab: b.id, sub: n.sub, ...p[n.sub] })).filter(s => s.jumlah);
  });
  const lemah = subtopik.filter(s => s.dijawab >= 3 && s.peratus < 80).sort((a, b) => a.peratus - b.peratus)[0];
  const belum = s => s.dijawab < s.jumlah;
  const sasaran = lemah ?? subtopik.find(s => s.bab === babPilihan && belum(s)) ?? subtopik.find(belum)
    ?? subtopik.find(s => s.bab === babPilihan) ?? subtopik[0];
  const ulang = perluUlang(kemajuan, semuaBab.flatMap(b => b.soalan), kini).slice(0, 5).map(q => q.id);
  // Belum dijawab dahulu, kemudian yang salah, kemudian yang sudah betul. Yang sudah ada dalam ulangan di belakang sekali.
  const utama = q => (ulang.includes(q.id) ? 3 : 0) + (!kemajuan[q.id] ? 0 : kemajuan[q.id].akhir ? 2 : 1);
  const ids = semuaBab.find(b => b.id === sasaran.bab).soalan.filter(q => q.sub === sasaran.sub)
    .sort((a, b) => utama(a) - utama(b)).slice(0, 10).map(q => q.id);
  const giliran = [...semuaBab].sort((a, b) => (b.id === sasaran.bab) - (a.id === sasaran.bab) || (b.id === babPilihan) - (a.id === babPilihan))
    .flatMap(b => b.kertas2.filter(k => k.bahagian === 'A').map(k => ({ bab: b.id, id: k.id })));
  const k2 = giliran.find(k => !esei[k.id]?.buka) ?? giliran[0];
  return [
    ulang.length ? { jenis: 'ulang', ids: ulang, minit: 5 } : { jenis: 'nota', bab: sasaran.bab, minit: 5 },
    { jenis: 'latih', bab: sasaran.bab, sub: sasaran.sub, ids, peratus: lemah ? sasaran.peratus : null, minit: 10 },
    ...(k2 ? [{ jenis: 'kertas2', ...k2, minit: 5 }] : []),
  ].map(t => ({ ...t, siap: false }));
}

// Maklum balas dihantar oleh pengguna sendiri melalui WhatsApp; aplikasi tidak menyimpan atau menghantar apa-apa.
export const pautanWhatsApp = teks => `https://wa.me/60107708277?text=${encodeURIComponent(teks)}`;
export const mesejMaklum = (jenis, teks) => `Salam, saya pengguna aplikasi Sejarah SPM.\n\n*${jenis}*\n${teks.trim()}\n\nTerima kasih.`;
export const mesejLapor = (q, bab) => `Salam, saya nak lapor satu soalan dalam aplikasi Sejarah SPM.\n\n*${bab}, soalan ${q.id}*\n${q.soalan}\n\nYang saya rasa silap: `;
