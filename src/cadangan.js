// Cadangan dan laporan soalan. Disimpan dalam peranti dahulu, dibuang hanya selepas pelayan mengesahkan penerimaan.
// Isi alamat pelayan (server/README.md) di sini. Kosong = simpan sahaja, tiada apa-apa dihantar.
export const ALAMAT = ''; // contoh: 'https://spmsejarah-api.NAMA.workers.dev/api/cadangan'
export const JENIS = ['Soalan silap', 'Tak faham', 'Cadangan', 'Lain-lain'];
export const HAD = 1000;
const KUNCI = 'spmsejarah:cadangan';

export function kotak({ alamat = ALAMAT, simpanan, ambil = (...a) => fetch(...a) } = {}) {
  const baca = () => { try { const L = JSON.parse(simpanan.getItem(KUNCI) || '[]'); return Array.isArray(L) ? L : []; } catch { return []; } };
  const tulis = L => { try { simpanan.setItem(KUNCI, JSON.stringify(L)); return true; } catch { return false; } };
  let jalan = null;
  const kosongkan = async () => {
    for (const z of baca()) {
      try {
        // text/plain: permintaan ringkas, jadi pelayar tidak perlu semakan CORS awal. Badan tetap JSON.
        const r = await ambil(alamat, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(z), signal: AbortSignal.timeout(15000) });
        if (r.status === 400) continue; // satu mesej yang ditolak tidak menyekat yang lain
        if (!r.ok) return;
        tulis(baca().filter(x => x.id !== z.id));
      } catch { return; } // tiada internet: cuba lagi nanti
    }
  };
  const hantar = () => alamat ? jalan ||= kosongkan().finally(() => { jalan = null; }) : Promise.resolve();
  // Pulangkan 'sampai', 'simpan' atau 'gagal'.
  const tambah = async (jenis, mesej, soalan = null) => {
    const id = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const ada = () => baca().some(z => z.id === id);
    if (!tulis([...baca(), { id, masa: new Date().toISOString(), jenis, mesej: mesej.trim().slice(0, HAD), soalan }])) return 'gagal';
    await hantar();
    if (ada()) await hantar(); // pusingan pertama mungkin bermula sebelum mesej ini masuk
    return ada() ? 'simpan' : 'sampai';
  };
  return { baca, tambah, hantar };
}

// Maklumat soalan yang dilaporkan. q ialah soalan seperti yang dilihat murid, iaitu pilihannya mungkin sudah dikocok.
export function butirSoalan(q, dipilih) {
  if (!q.pilihan) return { rujuk: q.id, soalan: [q.tajuk, ...q.soalan.map((s, i) => `(${'abc'[i]}) ${s.teks}`)].join('\n'), pilihan: [], jawapan: '', dipilih: '' };
  return { rujuk: q.id, soalan: [q.soalan, ...(q.pernyataan ?? []).map((p, i) => `${['I', 'II', 'III', 'IV'][i]}. ${p}`)].join('\n'), pilihan: q.pilihan, jawapan: 'ABCD'[q.jawapan], dipilih: 'ABCD'[dipilih] ?? '' };
}

let peti;
const ambilPeti = () => { if (!peti) { let simpanan = null; try { simpanan = localStorage; } catch { /* disekat */ } peti = kotak({ simpanan }); } return peti; };
const KATA = { sampai: 'Mesej anda sudah sampai kepada kami.', simpan: 'Mesej anda disimpan dalam peranti ini dan akan dihantar kemudian.' };
let bil = 0;
// Pasang borang dalam elemen h. soalan: hasil butirSoalan, atau null.
export function borang(h, soalan = null) {
  const n = ++bil;
  h.innerHTML = `<form class="borang" novalidate><fieldset><legend>Jenis</legend><div class="pilih">${JENIS.map(j => `<label><input type="radio" name="jenis" value="${j}" ${j === (soalan ? JENIS[0] : JENIS[2]) ? 'checked' : ''}>${j}</label>`).join('')}</div></fieldset>
<label class="tek" for="mesej-${n}">${soalan ? 'Apakah yang tidak kena?' : 'Apakah yang anda ingin sampaikan?'}</label><textarea id="mesej-${n}" maxlength="${HAD}" aria-describedby="ralat-${n}"></textarea>
<p class="kecil">Jangan tulis nama, sekolah atau nombor telefon.${soalan ? ' Soalan ini disertakan sekali.' : ''}</p><p class="ralat" id="ralat-${n}" role="alert"></p><button class="utama">Hantar</button></form>`;
  const f = h.querySelector('form'), t = f.querySelector('textarea'), r = f.querySelector('.ralat'), b = f.querySelector('button');
  f.onsubmit = async e => {
    e.preventDefault(); e.stopPropagation(); // app.js mendengar borang latih tubi
    r.textContent = '';
    if (!t.value.trim()) { r.textContent = 'Tulis mesej dahulu.'; t.focus(); return; }
    b.disabled = true; b.textContent = 'Menghantar…';
    const k = await ambilPeti().tambah(new FormData(f).get('jenis'), t.value, soalan);
    if (k === 'gagal') { b.disabled = false; b.textContent = 'Hantar'; r.textContent = 'Mesej tidak dapat disimpan dalam pelayar ini. Tutup mod peribadi, kemudian cuba lagi.'; return; }
    h.innerHTML = `<div class="huraian" role="status" tabindex="-1"><h3 class="betul">Terima kasih</h3><p>${KATA[k]}</p></div>`;
    h.firstChild.focus({ preventScroll: true });
  };
}
export function mulaCadangan() { const h = () => ambilPeti().hantar(); h(); addEventListener('online', h); }
