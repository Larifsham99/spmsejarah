// Ilustrasi asal bagi setiap bab, dilukis dalam ruang 100×100 dan dipotong menjadi bulatan.
// Subjek setiap gambar dan halaman buku teksnya ada dalam "ilustrasi" pada data bab.
const D = '#2a1215', G = '#f6be00', C = '#fff4c9', R = '#b91c36', T = '#1f7a6a', B = '#16336b', P = '#ffffff';
const kotak = (x, y, w, h, f, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" rx="${r}"/>`;
const bulat = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const bentuk = (d, f) => `<path d="${d}" fill="${f}"/>`;
const garis = (d, s, w = 2) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ulang = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const latar = f => kotak(0, 0, 100, 100, f);
const bintang = (x, y, n, luar, dalam, f) => bentuk('M' + Array.from({ length: n * 2 }, (_, i) => {
  const r = i % 2 ? dalam : luar, a = Math.PI * i / n - Math.PI / 2;
  return `${(x + r * Math.cos(a)).toFixed(2)} ${(y + r * Math.sin(a)).toFixed(2)}`;
}).join('L') + 'Z', f);

const LUKIS = {
  // Istana kayu bertingkat dengan tiang
  't4-b01': () => latar(T) + bulat(50, 34, 25, G) + kotak(0, 80, 100, 20, D)
    + bentuk('M29 38L36 22H64L71 38Z', D) + garis('M36 22V15M64 22V15', D, 2) + kotak(32, 38, 36, 6, '#c98d4b') + bentuk('M6 62L20 43H80L94 62Z', D)
    + kotak(12, 62, 76, 12, '#8c5a3c') + ulang(10, i => i === 4 || i === 5 ? '' : kotak(15 + i * 7.3, 64.5, 4, 6, G))
    + [24, 76].map(x => bentuk(`M${x - 12} 63L${x} 43L${x + 12} 63Z`, R) + bentuk(`M${x - 6} 61L${x} 51L${x + 6} 61Z`, G) + garis(`M${x} 43V37`, D, 2)).join('')
    + bentuk('M34 63L50 32L66 63Z', R) + bentuk('M41 61L50 44L59 61Z', G) + garis('M50 32V25', D, 1.8) + kotak(44, 62, 12, 12, D)
    + kotak(10, 73, 80, 3, D) + ulang(11, i => kotak(12 + i * 7.4, 75, 2.4, 7, D)) + bentuk('M44 74H56L61 88H39Z', C) + garis('M43 78H57M41.5 82.5H58.5', D, 1.4),
  // Akhbar dan pena
  't4-b02': () => latar(R) + `<g transform="rotate(-9 50 50)">${kotak(27, 18, 54, 66, D, 2)}${kotak(22, 14, 54, 66, C, 2)}${kotak(28, 20, 42, 9, D)}${kotak(28, 33, 19, 18, T)}${bulat(37.5, 40, 4, C)}${bentuk('M30 51Q37.5 40 45 51Z', C)}${ulang(5, i => kotak(51, 33 + i * 4.2, 19, 2, D))}${ulang(5, i => kotak(28, 56 + i * 4.2, i === 4 ? 12 : 19, 2, D) + kotak(51, 56 + i * 4.2, 19, 2, D))}</g>`
    + `<g transform="rotate(38 72 66)">${kotak(68, 30, 8, 34, G)}${bentuk('M68 64H76L72 77Z', D)}${kotak(68, 27, 8, 5, D)}</g>`,
  // Kapal perang dan bot mendarat di pantai sebelum subuh
  't4-b03': () => latar(D) + bulat(72, 24, 8, C) + kotak(0, 47, 100, 53, T)
    + bentuk('M16 39H70L64 49H22Z', C) + bentuk('M30 39V32H37V25H46V32H53V39Z', C) + kotak(40, 18, 2, 8, C) + garis('M54 36H64M29 36H20', C, 2)
    + ulang(3, i => garis(`M${8 + i * 30} ${55 + (i % 2) * 3}q5 -3 10 0t10 0`, C, 1.3))
    + ulang(2, i => `<g transform="translate(${15 + i * 36} ${59 + i * 5})">${bentuk('M0 5H31L27 14H5Z', D)}${ulang(4, k => bulat(7 + k * 5.6, 2.5, 2.5, D))}</g>`)
    + bentuk('M0 88Q30 75 60 83T100 80V100H0Z', G) + garis('M0 85Q30 72 60 80T100 77', C, 1.6),
  // Songkok berlilit kain putih
  't4-b04': () => latar(R) + kotak(0, 72, 100, 28, T) + `<ellipse cx="50" cy="76" rx="37" ry="8" fill="${D}" opacity=".45"/>`
    + bentuk('M74 58Q86 63 82 84L73 80Q76 70 68 64Z', C) + bentuk('M73 59Q79 70 71 89L63 83Q69 72 66 63Z', P)
    + bentuk('M17 72Q15 38 27 28Q50 20 73 28Q85 38 83 72Q50 84 17 72Z', D) + `<ellipse cx="50" cy="29" rx="23" ry="5" fill="#4a272c"/>`
    + bentuk('M16.6 56Q50 68 83.4 56L83.4 71Q50 83 16.6 71Z', P) + garis('M20 63Q50 74 76 64', '#d9cba6', 1.4) + bentuk('M66 60Q75 55 80 60Q79 69 70 71Q64 67 66 60Z', C),
  // Perjanjian yang ditandatangani dan dimeterai
  't4-b05': () => latar(T) + kotak(0, 70, 100, 30, D) + `<g transform="rotate(-6 50 50)">${kotak(23, 13, 52, 68, C, 2)}${kotak(33, 20, 32, 4, D)}${ulang(5, i => kotak(30, 30 + i * 5, i === 4 ? 24 : 38, 1.8, D))}${garis('M30 66q3 -8 5 -1t5 -2t5 1t6 -2', B, 1.8)}${kotak(30, 70, 22, 1, D)}${bentuk('M59 66L56 84L62 80L68 84L66 66Z', R)}${bulat(62, 64, 7.5, R)}${bintang(62, 64, 5, 4.5, 2, G)}</g>`
    + `<g transform="rotate(52 68 50)">${kotak(65, 20, 6, 36, G, 3)}${bentuk('M65 55H71L68 64Z', C)}</g>`,
  // Kampung Baru berpagar kawat berduri
  't4-b06': () => latar(G) + bentuk('M0 46Q16 30 32 43Q50 26 70 42Q86 32 100 44V70H0Z', T) + kotak(0, 63, 100, 37, '#d99a4e')
    + [14, 41].map(x => kotak(x + 3, 55, 21, 14, C) + bentuk(`M${x} 56L${x + 13.5} 44L${x + 27} 56Z`, D) + kotak(x + 11, 60, 5, 9, D)).join('')
    + kotak(76, 27, 14, 11, D) + bentuk('M73 28L83 18L93 28Z', R) + garis('M78 38L75 72M88 38L91 72M77 50L90 62M89 50L76 62', D, 2) + kotak(79, 30, 8, 4, G)
    + ulang(4, i => kotak(10 + i * 26, 68, 3, 28, D)) + ulang(3, i => garis(`M0 ${74 + i * 7}H100`, D, 1.3) + ulang(12, k => garis(`M${3 + k * 8.6} ${72 + i * 7}l3 4m0 -4l-3 4`, D, 1.1))),
  // Meja rundingan dilihat dari atas
  't4-b07': () => latar(R) + ulang(6, i => `<g transform="rotate(${i * 60} 50 50)">${kotak(39, 9, 22, 13, [C, G, T][i % 3], 6.5)}${bulat(50, 17, 6, D)}</g>`)
    + bulat(50, 50, 25, D) + bulat(50, 50, 22, G) + ulang(6, i => `<g transform="rotate(${i * 60} 50 50)">${kotak(46, 31, 8, 9, C)}${garis('M48 34H52M48 37H52', D, .9)}</g>`) + bulat(50, 50, 4, D),
  // Peti undi
  't4-b08': () => latar(T) + kotak(0, 79, 100, 21, D) + `<g transform="rotate(7 52 28)">${kotak(37, 10, 30, 40, C)}${ulang(3, i => kotak(41, 15 + i * 8, 14, 2, D) + kotak(58, 13.5 + i * 8, 5, 5, D) + kotak(59, 14.5 + i * 8, 3, 3, C))}${garis('M59 24.5L62 27M62 24.5L59 27', R, 1.4)}</g>`
    + bentuk('M20 46L28 38H72L80 46Z', G) + kotak(33, 41, 35, 3, D) + kotak(20, 46, 60, 38, R) + kotak(20, 46, 60, 3, D) + kotak(45, 45, 10, 12, G, 1.5) + bulat(50, 50, 1.6, D) + bentuk('M49 50H51L52 55H48Z', D) + kotak(29, 64, 42, 12, C) + garis('M35 70H65', D, 2.4),
  // Draf perlembagaan dan neraca
  't4-b09': () => latar(B) + bentuk('M50 76Q32 65 9 71V89Q32 85 50 94Q68 85 91 89V71Q68 65 50 76Z', C) + garis('M50 76V94', D, 2) + ulang(2, i => garis(`M18 ${75 + i * 5}Q32 ${73 + i * 5} 43 ${78 + i * 5}M82 ${75 + i * 5}Q68 ${73 + i * 5} 57 ${78 + i * 5}`, D, 1.3))
    + kotak(48.4, 19, 3.2, 49, G) + bulat(50, 16, 4, G) + garis('M22 27Q36 22 50 26Q64 22 78 27', G, 3) + garis('M22 27L12 48M22 27L32 48M78 27L68 48M78 27L88 48', G, 1.3) + bentuk('M10 48H34Q32 58 22 58Q12 58 10 48Z', G) + bentuk('M66 48H90Q88 58 78 58Q68 58 66 48Z', G) + bentuk('M38 71Q50 61 62 71Z', G),
  // Menara jam pada tepat 12:00 tengah malam
  't4-b10': () => latar(D) + [[16, 24], [27, 40], [80, 18], [87, 38], [70, 34], [31, 14], [12, 52]].map(([x, y]) => bulat(x, y, 1.1, C)).join('')
    + kotak(0, 63, 100, 25, R) + kotak(0, 61, 100, 3, C) + kotak(0, 88, 100, 12, T) + ulang(9, i => i > 2 && i < 6 ? '' : bentuk(`M${2 + i * 11} 86V73a4 4 0 0 1 8 0V86Z`, C) + bentuk(`M${3.5 + i * 11} 86V74a2.5 2.5 0 0 1 5 0V86Z`, D))
    + [27, 73].map(x => kotak(x - 5, 49, 10, 39, C) + bentuk(`M${x - 6} 49Q${x - 8} 40 ${x} 33Q${x + 8} 40 ${x + 6} 49Z`, G)).join('')
    + kotak(38, 29, 24, 59, R) + kotak(36, 28, 28, 3, C) + kotak(36, 53, 28, 3, C) + bentuk('M39 28Q34 19 50 11Q66 19 61 28Z', G) + kotak(49.2, 6, 1.6, 7, G)
    + bulat(50, 42, 9, C) + ulang(12, i => `<rect x="49.6" y="34.4" width=".8" height="2" fill="${D}" transform="rotate(${i * 30} 50 42)"/>`) + garis('M50 42V36M50 42V38', D, 1.5) + bentuk('M43 88V69a7 7 0 0 1 14 0V88Z', D),
  // Jalur Gemilang: 14 jalur, bintang pecah 14
  't5-b01': () => latar(T) + `<g transform="translate(15 30) scale(.9)">${ulang(14, i => kotak(0, i * 3, 78, 3.05, i % 2 ? P : '#cc0001'))}${kotak(0, 0, 39, 24, '#010066')}${bentuk('M20.5 4.4A8.6 8.6 0 1 0 20.5 19.6A7.4 7.4 0 1 1 20.5 4.4Z', '#ffcc00')}${bintang(24.5, 12, 14, 7, 3.7, '#ffcc00')}</g>` + kotak(11.5, 20, 3.5, 80, D) + bulat(13.2, 19, 3, G),
  // Istana Kehakiman
  't5-b02': () => latar(G) + bulat(50, 40, 34, C) + kotak(0, 79, 100, 21, T) + bentuk('M33 45Q30 29 50 18Q70 29 67 45Z', T) + kotak(49, 9, 2, 11, D) + kotak(32, 44, 36, 5, D) + kotak(35, 49, 30, 8, C) + ulang(5, i => kotak(37 + i * 5.6, 50, 3, 7, D))
    + [14, 86].map(x => bentuk(`M${x - 8} 52Q${x - 9} 44 ${x} 38Q${x + 9} 44 ${x + 8} 52Z`, T) + kotak(x - 9, 51, 18, 28, C)).join('') + kotak(20, 56, 60, 23, C) + kotak(5, 55, 90, 3, D) + ulang(9, i => i === 4 ? '' : bentuk(`M${8 + i * 9.8} 79V66a2.8 2.8 0 0 1 5.6 0V79Z`, D)) + bentuk('M40 79V66a10 10 0 0 1 20 0V79Z', R) + garis('M50 57V79', C, 1.3) + kotak(0, 78, 100, 3, D),
  // Bangunan Parlimen
  't5-b03': () => latar(R) + kotak(0, 79, 100, 21, T) + kotak(54, 14, 28, 65, C) + kotak(52, 12, 32, 4, D) + ulang(11, r => ulang(4, k => bentuk(`M${56 + k * 6.3} ${19 + r * 5.3}h5l-2.5 3.7Z`, D)))
    + kotak(8, 61, 48, 18, C) + kotak(6, 58, 52, 4, D) + ulang(7, i => bentuk(`M${9 + i * 6.6} 58L${12.3 + i * 6.6} 42L${15.6 + i * 6.6} 58Z`, G)) + ulang(7, i => kotak(10.5 + i * 6.6, 65, 3.4, 14, D)) + kotak(0, 78, 100, 2, D),
  // Jambatan Seri Wawasan
  't5-b04': () => latar(G) + bulat(26, 30, 11, R) + kotak(0, 67, 100, 33, T) + ulang(9, i => garis(`M58 14L${4 + i * 5.7} 62`, C, 1.3)) + ulang(5, i => garis(`M58 14L${75 + i * 5} 62`, C, 1.3)) + bentuk('M56 8L62 10L73 67H65Z', D) + kotak(0, 61, 100, 6, D) + kotak(64, 67, 11, 12, D)
    + ulang(4, i => garis(`M${6 + i * 24} ${77 + (i % 2) * 7}q4 -2.5 8 0t8 0`, C, 1.5)),
  // Stadium Merdeka
  't5-b05': () => latar(T) + [17, 38, 62, 83].map((x, i) => { const y = i % 3 ? 14 : 22; return kotak(x - 1, y, 2, 42, D) + kotak(x - 7, y - 3, 14, 9, D, 1) + ulang(6, k => bulat(x - 4.4 + (k % 3) * 4.4, y - .6 + (k > 2 ? 4 : 0), 1.4, G)); }).join('')
    + `<ellipse cx="50" cy="66" rx="47" ry="23" fill="${D}"/><ellipse cx="50" cy="63" rx="45" ry="20" fill="${C}"/><ellipse cx="50" cy="63.5" rx="39" ry="16.5" fill="none" stroke="${R}" stroke-width="3" stroke-dasharray="2 1.6"/><ellipse cx="50" cy="64" rx="33" ry="13" fill="none" stroke="${D}" stroke-width="3" stroke-dasharray="2 1.6"/><ellipse cx="50" cy="64.5" rx="28" ry="10" fill="${R}"/><ellipse cx="50" cy="64.5" rx="22" ry="7" fill="${T}"/>`
    + kotak(45, 62, 10, 4, G) + kotak(0, 90, 100, 10, D),
  // Jambatan kereta api yang diletupkan
  't5-b06': () => latar(R) + bulat(76, 26, 11, G) + bentuk('M0 54Q18 40 34 54V100H0ZM68 52Q84 40 100 50V100H68Z', T) + kotak(0, 85, 100, 15, D)
    + `<g>${kotak(0, 47, 39, 5, D)}${garis('M2 47L12 34L22 47L32 34M12 34H32L38 47', D, 2.4)}${kotak(26, 52, 7, 34, C)}${kotak(63, 47, 37, 5, D)}${garis('M64 47L72 34H100M72 34L82 47L92 34L100 45', D, 2.4)}${kotak(68, 52, 7, 34, C)}</g>`
    + `<g transform="rotate(38 39 50)">${kotak(39, 47, 14, 4, D)}</g><g transform="rotate(-42 63 50)">${kotak(49, 47, 14, 4, D)}</g>` + bintang(51, 68, 9, 15, 7, G) + bintang(51, 68, 9, 8, 4, C) + [[44, 40], [56, 36], [50, 46]].map(([x, y]) => `<rect x="${x}" y="${y}" width="4" height="4" fill="${D}" transform="rotate(30 ${x} ${y})"/>`).join(''),
  // Raket, bulu tangkis dan piala
  't5-b07': () => latar(G) + kotak(0, 80, 100, 20, D) + `<g transform="rotate(-32 30 44)"><ellipse cx="30" cy="32" rx="14" ry="18" fill="${C}" stroke="${R}" stroke-width="3.4"/>${ulang(5, i => garis(`M${21 + i * 4.5} ${19 + Math.abs(i - 2) * 1.8}V${45 - Math.abs(i - 2) * 1.8}`, D, .7))}${ulang(6, i => garis(`M${18 + Math.abs(i - 2.5)} ${21 + i * 4.4}H${42 - Math.abs(i - 2.5)}`, D, .7))}${kotak(28.6, 51, 2.8, 17, D)}${kotak(27.4, 67, 5.2, 17, R, 2)}</g>`
    + bentuk('M46 32H80Q80 57 63 60Q46 57 46 32Z', T) + garis('M47 37Q37 36 40 44Q43 50 50 51M79 37Q89 36 86 44Q83 50 76 51', T, 3) + kotak(44, 29, 38, 4, D, 1) + kotak(60, 59, 6, 9, T) + kotak(53, 67, 20, 5, T) + kotak(49, 71, 28, 10, D) + bintang(63, 43, 5, 7, 3, G)
    + `<g transform="translate(70 18) rotate(28) scale(.9)">${bentuk('M-7 -9H7L3 4H-3Z', P)}${garis('M-3.5 -9L-1.5 4M0 -9V4M3.5 -9L1.5 4', D, .8)}${bentuk('M-3.6 4H3.6Q3.6 9 0 9Q-3.6 9 -3.6 4Z', R)}</g>`,
  // Ladang kelapa sawit
  't5-b08': () => {
    const pokok = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${bentuk('M-4 0L-5 42H5L4 0Z', D)}${ulang(5, i => garis(`M-4 ${8 + i * 7}L4 ${12 + i * 7}`, '#8c5a3c', 1.6))}${[-80, -52, -24, 0, 24, 52, 80].map(a => `<g transform="rotate(${a})">${bentuk('M0 2Q-7 -14 0 -31Q7 -14 0 2Z', Math.abs(a) % 48 ? T : '#125547')}</g>`).join('')}${ulang(5, i => bulat(-6 + i * 3, i % 2 ? 5 : 2, 2.7, R))}</g>`;
    return latar(C) + bulat(50, 40, 24, G) + kotak(0, 70, 100, 30, '#8c5a3c') + bentuk('M40 70H60L82 100H18Z', G) + pokok(15, 44, .72) + pokok(85, 44, .72) + pokok(50, 40, 1.12);
  },
  // Topi keledar biru pasukan pengaman
  't5-b09': () => latar(G) + bentuk('M20 100Q21 79 40 76H60Q79 79 80 100Z', T) + kotak(41, 64, 18, 16, '#8c5a3c') + bentuk('M31 47H69V57Q66 74 50 75Q34 74 31 57Z', '#a56f4d') + bentuk('M23 50Q22 20 50 19Q78 20 77 50Q50 42 23 50Z', '#4b9cd3') + bentuk('M21 50Q50 40 79 50L78 54Q50 45 22 54Z', '#2c6f9f') + garis('M32 52L38 70Q50 79 62 70L68 52', D, 1.8)
    + bulat(42, 57, 1.9, D) + bulat(58, 57, 1.9, D) + garis('M45 66Q50 68 55 66', D, 1.6),
  // Ekspedisi Antartika
  't5-b10': () => latar(B) + bulat(76, 24, 8, G) + bentuk('M0 58L16 34L25 43L39 20L52 41L61 32L82 58Z', P) + bentuk('M39 20L52 41L61 32L82 58H48L41 43L45 37Z', '#a9d3e6') + kotak(0, 57, 100, 43, T) + bentuk('M0 72Q28 64 58 70T100 67V100H0Z', P)
    + `<g transform="translate(32 0)">${bentuk('M-9 82V67Q-9 52 0 52Q9 52 9 67V82Z', R)}${bulat(0, 50, 7.5, R)}${bulat(0, 51, 4.8, '#a56f4d')}${kotak(-4.6, 48.4, 9.2, 3.4, D, 1.5)}${kotak(-8, 81, 6.5, 8, D)}${kotak(1.5, 81, 6.5, 8, D)}${garis('M8 64L16 70', R, 5)}${garis('M17 57V89', D, 1.6)}</g>`
    + [[66, 74, 1], [80, 71, .8]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">${bentuk('M-7 13Q-9 -9 0 -10Q9 -9 7 13Z', D)}${bentuk('M-4 13Q-5 -1 0 -2Q5 -1 4 13Z', P)}${bentuk('M-1.5 -5H1.5L0 -2Z', G)}${kotak(-5, 12, 4, 2, G)}${kotak(1, 12, 4, 2, G)}</g>`).join(''),
};

let bil = 0;
export const BAB_BERGAMBAR = Object.keys(LUKIS);
// Bulatan bergambar, sedia dimasukkan ke dalam <svg viewBox="0 0 100 100">. skala 1 memenuhi ruang.
export function medal(id, skala = 1) {
  const k = `medal${++bil}`, a = 50 * (1 - skala);
  return `<g transform="translate(${a} ${a}) scale(${skala})"><clipPath id="${k}"><circle cx="50" cy="50" r="46"/></clipPath><circle cx="50" cy="50" r="50" fill="${D}"/><circle cx="50" cy="50" r="48" fill="${G}"/><g clip-path="url(#${k})">${LUKIS[id]?.() ?? latar(D)}</g></g>`;
}

// Peta pelayaran: pulau ialah bab, kapal ialah murid. Ini gambaran, bukan peta geografi sebenar.
const DAKWAT = '#2b2413', PASIR = '#f0cf86', MERAH = '#e4472b', DALAM = '#0c3f47', KRIM = '#fff6dd';
const BENTUK = ['M-52 6C-56 -26 -34 -50 -8 -47C14 -58 44 -42 50 -14C60 12 42 42 16 44C-8 56 -46 40 -52 6Z', 'M-46 16C-60 -8 -44 -42 -16 -46C8 -58 38 -44 46 -20C62 -4 50 34 24 44C-2 56 -34 44 -46 16Z'];
const BENDERA = `<path d="M30 -30V-66" stroke="${DAKWAT}" stroke-width="3"/><path d="M30 -66L54 -58L30 -49Z" fill="${MERAH}" stroke="${DAKWAT}" stroke-width="1.5"/>`;
// Pulau dalam ruang -70..70. siap menambah bendera.
export const pulau = (id, i = 0, siap = false) => {
  const b = BENTUK[i % 2];
  return `<path d="${b}" fill="none" stroke="#2d8088" stroke-width="26"/><path d="${b}" fill="none" stroke="#5aa5a4" stroke-width="12"/><path d="${b}" fill="${PASIR}" stroke="${DAKWAT}" stroke-width="2"/><g transform="translate(-37 -38) scale(.74)">${medal(id)}</g>${siap ? BENDERA : ''}`;
};
export const kapal = `<path d="M-40 14q10 7 20 0t20 0t20 0t20 0" fill="none" stroke="#9fd0cb" stroke-width="2.5"/><path d="M-34 -6C-28 12 -14 13 4 13C22 13 32 6 38 -12L26 -5H-24Z" fill="#7a3a1c" stroke="${DAKWAT}" stroke-width="1.5"/><path d="M-10 -5V-58M14 -5V-46" stroke="${DAKWAT}" stroke-width="2.4"/><path d="M-11 -56C4 -44 6 -26 0 -10L-30 -12C-20 -26 -14 -40 -11 -56Z" fill="${KRIM}" stroke="${DAKWAT}" stroke-width="1.5"/><path d="M14 -45C26 -36 28 -22 23 -10L4 -10C10 -20 13 -32 14 -45Z" fill="${MERAH}" stroke="${DAKWAT}" stroke-width="1.5"/><path d="M-10 -58l14 -5l-14 -5Z" fill="${MERAH}"/>`;
const jejak = d => `<path d="${d}" fill="none" stroke="${KRIM}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>`;
const ombak = t => t.map(([x, y]) => `<path d="M${x} ${y}q5 -6 10 0q5 -6 10 0" fill="none" stroke="#5aa5a4" stroke-width="1.6"/>`).join('');
const angin = (x, y) => ulang(24, i => `<path d="M${x} ${y}L${(x + 900 * Math.cos(i * Math.PI / 12)).toFixed(0)} ${(y + 900 * Math.sin(i * Math.PI / 12)).toFixed(0)}" stroke="#2f7b82" stroke-width=".8"/>`);
const kompas = (x, y, r) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="none" stroke="${PASIR}" stroke-width="1.4"/><circle r="${r * .8}" fill="none" stroke="${PASIR}" stroke-width=".8"/>${ulang(8, i => { const q = r * (i % 2 ? .62 : .98), k = r * .16; return `<g transform="rotate(${i * 45})"><path d="M0 ${-q}L${k} ${-k}L0 0Z" fill="${i ? PASIR : MERAH}"/><path d="M0 ${-q}L${-k} ${-k}L0 0Z" fill="${DALAM}" stroke="${PASIR}" stroke-width=".7"/></g>`; })}</g>`;
// Gambar kad halaman utama: kapal di laut waktu matahari rendah.
export const lautKad = `<defs><linearGradient id="langit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b6570"/><stop offset="1" stop-color="#f0b562"/></linearGradient><linearGradient id="air" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d8088"/><stop offset="1" stop-color="${DALAM}"/></linearGradient></defs>${kotak(0, 0, 358, 150, 'url(#langit)')}${bulat(252, 82, 30, '#ffe3a1')}${bentuk('M0 92Q34 62 66 74Q92 52 124 78Q146 84 160 92ZM300 92Q322 76 358 80V92Z', '#2a6f70')}${bentuk('M0 92Q20 74 46 84Q78 78 104 92Z', '#15525a')}${kotak(0, 91, 358, 59, 'url(#air)')}${garis('M226 98h52M234 105h36M242 112h22', '#ffe3a1', 2.5)}<g transform="translate(182 97) scale(1.12)">${kapal}</g>${ombak([[30, 122], [290, 124], [96, 134]])}`;
export const kompasKad = kompas(0, 0, 64).replaceAll(DALAM, '#8c2410').replaceAll(MERAH, '#ffffff');
// Laluan satu sesi: kapal maju mengikut bilangan jawapan betul. maju: baru sahaja bergerak satu langkah.
export function pelayaran(betul, jumlah, idA, idB, maju) {
  const titik = t => [100 + 190 * t, 78 + 80 * t * (1 - t)], [x, y] = titik(betul / jumlah), [x0, y0] = titik(Math.max(0, betul - 1) / jumlah);
  const pelampung = jumlah > 20 ? jejak('M100 78Q195 118 290 78') : ulang(jumlah + 1, i => { const [a, b] = titik(i / jumlah); return `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="3" fill="${i <= betul ? KRIM : 'none'}" stroke="${KRIM}" stroke-width="1.4"/>`; });
  return `${angin(195, -30)}${ombak([[120, 34], [236, 30], [180, 126], [20, 132], [340, 134]])}<g transform="translate(40 72) scale(.6)">${pulau(idA)}</g><g transform="translate(350 72) scale(.6)">${pulau(idB, 1, betul === jumlah)}</g>${pelampung}<g transform="translate(${x.toFixed(1)} ${(y - 8).toFixed(1)}) scale(.72)"><g${maju ? ` class="belayar" style="--x:${((x0 - x) / .72).toFixed(1)}px;--y:${((y0 - y) / .72).toFixed(1)}px"` : ''}>${kapal}</g></g>`;
}
// Ikon garisan 24×24; warnanya ikut teks.
const IKON = {
  utama: 'M4 11L12 4l8 7v9h-5v-6H9v6H4z', nota: 'M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14', latih: 'M4 6h2M4 12h2M4 18h2M10 6h10M10 12h10M10 18h10',
  kertas2: 'M4 20l1-5L16 4l4 4L9 19zM13 7l4 4', percubaan: 'M12 8v5l3 2M9 2h6M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', bab: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  salah: 'M4 12a8 8 0 1 0 3-6.2M4 4v5h5', kekuatan: 'M5 20v-7M12 20V4M19 20v-11', sumber: 'M6 3h9l4 4v14H6zM9 12h7M9 16h5',
  siap: 'M5 12l5 5 9-10', hafal: 'M4 8c0-4 16-4 16 0s-16 4-16 0zM4 8v8c0 4 16 4 16 0V8M8 11v7M16 11v7', tutup: 'M6 6l12 12M18 6L6 18', balik: 'M15 5l-7 7 7 7', kanan: 'M9 5l7 7-7 7', bawah: 'M6 9l6 6 6-6',
};
export const ikon = n => `<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="${IKON[n]}"/></svg>`;
