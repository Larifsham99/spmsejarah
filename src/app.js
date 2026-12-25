import { sediaSoalan, kocok, statusSoalan, pilihPercubaan, kiraMarkah, catatJawapan, perluUlang, pencapaian, tandaTeka, binaPelan, tukarPelan, kunciHari, kunciKisah, langkahEsei, hariMingguIni } from './enjin.js';
import { bukaStoran } from './storan.js';
import { medal, pulau, pelayaran, lautKad, kompasKad, ikon } from './gambar.js';

const app = document.getElementById('app'), pilBab = document.getElementById('pil-bab');
document.querySelectorAll('[data-ikon]').forEach(e => e.insertAdjacentHTML(e.dataset.letak ?? 'afterbegin', ikon(e.dataset.ikon)));
const storan = bukaStoran();
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const HURUF = 'ABCD', ROM = ['I', 'II', 'III', 'IV'];
const STATUS = { draf: 'Draf', sumber: 'Ada sumber', guru: 'Disahkan guru' };

let bab, semuaBab, bank, format, senarai, kemajuan, sesi, jam, hasil, latihTamat, paparAmaran = false, kertasId = null, sedia = false;
let kisahKini = null, langkahKini = null, eseiMula = null, amaranEsei = false; // kisah dan langkah esei yang sedang dibuka

const muat = async f => { const r = await fetch(f); if (!r.ok) throw new Error(f); return r.json(); };
const namaBab = b => `Tingkatan ${b.tingkatan} Bab ${b.bab}`;
const cariBab = id => semuaBab.find(b => b.id === id);
const pilihBab = () => `<label class="pilih-bab" for="bab"><span>Bab</span><select id="bab">${semuaBab.map(b => `<option value="${b.id}" ${b === bab ? 'selected' : ''}>${namaBab(b)}: ${esc(b.tajuk)}</option>`).join('')}</select></label>`;
const halaman = b => [...new Set(b.map(x => x.ms))].join(', ');
const simpanSesi = s => { sesi = s; if (s) storan.tulis('sesi', s); else storan.padam('sesi'); };
const rekod = (id, betul) => storan.tulis('kemajuan', kemajuan = catatJawapan(kemajuan, id, betul));

// Setiap bab ialah pulau. Bendera dipacak apabila semua soalan bab dijawab betul.
const pulauSvg = (b, i, k) => `<svg viewBox="-70 -72 140 140" aria-hidden="true">${pulau(b.id, i, k && k.betul === k.jumlah)}</svg>`;
function laluanSesi(soalan, jawapan, maju) {
  const semua = senarai.tingkatan.flatMap(t => t.bab), n = semua.findIndex(b => b.id === bab.id);
  const betul = soalan.filter(q => jawapan[q.id] === q.jawapan).length;
  return `<svg class="laluan" viewBox="0 20 390 104" role="img" aria-label="Kapal maju ${betul} daripada ${soalan.length} langkah">${pelayaran(betul, soalan.length, bab.id, semua[(n + 1) % semua.length].id, maju)}</svg>`;
}
const lukisan = b => `<figure class="gambar"><svg viewBox="0 0 100 100" aria-hidden="true">${medal(b.id)}</svg><figcaption><b>${esc(b.ilustrasi.tajuk)}</b> <span>hlm. ${halaman(b.ilustrasi.bukti)}</span></figcaption></figure>`;
const minitPelan = () => [5, 20, 45].includes(storan.baca('minit', 20)) ? storan.baca('minit', 20) : 20;
const notaKisah = (b, sub) => b?.nota.find(n => n.sub === sub && n.kisah);
const pelanBaharu = () => binaPelan(kemajuan, semuaBab, bab.id, storan.baca('esei', {}), Date.now(), { minit: minitPelan(), kisah: storan.baca('kisah', {}) });
function pelanHariIni() {
  const hari = kunciHari();
  let p = storan.baca('pelan', {});
  const wujud = t => (t.ids ?? []).every(id => bank.some(q => q.id === id)) && (!t.bab || cariBab(t.bab))
    && (!['kertas2', 'esei'].includes(t.jenis) || cariBab(t.bab).kertas2.some(k => k.id === t.id)) && (t.jenis !== 'kisah' || notaKisah(cariBab(t.bab), t.sub));
  if (p.hari !== hari || !Array.isArray(p.tugas) || !p.tugas.every(wujud)) storan.tulis('pelan', p = { hari, tugas: pelanBaharu() });
  return p;
}
function simpanTugas(tugas) {
  const hari = kunciHari(), lama = storan.baca('hari', []);
  storan.tulis('pelan', { hari, tugas });
  if (tugas.every(t => t.siap) && !lama.includes(hari)) storan.tulis('hari', [...lama, hari].slice(-60));
}
function siapTugas(padan) {
  const { tugas } = pelanHariIni();
  if (tugas.some(t => !t.siap && padan(t))) simpanTugas(tugas.map(t => padan(t) ? { ...t, siap: true } : t));
}
// [tajuk, huraian, nama pendek]
function huraiTugas(t) {
  if (t.jenis === 'kisah') return ['Baca kisah', notaKisah(cariBab(t.bab), t.sub).kisah.tajuk, 'Kisah'];
  if (t.jenis === 'pantas') return ['Soalan pantas', `${t.ids.length} soalan sahaja`, 'Soalan'];
  if (t.jenis === 'ulang') return ['Ulang kaji', `${t.ids.length} soalan yang pernah dijawab`, 'Ulang'];
  if (t.jenis === 'nota') return ['Baca nota', namaBab(cariBab(t.bab)), 'Nota'];
  if (t.jenis === 'kertas2') return ['Struktur', `Bahagian (a), ${namaBab(cariBab(t.bab))}`, 'Struktur'];
  if (t.jenis === 'esei') return [['Ingat isi esei', 'Satu perenggan', 'Esei penuh'][t.hingga - 1], cariBab(t.bab).kertas2.find(k => k.id === t.id).tajuk, 'Esei'];
  const campur = bank.some(q => t.ids.includes(q.id) && q.sub !== t.sub);
  return ['Latih tubi', campur ? `${t.ids.length} soalan, bermula subtopik ${t.sub}` : `${t.ids.length} soalan subtopik ${t.sub}${t.peratus === null ? '' : `, kini ${t.peratus}% betul`}`, 'Objektif'];
}
// Kad kapal: sesi yang belum selesai dahulu, kemudian tugas seterusnya dalam pelan hari ini.
function pelan() {
  const { tugas } = pelanHariIni(), siap = tugas.filter(t => t.siap).length, n = tugas.findIndex(t => !t.siap);
  const [tajuk, sebab] = sesi ? [sesi.jenis === 'percubaan' ? 'Percubaan sedang berjalan' : 'Latih tubi belum selesai', `Soalan ${sesi.i + 1} daripada ${sesi.soalan.length}`]
    : n < 0 ? ['Pelan hari ini siap', 'Pelan baharu menunggu anda esok.'] : huraiTugas(tugas[n]);
  const butang = sesi ? `<a class="btn utama" href="#${sesi.jenis}">Sambung ${sesi.jenis === 'percubaan' ? 'percubaan' : 'latih tubi'}</a>`
    : n < 0 ? '<button class="utama" data-aksi="mula10">Jawab 10 soalan lagi</button>' : `<button class="utama" data-aksi="tugas" data-i="${n}">Mula tugas ${['pertama', 'kedua', 'ketiga', 'keempat', 'kelima'][n] ?? 'seterusnya'}</button>`;
  const minit = minitPelan(), hari = hariMingguIni(storan.baca('hari', []));
  return `<section class="kapal" id="pelan" aria-label="Pelan hari ini"><svg viewBox="0 16 358 128" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${lautKad}</svg>
<div><div class="tajuk"><div><h1>${tajuk}</h1><p>${esc(sebab)}</p></div>${!sesi && n >= 0 ? `<b>${tugas[n].minit} min</b>` : ''}</div>
<div class="tempoh" role="group" aria-label="Masa belajar hari ini">${[5, 20, 45].map(m => `<button data-aksi="minit" data-n="${m}" aria-pressed="${m === minit}">${m}<span> minit</span></button>`).join('')}${hari ? `<span class="minggu">Hari belajar minggu ini: <b>${hari}</b></span>` : ''}</div>
<ul style="--n:${Math.min(tugas.length, 4)}">${tugas.map((t, i) => `<li><button data-aksi="tugas" data-i="${i}" ${i === n ? 'aria-current="step"' : ''}><span>${huraiTugas(t)[2]}</span><b>${t.siap ? ikon('siap') + 'Siap' : `${t.minit} min`}</b></button></li>`).join('')}</ul>
<span class="sembunyi" role="status">${siap} daripada ${tugas.length} siap</span>${butang}</div></section>`;
}

function utama() {
  const ulang = perluUlang(kemajuan, bank).length, n = bab.soalan.length, st = bab.soalan.filter(q => kemajuan[q.id]).length;
  const pintas = [['semua-bab', 'bab', '20 bab'], ['salah', 'salah', 'Ulang kaji', ulang], ['kekuatan', 'kekuatan', 'Kekuatan'], ['sumber', 'sumber', 'Sumber']];
  return `<div class="papan">${pelan()}<div>
<section class="cuba"><svg viewBox="-70 -70 140 140" aria-hidden="true">${kompasKad}</svg><h2>Percubaan Kertas 1</h2><p>${format.kertas1.soalan} soalan, ${format.kertas1.minit} minit</p><a class="btn" href="#percubaan">${sesi?.jenis === 'percubaan' ? 'Sambung percubaan' : 'Mula percubaan'}</a></section>
<a class="baris-bab" href="#nota"><svg viewBox="0 0 100 100" aria-hidden="true">${medal(bab.id)}</svg><span><b>${esc(bab.tajuk)}</b><span class="kemajuan" aria-label="${st} daripada ${n} soalan dijawab">${st}/${n}</span><i class="aras"><i style="width:${st / n * 100}%"></i></i></span>${ikon('kanan')}</a>
<nav class="pintas" aria-label="Pintasan">${pintas.map(([l, k, t, bil]) => `<a href="#${l}">${ikon(k)}<span>${t}</span>${bil ? `<em>${bil}</em>` : ''}</a>`).join('')}</nav></div></div>`;
}

const balik = '<a class="balik" href="#utama">' + ikon('balik') + 'Utama</a>';
function semuaBabPapar() {
  const ikutBab = pencapaian(kemajuan, bank, q => q.bab);
  return `<section class="jalur">${balik}<h1>Pilih bab</h1><p>Bendera dipacak pada pulau apabila semua soalan bab itu dijawab betul.</p><div class="dua">${senarai.tingkatan.map(t => `<div><h2>Tingkatan ${t.nombor}</h2><ul class="babs">${t.bab.map((b, i) => { const k = ikutBab[b.id]; return `<li><button data-aksi="bab" data-id="${b.id}" ${b.fail ? '' : 'disabled'} ${b.id === bab.id ? 'aria-current="true"' : ''}>${pulauSvg(b, i, k)}<span><span class="kecil">Bab ${i + 1}${cariBab(b.id)?.nota.some(n => n.kisah) ? ' · Ada kisah' : ''}</span><b>${esc(b.tajuk)}</b>${k ? `<i class="aras"><i style="width:${k.betul / k.jumlah * 100}%"></i></i>` : ''}</span><span class="kecil">${!k ? 'Belum ada' : k.dijawab ? `${k.peratus}% betul` : 'Belum cuba'}</span></button></li>`; }).join('')}</ul></div>`).join('')}</div></section>`;
}
function salah() {
  const s = perluUlang(kemajuan, bank);
  return `<section class="jalur sempit">${balik}<h1>Ulang kaji</h1>${s.length ? `<p>${s.length} soalan perlu diulang sekarang. Soalan yang tersalah atau diteka datang dahulu.</p><button class="utama" data-aksi="ulang">Ulang ${s.length} soalan</button>
<div class="kad senarai">${semuaBab.map(b => [b, s.filter(q => q.bab === b.id).length]).filter(x => x[1]).map(([b, n]) => `<div class="bar"><span>${namaBab(b)}: ${esc(b.tajuk)}</span><b>${n}</b></div>`).join('')}</div>` : '<p>Tiada soalan perlu diulang sekarang. Soalan yang tersalah atau diteka akan masuk ke sini. Soalan yang betul disemak sekali lagi selepas 14 hari.</p><a class="btn utama" href="#latih">Pergi ke latih tubi</a>'}</section>`;
}
function kekuatan() {
  const p = pencapaian(kemajuan, bab.soalan), ada = Object.entries(p).filter(([, s]) => s.dijawab);
  const lemah = ada.filter(([, s]) => s.peratus < 80).sort((a, b) => a[1].peratus - b[1].peratus)[0]?.[0], cuba = storan.baca('percubaan', []);
  return `<section class="jalur sempit">${balik}<h1>Kekuatan mengikut subtopik</h1>${pilihBab()}
<div class="kad">${bab.nota.map(n => { const s = p[n.sub]; return `<div class="bar ${n.sub === lemah ? 'lemah' : ''}"><span>${n.sub} ${esc(n.tajuk)}</span><span>${s.dijawab ? s.peratus + '%' : 'Belum cuba'}</span><i class="aras"><i style="width:${s.peratus ?? 0}%"></i></i></div>`; }).join('')}</div>
${lemah ? `<p>Subtopik ${lemah} paling memerlukan latihan.</p><button class="utama" data-aksi="lemah" data-sub="${lemah}">Latih subtopik ${lemah}</button>` : ada.length ? '' : '<p class="kecil">Peratus muncul selepas anda menjawab soalan.</p>'}
<h2>Percubaan terkini</h2>${cuba.length ? `<div class="kad">${cuba.slice(0, 5).map(c => `<div class="bar"><span>${new Date(c.tarikh).toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' })}</span><span>${c.betul}/${c.jumlah}</span><i class="aras"><i style="width:${c.betul / c.jumlah * 100}%"></i></i></div>`).join('')}</div>` : '<p>Belum ada percubaan.</p><a class="btn" href="#percubaan">Lihat percubaan</a>'}</section>`;
}
const sumber = () => `<section class="jalur sempit">${balik}<h1>Sumber dan semakan</h1>
<p>Soalan ditulis khas untuk aplikasi ini, bukan soalan sebenar SPM. Fakta dirujuk kepada buku teks Kementerian Pendidikan Malaysia: ${[...new Map(semuaBab.map(b => [b.tingkatan, b.sumber])).values()].map(s => `<cite>${esc(s.nama)}</cite> (${s.tahun})`).join(' dan ')}.</p>
<p>${(() => { const g = bank.filter(q => statusSoalan(q) === 'guru').length; return g ? `${g} daripada ${bank.length} soalan telah disahkan guru.` : 'Semua soalan berstatus “Ada sumber”. Belum ada yang disahkan guru.'; })()} Aplikasi ini bukan keluaran KPM.</p>
<p>Pulau, kapal dan laut hanya gambaran, bukan peta sebenar. Ilustrasi dilukis khas untuk aplikasi ini sebagai gambaran, bukan gambar sejarah sebenar. Nombor halaman menunjukkan tempat subjeknya disebut dalam buku teks.</p>
<div class="baris"><a class="btn" href="#senarai">Semak semua soalan</a></div>
<h2>Kemajuan saya</h2><p>Kemajuan disimpan dalam pelayar pada peranti ini sahaja.</p><button data-aksi="padam">Padam kemajuan saya</button>
${paparAmaran ? `<div class="amaran" role="alert"><p>Semua kemajuan, draf esei dan keputusan percubaan pada peranti ini akan dipadam.</p><div class="baris"><button class="utama" data-aksi="padamYa">Padam semuanya</button><button data-aksi="padamTidak">Batal</button></div></div>` : ''}</section>`;

// Jalur gelap di atas soalan. Pangkah tidak menamatkan sesi; ia boleh disambung dari halaman utama.
const pita = (tajuk, kanan, isi = '') => `<div class="pita"><div class="atas"><a href="#utama" aria-label="Kembali ke halaman utama">${ikon('tutup')}</a><b>${tajuk}</b>${kanan}</div>${isi}</div>`;
function namaSesi() {
  const [q, ...lain] = sesi.soalan;
  if (sesi.tugas === 'ulang' || lain.some(x => x.bab !== q.bab)) return sesi.tugas === 'ulang' ? 'Ulang kaji' : 'Campur bab';
  const sub = id => bank.find(x => x.id === id).sub;
  return lain.some(x => sub(x.id) !== sub(q.id)) ? namaBab(cariBab(q.bab)) : `Subtopik ${sub(q.id)}`;
}

const ms = b => `<span class="ms">hlm. ${halaman(b)}</span>`;
const nota = () => `<section class="hero jalur"><div><h1>${esc(bab.tajuk)}</h1>${pilihBab()}</div>${lukisan(bab)}
<ul class="garis-masa">${bab.garisMasa.map(g => `<li><span>${esc(g.abad)}</span><b>${esc(g.nama)}</b></li>`).join('')}</ul></section>
<div class="jalur sempit nota">${bab.nota.map(n => `<section><h2>${n.sub} ${esc(n.tajuk)}</h2>${n.kisah ? `<button class="utama kisah-btn" data-aksi="kisah" data-sub="${n.sub}">${ikon('nota')}Kisah: ${esc(n.kisah.tajuk)}</button>` : ''}<ul>${n.poin.map(p => `<li>${esc(p.teks)} ${ms(p.bukti)}</li>`).join('')}</ul><div class="baris"><button data-aksi="lemah" data-sub="${n.sub}">Latih subtopik ${n.sub}</button></div></section>`).join('')}
<section><h2>Tokoh</h2><ul>${bab.tokoh.map(t => `<li><b>${esc(t.nama)}</b><br>${esc(t.peranan)} ${ms(t.bukti)}</li>`).join('')}</ul></section>${pelanHariIni().tugas.some(t => t.jenis === 'nota' && t.bab === bab.id && !t.siap) ? '<button class="utama" data-aksi="sudahBaca">Saya sudah baca nota ini</button>' : ''}</div>`;

// Kisah: satu babak pada satu masa, satu dilema tanpa markah, kemudian apa yang berlaku.
const dariPelan = sub => pelanHariIni().tugas.some(t => t.jenis === 'kisah' && t.bab === bab.id && t.sub === sub);
function kisah() {
  const dibaca = storan.baca('kisah', {}), ada = bab.nota.filter(n => n.kisah);
  if (!ada.length) return `<section class="jalur sempit"><h1>Kisah belum ada</h1><p>${namaBab(bab)} belum mempunyai kisah. Baca notanya dahulu.</p><a class="btn utama" href="#nota">Baca nota</a></section>`;
  if (!ada.some(n => n.sub === kisahKini?.sub)) kisahKini = { sub: (ada.find(n => dibaca[kunciKisah(bab.id, n.sub)] === undefined) ?? ada[0]).sub, i: 0 };
  const n = ada.find(x => x.sub === kisahKini.sub), k = n.kisah, { i, pilih } = kisahKini, akhir = i >= k.babak.length;
  const teks = x => `<p class="babak">${esc(x.teks)}</p><p class="kecil">Buku teks hlm. ${halaman(x.bukti)}</p>`;
  const titik = `<div class="titik" aria-hidden="true">${[...k.babak, 0].map((_, x) => `<i class="${x <= i ? 'ada' : ''}"></i>`).join('')}</div>`;
  const undur = i ? '<button data-aksi="babak" data-n="-1">Sebelum</button>' : '';
  return `${pita(`Kisah ${n.sub}`, `<span aria-label="Bahagian ${i + 1} daripada ${k.babak.length + 1}">${i + 1}/${k.babak.length + 1}</span>`, titik)}<section class="jalur sempit cerita">${!akhir
    ? `<h1>${esc(k.tajuk)}</h1>${teks(k.babak[i])}<div class="baris seterusnya"><button class="utama" data-aksi="babak" data-n="1">Seterusnya</button>${undur}</div>`
    : `<h1 class="soalan" id="soalan">${esc(k.dilema.soalan)}</h1>${pilih === undefined ? '<p class="kecil">Tiada jawapan salah di sini.</p>' : ''}<div class="opsyen" role="group" aria-labelledby="soalan">${k.dilema.pilihan.map((p, x) => `<button data-aksi="dilema" data-i="${x}" aria-pressed="${x === pilih}"><b>${HURUF[x]}</b><span>${esc(p)}</span><span>${x === pilih ? 'Pilihan anda' : ''}</span></button>`).join('')}</div>
${pilih === undefined ? `<div class="baris">${undur}</div>` : `<div class="huraian" id="berlaku" tabindex="-1"><h2>Yang berlaku</h2>${k.berlaku.map(teks).join('')}</div>
<div class="baris seterusnya"><button class="utama" data-aksi="habisKisah">${dariPelan(n.sub) ? 'Siap, kembali ke pelan' : `Latih subtopik ${n.sub}`}</button><a class="btn" href="#nota">Baca nota</a></div>`}`}</section>`;
}

const badan = q => `<h1 class="soalan" id="soalan">${esc(q.soalan)}</h1>${q.pernyataan ? `<ul class="rom">${q.pernyataan.map((p, i) => `<li><b>${ROM[i]}</b><span>${esc(p)}</span></li>`).join('')}</ul>` : ''}`;

function latih() {
  if (latihTamat) {
    const { r, ulang, soalan, jawab } = latihTamat;
    return `<section class="hero jalur"><div><h1>${r.betul} daripada ${r.jumlah} betul</h1><p>${ulang ? `${ulang} soalan menunggu dalam ulang kaji.` : 'Tiada soalan perlu diulang sekarang.'}</p>
<div class="baris">${ulang ? `<button class="utama" data-aksi="ulang">Ulang ${ulang} soalan</button>` : ''}<button class="${ulang ? '' : 'utama'}" data-aksi="latihBaru">Pilih latihan lain</button></div></div>${laluanSesi(soalan, jawab)}</section>`;
  }
  if (sesi?.jenis === 'percubaan') return `<section class="jalur sempit"><h1>Percubaan sedang berjalan</h1><p>Masa percubaan masih dikira. Selesaikan percubaan sebelum membuka latih tubi.</p><a class="btn utama" href="#percubaan">Sambung percubaan</a></section>`;
  if (!sesi) {
    const u = perluUlang(kemajuan, bank).length;
    return `<section class="jalur sempit"><h1>Latih tubi Kertas 1</h1><p>Jawapan dan huraian muncul sebaik sahaja anda memilih.</p>
${u ? `<p><button data-aksi="ulang">Ulang ${u} soalan</button></p>` : ''}
${pilihBab()}<form id="borang"><fieldset><legend>Subtopik</legend><div class="pilih"><label><input type="radio" name="sub" value="" checked>Seluruh bab ini</label><label><input type="radio" name="sub" value="*">Campur semua bab</label>${bab.nota.map(n => `<label><input type="radio" name="sub" value="${n.sub}">${n.sub} ${esc(n.tajuk)}</label>`).join('')}</div></fieldset>
<fieldset><legend>Aras</legend><div class="pilih">${[['', 'Semua'], ['rendah', 'Rendah'], ['sederhana', 'Sederhana'], ['tinggi', 'Tinggi']].map(([v, t], i) => `<label><input type="radio" name="aras" value="${v}" ${i ? '' : 'checked'}>${t}</label>`).join('')}</div></fieldset>
<fieldset><legend>Bilangan soalan</legend><div class="pilih">${[['10', '10'], ['20', '20'], ['999', 'Semua']].map(([v, t], i) => `<label><input type="radio" name="n" value="${v}" ${i ? '' : 'checked'}>${t}</label>`).join('')}</div></fieldset>
<button class="utama">Mula latih tubi</button> <span id="kira" class="kecil" role="status"></span></form></section>`;
  }
  const q = sesi.soalan[sesi.i], j = sesi.jawab[q.id], sudah = j !== undefined;
  return `${pita(namaSesi(), `<span aria-label="Soalan ${sesi.i + 1} daripada ${sesi.soalan.length}">${sesi.i + 1}/${sesi.soalan.length}</span>`, laluanSesi(sesi.soalan, sesi.jawab, j === q.jawapan && !(sesi.teka ?? []).includes(q.id)))}<section class="jalur sempit">${badan(q)}
<div class="opsyen" role="group" aria-labelledby="soalan">${q.pilihan.map((p, i) => `<button data-aksi="jawab" data-i="${i}" ${sudah ? 'disabled' : ''} class="${sudah ? i === q.jawapan ? 'betul' : i === j ? 'salah' : '' : ''}"><b>${HURUF[i]}</b><span>${esc(p)}</span><span>${sudah ? i === q.jawapan ? 'Betul' : i === j ? 'Pilihan anda' : '' : ''}</span></button>`).join('')}</div>
${sudah ? `<div class="huraian" role="status"><h3 class="${j === q.jawapan ? 'betul' : 'salah'}">${j === q.jawapan ? 'Betul' : 'Belum tepat'}</h3><p>${esc(q.huraian)}</p>${sumberTeks(q)}</div>
<div class="baris seterusnya"><button class="utama" id="terus" data-aksi="seterus">${sesi.i + 1 < sesi.soalan.length ? 'Soalan seterusnya' : 'Lihat keputusan'}</button>${j === q.jawapan ? (sesi.teka ?? []).includes(q.id) ? '<span class="kecil" role="status">Soalan ini akan diulang esok.</span>' : '<button data-aksi="teka">Saya meneka, ulang esok</button>' : ''}</div>` : ''}
<button class="henti" data-aksi="henti">Tamatkan latihan</button></section>`;
}
const sumberTeks = q => `<p class="kecil">${namaBab(cariBab(q.bab))}. Buku teks hlm. ${halaman(q.bukti)}. ${STATUS[statusSoalan(q)]}.${q.jenis === 'tafsiran' ? ' Jawapan ini ialah tafsiran berdasarkan fakta di halaman tersebut.' : ''}</p>`;

const masa = () => { const s = Math.max(0, Math.ceil((sesi.tamat - Date.now()) / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function percubaan() {
  const f = format.kertas1;
  if (hasil) {
    const { r, soalan, jawab } = hasil, salah = soalan.filter(q => jawab[q.id] !== q.jawapan);
    return `<section class="hero jalur" style="display:block"><h1>Keputusan percubaan</h1><p class="angka besar">${r.betul}/${r.jumlah}</p><p>${r.peratus}% betul${r.kosong ? `, ${r.kosong} soalan tidak dijawab` : ''}. ${hasil.tamatMasa ? 'Masa telah tamat.' : ''}</p><div class="baris"><button class="utama" data-aksi="percubaanBaru">Cuba kertas lain</button>${salah.length ? '<a class="btn" href="#latih">Pergi ke latih tubi</a>' : ''}</div></section>
<section class="jalur sempit"><h2>Keputusan mengikut bab</h2><div class="kad">${semuaBab.map(b => [b, kiraMarkah(soalan.filter(q => q.bab === b.id), jawab)]).filter(([, x]) => x.jumlah).map(([b, x]) => `<div class="bar"><span>${namaBab(b)}: ${esc(b.tajuk)}</span><span>${x.betul}/${x.jumlah}</span><i class="aras"><i style="width:${x.peratus}%"></i></i></div>`).join('')}</div>
<h2>${salah.length ? 'Soalan yang perlu disemak' : 'Semua jawapan betul'}</h2>${salah.map(q => `<details><summary>${esc(q.soalan)}</summary><div>${q.pernyataan ? `<ul class="rom">${q.pernyataan.map((p, i) => `<li><b>${ROM[i]}</b><span>${esc(p)}</span></li>`).join('')}</ul>` : ''}<p>Jawapan anda: ${jawab[q.id] === undefined ? 'tidak dijawab' : esc(q.pilihan[jawab[q.id]])}</p><p><b>Jawapan betul: ${esc(q.pilihan[q.jawapan])}</b></p><p>${esc(q.huraian)}</p>${sumberTeks(q)}</div></details>`).join('')}</section>`;
  }
  if (sesi?.jenis !== 'percubaan') return `<section class="jalur sempit"><h1>Percubaan Kertas 1</h1><p>${f.soalan} soalan objektif dalam ${f.minit} minit. Nisbah aras rendah, sederhana dan tinggi ialah ${f.aras}, sama seperti format SPM.</p><p>Soalan dicampur daripada ${semuaBab.map(namaBab).join(', ')}. Kertas SPM sebenar meliputi semua bab.</p>
${sesi ? '<p>Latih tubi yang belum selesai akan ditamatkan apabila anda bermula.</p>' : ''}<button class="utama" data-aksi="mulaPercubaan">Mula percubaan</button>
<p class="kecil" style="margin-top:28px">Rujukan format: ${format.sumber.map(s => `<a href="${esc(s.url)}">${esc(s.nama)}</a>`).join(', ')}.</p></section>`;
  const q = sesi.soalan[sesi.i], j = sesi.jawab[q.id], n = Object.keys(sesi.jawab).length, kosong = sesi.soalan.length - n;
  return `${pita(`Soalan ${sesi.i + 1} daripada ${sesi.soalan.length}`, `<span class="masa" id="masa" role="timer" aria-label="Baki masa">${masa()}</span>`)}<section class="jalur sempit">${badan(q)}
<div class="opsyen" role="group" aria-labelledby="soalan">${q.pilihan.map((p, i) => `<button data-aksi="tanda" data-i="${i}" aria-pressed="${i === j}"><b>${HURUF[i]}</b><span>${esc(p)}</span><span></span></button>`).join('')}</div>
<div class="baris"><button data-aksi="pergi" data-i="${sesi.i - 1}" ${sesi.i ? '' : 'disabled'}>Sebelum</button><button class="utama" data-aksi="pergi" data-i="${sesi.i + 1}" ${sesi.i + 1 < sesi.soalan.length ? '' : 'disabled'}>Seterusnya</button><button data-aksi="hantar">Hantar kertas</button></div>
${paparAmaran ? `<div class="amaran" role="alert"><p>${kosong ? `${kosong} soalan belum dijawab dan akan dikira salah.` : 'Semua soalan sudah dijawab.'} Hantar sekarang?</p><div class="baris"><button class="utama" data-aksi="hantarYa">Ya, hantar kertas</button><button data-aksi="padamTidak">Terus menjawab</button></div></div>` : ''}
<div class="grid40" role="group" aria-label="Pergi ke soalan">${sesi.soalan.map((s, i) => `<button data-aksi="pergi" data-i="${i}" class="${sesi.jawab[s.id] !== undefined ? 'ada' : ''}" ${i === sesi.i ? 'aria-current="true"' : ''} aria-label="Soalan ${i + 1}${sesi.jawab[s.id] !== undefined ? ', dijawab' : ''}">${i + 1}</button>`).join('')}</div></section>`;
}
function tamatPercubaan(tamatMasa = false) {
  const { soalan, jawab } = sesi, r = kiraMarkah(soalan, jawab);
  soalan.forEach(q => rekod(q.id, jawab[q.id] === q.jawapan));
  storan.tulis('percubaan', [{ tarikh: Date.now(), betul: r.betul, jumlah: r.jumlah }, ...storan.baca('percubaan', [])].slice(0, 20));
  hasil = { r, soalan, jawab, tamatMasa };
  paparAmaran = false;
  simpanSesi(null);
}

const markahSkema = (k, i, d) => Math.min(k.soalan[i].markah, (d.tanda?.[i] ?? []).length);
function kertas2() {
  const f = format.kertas2, draf = storan.baca('esei', {});
  const k = bab.kertas2.find(x => x.id === kertasId);
  if (!k) return `<section class="jalur sempit"><h1>Latihan Kertas 2</h1><p>Tulis jawapan dahulu, kemudian buka skema dan tanda isi yang anda sudah tulis.</p>${pilihBab()}
<p>Kertas sebenar: ${Math.floor(f.minit / 60)} jam ${f.minit % 60} minit. Bahagian A ada ${f.bahagianA.soalan} soalan struktur (jawab semua, 40 markah). Bahagian B ada ${f.bahagianB.soalan} esei (jawab ${f.bahagianB.jawab}, 60 markah).</p>
<div class="kad">${bab.kertas2.map(x => { const m = x.soalan.reduce((n, s) => n + s.markah, 0), d = draf[x.id]; return `<div class="bar"><span><b>${esc(x.tajuk)}</b><br><span class="kecil">Bahagian ${x.bahagian}, ${m} markah, kira-kira ${m * 1.5} minit${d?.buka ? `. Semakan sendiri: ${x.soalan.reduce((n, _, i) => n + markahSkema(x, i, d), 0)}/${m}` : x.bahagian === 'B' && langkahEsei(d) ? `. Langkah ${langkahEsei(d)} daripada 3 siap` : d ? '. Ada draf' : ''}</span></span><button data-aksi="bukaEsei" data-id="${x.id}" aria-label="${d ? 'Sambung' : 'Jawab'}: ${esc(x.tajuk)}">${d ? 'Sambung' : 'Jawab'}</button></div>`; }).join('')}</div></section>`;
  const d = draf[k.id] ?? {}, jum = k.soalan.reduce((n, s) => n + s.markah, 0);
  if (k.bahagian === 'B') {
    // Draf lama terus ke esei penuh.
    langkahKini ??= d.buka || d.teks?.some(Boolean) ? 3 : Math.min(langkahEsei(d) + 1, 3);
    if (langkahKini < 3) return tangga(k, d);
  }
  const berjam = k.bahagian === 'B' && !d.buka;
  if (berjam) eseiMula ??= Date.now();
  return `<section class="jalur sempit"><div class="atas"><button data-aksi="tutupEsei">Semua soalan Kertas 2</button>${berjam ? `<span class="masa" id="jam-esei" role="timer" aria-label="Masa menulis">${masaEsei(jum)}</span>` : ''}<span class="masa" id="jumlah">${d.buka ? `${k.soalan.reduce((n, _, i) => n + markahSkema(k, i, d), 0)}/${jum}` : `${jum} markah`}</span></div><h1>${esc(k.tajuk)}</h1>${k.bahagian === 'B' ? anakTangga(d) : ''}
${k.soalan.map((s, i) => `<div class="bahagian"><label class="tek" for="esei-${i}">(${'abc'[i]}) ${esc(s.teks)} [${s.markah} markah]</label><textarea id="esei-${i}" data-esei="${i}" placeholder="Tulis jawapan anda">${esc(d.teks?.[i] ?? '')}</textarea>
${d.buka ? `<div class="skema"><h3>Tanda isi yang ada dalam jawapan anda</h3>${s.skema.map((x, n) => `<label><input type="checkbox" data-skema="${i}" value="${n}" ${d.tanda?.[i]?.includes(n) ? 'checked' : ''}><span>${esc(x.isi)}</span>${x.bukti ? ms(x.bukti) : '<span class="kecil">Cadangan</span>'}</label>`).join('')}</div>` : ''}</div>`).join('')}
${d.buka ? '<p class="kecil">Satu isi dikira satu markah, sehingga had markah soalan. Ini panduan semakan sendiri, bukan skema rasmi. Isi bertanda “Cadangan” ialah contoh pendapat; minta guru menilai jawapan lain.</p>' : '<button class="utama" data-aksi="skema">Tunjuk skema</button>'}</section>`;
}

// Tangga esei: ingat isi, satu perenggan, esei penuh.
const LANGKAH = ['Ingat isi', 'Satu perenggan', 'Esei penuh'];
const SEMAK_PERENGGAN = ['Isi saya menjawab soalan', 'Huraian saya memberi sebab atau kesan', 'Contoh saya ada nama, tarikh atau tempat'];
const KOTAK = [['Isi', 'Satu ayat yang menjawab soalan'], ['Huraian', 'Mengapa atau apa kesannya'], ['Contoh', 'Nama, tarikh, tempat atau peristiwa']];
const masaEsei = markah => { const s = Math.floor((Date.now() - eseiMula) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} / ${markah * 1.5} min`; };
const anakTangga = d => `<div class="tangga" role="group" aria-label="Langkah esei">${LANGKAH.map((t, i) => `<button data-aksi="langkah" data-n="${i + 1}" ${langkahKini === i + 1 ? 'aria-current="step"' : ''} ${i === 1 && langkahEsei(d) < 1 ? 'disabled' : ''}>${langkahEsei(d) > i ? ikon('siap') : `<b>${i + 1}</b>`}<span>${t}</span></button>`).join('')}</div>`;
const bilIngat = k => Math.min(3, k.soalan[0].markah);
const perenggan = c => `<p>${c.teks.map(esc).join(' ')}</p><p class="kecil">Buku teks hlm. ${halaman(c.bukti)}</p>`;
function tangga(k, d) {
  const s = k.soalan[0], kepala = `<section class="jalur sempit"><div class="atas"><button data-aksi="tutupEsei">Semua soalan Kertas 2</button></div><h1>${esc(k.tajuk)}</h1>${anakTangga(d)}<p class="tek">${esc(s.teks)}</p>`;
  const amaran = amaranEsei ? '<p class="amaran" role="alert">Tulis sekurang-kurangnya satu isi dahulu.</p>' : '';
  if (langkahKini === 1) {
    const g = d.ingat ?? {}, n = bilIngat(k);
    if (!g.fasa) return `${kepala}<p>Baca isi di bawah. Kemudian sembunyikan dan tulis ${n} isi yang anda ingat.</p><ul class="kad isi">${s.skema.map(x => `<li>${esc(x.isi)} ${x.bukti ? ms(x.bukti) : ''}</li>`).join('')}</ul><button class="utama" data-aksi="sembunyi">Sembunyikan dan tulis</button></section>`;
    if (g.fasa === 'tulis') return `${kepala}${[...Array(n)].map((_, i) => `<label class="tek" for="ingat-${i}">Isi ${i + 1}</label><textarea class="pendek" id="ingat-${i}" data-tulis="ingat" data-i="${i}">${esc(g.teks?.[i] ?? '')}</textarea>`).join('')}${amaran}<div class="baris"><button class="utama" data-aksi="semakIngat">Semak ingatan saya</button><button data-aksi="ingatSemula">Baca isi sekali lagi</button></div></section>`;
    return `${kepala}<div class="huraian"><h2>Jawapan anda</h2><ul>${(g.teks ?? []).filter(Boolean).map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
<div class="skema"><h3>Tanda isi yang anda ingat</h3>${s.skema.map((x, i) => `<label><input type="checkbox" data-tanda="ingat" value="${i}" ${g.tanda?.includes(i) ? 'checked' : ''}><span>${esc(x.isi)}</span>${x.bukti ? ms(x.bukti) : ''}</label>`).join('')}</div>
<div class="baris"><button class="utama" data-aksi="langkah" data-n="2">Terus ke satu perenggan</button><button data-aksi="ingatSemula">Cuba sekali lagi</button></div></section>`;
  }
  const g = d.pg ?? {}, n = g.isi ?? 0, c = k.contoh;
  return `${kepala}<div class="huraian"><p class="kecil">Tulis satu perenggan tentang isi ini</p><p><b>${esc(s.skema[n].isi)}</b> ${s.skema[n].bukti ? ms(s.skema[n].bukti) : ''}</p>${g.semak ? '' : '<button data-aksi="tukarIsi">Tukar isi</button>'}</div>
${c && (g.semak || c.isi !== n) ? `<details><summary>Lihat contoh perenggan</summary><div>${perenggan(c)}</div></details>` : ''}
${KOTAK.map(([t, h], i) => `<label class="tek" for="pg-${i}">${t}</label><textarea class="pendek" id="pg-${i}" data-tulis="pg" data-i="${i}" placeholder="${h}">${esc(g.teks?.[i] ?? '')}</textarea>`).join('')}${amaran}
${g.semak ? `<div class="skema" id="semak-pg"><h3>Semak perenggan anda</h3>${SEMAK_PERENGGAN.map((t, i) => `<label><input type="checkbox" data-tanda="pg" value="${i}" ${g.tanda?.includes(i) ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div><p class="kecil">Ini semakan sendiri. Minta guru membaca perenggan anda apabila ada peluang.</p>
<div class="baris"><button class="utama" data-aksi="langkah" data-n="3">Terus ke esei penuh</button><button data-aksi="perengganBaharu">Tulis perenggan lain</button></div>` : '<button class="utama" data-aksi="semakPerenggan">Semak perenggan</button>'}</section>`;
}

const senaraiPapar = () => `<section class="jalur sempit"><h1>Semakan soalan</h1><p>Halaman ini untuk guru atau penyemak. Bandingkan setiap jawapan dengan buku teks pada halaman yang ditunjukkan.</p>${pilihBab()}
${bab.soalan.map(q => `<details><summary>${esc(q.id.slice(6))}. ${esc(q.soalan)}</summary><div>${q.pernyataan ? `<ul class="rom">${q.pernyataan.map((p, i) => `<li><b>${ROM[i]}</b><span>${esc(p)}</span></li>`).join('')}</ul>` : ''}<p><b>Jawapan: ${esc(q.pilihan[q.jawapan])}</b><br>Pilihan lain: ${q.pilihan.filter((_, i) => i !== q.jawapan).map(esc).join('; ')}</p><p>${esc(q.huraian)}</p>${q.bukti.map(b => `<blockquote>“${esc(b.petikan)}” (hlm. ${b.ms})</blockquote>`).join('')}<p class="kecil">Subtopik ${q.sub}, aras ${q.aras}. ${STATUS[statusSoalan(q)]}${q.semakan ? `: ${esc(q.semakan.nama)}, ${esc(q.semakan.tarikh)}` : ''}.</p></div></details>`).join('')}</section>`;

const PAPARAN = { utama, nota, kisah, latih, kertas2, percubaan, senarai: senaraiPapar, 'semua-bab': semuaBabPapar, salah, kekuatan, sumber };
const MENU = ['utama', 'nota', 'latih', 'kertas2', 'percubaan'];
const laluan = () => PAPARAN[location.hash.slice(1)] ? location.hash.slice(1) : 'utama';

function lukis(fokus) {
  if (!sedia) return; // menu boleh ditekan sebelum data siap; lukis() dipanggil semula selepas dimuatkan
  clearInterval(jam);
  if (sesi?.jenis === 'percubaan' && Date.now() >= sesi.tamat) tamatPercubaan(true);
  const l = laluan();
  app.innerHTML = PAPARAN[l]();
  document.body.classList.toggle('fokus', !!app.querySelector('.pita'));
  pilBab.textContent = namaBab(bab);
  document.querySelectorAll('#menu a').forEach(a => a.hash === '#' + (MENU.includes(l) ? l : l === 'kisah' ? 'nota' : 'utama') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (l === 'percubaan' && sesi?.jenis === 'percubaan') jam = setInterval(() => {
    if (Date.now() >= sesi.tamat) return lukis('atas');
    const m = document.getElementById('masa');
    m.textContent = masa();
    m.classList.toggle('suntuk', sesi.tamat - Date.now() < 300000);
  }, 1000);
  const jamEsei = document.getElementById('jam-esei');
  if (jamEsei) { const markah = bab.kertas2.find(x => x.id === kertasId).soalan.reduce((n, s) => n + s.markah, 0); jam = setInterval(() => { jamEsei.textContent = masaEsei(markah); }, 1000); }
  if (l === 'latih') kiraPilihan();
  if (fokus === 'atas') { scrollTo(0, 0); app.focus({ preventScroll: true }); }
  else if (fokus) {
    // Tatal sedikit sahaja, supaya kapal dan soalan masih kelihatan.
    const e = document.querySelector(fokus);
    e?.focus({ preventScroll: true });
    e?.scrollIntoView({ block: 'nearest' });
  }
}

const tapis = () => {
  const f = new FormData(document.getElementById('borang'));
  return { n: +f.get('n'), s: (f.get('sub') === '*' ? bank : bab.soalan).filter(q => (!f.get('sub') || f.get('sub') === '*' || q.sub === f.get('sub')) && (!f.get('aras') || q.aras === f.get('aras'))) };
};
function kiraPilihan() {
  const b = document.getElementById('borang');
  if (!b) return;
  const { n, s } = tapis();
  document.getElementById('kira').textContent = s.length ? `${Math.min(n, s.length)} soalan` : 'Tiada soalan untuk pilihan ini. Tukar aras atau subtopik.';
  b.querySelector('button').disabled = !s.length;
}
function mulaLatih(soalan, tugas) {
  if (sesi?.jenis === 'percubaan') { pergi('percubaan'); return; }
  latihTamat = null;
  if (soalan.length) simpanSesi({ jenis: 'latih', tugas, i: 0, jawab: {}, soalan: soalan.map(q => sediaSoalan(q)) });
  pergi('latih');
}
function tamatLatih() {
  const dijawab = sesi.soalan.filter(q => sesi.jawab[q.id] !== undefined);
  if (sesi.tugas && dijawab.length === sesi.soalan.length) siapTugas(t => t.jenis === sesi.tugas);
  if (dijawab.length) latihTamat = { soalan: sesi.soalan, jawab: sesi.jawab, r: kiraMarkah(dijawab, sesi.jawab), ulang: perluUlang(kemajuan, bank).length };
  simpanSesi(null);
  lukis('atas');
}
const bukaKertas = id => { kertasId = id; langkahKini = eseiMula = null; amaranEsei = false; };
const tukarBab = id => { bab = cariBab(id); bukaKertas(null); kisahKini = null; storan.tulis('bab', id); };
const pergi = l => { if (laluan() === l) lukis('atas'); else location.hash = l; };
function ubahEsei(fn) {
  const e = { ...storan.baca('esei', {}) };
  const d = e[kertasId] = { teks: [], tanda: [], ...e[kertasId] };
  fn(d);
  storan.tulis('esei', e);
  return d;
}
// Tandakan langkah tangga siap, dan tugas esei hari ini jika sasarannya sudah dicapai.
function siapLangkah(n) {
  const d = ubahEsei(x => { x.langkah = Math.max(x.langkah ?? 0, n); });
  siapTugas(t => t.jenis === 'esei' && t.id === kertasId && langkahEsei(d) >= t.hingga);
}
const kosong = teks => !teks?.some(t => t?.trim());

const AKSI = {
  minit: b => { storan.tulis('minit', +b.dataset.n); simpanTugas(tukarPelan(pelanHariIni().tugas, pelanBaharu())); lukis(`[data-aksi="minit"][data-n="${b.dataset.n}"]`); },
  kisah: b => { kisahKini = { sub: b.dataset.sub, i: 0 }; pergi('kisah'); },
  babak: b => { kisahKini.i += +b.dataset.n; lukis('atas'); },
  dilema: b => {
    kisahKini.pilih = +b.dataset.i;
    storan.tulis('kisah', { ...storan.baca('kisah', {}), [kunciKisah(bab.id, kisahKini.sub)]: kisahKini.pilih });
    siapTugas(t => t.jenis === 'kisah' && t.bab === bab.id && t.sub === kisahKini.sub);
    lukis('#berlaku');
  },
  habisKisah: () => { const { sub } = kisahKini; kisahKini = null; if (dariPelan(sub)) pergi('utama'); else AKSI.lemah({ dataset: { sub } }); },
  langkah: b => { langkahKini = +b.dataset.n; eseiMula = null; amaranEsei = false; lukis('atas'); },
  sembunyi: () => { ubahEsei(d => { d.ingat = { fasa: 'tulis', teks: [], tanda: [] }; }); lukis('#ingat-0'); },
  ingatSemula: () => { ubahEsei(d => { delete d.ingat; }); amaranEsei = false; lukis('atas'); },
  semakIngat: () => {
    if (amaranEsei = kosong(storan.baca('esei', {})[kertasId]?.ingat?.teks)) return lukis('#ingat-0');
    ubahEsei(d => { d.ingat.fasa = 'semak'; }); siapLangkah(1); lukis('atas');
  },
  tukarIsi: () => { const n = bab.kertas2.find(k => k.id === kertasId).soalan[0].skema.length; ubahEsei(d => { d.pg = { ...d.pg, isi: ((d.pg?.isi ?? 0) + 1) % n }; }); lukis('[data-aksi="tukarIsi"]'); },
  semakPerenggan: () => {
    if (amaranEsei = kosong(storan.baca('esei', {})[kertasId]?.pg?.teks)) return lukis('#pg-0');
    ubahEsei(d => { d.pg.semak = true; }); siapLangkah(2); lukis('#semak-pg input');
  },
  perengganBaharu: () => { const n = bab.kertas2.find(k => k.id === kertasId).soalan[0].skema.length; ubahEsei(d => { d.pg = { isi: ((d.pg?.isi ?? 0) + 1) % n }; }); lukis('atas'); },
  mula10: () => mulaLatih(kocok(bab.soalan).slice(0, 10)),
  lemah: b => mulaLatih(kocok(bab.soalan.filter(q => q.sub === b.dataset.sub)).slice(0, 10)),
  ulang: () => mulaLatih(perluUlang(kemajuan, bank)),
  bab: b => { tukarBab(b.dataset.id); pergi('utama'); },
  tugas: b => {
    const t = pelanHariIni().tugas[+b.dataset.i];
    if (t.bab) tukarBab(t.bab);
    if (t.jenis === 'nota') pergi('nota');
    else if (t.jenis === 'kisah') { kisahKini = { sub: t.sub, i: 0 }; pergi('kisah'); }
    else if (['kertas2', 'esei'].includes(t.jenis)) { bukaKertas(t.id); pergi('kertas2'); }
    else mulaLatih(t.ids.map(id => bank.find(q => q.id === id)), t.jenis);
  },
  sudahBaca: () => { siapTugas(t => t.jenis === 'nota'); pergi('utama'); },
  teka: () => {
    const { id } = sesi.soalan[sesi.i];
    storan.tulis('kemajuan', kemajuan = tandaTeka(kemajuan, id));
    simpanSesi({ ...sesi, teka: [...(sesi.teka ?? []), id] });
    lukis('#terus');
  },
  latihBaru: () => { latihTamat = null; lukis('atas'); },
  jawab: b => {
    const q = sesi.soalan[sesi.i], i = +b.dataset.i;
    if (sesi.jawab[q.id] !== undefined) return;
    sesi.jawab[q.id] = i;
    simpanSesi(sesi);
    rekod(q.id, i === q.jawapan);
    lukis('#terus');
  },
  seterus: () => { if (sesi.i + 1 < sesi.soalan.length) { sesi.i++; simpanSesi(sesi); lukis('atas'); } else tamatLatih(); },
  henti: tamatLatih,
  mulaPercubaan: () => {
    hasil = null; paparAmaran = false;
    simpanSesi({ jenis: 'percubaan', i: 0, jawab: {}, tamat: Date.now() + format.kertas1.minit * 60000, soalan: pilihPercubaan(bank, format.kertas1.soalan) });
    lukis('atas');
  },
  percubaanBaru: () => { hasil = null; lukis('atas'); },
  tanda: b => { sesi.jawab[sesi.soalan[sesi.i].id] = +b.dataset.i; simpanSesi(sesi); lukis(`.opsyen [data-i="${b.dataset.i}"]`); },
  pergi: b => { sesi.i = +b.dataset.i; paparAmaran = false; simpanSesi(sesi); lukis('atas'); },
  hantar: () => { paparAmaran = true; lukis('.amaran button'); },
  hantarYa: () => { tamatPercubaan(); lukis('atas'); },
  padam: () => { paparAmaran = true; lukis('.amaran button:last-child'); },
  padamTidak: () => { paparAmaran = false; lukis('[data-aksi="hantar"],[data-aksi="padam"]'); },
  padamYa: () => { ['kemajuan', 'sesi', 'esei', 'percubaan', 'bab', 'pelan', 'kisah', 'hari', 'minit'].forEach(storan.padam); kemajuan = {}; sesi = hasil = latihTamat = null; bukaKertas(null); kisahKini = null; paparAmaran = false; lukis('atas'); },
  bukaEsei: b => { bukaKertas(b.dataset.id); lukis('atas'); },
  tutupEsei: () => { bukaKertas(null); lukis('atas'); },
  skema: () => { ubahEsei(d => { d.buka = true; }); siapTugas(t => ['kertas2', 'esei'].includes(t.jenis) && t.id === kertasId); lukis('.skema input'); },
};

app.addEventListener('click', e => { const b = e.target.closest('[data-aksi]'); if (b && !b.disabled) AKSI[b.dataset.aksi](b); });
app.addEventListener('submit', e => { e.preventDefault(); const { n, s } = tapis(); mulaLatih(kocok(s).slice(0, n)); });
app.addEventListener('input', e => { if (e.target.dataset.esei) ubahEsei(d => { d.teks[+e.target.dataset.esei] = e.target.value; });
  const { tulis, i } = e.target.dataset;
  if (tulis) ubahEsei(d => { const g = d[tulis] ??= {}; (g.teks ??= [])[+i] = e.target.value; });
});
app.addEventListener('change', e => {
  if (e.target.id === 'bab') { tukarBab(e.target.value); lukis('#bab'); return; }
  const { tanda } = e.target.dataset;
  if (tanda) { ubahEsei(d => { d[tanda].tanda = [...app.querySelectorAll(`[data-tanda="${tanda}"]:checked`)].map(c => +c.value); }); return; }
  const i = e.target.dataset.skema;
  if (i !== undefined) {
    const d = ubahEsei(x => { x.tanda[+i] = [...app.querySelectorAll(`[data-skema="${i}"]:checked`)].map(c => +c.value); });
    const k = bab.kertas2.find(x => x.id === kertasId);
    document.getElementById('jumlah').textContent = `${k.soalan.reduce((n, _, x) => n + markahSkema(k, x, d), 0)}/${k.soalan.reduce((n, s) => n + s.markah, 0)}`;
  } else if (e.target.form?.id === 'borang') kiraPilihan();
});
addEventListener('hashchange', () => { paparAmaran = false; if (laluan() !== 'latih') latihTamat = null; if (laluan() !== 'percubaan') hasil = null; lukis('atas'); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && sesi?.jenis === 'percubaan' && Date.now() >= sesi.tamat) lukis('atas'); });

try {
  [senarai, format] = await Promise.all(['data/bab.json', 'data/format.json'].map(muat));
  semuaBab = await Promise.all(senarai.tingkatan.flatMap(t => t.bab).filter(b => b.fail).map(b => muat('data/' + b.fail)));
  semuaBab.forEach(b => b.soalan.forEach(q => { q.bab = b.id; }));
  bank = semuaBab.flatMap(b => b.soalan);
  bab = cariBab(storan.baca('bab', '')) ?? semuaBab.find(b => b.nota.some(n => n.kisah)) ?? semuaBab[0]; // pengguna baharu bermula dengan bab yang ada kisah
  kemajuan = storan.baca('kemajuan', {});
  const s = storan.baca('sesi', {});
  // Buang sesi yang rosak atau yang merujuk soalan yang telah dibuang.
  sesi = Array.isArray(s.soalan) && s.soalan[s.i] && s.jawab && s.soalan.every(q => bank.some(x => x.id === q.id)) ? s : null;
  sesi?.soalan.forEach(q => { q.bab = bank.find(x => x.id === q.id).bab; }); // sesi lama tiada medan bab
  sedia = true;
  lukis();
} catch (ralat) {
  console.error(ralat);
  app.innerHTML = '<p class="muat">Soalan tidak dapat dimuatkan. Semak sambungan internet, kemudian muat semula halaman ini.</p>';
}
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
