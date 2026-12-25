// Ikon garisan 24×24; warnanya ikut teks.
const IKON = {
  utama: 'M4 11L12 4l8 7v9h-5v-6H9v6H4z', nota: 'M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14', latih: 'M4 6h2M4 12h2M4 18h2M10 6h10M10 12h10M10 18h10',
  kertas2: 'M4 20l1-5L16 4l4 4L9 19zM13 7l4 4', percubaan: 'M12 8v5l3 2M9 2h6M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', bab: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  salah: 'M4 12a8 8 0 1 0 3-6.2M4 4v5h5', kekuatan: 'M5 20v-7M12 20V4M19 20v-11', sumber: 'M6 3h9l4 4v14H6zM9 12h7M9 16h5',
  siap: 'M5 12l5 5 9-10', maju: 'M5 12h14M13 6l6 6-6 6', tutup: 'M6 6l12 12M18 6L6 18', balik: 'M15 5l-7 7 7 7', kanan: 'M9 5l7 7-7 7', bawah: 'M6 9l6 6 6-6',
};
export const ikon = n => `<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="${IKON[n]}"/></svg>`;
