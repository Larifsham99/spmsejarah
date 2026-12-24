// Simpan dalam pelayar. Jika storan rosak, penuh atau disekat, guna ingatan sementara.
const AWALAN = 'spmsejarah:';

export function bukaStoran(ambil = () => globalThis.localStorage) {
  let ls = null;
  const ingatan = new Map();
  try { ls = ambil() ?? null; } catch { /* disekat */ }
  return {
    baca(kunci, lalai) {
      if (ingatan.has(kunci)) return ingatan.get(kunci);
      try {
        const v = JSON.parse(ls.getItem(AWALAN + kunci));
        return v === null || (lalai !== null && typeof v !== typeof lalai) ? lalai : v;
      } catch { return lalai; }
    },
    tulis(kunci, nilai) {
      ingatan.set(kunci, nilai);
      try { ls.setItem(AWALAN + kunci, JSON.stringify(nilai)); return true; } catch { return false; }
    },
    padam(kunci) {
      ingatan.delete(kunci);
      try { ls.removeItem(AWALAN + kunci); } catch { /* tiada storan */ }
    },
  };
}
