# Latih Tubi Sejarah SPM: pelan pelaksanaan

> **For agentic workers:** use superpowers:executing-plans. Execution: native, in session.

**Goal:** Aplikasi latih tubi Sejarah SPM dengan Bab 1 Tingkatan 4 yang lengkap dan boleh dijejak ke sumber.
**Architecture:** Logik tulen dalam `src/enjin.js`, storan dalam `src/storan.js`, paparan dalam `src/app.js`; kandungan dalam `data/*.json`.
**Tech Stack:** HTML, CSS, modul ES, `node --test`, Playwright untuk semakan paparan.
**Spec:** `docs/superpowers/specs/2026-12-24-latih-tubi-sejarah-design.md`

## Global Constraints
- Kertas 1: 40 soalan, 60 minit, aras rendah:sederhana:tinggi 5:3:2 (20/12/8).
- Kertas 2: Bahagian A 4 soalan × 10 markah; Bahagian B 3 daripada 5 soalan × 20 markah; 150 minit.
- "Disahkan guru" hanya jika `semakan.nama` dan `semakan.tarikh` diisi.

## Review Focus
- Storan rosak atau disekat: aplikasi tetap berjalan dengan kemajuan kosong.
- Tab ditutup semasa percubaan: masa dikira daripada waktu tamat, bukan pembilang.
- Soalan tidak dijawab dalam percubaan: dikira salah.
- Soalan yang telah dibuang masih ada dalam kemajuan: diabaikan.
- Bank tidak cukup soalan: percubaan memberi ralat jelas, bukan kertas pendek.

## Tasks
- [x] 1. Enjin dan storan (`tests/enjin.test.mjs`): `kocok`, `sediaSoalan`, `statusSoalan`, `pilihPercubaan`, `kiraMarkah`, `catatJawapan`, `perluUlang`, `pencapaian`, `bukaStoran`.
- [x] 2. Penyemak kandungan `tools/semak.mjs` (`tests/semak.test.mjs`): struktur, id unik, bukti pada halaman.
- [x] 3. Kandungan Bab 1: nota, 44 soalan objektif, 2 struktur, 2 esei.
- [x] 4. Paparan, luar talian, dan ujian pelayar `tests/pelayar.mjs`.
