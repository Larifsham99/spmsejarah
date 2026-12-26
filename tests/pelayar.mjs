// Ujian aliran penuh dalam pelayar sebenar. Guna: node tests/pelayar.mjs [folder tangkap layar]
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const akar = new URL('../', import.meta.url), gambar = process.argv[2];
const JENIS = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png' };
const pelayan = createServer(async (q, r) => {
  const f = q.url === '/' ? 'index.html' : q.url.slice(1).split('?')[0];
  try { const d = await readFile(new URL(f, akar)); r.writeHead(200, { 'content-type': JENIS[f.split('.').pop()] }); r.end(d); } catch { r.writeHead(404); r.end(); }
}).listen(0);
const asas = `http://localhost:${pelayan.address().port}/`;
const bank = (await Promise.all(['t4-b01', 't4-b02', 't4-b03', 't4-b04', 't4-b05', 't4-b06', 't4-b07', 't4-b08', 't4-b09', 't4-b10', 't5-b01', 't5-b02', 't5-b03', 't5-b04', 't5-b05', 't5-b06', 't5-b07', 't5-b08', 't5-b09', 't5-b10'].map(async f => JSON.parse(await readFile(new URL(`data/${f}.json`, akar))).soalan))).flat();
const pelayar = await chromium.launch();
const buka = async (pilihan = {}) => {
  const k = await pelayar.newContext({ viewport: { width: 390, height: 844 }, ...pilihan });
  if (!process.env.FON) await k.route(/fonts\.(googleapis|gstatic)/, r => r.abort());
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
      assert.equal(await p.locator('.garis').getAttribute('aria-label'), 'Soalan 1 daripada 10');
      assert.ok(await p.evaluate(() => document.querySelector('.laut').naturalWidth > 0), 'gambar kapal dimuatkan');
      assert.ok(await p.locator('.opsyen .betul').count());
      await p.reload(); await p.waitForSelector('.huraian');
      await p.click('.pita a'); assert.match(await p.textContent('#pelan h1'), /belum selesai/); await foto(p, 'sambung');
      await p.click('text=Sambung latih tubi'); await p.waitForSelector('.huraian');
      for (let i = 1; i < 10; i++) { await p.click('#terus'); await jawab(p, true); }
      await p.click('#terus');
      assert.match(await p.textContent('h1'), /9 daripada 10/); await foto(p, 'tamat');
      assert.equal(await p.getAttribute('text=Hantar kata-kata anda', 'href'), '#maklum-balas');
      await p.click('text=Ulang 1 soalan salah');
      await jawab(p, true); await p.click('#terus');
      assert.match(await p.textContent('.hero'), /Tiada soalan perlu diulang/);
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
      assert.match(await p.textContent('#pelan .tajuk'), /Latih tubi10 minit/); await foto(p, 'tugas-kedua');
      await p.click('#pelan li [data-i="1"]'); await p.waitForSelector('.opsyen'); await jawab(p, true); await p.click('text=Tamatkan latihan');
      await p.click('#menu >> text=Utama'); await p.waitForSelector('#pelan');
      assert.equal(await status(), '1 daripada 3 siap', 'latihan separuh jalan tidak dikira siap');
      await p.click('#pelan li [data-i="1"]'); await p.waitForSelector('.opsyen');
      const n = +(await p.textContent('.pita .atas')).match(/\/(\d+)/)[1];
      await jawab(p, true); await p.click('text=Saya meneka, ulang esok');
      assert.match(await p.textContent('.seterusnya'), /akan diulang esok/);
      const teka = await p.evaluate(() => Object.values(JSON.parse(localStorage['spmsejarah:kemajuan'])).filter(k => k.ulang).length);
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
    uji('halaman pintasan: bab siap, soalan salah, kekuatan dan satu skrin', async () => {
      const p = await buka();
      assert.ok(await p.evaluate(() => document.documentElement.scrollHeight <= innerHeight), 'halaman utama muat satu skrin telefon');
      await p.click('.pintas >> text=20 bab');
      const statusBab = () => p.locator('.babs [data-id=t5-b10] > .kecil').textContent();
      assert.equal(await p.locator('.babs button').count(), 20);
      assert.equal(await statusBab(), 'Belum cuba');
      await p.evaluate(([ids, x]) => { localStorage['spmsejarah:kemajuan'] = JSON.stringify({ ...Object.fromEntries(ids.map(id => [id, { betul: 1, salah: 0, akhir: true }])), [x]: { cubaan: 1, betul: 0, akhir: false, ulang: { kotak: 0, bila: 0 } } }); }, [bank.filter(q => q.id.startsWith('t5b10')).map(q => q.id), 't4b01-01']);
      await p.reload(); await p.waitForSelector('.babs');
      assert.equal(await statusBab(), 'Siap');
      await p.click('.balik'); assert.equal(await p.textContent('.pintas em'), '1');
      await p.click('.pintas >> text=Kekuatan'); assert.match(await p.textContent('.lemah'), /^1\.1.*0%/); await foto(p, 'kekuatan');
      await p.click('.balik'); await p.click('.pintas >> text=Soalan salah'); await foto(p, 'salah');
      await p.click('text=Ulang 1 soalan salah'); await p.waitForSelector('.opsyen');
      assert.deepEqual(p.ralat, []);
    }),
    uji('hafal: rentak, tarikh, kuiz, kisah dan bengkel', async () => {
      const p = await buka({ viewport: { width: 360, height: 740 } });
      await p.click('.pintas >> text=Hafal'); await p.waitForSelector('#lirik'); await foto(p, 'hafal-rentak');
      await p.click('text=Main rentak'); await p.waitForSelector('#lirik .kini');
      assert.equal(await p.locator('#lirik .kini').count(), 1);
      await p.click('text=Berhenti'); assert.equal(await p.locator('#lirik .kini').count(), 0);
      await p.click('text=Main rentak'); await p.click('.tab >> text=Tarikh');
      await p.click('text=Sorok tarikh'); assert.equal(await p.locator('.tarikh .bila').count(), 0);
      await p.locator('.tarikh button').first().click(); assert.equal(await p.locator('.tarikh .bila').count(), 1); await foto(p, 'hafal-tarikh');
      const hafal = JSON.parse(await readFile(new URL('data/hafal.json', akar))), n = hafal['t4-b01'].tarikh.length;
      const jawabTarikh = async betul => {
        const s = await p.textContent('#tanya'), t = hafal['t4-b01'].tarikh.find(x => x.peristiwa === s).bila, y = /^(\d{1,2} |Abad)/.test(t) ? t : t.match(/\d{4}/)[0];
        const b = p.locator('.dwi button'), teks = await b.allTextContents();
        await b.nth(teks.findIndex(x => (x === y) === betul)).click();
      };
      await jawabTarikh(false); assert.match(await p.textContent('.huraian'), /Belum/); await foto(p, 'hafal-kuiz'); await p.click('#lagi');
      for (let i = 0; i < n; i++) { await jawabTarikh(true); await p.click('#lagi'); }
      assert.match(await p.textContent('#kuiz'), /Semua tarikh dikuasai/);
      await p.click('text=Semua 20 bab'); assert.match(await p.textContent('#kuiz'), new RegExp(`0 daripada ${Object.values(hafal).reduce((a, d) => a + d.tarikh.length, 0)}`));
      await p.click('.tab >> text=Jawab'); await p.fill('#bengkel', '<b>isi</b>'); await foto(p, 'hafal-jawab');
      await p.reload(); await p.waitForSelector('#bengkel'); assert.equal(await p.inputValue('#bengkel'), '<b>isi</b>');
      await p.click('text=Buka isi jawapan'); await p.locator('[data-isi]').first().check(); assert.match(await p.textContent('#kira-isi'), /^1 daripada/);
      // Setiap bab, setiap tab: tiada limpahan atau nilai hilang.
      for (const id of Object.keys(hafal)) {
        await p.selectOption('#bab', id);
        for (const t of ['rentak', 'tarikh', 'kisah', 'ayat', 'jawab']) {
          await p.click(`.tab [data-v=${t}]`); await lebar(p, `${id} ${t}`);
          assert.doesNotMatch(await p.textContent('#app'), /undefined|\bNaN\b|\[object/, `${id} ${t}`);
          assert.deepEqual(await p.evaluate(() => [...document.querySelectorAll('.hafal button, .hafal li > b, .hafal li > span')].filter(e => e.clientWidth && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent)), [], `${id} ${t}`);
          if (id === 't5-b05' && gambar) await p.screenshot({ path: `${gambar}/hafal-${t}.png`, fullPage: true });
        }
      }
      await p.goto(asas + '#sumber'); await p.click('text=Padam kemajuan saya'); await p.click('text=Padam semuanya');
      await p.goto(asas + '#hafal'); await p.click('.tab >> text=Jawab'); assert.equal(await p.inputValue('#bengkel'), '');
      assert.deepEqual(p.ralat, []);
      const d = await buka({ viewport: { width: 1280, height: 860 } }); await d.goto(asas + '#hafal'); await d.waitForSelector('#lirik'); await foto(d, 'hafal-desktop');
    }),
    uji('maklum balas dan lapor soalan membuka WhatsApp', async () => {
      const p = await buka(), k = p.context();
      await k.route(/wa\.me/, r => r.fulfill({ contentType: 'text/html', body: 'ok' }));
      await p.click('text=Beritahu kami'); await p.waitForSelector('#mesej');
      assert.ok(await p.isChecked('[value=pujian]')); assert.match(await p.inputValue('#mesej'), /terbaik/); await foto(p, 'pujian');
      await p.click('text=Cadangan'); assert.equal(await p.inputValue('#mesej'), '');
      await p.click('text=Hantar melalui WhatsApp');
      assert.equal(await p.textContent('#maklum-status'), 'Tulis mesej anda dahulu.'); assert.equal(k.pages().length, 1);
      await p.click('text=Masalah aplikasi'); assert.match(await p.getAttribute('#mesej', 'placeholder'), /rentak/);
      await p.click('.pilih >> text=Pujian'); assert.match(await p.inputValue('#mesej'), /terbaik/); await p.fill('#mesej', '<b>Butang</b> & bunyi'); await p.click('text=Masalah aplikasi'); await foto(p, 'maklum');
      const klik = async s => { const [t] = await Promise.all([k.waitForEvent('page'), p.click(s)]); await t.waitForURL(/wa\.me/); const u = new URL(t.url()); await t.close(); assert.equal(u.pathname, '/60107708277'); return u.searchParams.get('text'); };
      assert.equal(await p.inputValue('#mesej'), '<b>Butang</b> & bunyi', 'ayat murid tidak dibuang');
      assert.match(await klik('text=Hantar melalui WhatsApp'), /\*Masalah aplikasi\*\n<b>Butang<\/b> & bunyi/);
      await p.click('.balik'); await p.click('text=Beritahu kami'); assert.equal(await p.inputValue('#mesej'), '<b>Butang</b> & bunyi', 'draf kekal');
      await p.click('#menu >> text=Latih tubi'); await p.click('text=Mula latih tubi'); await jawab(p, true);
      const s = await p.textContent('#soalan'); await foto(p, 'lapor');
      assert.ok((await klik('text=Lapor soalan ini')).includes(s));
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
      for (const l of ['utama', 'nota', 'latih', 'kertas2', 'percubaan', 'senarai', 'semua-bab', 'salah', 'kekuatan', 'sumber', 'maklum-balas', 'hafal']) { await p.goto(asas + '#' + l); await p.waitForTimeout(80); await lebar(p, l); await foto(p, 'gelap-' + l); }
      const d = await buka({ viewport: { width: 1280, height: 860 } }); await lebar(d, 'desktop'); await foto(d, 'desktop');
      await d.goto(asas + '#nota'); await d.waitForTimeout(80); await foto(d, 'desktop-nota');
    }),
  ]);
} finally { await pelayar.close(); pelayan.close(); }
