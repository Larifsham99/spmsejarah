# Kisah, tangga esei dan pelan ikut masa: pelan pelaksanaan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Execution: native, in session.

**Goal:** Pelajar dewasa yang belum minat Sejarah mendapat kisah pendek, tangga esei dan pelan 5/20/45 minit.
**Architecture:** Peraturan dalam `src/enjin.js` (tulen), paparan dalam `src/app.js`, kandungan dalam `data/t4-b04.json`, semakan dalam `tools/semak.mjs`.
**Tech Stack:** HTML, CSS, modul ES, `node --test`, Playwright.
**Spec:** `docs/superpowers/specs/2026-12-25-kisah-dan-tangga-esei-design.md`

## Global Constraints

- Tiada pustaka atau langkah bina; berfungsi luar talian; `CACHE` dinaikkan.
- Setiap babak, penutup dan contoh perenggan ada bukti halaman yang ditemui dalam buku teks. Tiada butiran direka.
- Data pelayar lama kekal berfungsi. "Padam kemajuan" memadam semua kunci baharu.
- Tiada streak; hari tertinggal tidak disebut.

## Keputusan pembina

- Pengguna baharu bermula pada bab pertama yang ada kisah (Tingkatan 4 Bab 4). Tanpa ini, percubaan kisah tidak akan ditemui.
- Struktur dan tangga berselang mengikut bilangan yang sudah dibuat, bukan tarikh, supaya hari tertinggal tidak merosakkan giliran.
- Hari 45 minit: jika esei belum sampai langkah 2, sasarannya langkah 2 (15 minit), dengan hingga 10 ulangan dan 15 soalan; selepas itu esei penuh (30 minit), dengan 5 dan 8.
- Lebih 15 ulangan: satu tugas ulangan (bilangan ulangan + bilangan latih), tiada tugas latih.

## Review Focus

- Pelan lama dalam pelayar tanpa medan baharu: masih dipaparkan.
- Draf esei Bahagian B lama: dibuka terus pada esei penuh, teks kekal.
- Menukar minit selepas sebahagian tugas siap: yang siap kekal.
- Muat semula di tengah kisah atau langkah esei: tiada ralat, teks kekal.
- Bab tanpa kisah: `#kisah` tidak rosak dan menghala ke nota.

## Task 1: Peraturan ulangan dan pelan

**Files:** `src/enjin.js`, `tests/enjin.test.mjs`

**Produces:**
- `catatJawapan`: betul pada cubaan pertama → `ulang: { kotak: 3, semak: true, bila: kini + 14 hari }`.
- `perluUlang`: rekod `semak` di belakang rekod salah/teka.
- `langkahEsei(d) → 0..3` (bilangan langkah siap; `d.buka` = 3).
- `binaPelan(kemajuan, semuaBab, babPilihan, esei = {}, kini, { minit = 20, kisah = {} } = {})`; jenis tugas: `kisah {bab, sub}`, `pantas {ids}`, `ulang`, `nota`, `latih`, `kertas2`, `esei {bab, id, hingga}`.
- `kunciKisah(bab, sub) → 'bab/sub'`; `tukarPelan(lama, baru)` mengekalkan tugas siap; `hariMingguIni(senarai, kini: Date) → n` (minggu bermula Isnin).

- [ ] Ujian gagal bagi setiap peraturan di atas, kemudian pelaksanaan, `npm test` lulus, commit.

## Task 2: Kisah dan contoh perenggan Bab 4

**Files:** `data/t4-b04.json`, `tools/semak.mjs`, `tests/semak.test.mjs`

**Produces:** `nota[].kisah = { tajuk, babak: [{teks, bukti}] (2–4), dilema: { soalan, pilihan (2–3) }, berlaku: [{teks, bukti}] }`; `kertas2[].contoh = { isi: indeks skema bahagian (a), teks: [isi, huraian, contoh], bukti }`.

- [ ] Ujian: babak tanpa bukti, dilema satu pilihan dan indeks contoh luar julat ditolak; petikan kisah disemak. Pelaksanaan, kandungan, `npm run semak -- --t4 <pdf>` tanpa masalah bagi t4-b04, commit.

## Task 3: Paparan

**Files:** `src/app.js`, `src/gambar.js`, `gaya.css`, `sw.js`, `tests/pelayar.mjs`

- [ ] Halaman `#kisah`, butang kisah dalam Nota dan label "Ada kisah" dalam senarai bab.
- [ ] Tangga tiga langkah bagi Bahagian B; jam pada esei penuh; draf lama terus ke langkah 3.
- [ ] Butang 5/20/45, hari belajar minggu ini, "Ulang kaji".
- [ ] Ujian pelayar bagi kisah, tangga, tukar minit dan setiap perkara dalam Review Focus. Halaman utama masih muat satu skrin 390×844, tiada limpahan pada 360px. Semak tangkap layar, commit.

## Task 4: Dokumen

- [ ] README: kisah, tangga, pelan, bentuk data. Kemas kini spec dengan keputusan pembina. Commit dan tolak.
