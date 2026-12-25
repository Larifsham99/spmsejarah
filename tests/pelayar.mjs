// Ujian aliran penuh dalam pelayar sebenar. Guna: node tests/pelayar.mjs [folder tangkap layar]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const akar = new URL('../', import.meta.url), gambar = process.argv[2];
const JENIS = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml' };
const pelayan = createServer(async (q, r) => {
  const f = q.url === '/' ? 'index.html' : q.url.slice(1).split('?')[0];
  try { const d = await readFile(new URL(f, akar)); r.writeHead(200, { 'content-type': JENIS[f.split('.').pop()] }); r.end(d); } catch { r.writeHead(404); r.end(); }
}).listen(0);
const asas = `http://localhost:${pelayan.address().port}/`;
const bank = (await Promise.all(['t4-b01', 't4-b02', 't4-b03', 't4-b04', 't4-b05', 't4-b06', 't4-b07', 't4-b08', 't4-b09', 't4-b10', 't5-b01', 't5-b02', 't5-b03', 't5-b04', 't5-b05', 't5-b06', 't5-b07', 't5-b08', 't5-b09', 't5-b10'].map(async f => JSON.parse(await readFile(new URL(`data/${f}.json`, akar))).soalan))).flat();
const pelayar = await chromium.launch();
// Ujian lama bermula pada Bab 1; bab: null meniru pengguna baharu.
const buka = async ({ bab = 't4-b01', ...pilihan } = {}) => {
  const k = await pelayar.newContext({ viewport: { width: 390, height: 844 }, ...pilihan });
  if (!process.env.FON) await k.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
  if (bab) await k.addInitScript(b => { localStorage['spmsejarah:bab'] ??= JSON.stringify(b); }, bab);
  const p = await k.newPage();
  p.setDefaultTimeout(8000);
  p.ralat = [];
  p.on('pageerror', e => p.ralat.push(e.message));
  await p.goto(asas); await p.waitForSelector('h1');
  return p;
};
const foto = (p, n) => gambar && p.screenshot({ path: `${gambar}/${n}.png` });
const lebar = async (p, n) => assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${n} melimpah`);
const uji = async (nama, fn) => { await fn(); console.log('lulus:', nama); };
const jawab = async (p, betul) => {
  const s = await p.textContent('#soalan'), q = bank.find(x => x.soalan === s), t = q.pilihan[q.jawapan];
  const b = p.locator('.opsyen button'), n = await b.count();
  for (let i = 0; i < n; i++) if (((await b.nth(i).locator('span').first().textContent()) === t) === betul) { await b.nth(i).click(); return; }
};
try {
  await Promise.all([
    uji('latih tubi, ulang kaji dan sambung selepas muat semula', async () => {
      const p = await buka();
      await foto(p, 'utama');
      await p.click('#menu >> text=Latih tubi'); await p.click('text=Mula latih tubi');
      await jawab(p, false);
      await p.waitForSelector('.huraian'); await foto(p, 'latih');
      assert.match(await p.locator('.laluan').getAttribute('aria-label'), /maju 0 daripada 10/, 'jawapan salah tidak menggerakkan kapal');
      assert.ok(await p.locator('.opsyen .betul').count());
      await p.reload(); await p.waitForSelector('.huraian');
      await p.click('.pita a'); assert.match(await p.textContent('#pelan h1'), /belum selesai/); await foto(p, 'sambung');
      await p.click('text=Sambung latih tubi'); await p.waitForSelector('.huraian');
      for (let i = 1; i < 10; i++) { await p.click('#terus'); await jawab(p, true); }
      await p.click('#terus');
      assert.match(await p.textContent('h1'), /9 daripada 10/);
      await p.click('text=Ulang 1 soalan');
      await jawab(p, true); await p.click('#terus');
      assert.match(await p.textContent('.hero'), /Tiada soalan perlu diulang/);
      assert.equal(await p.locator('.laluan').getAttribute('aria-label'), 'Kapal maju 1 daripada 1 langkah');
      await p.click('#menu >> text=Utama'); await foto(p, 'utama2');
      assert.equal(await p.textContent('.kemajuan'), '10/44');
      await p.click('.pintas >> text=Sumber'); await p.click('text=Padam kemajuan saya'); await p.click('text=Padam semuanya');
      await p.click('.balik'); assert.equal(await p.textContent('.kemajuan'), '0/44');
      assert.deepEqual(p.ralat, []);
    }),
    uji('percubaan: hantar, kosong dikira salah', async () => {
      const p = await buka();
      await p.goto(asas + '#percubaan'); await p.click('text=Mula percubaan');
      assert.equal(await p.locator('.grid40 button').count(), 40);
      for (let i = 0; i < 3; i++) { await jawab(p, true); await p.click('text=Seterusnya'); }
      await foto(p, 'percubaan');
      await p.click('text=Hantar kertas');
      assert.match(await p.textContent('.amaran'), /37 soalan belum dijawab/);
      await p.click('text=Ya, hantar kertas');
      assert.equal(await p.textContent('.besar'), '3/40');
      assert.equal(await p.locator('details').count(), 37);
      await foto(p, 'keputusan');
      assert.deepEqual(p.ralat, []);
    }),
    uji('percubaan tamat masa walaupun tab ditutup', async () => {
      const p = await buka();
      await p.goto(asas + '#percubaan'); await p.click('text=Mula percubaan'); await jawab(p, true);
      await p.evaluate(() => { const s = JSON.parse(localStorage['spmsejarah:sesi']); s.tamat = Date.now() - 1; localStorage['spmsejarah:sesi'] = JSON.stringify(s); });
      await p.reload(); await p.waitForSelector('.besar');
      assert.equal(await p.textContent('.besar'), '1/40');
      assert.match(await p.textContent('.hero'), /Masa telah tamat/);
    }),
    uji('esei: draf kekal, skema mengira markah dengan had', async () => {
      const p = await buka();
      await p.goto(asas + '#kertas2'); await p.click('[data-id=t4b01-a1]');
      await p.fill('#esei-0', '<b>Kerajaan</b> & rakyat');
      await p.reload(); await p.click('[data-id=t4b01-a1]');
      assert.equal(await p.inputValue('#esei-0'), '<b>Kerajaan</b> & rakyat');
      await p.click('text=Tunjuk skema');
      for (let i = 0; i < 5; i++) await p.locator('[data-skema="0"]').nth(i).check();
      assert.equal(await p.textContent('#jumlah'), '3/10');
      await foto(p, 'kertas2');
      assert.deepEqual(p.ralat, []);
    }),
    uji('tukar bab dikekalkan dan mengubah nota, latihan serta Kertas 2', async () => {
      const p = await buka();
      await p.click('.pil'); await foto(p, 'semua-bab'); await p.click('.babs [data-id=t5-b02]');
      assert.match(await p.textContent('.kemajuan'), /\/40$/);
      assert.equal(await p.textContent('#pil-bab'), 'Tingkatan 5 Bab 2');
      await p.goto(asas + '#nota'); await p.waitForSelector('.nota');
      assert.equal(await p.textContent('h1'), 'Perlembagaan Persekutuan');
      await p.reload(); await p.waitForSelector('.nota');
      assert.equal(await p.inputValue('#bab'), 't5-b02');
      await p.goto(asas + '#latih'); await p.click('text=Pindaan 1963 dan 1965');
      assert.equal(await p.textContent('#kira'), '8 soalan');
      await p.click('text=Mula latih tubi'); await jawab(p, true);
      assert.match(await p.textContent('.huraian'), /Tingkatan 5 Bab 2/);
      await p.click('text=Tamatkan latihan'); await p.click('text=Pilih latihan lain');
      await p.click('text=Campur semua bab'); await p.locator('.pilih label', { hasText: /^Semua$/ }).last().click();
      assert.equal(await p.textContent('#kira'), `${bank.length} soalan`);
      await p.goto(asas + '#kertas2'); await p.waitForSelector('[data-id=t5b02-a1]');
      await foto(p, 'pilih-bab');
      assert.deepEqual(p.ralat, []);
    }),
    uji('pelan harian: nota, latihan dan struktur ditanda siap serta kekal', async () => {
      const p = await buka();
      const status = () => p.textContent('#pelan [role=status]');
      assert.equal(await status(), '0 daripada 3 siap');
      await p.click('#pelan li [data-i="0"]'); await p.click('text=Saya sudah baca nota ini'); await p.waitForSelector('#pelan');
      assert.equal(await status(), '1 daripada 3 siap');
      assert.match(await p.textContent('#pelan .tajuk'), /Latih tubi8 soalan/); await foto(p, 'tugas-kedua');
      await p.click('#pelan li [data-i="1"]'); await p.waitForSelector('.opsyen'); await jawab(p, true); await p.click('text=Tamatkan latihan');
      await p.click('#menu >> text=Utama'); await p.waitForSelector('#pelan');
      assert.equal(await status(), '1 daripada 3 siap', 'latihan separuh jalan tidak dikira siap');
      await p.click('#pelan li [data-i="1"]'); await p.waitForSelector('.opsyen');
      const n = +(await p.textContent('.pita .atas')).match(/\/(\d+)/)[1];
      await jawab(p, true); await p.click('text=Saya meneka, ulang esok');
      assert.match(await p.textContent('.seterusnya'), /akan diulang esok/);
      const teka = await p.evaluate(() => Object.values(JSON.parse(localStorage['spmsejarah:kemajuan'])).filter(k => k.ulang && !k.ulang.semak).length);
      assert.equal(teka, 1);
      await foto(p, 'latih-betul');
      await p.click('#terus');
      for (let i = 1; i < n; i++) { await jawab(p, true); await p.click('#terus'); }
      await p.click('#menu >> text=Utama'); await p.waitForSelector('#pelan');
      assert.equal(await status(), '2 daripada 3 siap');
      await foto(p, 'pelan'); if (gambar) await p.screenshot({ path: `${gambar}/penuh.png`, fullPage: true });
      await p.click('#pelan li [data-i="2"]'); await p.fill('#esei-0', 'x'); await p.click('text=Tunjuk skema');
      await p.reload(); await p.click('#menu >> text=Utama'); await p.waitForSelector('#pelan');
      assert.equal(await status(), '3 daripada 3 siap'); await foto(p, 'siap');
      assert.ok(await p.isVisible('text=Jawab 10 soalan lagi'));
      await p.evaluate(() => { const x = JSON.parse(localStorage['spmsejarah:pelan']); x.hari = '2000-01-01'; localStorage['spmsejarah:pelan'] = JSON.stringify(x); });
      await p.reload(); await p.waitForSelector('#pelan');
      assert.equal(await status(), '0 daripada 3 siap');
      assert.deepEqual(p.ralat, []);
    }),
    uji('halaman pintasan: bendera, soalan salah, kekuatan dan satu skrin', async () => {
      const p = await buka();
      assert.ok(await p.evaluate(() => document.documentElement.scrollHeight <= innerHeight), 'halaman utama muat satu skrin telefon');
      await p.click('.pintas >> text=20 bab');
      const lukisan = () => p.locator('.babs [data-id=t5-b10] svg').innerHTML();
      assert.equal(await p.locator('.babs button').count(), 20);
      const sebelum = await lukisan();
      await p.evaluate(([ids, x]) => { localStorage['spmsejarah:kemajuan'] = JSON.stringify({ ...Object.fromEntries(ids.map(id => [id, { betul: 1, salah: 0, akhir: true }])), [x]: { cubaan: 1, betul: 0, akhir: false, ulang: { kotak: 0, bila: 0 } } }); }, [bank.filter(q => q.id.startsWith('t5b10')).map(q => q.id), 't4b01-01']);
      await p.reload(); await p.waitForSelector('.babs');
      assert.ok((await lukisan()).length > sebelum.length + 100, 'bendera dipacak');
      await p.click('.balik'); assert.equal(await p.textContent('.pintas em'), '1');
      await p.click('.pintas >> text=Kekuatan'); assert.match(await p.textContent('.lemah'), /^1\.1.*0%/); await foto(p, 'kekuatan');
      await p.click('.balik'); await p.click('.pintas >> text=Ulang kaji'); await foto(p, 'salah');
      await p.click('text=Ulang 1 soalan'); await p.waitForSelector('.opsyen');
      assert.deepEqual(p.ralat, []);
    }),
    uji('pengguna baharu: kisah, tukar masa dan hari belajar', async () => {
      const p = await buka({ bab: null });
      assert.equal(await p.textContent('#pil-bab'), 'Tingkatan 4 Bab 4');
      assert.match(await p.textContent('#pelan .tajuk'), /Baca kisah/); await foto(p, 'baharu');
      assert.ok(await p.evaluate(() => document.documentElement.scrollHeight <= innerHeight), 'empat butang masa masih muat satu skrin');
      await p.click('[data-aksi=minit][data-n="5"]');
      assert.equal(await p.locator('#pelan li').count(), 2);
      await p.click('text=Mula tugas pertama'); await p.waitForSelector('.babak'); await foto(p, 'kisah');
      await p.click('text=Seterusnya'); await p.reload(); await p.waitForSelector('.babak');
      for (let i = 0; i < 3; i++) await p.click('text=Seterusnya');
      await foto(p, 'dilema'); await p.click('.opsyen button >> nth=1');
      assert.match(await p.textContent('#berlaku'), /Yang berlaku/); assert.ok(await p.isVisible('text=Siap, kembali ke pelan'), 'asal dari pelan diingati selepas muat semula'); await foto(p, 'berlaku');
      await p.goto(asas + '#utama'); await p.waitForSelector('#pelan');
      assert.equal(await p.textContent('#pelan [role=status]'), '1 daripada 2 siap');
      await p.click('text=Mula tugas kedua');
      for (let i = 0; i < 3; i++) { await jawab(p, true); await p.click('#terus'); }
      await p.goto(asas + '#utama'); await p.waitForSelector('.minggu');
      assert.match(await p.textContent('.minggu'), /1$/); await foto(p, 'siap5');
      await p.click('[data-aksi=minit][data-n="20"]');
      assert.equal(await p.locator('#pelan li:has-text("Siap")').count(), 2, 'tugas siap kekal');
      assert.ok(await p.isVisible('#pelan >> text=Objektif'));
      await p.reload(); await p.waitForSelector('#pelan'); assert.equal(await p.getAttribute('[data-n="20"]', 'aria-pressed'), 'true');
      await lebar(p, 'pelan bercampur'); await foto(p, 'campur');
      assert.deepEqual(p.ralat, []);
    }),
    uji('tangga esei: ingat, perenggan, esei penuh berjam', async () => {
      const p = await buka({ bab: 't4-b04' });
      await p.click('[data-aksi=minit][data-n="45"]'); await foto(p, 'pelan45');
      await p.click('#pelan li >> text=Esei'); await p.waitForSelector('.tangga'); await foto(p, 'tangga1');
      assert.ok(await p.isDisabled('.tangga [data-n="2"]')); assert.ok(await p.isEnabled('.tangga [data-n="3"]'));
      await p.click('[data-aksi=sembunyi]'); assert.equal(await p.locator('.isi').count(), 0);
      await p.click('[data-aksi=semakIngat]'); assert.ok(await p.isVisible('.amaran'));
      await p.fill('#ingat-0', '<i>telegram</i>'); await p.reload();
      await p.click('[data-id=t4b04-b1]'); assert.equal(await p.inputValue('#ingat-0'), '<i>telegram</i>');
      await p.click('[data-aksi=semakIngat]'); await p.locator('[data-tanda=ingat]').nth(2).check(); await foto(p, 'tangga1b');
      await p.click('text=Terus ke satu perenggan'); await p.click('text=Tukar isi'); await p.click('text=Lihat contoh perenggan');
      assert.match(await p.textContent('details'), /Hotel Station/);
      for (const i of [0, 1, 2]) await p.fill('#pg-' + i, 'x' + i);
      await foto(p, 'tangga2'); await p.click('[data-aksi=semakPerenggan]'); await p.locator('[data-tanda=pg]').first().check();
      await p.goto(asas + '#utama'); await p.waitForSelector('#pelan');
      assert.match(await p.locator('#pelan li', { hasText: 'Esei' }).textContent(), /Siap/, 'sasaran langkah 2 dicapai');
      await p.goto(asas + '#kertas2'); await p.click('text=Terus ke esei penuh'); await p.waitForSelector('#jam-esei');
      assert.match(await p.textContent('#jam-esei'), /\/ 30 min/); await foto(p, 'tangga3');
      const mula = await p.textContent('#jam-esei'); await p.waitForTimeout(2100); assert.notEqual(await p.textContent('#jam-esei'), mula);
      await p.fill('#esei-0', 'penuh'); await p.click('text=Tunjuk skema'); assert.equal(await p.locator('#jam-esei').count(), 0);
      assert.deepEqual(p.ralat, []);
    }),
    uji('data lama: draf esei dan pelan lama kekal; bab tanpa kisah menghala ke nota', async () => {
      const p = await buka();
      await p.evaluate(() => {
        localStorage['spmsejarah:esei'] = JSON.stringify({ 't4b01-b1': { teks: ['draf lama'], tanda: [] } });
        localStorage['spmsejarah:pelan'] = JSON.stringify({ hari: new Date().toLocaleDateString('sv'), tugas: [{ jenis: 'nota', bab: 't4-b01', minit: 5, siap: true }, { jenis: 'kertas2', bab: 't4-b01', id: 't4b01-a1', minit: 5, siap: false }] });
      });
      await p.reload(); await p.waitForSelector('#pelan'); assert.equal(await p.textContent('#pelan [role=status]'), '1 daripada 2 siap');
      await p.goto(asas + '#kertas2'); await p.click('[data-id=t4b01-b1]'); assert.equal(await p.inputValue('#esei-0'), 'draf lama');
      await p.goto(asas + '#kisah'); await p.click('a.btn >> text=Baca nota'); await p.waitForSelector('.nota');
      assert.deepEqual(p.ralat, []);
    }),
    uji('menu ditekan sebelum data siap dimuatkan', async () => {
      const p = await buka();
      await p.context().route(/data\/t4-b01/, async r => { await new Promise(t => setTimeout(t, 600)); await r.continue(); });
      await p.reload({ waitUntil: 'commit' }); await p.waitForSelector('.muat');
      await p.waitForTimeout(200); await p.click('#menu >> text=Nota');
      await p.waitForSelector('.nota');
      assert.deepEqual(p.ralat, []);
    }),
    uji('luar talian', async () => {
      const p = await buka();
      await p.evaluate(() => navigator.serviceWorker.ready); 
      await p.waitForFunction(() => navigator.serviceWorker.controller);
      await p.context().setOffline(true);
      await p.goto(asas + 'index.html'); await p.waitForSelector('#pelan');
    }),
    uji('storan rosak dan disekat', async () => {
      const p = await buka();
      await p.evaluate(() => { localStorage['spmsejarah:sesi'] = '{"soalan":[1]}'; localStorage['spmsejarah:kemajuan'] = 'x'; localStorage['spmsejarah:pelan'] = '{"hari":"' + new Date().toLocaleDateString('sv') + '","tugas":[{"jenis":"latih","bab":"tiada","ids":["x"]}]}'; });
      await p.reload(); await p.waitForSelector('#pelan');
      assert.deepEqual(p.ralat, []);
      const k = await pelayar.newContext(); const s = await k.newPage();
      await s.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('disekat'); } }));
      await s.goto(asas); await s.click('#menu >> text=Latih tubi'); await s.click('text=Mula latih tubi'); await jawab(s, true); await s.waitForSelector('.huraian');
    }),
    uji('tiada limpahan pada 360px dan mod gelap', async () => {
      const p = await buka({ viewport: { width: 360, height: 740 }, colorScheme: 'dark' });
      for (const l of ['utama', 'nota', 'kisah', 'latih', 'kertas2', 'percubaan', 'senarai', 'semua-bab', 'salah', 'kekuatan', 'sumber']) { await p.goto(asas + '#' + l); await p.waitForTimeout(80); await lebar(p, l); await foto(p, 'gelap-' + l); }
      const d = await buka({ viewport: { width: 1280, height: 860 } }); await lebar(d, 'desktop'); await foto(d, 'desktop');
      await d.goto(asas + '#nota'); await d.waitForTimeout(80); await foto(d, 'desktop-nota');
    }),
  ]);
} finally { await pelayar.close(); pelayan.close(); }
