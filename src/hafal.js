// Halaman Hafal: rentak, tarikh, kisah, ayat ajaib dan formula menjawab. Kandungannya dalam data/hafal.json.
import { kocok } from './enjin.js';
import { ikon } from './gambar.js';

export const TAB = [['rentak', 'Rentak'], ['tarikh', 'Tarikh'], ['kisah', 'Kisah'], ['ayat', 'Ayat'], ['jawab', 'Jawab']];
const SKOP = [['bab', 'Bab ini'], ['4', 'Semua Tingkatan 4'], ['5', 'Semua Tingkatan 5'], ['semua', 'Semua 20 bab']];
const FORMULA = { F: 'Formula F: satu fakta, satu baris.', FH: 'Formula F + H: fakta dan huraian.', FHC: 'Formula FHC: fakta, huraian, contoh.', ISI: 'Soalan pendapat. Formula ISI: idea, sebab, ikat dengan sejarah.' };

// ---- Kuiz tarikh (logik tulen) ----
const tahun = t => +(t.match(/\d{4}/) ?? [0])[0];
const bentuk = t => /^\d{1,2} /.test(t) ? 'penuh' : /^Abad/.test(t) ? 'abad' : 'tahun';
export const soalanTarikh = hafal => Object.entries(hafal).flatMap(([bab, d]) => d.tarikh.map((r, i) => {
  const jenis = bentuk(r.bila);
  return { id: `${bab}-${i}`, bab, jenis, jawapan: jenis === 'tahun' ? String(tahun(r.bila)) : r.bila, soalan: r.peristiwa, petua: r.petua, ms: r.bukti[0].ms, tahun: tahun(r.bila) };
}));
// Pilihan lain sentiasa sama bentuk (tarikh penuh, tahun atau abad) dan paling hampir tahunnya, supaya bentuk tidak membocorkan jawapan.
export function pilihanTarikh(q, semua, rawak = Math.random) {
  const lain = [...new Set(semua.filter(x => x.jenis === q.jenis && x.jawapan !== q.jawapan && x.soalan !== q.soalan)
    .sort((a, b) => Math.abs(a.tahun - q.tahun) - Math.abs(b.tahun - q.tahun)).map(x => x.jawapan))].slice(0, 6);
  return kocok([q.jawapan, ...kocok(lain, rawak).slice(0, 3)], rawak);
}

// ---- Rentak ----
// 8 langkah: D = dung, t = tak, k = tak perlahan. Nota ialah semiton bagi setiap frasa.
const POLA = [['D.tkD.t.', [0, 3, 5, 3]], ['D..kt.Dk', [0, 0, 5, 3]], ['D.t.DDt.', [0, 5, 3, 7]], ['D.kt.kD.', [0, 3, 7, 5]], ['DktkD.t.', [0, 7, 5, 3]]];
const REBANA = (() => {
  const ulang = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  return `<svg viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="196" fill="#54201c"/>${ulang(24, i => `<rect x="193" y="9" width="14" height="22" rx="5" fill="${i % 2 ? '#ecc98f' : '#f3e6cd'}" transform="rotate(${i * 15} 200 200)"/>`)}<circle cx="200" cy="200" r="164" fill="#8a3527"/>${ulang(16, i => `<path d="M200 40C224 66 222 92 200 116C178 92 176 66 200 40Z" fill="${i % 2 ? '#ecc98f' : '#24505b'}" transform="rotate(${i * 22.5} 200 200)"/>`)}<circle cx="200" cy="200" r="98" fill="#54201c"/><circle cx="200" cy="200" r="90" fill="#f3e6cd"/></svg>`;
})();
function pemainRentak() {
  let ac, main = null;
  const audio = () => { ac ??= new (window.AudioContext ?? window.webkitAudioContext)(); ac.resume(); };
  const pudar = (n, t, kuat, lama) => { const g = ac.createGain(); g.gain.setValueAtTime(kuat, t); g.gain.exponentialRampToValueAtTime(.001, t + lama); n.connect(g).connect(ac.destination); };
  const dung = t => { const o = ac.createOscillator(); o.frequency.setValueAtTime(165, t); o.frequency.exponentialRampToValueAtTime(62, t + .14); pudar(o, t, .9, .38); o.start(t); o.stop(t + .38); };
  const tak = (t, kuat) => {
    const n = Math.floor(ac.sampleRate * .08), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter();
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = 1900; s.connect(f); pudar(f, t, kuat, .07); s.start(t);
  };
  const ting = (t, nada) => { const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = 294 * 2 ** (nada / 12); pudar(o, t, .22, .5); o.start(t); o.stop(t + .5); };
  const henti = () => { if (!main) return; clearTimeout(main.jam); cancelAnimationFrame(main.bingkai); main = null; };
  return {
    henti, aktif: () => !!main,
    pukul() { audio(); dung(ac.currentTime); },
    // papar(i): frasa ke-i sedang dilafaz; -4 hingga -1 ialah kiraan masuk. ketuk() pada setiap dung.
    mula([pola, nota], jumlah, laju, papar, ketuk) {
      henti(); audio();
      const m = main = { langkah: 0, masa: ac.currentTime + .1, giliran: [] };
      const jadual = () => {
        while (m.masa < ac.currentTime + .15) {
          const k = m.langkah - 8, c = pola[m.langkah % 8];
          if (c === 'D') { dung(m.masa); m.giliran.push([m.masa, null]); } else if (c === 't') tak(m.masa, .7); else if (c === 'k') tak(m.masa, .3);
          if (k >= 0 && k % 4 === 0) { const i = (k / 4) % jumlah; ting(m.masa, nota[i % 4]); m.giliran.push([m.masa, i]); } else if (k < 0 && k % 2 === 0) m.giliran.push([m.masa, k / 2]);
          m.langkah++; m.masa += 30 / laju();
        }
        m.jam = setTimeout(jadual, 40);
      };
      const lihat = () => {
        while (m.giliran.length && m.giliran[0][0] <= ac.currentTime) { const [, i] = m.giliran.shift(); if (i === null) ketuk(); else papar(i); }
        m.bingkai = requestAnimationFrame(lihat);
      };
      jadual(); lihat();
    },
  };
}

// ---- Halaman ----
const SEKOLAH = [['Bendahara di bilik pengetua', 'Ketua pentadbir, ketua turus angkatan tentera, penasihat dan pemangku sultan.'], ['Penghulu Bendahari di kaunter yuran', 'Mengurus perbendaharaan.'], ['Temenggung di pondok pengawal', 'Menjaga keselamatan kota.'], ['Laksamana di kolam renang', 'Mengetuai angkatan laut.'], ['Syahbandar di pintu pagar', 'Mengutip cukai pelabuhan.']];
const huruf = senarai => `<div class="huruf">${senarai.map(([h, t], i) => `<div class="w${i % 3}"><b>${h}</b>${t}</div>`).join('')}</div>`;
const jawapan = (...a) => `<p class="contoh">${a.map((t, i) => `<mark class="w${i}">${t}</mark>`).join(' ')}</p>`;
const FORMULA_HTML = `<section class="kad isi"><h2>Pilih formula daripada kata tugas</h2><ul class="kata">
<li><b>Nyatakan</b><span>Fakta terus, satu isi satu baris</span><b>F</b></li><li><b>Terangkan</b><span>Fakta dan penjelasannya</span><b>F + H</b></li>
<li><b>Huraikan, Jelaskan</b><span>Fakta, penjelasan dan bukti</span><b>FHC</b></li><li><b>Pada pendapat anda</b><span>Pendapat yang diikat dengan sejarah</span><b>ISI</b></li></ul></section>
<div class="dua"><section class="kad isi"><h2>FHC untuk soalan fakta</h2>${huruf([['F', 'Fakta. Ketuk meja sekali.'], ['H', 'Huraian. Buka tapak tangan.'], ['C', 'Contoh. Tunjuk jari.']])}
<p><b>Huraikan faktor kemunculan gerakan nasionalisme di negara kita.</b></p><p class="kecil">Jawapan lemah: “Kerana penulisan.”</p>
${jawapan('Penulisan kreatif menjadi faktor kemunculan nasionalisme.', 'Novel, cerpen dan puisi mengungkap keperitan bangsa yang dijajah.', 'Contohnya, karya Pak Sako menyindir penjajah.')}<p class="kecil">Tingkatan 4 hlm. 34</p></section>
<section class="kad isi"><h2>ISI untuk soalan pendapat</h2>${huruf([['I', 'Idea. Apa pendapat saya?'], ['S', 'Sebab. Mengapa begitu?'], ['I', 'Ikat dengan fakta sejarah.']])}
<p><b>Bagaimanakah negara kita dapat mengekalkan kemerdekaan?</b></p><p class="kecil">Jawapan lemah: “Kita mesti berbaik dengan semua negara.”</p>
${jawapan('Negara perlu mengadakan hubungan baik dengan negara lain.', 'Hal ini dapat mengelakkan campur tangan kuasa asing.', 'Contohnya, Raja Thailand membina hubungan baik dengan kuasa Barat untuk mempertahankan kedaulatan.')}<p class="kecil">Fakta Thailand: Tingkatan 4 hlm. 31</p></section></div>
<section class="kad isi"><h2>Kertas 2: bahagikan 150 minit</h2><ul class="minit">${[[10, 'Pilih soalan'], [48, 'Bahagian A, 12 minit × 4'], [84, 'Bahagian B, 28 minit × 3'], [8, 'Semak']].map(([m, t], i) => `<li><b>${m}</b><span>${t}</span><i class="w${i % 3}" style="width:${m / 84 * 100}%"></i></li>`).join('')}</ul>
<p>Baca kelima-lima soalan Bahagian B dan catat bilangan isi yang anda boleh tulis. Jawab tiga yang paling banyak isinya.</p><p>Soalan 6 markah? Rancang enam isi yang berbeza, dan satu dua isi sandaran. Isi yang sama dengan perkataan lain tidak menambah isi.</p></section>
<section class="kad isi"><h2>Kertas 1: KUPAS setiap soalan</h2><p>40 soalan dalam 60 minit. Sasarkan 75 saat setiap soalan supaya tinggal 10 minit untuk menyemak.</p>
<ul class="ajaib">${[['K', '<b>Kata kunci.</b> Gariskan tokoh, tempat dan tahun.'], ['U', '<b>Umpan.</b> Cari pilihan yang betul faktanya tetapi salah soalannya.'], ['P', '<b>Pangkah.</b> Buang pilihan yang pasti salah.'], ['A', '<b>Ambil</b> yang paling tepat dengan kata kunci.'], ['S', '<b>Semak</b> tahun dan hitamkan jawapan.']].map(([h, t]) => `<li><b>${h}</b><span>${t}</span></li>`).join('')}</ul>
<h3>Helah soalan I, II, III, IV</h3><p>Cari satu pernyataan yang pasti salah. Cuba soalan ini:</p><p><b>Apakah undang-undang bertulis di negeri Melayu sebelum pengaruh British?</b></p>
<ul class="rom"><li><b>I</b><span>Hukum Kanun Pahang</span></li><li><b>II</b><span>Undang-Undang Kedah</span></li><li><b>III</b><span>Charter of Justice</span></li><li><b>IV</b><span>Undang-Undang 99 Perak</span></li></ul>
<div class="baris">${['I, II dan III', 'I, II dan IV', 'I, III dan IV', 'II, III dan IV'].map((t, i) => `<button data-aksi="hRom" data-i="${i}">${'ABCD'[i]}: ${t}</button>`).join('')}</div><p id="hafal-rom" role="status" class="lega">Petua: pernyataan manakah yang dibawa oleh British?</p></section>`;

export function binaHafal({ app, hafal, senaraiBab, bab, esc, storan, lukis, pilihBab }) {
  const rentak = pemainRentak(), semuaTarikh = soalanTarikh(hafal), tenang = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const awal = () => ({ tab: 'rentak', skop: 'bab', laju: 96, draf: {} });
  let simpan = { ...awal(), ...storan.baca('hafal', {}) }, semasa, lagu, sorokKunci, sorok, dibuka, kisah, soal, buka, kuiz;
  const tulis = x => storan.tulis('hafal', simpan = { ...simpan, ...x });
  const data = () => hafal[bab().id];
  const $ = p => app.querySelector(p);
  const hlm = b => [...new Set(b.map(x => x.ms))].sort((a, c) => a - c).join(', ');
  const ms = (b, teks) => `<span class="ms">hlm. ${teks ?? hlm(b)}</span>`;
  const mulaBab = () => { semasa = bab().id; lagu = kisah = soal = 0; sorokKunci = sorok = buka = false; dibuka = new Set(); if (simpan.skop === 'bab') kuiz = null; };

  const PAPAR = {
    rentak() {
      const { lagu: semua } = data(), l = semua[lagu];
      return `<section class="gendang"><button class="rebana" data-aksi="hPukul" aria-label="Pukul rebana">${REBANA}<b id="sebut" aria-hidden="true">Pukul saya</b></button><div>
${semua.length > 1 ? `<div class="pilihan" role="group" aria-label="Pilih lagu">${semua.map((x, i) => `<button data-aksi="hLagu" data-i="${i}" aria-pressed="${i === lagu}">${esc(x.tajuk)}</button>`).join('')}</div>` : `<h2>${esc(l.tajuk)}</h2>`}
<div class="baris"><button class="utama" data-aksi="hMain">Main rentak</button><button data-aksi="hKunci" aria-pressed="${sorokKunci}">${sorokKunci ? 'Tunjuk kunci' : 'Sorok kunci'}</button></div>
<ol id="lirik" class="${sorokKunci ? 'sorok' : ''}">${l.baris.map(b => `<li>${b.teks.split('|').map(f => `<span${f[0] === '*' ? ' class="kunci"' : ''}>${esc(f.replaceAll('*', ''))}</span>`).join(' ')}</li>`).join('')}</ol>
<label class="laju">Laju <input type="range" id="laju" min="70" max="130" value="${simpan.laju}"></label>${ms(l.baris.flatMap(b => b.bukti))}</div></section>
<p class="lega">Lafaz kuat-kuat dan tepuk meja. Pusingan kedua, sorok kunci dan sebut sendiri.</p>
<section class="kad isi"><h2>Ulang empat kali</h2><ul class="hari">${[['Hari ini', 'Main satu lagu tiga pusingan. Pusingan ketiga, sorok kunci.'], ['Esok', 'Buat kuiz tarikh dan ceritakan satu kisah.'], ['Hari ke-3', 'Tulis ayat ajaib di kertas kosong, lengkap dengan faktanya.'], ['Hari ke-7', 'Jawab satu soalan di bengkel dengan masa.']].map(([h, t]) => `<li><b>${h}</b>${t}</li>`).join('')}</ul></section>`;
    },
    tarikh() {
      return `<div class="kepala"><h2>Tarikh penting</h2><button data-aksi="hSorok" aria-pressed="${sorok}">${sorok ? 'Tunjuk semua' : 'Sorok tarikh'}</button></div>${sorok ? '<p>Teka dahulu, kemudian tekan petaknya.</p>' : ''}
<ul class="kad tarikh">${data().tarikh.map((r, i) => `<li>${sorok && !dibuka.has(i) ? `<button data-aksi="hBuka" data-i="${i}" aria-label="Tunjuk tarikh: ${esc(r.peristiwa)}">Tunjuk</button>` : `<b class="bila" ${sorok ? `id="bila-${i}" tabindex="-1"` : ''}>${esc(r.bila)}</b>`}<div><b>${esc(r.peristiwa)}</b><br>${esc(r.petua)} ${ms(r.bukti)}</div></li>`).join('')}</ul>${kuizHtml()}`;
    },
    kisah() {
      const { kisah: semua } = data(), k = semua[kisah];
      return `<p>Setiap kisah bergerak sama: siapa, mahu apa, buat apa, jadi apa. Ceritakan kepada kawan tanpa melihat nota.</p>
${semua.length > 1 ? `<div class="pilihan" role="group" aria-label="Pilih kisah">${semua.map((x, i) => `<button data-aksi="hKisah" data-i="${i}" aria-pressed="${i === kisah}">${esc(x.tajuk)}</button>`).join('')}</div>` : `<h2>${esc(k.tajuk)}</h2>`}
<ol class="kad babak">${k.babak.map((x, i) => `<li><i aria-hidden="true">${i + 1}</i><div><b>${esc(x.nama)}</b><br>${esc(x.teks)} ${ms(x.bukti)}</div></li>`).join('')}</ol><p class="kunci-kisah"><span>Ayat kunci</span>${esc(k.kunci)}</p>`;
    },
    ayat() {
      const d = data();
      return `<p>Ayat ini rekaan untuk membantu ingatan. Dalam peperiksaan, tulis faktanya, bukan ayat ajaibnya.</p><div class="dua">${d.ayat.map(a => `<section class="kad isi"><h2>${esc(a.ayat)}</h2><p class="kecil">${esc(a.tentang)}, hlm. ${hlm(a.isi.flatMap(x => x.bukti))}</p><ul class="ajaib">${a.isi.map(x => `<li><b>${esc(x.huruf)}</b><span>${esc(x.isi)}</span></li>`).join('')}</ul></section>`).join('')}</div>
<section class="kad isi"><h2>Yang selalu tertukar</h2><ul class="tertukar">${d.keliru.map(k => `<li>${esc(k.teks)} ${ms(k.bukti, k.hlm)}</li>`).join('')}</ul></section>
${semasa === 't4-b01' ? `<section class="kad isi"><h2>Bayangkan Melaka sebuah sekolah</h2><p>Pejam mata dan berjalan dari pejabat ke pagar. Setiap tempat ada seorang pembesar. ${ms([{ ms: 9 }])}</p><ul class="tertukar">${SEKOLAH.map(([a, b]) => `<li><b>${a}</b><br>${b}</li>`).join('')}</ul></section>` : ''}`;
    },
    jawab: () => bengkel() + `<h2>Formula menjawab</h2><p>Formula ini teknik latihan, bukan skema rasmi.</p>` + FORMULA_HTML,
  };

  // Kuiz: tarikh yang salah muncul semula sehingga betul.
  function mulaKuiz() {
    const q = semuaTarikh.filter(x => simpan.skop === 'semua' || (simpan.skop === 'bab' ? x.bab === bab().id : x.bab[1] === simpan.skop));
    kuiz = { dek: kocok(q.map(x => x.id)), jumlah: q.length, siap: 0 };
    soalKuiz();
  }
  function soalKuiz() {
    kuiz.q = semuaTarikh.find(x => x.id === kuiz.dek[0]);
    kuiz.pilihan = kuiz.q && pilihanTarikh(kuiz.q, semuaTarikh);
    kuiz.jawab = null;
  }
  function kuizHtml() {
    if (!kuiz) mulaKuiz();
    const { q, pilihan, jawab, siap, jumlah } = kuiz, betul = jawab === q?.jawapan;
    return `<section id="kuiz"><h2>Kuiz tarikh</h2><div class="pilihan" role="group" aria-label="Skop kuiz">${SKOP.map(([v, t]) => `<button data-aksi="hSkop" data-v="${v}" aria-pressed="${v === simpan.skop}">${t}</button>`).join('')}</div>
<p class="kecil lega">${siap} daripada ${jumlah} tarikh dikuasai</p>${!q ? '<h3>Semua tarikh dikuasai</h3><p>Ulang tiga hari lagi.</p><button data-aksi="hSemula">Mula semula</button>' : `<h3 class="soalan" id="tanya">${esc(q.soalan)}</h3>
<div class="opsyen dwi" role="group" aria-labelledby="tanya">${pilihan.map((p, i) => `<button data-aksi="hJawab" data-i="${i}" ${jawab ? 'disabled' : ''} class="${!jawab ? '' : p === q.jawapan ? 'betul' : p === jawab ? 'salah' : ''}">${esc(p)}</button>`).join('')}</div>
${jawab ? `<div class="huraian" role="status"><h3 class="${betul ? 'betul' : 'salah'}">${betul ? 'Betul' : `Belum. Jawapannya ${esc(q.jawapan)}`}</h3><p>${esc(q.petua)}</p><p class="kecil">Tingkatan ${q.bab[1]} hlm. ${q.ms}</p></div><div class="baris seterusnya"><button class="utama" id="lagi" data-aksi="hLagi">Seterusnya</button></div>` : ''}`}</section>`;
  }

  const senaraiSoal = () => { const d = data(); return [...d.soal.map((s, i) => ({ ...s, id: `${semasa}-${i}` })), { ...d.pendapat, id: `${semasa}-p`, formula: 'ISI' }]; };
  function bengkel() {
    const semua = senaraiSoal(), s = semua[soal];
    return `<section><h2>Bengkel jawapan</h2><label class="pilih-bab" for="soal"><span>Soalan</span><select id="soal">${semua.map((x, i) => `<option value="${i}" ${i === soal ? 'selected' : ''}>${esc(x.soalan)}</option>`).join('')}</select></label>
<p><b>${esc(s.soalan)}</b>${s.markah ? ` [${s.markah} markah]` : ''}<br>${FORMULA[s.formula]}</p><textarea id="bengkel" aria-label="Jawapan anda" placeholder="Tulis satu isi setiap baris">${esc(simpan.draf[s.id] ?? '')}</textarea>
<div class="baris"><button class="utama" data-aksi="hIsi">${buka ? 'Tutup isi jawapan' : 'Buka isi jawapan'}</button></div>${!buka ? '' : !s.skema ? `<div class="skema" tabindex="-1"><h3>Contoh ikatan dengan sejarah</h3><p>${esc(s.contoh)} ${ms(s.bukti)}</p><p>Idea dan sebabnya daripada anda sendiri. Pendapat lain yang munasabah boleh diterima, asalkan diikat dengan fakta yang betul.</p></div>`
    : `<div class="skema" tabindex="-1"><h3 id="kira-isi" role="status">0 daripada ${s.markah} isi</h3>${s.skema.map(x => `<label><input type="checkbox" data-isi><span>${esc(x.isi)}</span>${x.bukti ? ms(x.bukti) : '<span class="kecil">Cadangan</span>'}</label>`).join('')}</div>`}</section>`;
  }

  const laju = () => simpan.laju;
  const aksi = {
    hTab: b => { tulis({ tab: b.dataset.v }); lukis(`[data-v="${b.dataset.v}"]`); },
    hPukul: () => { rentak.pukul(); ketuk(); },
    hLagu: b => { lagu = +b.dataset.i; lukis(`[data-aksi=hLagu][data-i="${lagu}"]`); },
    hKunci: b => { sorokKunci = !sorokKunci; $('#lirik').classList.toggle('sorok', sorokKunci); b.setAttribute('aria-pressed', sorokKunci); b.textContent = sorokKunci ? 'Tunjuk kunci' : 'Sorok kunci'; },
    hMain: b => {
      if (rentak.aktif()) return henti();
      const frasa = [...app.querySelectorAll('#lirik span')];
      b.textContent = 'Berhenti';
      rentak.mula(POLA[(senaraiBab.indexOf(bab()) + lagu) % POLA.length], frasa.length, laju, i => {
        frasa.forEach((e, j) => e.classList.toggle('kini', j === i));
        $('#sebut').textContent = i < 0 ? 5 + i : frasa[i].textContent;
      }, ketuk);
    },
    hSorok: () => { sorok = !sorok; dibuka.clear(); lukis('[data-aksi=hSorok]'); },
    hBuka: b => { dibuka.add(+b.dataset.i); lukis(`#bila-${b.dataset.i}`); },
    hKisah: b => { kisah = +b.dataset.i; lukis(`[data-aksi=hKisah][data-i="${kisah}"]`); },
    hSkop: b => { tulis({ skop: b.dataset.v }); mulaKuiz(); lukis(`[data-aksi=hSkop][data-v="${b.dataset.v}"]`); },
    hSemula: () => { mulaKuiz(); lukis('.opsyen button'); },
    hJawab: b => {
      kuiz.jawab = kuiz.pilihan[+b.dataset.i];
      const id = kuiz.dek.shift();
      if (kuiz.jawab === kuiz.q.jawapan) kuiz.siap++; else kuiz.dek.splice(3, 0, id);
      lukis('#lagi');
    },
    hLagi: () => { soalKuiz(); lukis(kuiz.q ? '.opsyen button' : '[data-aksi=hSemula]'); },
    hIsi: () => { buka = !buka; lukis(buka ? '.skema' : '[data-aksi=hIsi]'); },
    hRom: b => { $('#hafal-rom').textContent = b.dataset.i === '1' ? 'Tepat. Charter of Justice (III) dibawa oleh British. Pangkah semua pilihan yang ada III, dan hanya B yang tinggal. (Tingkatan 5 hlm. 22)' : 'Belum tepat. Pilihan ini ada III, iaitu Charter of Justice yang dibawa oleh British. Pangkah semua yang ada III.'; },
  };
  function ketuk() { if (!tenang) $('.rebana svg')?.animate([{ transform: 'scale(1)' }, { transform: 'scale(.965)' }, { transform: 'scale(1)' }], 160); }
  function henti() {
    if (!rentak.aktif()) return;
    rentak.henti();
    const b = $('[data-aksi=hMain]');
    if (!b) return;
    b.textContent = 'Main rentak'; $('#sebut').textContent = 'Pukul saya';
    app.querySelectorAll('#lirik .kini').forEach(e => e.classList.remove('kini'));
  }
  app.addEventListener('input', e => {
    if (e.target.id === 'laju') tulis({ laju: +e.target.value });
    if (e.target.id === 'bengkel') tulis({ draf: { ...simpan.draf, [senaraiSoal()[soal].id]: e.target.value } });
  });
  app.addEventListener('change', e => {
    if (e.target.id === 'soal') { soal = +e.target.value; buka = false; lukis('#soal'); }
    if (e.target.dataset.isi !== undefined) { const m = senaraiSoal()[soal].markah, n = app.querySelectorAll('[data-isi]:checked').length; $('#kira-isi').textContent = `${Math.min(n, m)} daripada ${m} isi${n >= m ? '. Cukup.' : ''}`; }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) henti(); });

  return {
    aksi, henti,
    padam() { simpan = awal(); semasa = kuiz = null; },
    papar() {
      if (semasa !== bab().id) mulaBab();
      const t = PAPAR[simpan.tab] ? simpan.tab : 'rentak';
      return `<section class="jalur sempit hafal"><a class="balik" href="#utama">${ikon('balik')}Utama</a><h1>Hafal</h1>${pilihBab()}
<div class="tab" role="group" aria-label="Kaedah hafalan">${TAB.map(([v, n]) => `<button data-aksi="hTab" data-v="${v}" aria-pressed="${v === t}">${n}</button>`).join('')}</div>${PAPAR[t]()}
<p class="kecil lega">Lirik, ayat ajaib, petua dan formula direka untuk membantu ingatan. Faktanya daripada buku teks pada halaman yang ditunjukkan. Belum disahkan guru.</p></section>`;
    },
  };
}
