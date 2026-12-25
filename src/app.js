import { sediaSoalan, kocok, statusSoalan, pilihPercubaan, kiraMarkah, catatJawapan, perluUlang, pencapaian, tandaTeka, binaPelan, kunciHari } from './enjin.js';
import { bukaStoran } from './storan.js';
import { medal, pulau, petaLaut, pelayaran, tanda, PELABUHAN } from './gambar.js';

const app = document.getElementById('app');
const storan = bukaStoran();
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const HURUF = 'ABCD', ROM = ['I', 'II', 'III', 'IV'];
const STATUS = { draf: 'Draf', sumber: 'Ada sumber', guru: 'Disahkan guru' };

let bab, semuaBab, bank, format, senarai, kemajuan, sesi, jam, hasil, latihTamat, paparAmaran = false, kertasId = null, sedia = false;

const muat = async f => { const r = await fetch(f); if (!r.ok) throw new Error(f); return r.json(); };
const namaBab = b => `Tingkatan ${b.tingkatan} Bab ${b.bab}`;
const cariBab = id => semuaBab.find(b => b.id === id);
const pilihBab = () => `<label class="pilih-bab" for="bab"><span>Bab</span><select id="bab">${semuaBab.map(b => `<option value="${b.id}" ${b === bab ? 'selected' : ''}>${namaBab(b)}: ${esc(b.tajuk)}</option>`).join('')}</select></label>`;
const halaman = b => [...new Set(b.map(x => x.ms))].join(', ');
const simpanSesi = s => { sesi = s; if (s) storan.tulis('sesi', s); else storan.padam('sesi'); };
const rekod = (id, betul) => storan.tulis('kemajuan', kemajuan = catatJawapan(kemajuan, id, betul));

// Peta: empat pulau di sekitar bab semasa. Bendera dipacak apabila semua soalan bab dijawab betul.
const pulauSvg = (b, i, k) => `<svg viewBox="-70 -72 140 140" aria-hidden="true">${pulau(b.id, i, k && k.betul === k.jumlah)}</svg>`;
function peta(ikutBab) {
  const semua = senarai.tingkatan.find(t => t.nombor === bab.tingkatan).bab, n = semua.findIndex(b => b.id === bab.id);
  const mula = Math.max(0, Math.min(n - 1, semua.length - PELABUHAN.length));
  return `<div class="peta"><div><svg viewBox="0 0 390 440" aria-hidden="true">${petaLaut(n - mula)}</svg>
${semua.slice(mula, mula + PELABUHAN.length).map((b, i) => `<button data-aksi="bab" data-id="${b.id}" ${b.fail ? '' : 'disabled'} ${b.id === bab.id ? 'aria-current="true"' : ''} style="left:${PELABUHAN[i][0] / 3.9}%;top:${PELABUHAN[i][1] / 4.4}%">${pulauSvg(b, i, ikutBab[b.id])}<b>${esc(b.tajuk)}</b><span>Bab ${mula + i + 1}</span></button>`).join('')}</div></div>`;
}
function laluanSesi(soalan, jawapan, maju) {
  const semua = senarai.tingkatan.flatMap(t => t.bab), n = semua.findIndex(b => b.id === bab.id);
  const betul = soalan.filter(q => jawapan[q.id] === q.jawapan).length;
  return `<svg class="laluan" viewBox="0 20 390 104" role="img" aria-label="Kapal maju ${betul} daripada ${soalan.length} langkah">${pelayaran(betul, soalan.length, bab.id, semua[(n + 1) % semua.length].id, maju)}</svg>`;
}
const lukisan = b => `<figure class="gambar"><svg viewBox="0 0 100 100" aria-hidden="true">${medal(b.id)}</svg><figcaption><b>${esc(b.ilustrasi.tajuk)}</b> <span>hlm. ${halaman(b.ilustrasi.bukti)}</span></figcaption></figure>`;
const ikon = k => `<svg class="ikon" viewBox="0 0 40 40" aria-hidden="true">${tanda(k)}</svg>`;

function pelanHariIni() {
  const hari = kunciHari();
  let p = storan.baca('pelan', {});
  const wujud = t => (t.ids ?? []).every(id => bank.some(q => q.id === id)) && (!t.bab || cariBab(t.bab)) && (t.jenis !== 'kertas2' || cariBab(t.bab).kertas2.some(k => k.id === t.id));
  if (p.hari !== hari || !Array.isArray(p.tugas) || !p.tugas.every(wujud)) storan.tulis('pelan', p = { hari, tugas: binaPelan(kemajuan, semuaBab, bab.id, storan.baca('esei', {})) });
  return p;
}
function siapTugas(padan) {
  const p = pelanHariIni();
  if (p.tugas.some(t => !t.siap && padan(t))) storan.tulis('pelan', { ...p, tugas: p.tugas.map(t => padan(t) ? { ...t, siap: true } : t) });
}
function huraiTugas(t) {
  const b = t.bab && cariBab(t.bab);
  if (t.jenis === 'ulang') return [`Ulang ${t.ids.length} soalan`, 'Soalan yang tersalah atau diteka sebelum ini'];
  if (t.jenis === 'nota') return [`Baca nota ${namaBab(b)}`, b.tajuk];
  if (t.jenis === 'kertas2') return ['Tulis satu struktur, bahagian (a)', `${namaBab(b)}: ${b.kertas2.find(k => k.id === t.id).tajuk}`];
  return [`Jawab ${t.ids.length} soalan subtopik ${t.sub}`, `${namaBab(b)}: ${b.nota.find(n => n.sub === t.sub).tajuk}${t.peratus === null ? '' : `, ${t.peratus}% betul`}`];
}
function pelan() {
  const { tugas } = pelanHariIni(), siap = tugas.filter(t => t.siap).length;
  const baki = tugas.reduce((n, t) => n + (t.siap ? 0 : t.minit), 0), lemah = tugas.find(t => t.jenis === 'latih' && t.peratus !== null);
  return `<section class="jalur warna" id="pelan"><div class="atas"><h2>Pelan hari ini</h2><span role="status">${siap} daripada ${tugas.length} siap</span></div>
<p>${siap === tugas.length ? 'Pelan hari ini sudah siap. Pelan baharu menunggu anda esok.' : lemah ? `Baki kira-kira ${baki} minit. Fokus hari ini ialah subtopik ${lemah.sub}, yang paling lemah setakat ini.` : `Baki kira-kira ${baki} minit. Pelan akan menyasarkan subtopik lemah selepas anda menjawab beberapa soalan.`}</p>
<ul class="tugas">${tugas.map((t, i) => { const [nama, sebab] = huraiTugas(t); return `<li><button data-aksi="tugas" data-i="${i}" class="${t.siap ? 'siap' : ''}">${ikon(t.siap ? 'siap' : 'kosong')}<span><b>${esc(nama)}</b><span class="kecil">${esc(sebab)}</span></span><span>${t.siap ? 'Siap' : t.minit + ' min'}</span></button></li>`; }).join('')}</ul></section>`;
}

function utama() {
  const ulang = perluUlang(kemajuan, bank).length;
  const ikutBab = pencapaian(kemajuan, bank, q => q.bab);
  const p = pencapaian(kemajuan, bab.soalan);
  const ada = Object.entries(p).filter(([, s]) => s.dijawab);
  const lemah = ada.filter(([, s]) => s.peratus < 80).sort((a, b) => a[1].peratus - b[1].peratus)[0]?.[0];
  const sambung = sesi && `<a class="btn utama" href="#${sesi.jenis === 'percubaan' ? 'percubaan' : 'latih'}">Sambung ${sesi.jenis === 'percubaan' ? 'percubaan' : 'latih tubi'}</a>`;
  const cuba = storan.baca('percubaan', []);
  const n = bab.soalan.length, st = bab.soalan.map(q => kemajuan[q.id]).filter(Boolean), salah = st.filter(k => !k.akhir).length;
  return `<section class="hero jalur laut">${peta(ikutBab)}<div><p class="lokasi">${namaBab(bab)}</p><h1>${esc(bab.tajuk)}</h1>
<p class="kemajuan">${st.length} daripada ${n} soalan sudah dijawab${salah ? `, ${salah} masih salah` : ''}.</p>
<div class="baris">${sambung || (ulang ? `<button class="utama" data-aksi="ulang">Ulang ${ulang} soalan salah</button>` : `<button class="utama" data-aksi="mula10">Jawab 10 soalan</button>`)}
<a class="btn" href="#nota">Baca nota</a></div></div></section>
${pelan()}
<section class="jalur dua"><div><h2>Kekuatan mengikut subtopik</h2>${pilihBab()}
${bab.nota.map(n => { const s = p[n.sub]; return `<div class="bar ${n.sub === lemah ? 'lemah' : ''}"><span>${n.sub} ${esc(n.tajuk)}</span><span>${s.dijawab ? s.peratus + '%' : 'Belum cuba'}</span><i><b style="width:${s.peratus ?? 0}%"></b></i></div>`; }).join('')}
${lemah ? `<p>Subtopik ${lemah} paling memerlukan latihan.</p><button data-aksi="lemah" data-sub="${lemah}">Latih subtopik ${lemah}</button>` : ada.length ? '' : '<p class="kecil">Peratus muncul selepas anda menjawab soalan.</p>'}</div>
<div><h2>Percubaan terkini</h2>${cuba.length ? cuba.slice(0, 5).map(c => `<div class="bar"><span>${new Date(c.tarikh).toLocaleDateString('ms-MY', { day: 'numeric', month: 'long', year: 'numeric' })}</span><span>${c.betul}/${c.jumlah}</span><i><b style="width:${c.betul / c.jumlah * 100}%"></b></i></div>`).join('') : `<p>Belum ada percubaan. Kertas ini mempunyai 40 soalan dan mengambil masa 60 minit.</p><a class="btn" href="#percubaan">Lihat percubaan</a>`}</div></section>
<section class="jalur laut-penuh"><h2>Laluan 20 pelabuhan</h2><p>Bendera dipacak apabila semua soalan bab itu dijawab betul.</p><div class="dua">${senarai.tingkatan.map(t => `<div><h3>Tingkatan ${t.nombor}</h3><ul class="babs">${t.bab.map((b, i) => `<li class="${b.fail ? '' : 'tiada'}">${pulauSvg(b, i, ikutBab[b.id])}<span><span class="kecil">Bab ${i + 1}</span><br>${esc(b.tajuk)}${b.fail ? `<i class="jalur-air"><b style="width:${ikutBab[b.id].betul / ikutBab[b.id].jumlah * 100}%"></b></i>` : ''}</span>${b.fail ? `<button data-aksi="bab" data-id="${b.id}" aria-label="Buka ${esc(b.tajuk)}">${ikutBab[b.id].dijawab ? `${ikutBab[b.id].peratus}% betul` : 'Mula'}</button>` : '<span class="kecil">Belum ada</span>'}</li>`).join('')}</ul></div>`).join('')}</div></section>
<section class="jalur"><h2>Sumber dan semakan</h2>
<p>Soalan ditulis khas untuk aplikasi ini, bukan soalan sebenar SPM. Fakta dirujuk kepada buku teks Kementerian Pendidikan Malaysia: ${[...new Map(semuaBab.map(b => [b.tingkatan, b.sumber])).values()].map(s => `<cite>${esc(s.nama)}</cite> (${s.tahun})`).join(' dan ')}.</p>
<p>${(() => { const g = bank.filter(q => statusSoalan(q) === 'guru').length; return g ? `${g} daripada ${bank.length} soalan telah disahkan guru.` : 'Semua soalan berstatus “Ada sumber”. Belum ada yang disahkan guru.'; })()} Aplikasi ini bukan keluaran KPM.</p>
<p>Pulau dan laluan pada peta hanya gambaran, bukan peta sebenar. Ilustrasi dilukis khas untuk aplikasi ini sebagai gambaran, bukan gambar sejarah sebenar. Nombor halaman menunjukkan tempat subjeknya disebut dalam buku teks.</p>
<div class="baris"><a class="btn" href="#senarai">Semak semua soalan</a><button data-aksi="padam">Padam kemajuan saya</button></div>
${paparAmaran ? `<div class="amaran" role="alert"><p>Semua kemajuan, draf esei dan keputusan percubaan pada peranti ini akan dipadam.</p><div class="baris"><button class="utama" data-aksi="padamYa">Padam semuanya</button><button data-aksi="padamTidak">Batal</button></div></div>` : ''}</section>`;
}

const ms = b => `<span class="ms">hlm. ${halaman(b)}</span>`;
const nota = () => `<section class="hero jalur"><div><h1>${esc(bab.tajuk)}</h1>${pilihBab()}</div>${lukisan(bab)}
<ul class="garis-masa">${bab.garisMasa.map(g => `<li><span>${esc(g.abad)}</span><b>${esc(g.nama)}</b></li>`).join('')}</ul></section>
<div class="jalur sempit nota">${bab.nota.map(n => `<section><h2>${n.sub} ${esc(n.tajuk)}</h2><ul>${n.poin.map(p => `<li>${esc(p.teks)} ${ms(p.bukti)}</li>`).join('')}</ul><div class="baris"><button data-aksi="lemah" data-sub="${n.sub}">Latih subtopik ${n.sub}</button></div></section>`).join('')}
<section><h2>Tokoh</h2><ul>${bab.tokoh.map(t => `<li><b>${esc(t.nama)}</b><br>${esc(t.peranan)} ${ms(t.bukti)}</li>`).join('')}</ul></section>${pelanHariIni().tugas.some(t => t.jenis === 'nota' && t.bab === bab.id && !t.siap) ? '<button class="utama" data-aksi="sudahBaca">Saya sudah baca nota ini</button>' : ''}</div>`;

const badan = q => `<h1 class="soalan" id="soalan">${esc(q.soalan)}</h1>${q.pernyataan ? `<ul class="rom">${q.pernyataan.map((p, i) => `<li><b>${ROM[i]}</b><span>${esc(p)}</span></li>`).join('')}</ul>` : ''}`;

function latih() {
  if (latihTamat) {
    const { r, ulang, soalan, jawab } = latihTamat;
    return `<section class="hero jalur"><div><h1>${r.betul} daripada ${r.jumlah} betul</h1><p>${ulang ? 'Soalan yang salah sudah masuk senarai ulang kaji.' : 'Tiada soalan perlu diulang sekarang.'}</p>
<div class="baris">${ulang ? `<button class="utama" data-aksi="ulang">Ulang ${ulang} soalan salah</button>` : ''}<button class="${ulang ? '' : 'utama'}" data-aksi="latihBaru">Pilih latihan lain</button></div></div>${laluanSesi(soalan, jawab)}</section>`;
  }
  if (sesi?.jenis === 'percubaan') return `<section class="jalur sempit"><h1>Percubaan sedang berjalan</h1><p>Masa percubaan masih dikira. Selesaikan percubaan sebelum membuka latih tubi.</p><a class="btn utama" href="#percubaan">Sambung percubaan</a></section>`;
  if (!sesi) {
    const u = perluUlang(kemajuan, bank).length;
    return `<section class="jalur sempit"><h1>Latih tubi Kertas 1</h1><p>Jawapan dan huraian muncul sebaik sahaja anda memilih.</p>
${u ? `<p><button data-aksi="ulang">Ulang ${u} soalan salah</button></p>` : ''}
${pilihBab()}<form id="borang"><fieldset><legend>Subtopik</legend><div class="pilih"><label><input type="radio" name="sub" value="" checked>Seluruh bab ini</label><label><input type="radio" name="sub" value="*">Campur semua bab</label>${bab.nota.map(n => `<label><input type="radio" name="sub" value="${n.sub}">${n.sub} ${esc(n.tajuk)}</label>`).join('')}</div></fieldset>
<fieldset><legend>Aras</legend><div class="pilih">${[['', 'Semua'], ['rendah', 'Rendah'], ['sederhana', 'Sederhana'], ['tinggi', 'Tinggi']].map(([v, t], i) => `<label><input type="radio" name="aras" value="${v}" ${i ? '' : 'checked'}>${t}</label>`).join('')}</div></fieldset>
<fieldset><legend>Bilangan soalan</legend><div class="pilih">${[['10', '10'], ['20', '20'], ['999', 'Semua']].map(([v, t], i) => `<label><input type="radio" name="n" value="${v}" ${i ? '' : 'checked'}>${t}</label>`).join('')}</div></fieldset>
<button class="utama">Mula latih tubi</button> <span id="kira" class="kecil" role="status"></span></form></section>`;
  }
  const q = sesi.soalan[sesi.i], j = sesi.jawab[q.id], sudah = j !== undefined;
  return `<section class="jalur sempit"><div class="atas"><span>Soalan ${sesi.i + 1} daripada ${sesi.soalan.length}</span><button data-aksi="henti">Tamatkan</button></div>
${laluanSesi(sesi.soalan, sesi.jawab, j === q.jawapan && !(sesi.teka ?? []).includes(q.id))}${badan(q)}
<div class="opsyen" role="group" aria-labelledby="soalan">${q.pilihan.map((p, i) => `<button data-aksi="jawab" data-i="${i}" ${sudah ? 'disabled' : ''} class="${sudah ? i === q.jawapan ? 'betul' : i === j ? 'salah' : '' : ''}"><b>${HURUF[i]}</b><span>${esc(p)}</span><span>${sudah ? i === q.jawapan ? 'Betul' : i === j ? 'Pilihan anda' : '' : ''}</span></button>`).join('')}</div>
${sudah ? `<div class="huraian" role="status">${ikon(j === q.jawapan ? 'siap' : 'salah')}<div><h3>${j === q.jawapan ? 'Betul' : 'Belum tepat'}</h3><p>${esc(q.huraian)}</p>${sumberTeks(q)}</div></div>
<div class="baris"><button class="utama" id="terus" data-aksi="seterus">${sesi.i + 1 < sesi.soalan.length ? 'Soalan seterusnya' : 'Lihat keputusan'}</button>${j === q.jawapan ? (sesi.teka ?? []).includes(q.id) ? '<span class="kecil" role="status">Soalan ini akan diulang esok.</span>' : '<button data-aksi="teka">Saya meneka, ulang esok</button>' : ''}</div>` : ''}</section>`;
}
const sumberTeks = q => `<p class="kecil">${namaBab(cariBab(q.bab))}. Buku teks hlm. ${halaman(q.bukti)}. ${STATUS[statusSoalan(q)]}.${q.jenis === 'tafsiran' ? ' Jawapan ini ialah tafsiran berdasarkan fakta di halaman tersebut.' : ''}</p>`;

const masa = () => { const s = Math.max(0, Math.ceil((sesi.tamat - Date.now()) / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function percubaan() {
  const f = format.kertas1;
  if (hasil) {
    const { r, soalan, jawab } = hasil, salah = soalan.filter(q => jawab[q.id] !== q.jawapan);
    return `<section class="hero jalur" style="display:block"><h1>Keputusan percubaan</h1><p class="angka besar">${r.betul}/${r.jumlah}</p><p>${r.peratus}% betul${r.kosong ? `, ${r.kosong} soalan tidak dijawab` : ''}. ${hasil.tamatMasa ? 'Masa telah tamat.' : ''}</p><div class="baris"><button class="utama" data-aksi="percubaanBaru">Cuba kertas lain</button>${salah.length ? '<a class="btn" href="#latih">Pergi ke latih tubi</a>' : ''}</div></section>
<section class="jalur sempit"><h2>Keputusan mengikut bab</h2>${semuaBab.map(b => [b, kiraMarkah(soalan.filter(q => q.bab === b.id), jawab)]).filter(([, x]) => x.jumlah).map(([b, x]) => `<div class="bar"><span>${namaBab(b)}: ${esc(b.tajuk)}</span><span>${x.betul}/${x.jumlah}</span><i><b style="width:${x.peratus}%"></b></i></div>`).join('')}
<h2 style="margin-top:36px">${salah.length ? 'Soalan yang perlu disemak' : 'Semua jawapan betul'}</h2>${salah.map(q => `<details><summary>${esc(q.soalan)}</summary><div>${q.pernyataan ? `<ul class="rom">${q.pernyataan.map((p, i) => `<li><b>${ROM[i]}</b><span>${esc(p)}</span></li>`).join('')}</ul>` : ''}<p>Jawapan anda: ${jawab[q.id] === undefined ? 'tidak dijawab' : esc(q.pilihan[jawab[q.id]])}</p><p><b>Jawapan betul: ${esc(q.pilihan[q.jawapan])}</b></p><p>${esc(q.huraian)}</p>${sumberTeks(q)}</div></details>`).join('')}</section>`;
  }
  if (sesi?.jenis !== 'percubaan') return `<section class="jalur sempit"><h1>Percubaan Kertas 1</h1><p>${f.soalan} soalan objektif dalam ${f.minit} minit. Nisbah aras rendah, sederhana dan tinggi ialah ${f.aras}, sama seperti format SPM.</p><p>Soalan dicampur daripada ${semuaBab.map(namaBab).join(', ')}. Kertas SPM sebenar meliputi semua bab.</p>
${sesi ? '<p>Latih tubi yang belum selesai akan ditamatkan apabila anda bermula.</p>' : ''}<button class="utama" data-aksi="mulaPercubaan">Mula percubaan</button>
<p class="kecil" style="margin-top:28px">Rujukan format: ${format.sumber.map(s => `<a href="${esc(s.url)}">${esc(s.nama)}</a>`).join(', ')}.</p></section>`;
  const q = sesi.soalan[sesi.i], j = sesi.jawab[q.id], n = Object.keys(sesi.jawab).length, kosong = sesi.soalan.length - n;
  return `<section class="jalur sempit"><div class="atas"><span>Soalan ${sesi.i + 1} daripada ${sesi.soalan.length}</span><span class="masa" id="masa" role="timer" aria-label="Baki masa">${masa()}</span></div>${badan(q)}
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
${bab.kertas2.map(x => { const m = x.soalan.reduce((n, s) => n + s.markah, 0), d = draf[x.id]; return `<div class="bar"><span><b>${esc(x.tajuk)}</b><br><span class="kecil">Bahagian ${x.bahagian}, ${m} markah, kira-kira ${m * 1.5} minit${d?.buka ? `. Semakan sendiri: ${x.soalan.reduce((n, _, i) => n + markahSkema(x, i, d), 0)}/${m}` : d ? '. Ada draf' : ''}</span></span><button data-aksi="bukaEsei" data-id="${x.id}" aria-label="${d ? 'Sambung' : 'Jawab'}: ${esc(x.tajuk)}">${d ? 'Sambung' : 'Jawab'}</button></div>`; }).join('')}</section>`;
  const d = draf[k.id] ?? {}, jum = k.soalan.reduce((n, s) => n + s.markah, 0);
  return `<section class="jalur sempit"><div class="atas"><button data-aksi="tutupEsei">Semua soalan Kertas 2</button><span class="masa" id="jumlah">${d.buka ? `${k.soalan.reduce((n, _, i) => n + markahSkema(k, i, d), 0)}/${jum}` : `${jum} markah`}</span></div><h1>${esc(k.tajuk)}</h1>
${k.soalan.map((s, i) => `<div class="bahagian"><label class="tek" for="esei-${i}">(${'abc'[i]}) ${esc(s.teks)} [${s.markah} markah]</label><textarea id="esei-${i}" data-esei="${i}" placeholder="Tulis jawapan anda">${esc(d.teks?.[i] ?? '')}</textarea>
${d.buka ? `<div class="skema"><h3 style="margin-top:16px">Tanda isi yang ada dalam jawapan anda</h3>${s.skema.map((x, n) => `<label><input type="checkbox" data-skema="${i}" value="${n}" ${d.tanda?.[i]?.includes(n) ? 'checked' : ''}><span>${esc(x.isi)}</span>${x.bukti ? ms(x.bukti) : '<span class="kecil">Cadangan</span>'}</label>`).join('')}</div>` : ''}</div>`).join('')}
${d.buka ? '<p class="kecil">Satu isi dikira satu markah, sehingga had markah soalan. Ini panduan semakan sendiri, bukan skema rasmi. Isi bertanda “Cadangan” ialah contoh pendapat; minta guru menilai jawapan lain.</p>' : '<button class="utama" data-aksi="skema">Tunjuk skema</button>'}</section>`;
}

const senaraiPapar = () => `<section class="jalur sempit"><h1>Semakan soalan</h1><p>Halaman ini untuk guru atau penyemak. Bandingkan setiap jawapan dengan buku teks pada halaman yang ditunjukkan.</p>${pilihBab()}
${bab.soalan.map(q => `<details><summary>${esc(q.id.slice(6))}. ${esc(q.soalan)}</summary><div>${q.pernyataan ? `<ul class="rom">${q.pernyataan.map((p, i) => `<li><b>${ROM[i]}</b><span>${esc(p)}</span></li>`).join('')}</ul>` : ''}<p><b>Jawapan: ${esc(q.pilihan[q.jawapan])}</b><br>Pilihan lain: ${q.pilihan.filter((_, i) => i !== q.jawapan).map(esc).join('; ')}</p><p>${esc(q.huraian)}</p>${q.bukti.map(b => `<blockquote>“${esc(b.petikan)}” (hlm. ${b.ms})</blockquote>`).join('')}<p class="kecil">Subtopik ${q.sub}, aras ${q.aras}. ${STATUS[statusSoalan(q)]}${q.semakan ? `: ${esc(q.semakan.nama)}, ${esc(q.semakan.tarikh)}` : ''}.</p></div></details>`).join('')}</section>`;

const PAPARAN = { utama, nota, latih, kertas2, percubaan, senarai: senaraiPapar };
const laluan = () => PAPARAN[location.hash.slice(1)] ? location.hash.slice(1) : 'utama';

function lukis(fokus) {
  if (!sedia) return; // menu boleh ditekan sebelum data siap; lukis() dipanggil semula selepas dimuatkan
  clearInterval(jam);
  if (sesi?.jenis === 'percubaan' && Date.now() >= sesi.tamat) tamatPercubaan(true);
  const l = laluan();
  app.innerHTML = PAPARAN[l]();
  document.querySelectorAll('nav a').forEach(a => a.hash === '#' + l ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (l === 'percubaan' && sesi?.jenis === 'percubaan') jam = setInterval(() => {
    if (Date.now() >= sesi.tamat) return lukis('atas');
    const m = document.getElementById('masa');
    m.textContent = masa();
    m.classList.toggle('suntuk', sesi.tamat - Date.now() < 300000);
  }, 1000);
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
const tukarBab = id => { bab = cariBab(id); kertasId = null; storan.tulis('bab', id); };
const pergi = l => { if (laluan() === l) lukis('atas'); else location.hash = l; };
function ubahEsei(fn) {
  const e = { ...storan.baca('esei', {}) };
  const d = e[kertasId] = { teks: [], tanda: [], ...e[kertasId] };
  fn(d);
  storan.tulis('esei', e);
  return d;
}

const AKSI = {
  mula10: () => mulaLatih(kocok(bab.soalan).slice(0, 10)),
  lemah: b => mulaLatih(kocok(bab.soalan.filter(q => q.sub === b.dataset.sub)).slice(0, 10)),
  ulang: () => mulaLatih(perluUlang(kemajuan, bank)),
  bab: b => { tukarBab(b.dataset.id); lukis('atas'); },
  tugas: b => {
    const t = pelanHariIni().tugas[+b.dataset.i];
    if (t.bab) tukarBab(t.bab);
    if (t.jenis === 'nota') pergi('nota');
    else if (t.jenis === 'kertas2') { kertasId = t.id; pergi('kertas2'); }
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
  padamYa: () => { ['kemajuan', 'sesi', 'esei', 'percubaan', 'bab', 'pelan'].forEach(storan.padam); kemajuan = {}; sesi = hasil = latihTamat = null; paparAmaran = false; lukis('atas'); },
  bukaEsei: b => { kertasId = b.dataset.id; lukis('atas'); },
  tutupEsei: () => { kertasId = null; lukis('atas'); },
  skema: () => { ubahEsei(d => { d.buka = true; }); siapTugas(t => t.jenis === 'kertas2' && t.id === kertasId); lukis('.skema input'); },
};

app.addEventListener('click', e => { const b = e.target.closest('[data-aksi]'); if (b && !b.disabled) AKSI[b.dataset.aksi](b); });
app.addEventListener('submit', e => { e.preventDefault(); const { n, s } = tapis(); mulaLatih(kocok(s).slice(0, n)); });
app.addEventListener('input', e => { if (e.target.dataset.esei) ubahEsei(d => { d.teks[+e.target.dataset.esei] = e.target.value; }); });
app.addEventListener('change', e => {
  if (e.target.id === 'bab') { tukarBab(e.target.value); lukis('#bab'); return; }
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
  bab = cariBab(storan.baca('bab', '')) ?? semuaBab[0];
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
