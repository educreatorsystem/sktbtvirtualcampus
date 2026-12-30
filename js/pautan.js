/* PAUTAN SEKOLAH
   Sumber: https://linktr.ee/tiara2024

   Cara ubah:
   - senarai: t = tajuk, u = alamat, k = keterangan, i = ikon (nama ikon ada di bawah, dalam SKTBT_IKON)
   - tempat:  nama bilik atau id kawasan, diikuti pautan yang ditag di situ
   - tiang:   kedudukan papan QR. Kod QR dijana secara automatik daripada pautan "utama"
   Pautan dalaman sekolah tidak ditag di sini kerana peta ini boleh dibuka oleh sesiapa sahaja.
   Selepas mengubah fail ini, naikkan VERSI dalam sw.js. */
window.SKTBT_PAUTAN = {
  utama: 'linktree',
  senarai: {
    linktree:     { t: 'Semua pautan sekolah',      u: 'https://linktr.ee/tiara2024', k: 'Linktree rasmi SKTBT', i: 'rantai' },
    rasmi:        { t: 'Portal Rasmi',              u: 'https://tinyurl.com/portaljba1121', k: 'Sejarah, profil dan takwim sekolah', i: 'rumah' },
    pentadbiran:  { t: 'Portal Pentadbiran',        u: 'https://kottiara2025.my.canva.site/laman-utama-sktbt', k: 'Untuk kakitangan', i: 'fail' },
    kurikulum:    { t: 'Portal Kurikulum',          u: 'https://mylink.la/mykurikulumtiara', k: 'Untuk kakitangan', i: 'buku' },
    hem:          { t: 'Portal Hal Ehwal Murid',    u: 'https://mylink.la/hemsktbt', k: 'Unit HEM', i: 'orang' },
    koko:         { t: 'Portal Kokurikulum',        u: 'https://mylink.la/kokurikulumsktbt', k: 'Kelab, unit beruniform dan sukan', i: 'piala' },
    tempahan:     { t: 'Tempahan Bilik',            u: 'https://jba1121.my.canva.site/biliktiara', k: 'Semak kekosongan dan tempah bilik khas', i: 'kunci' },
    jadual:       { t: 'Jadual Waktu 2026',         u: 'https://drive.google.com/drive/folders/1IDbMbO3shWaP9_DiT0sWO1J9RS0ek3Xg?usp=sharing', k: 'Folder jadual waktu', i: 'kalendar' },
    delima:       { t: 'DELIMa KPM',                u: 'https://delima.moe-dl.edu.my', k: 'Portal pembelajaran digital rasmi', i: 'skrin' },
    sakura:       { t: 'S.A.K.U.R.A. Care Centre',  u: 'https://mylink.la/hemsktbt/default/6AEZqKgam7', k: 'Bimbingan dan kaunseling', i: 'hati' },
    jsafe:        { t: 'J-SAFE Action',             u: 'https://mylink.la/hemsktbt/default/gqYdqvvXm3', k: 'Sekolah selamat, perlu kod institusi', i: 'perisai' },
    lensa:        { t: 'Lensa Tiara',               u: 'https://mylink.la/hemsktbt/default/l5D2ZLwkD2', k: 'Laporan dan video program HEM', i: 'gambar' },
    youtube:      { t: 'YouTube TIMS TV',           u: 'https://youtube.com/channel/UCYE7VL6YggfcTeBAX72CJxg', k: 'Saluran video sekolah', i: 'main' },
    tiktok:       { t: 'TikTok Majestic Studio',    u: 'https://tiktok.com/@majesticstudio_sktbt', k: 'Video pendek sekolah', i: 'main' },
    facebook:     { t: 'Facebook SKTBT',            u: 'https://facebook.com/JBA1121', k: 'Berita dan gambar terkini', i: 'gambar' },
    telefon:      { t: 'Telefon pejabat',           u: 'tel:+6078615026', k: '07-861 5026', i: 'telefon' }
  },
  /* Tag mengikut nama bilik atau id kawasan. Pautan pertama dipaparkan pada label 3D. Pautan utama sentiasa ditambah di hujung. */
  tempat: {
    'Pejabat': ['rasmi', 'pentadbiran', 'telefon'], 'Ruang Foyer': ['rasmi', 'facebook'], 'Bilik Mesyuarat': ['tempahan', 'pentadbiran'],
    'Bilik ICT': ['delima', 'tempahan'], 'Bilik Abad ke-21': ['tempahan', 'delima'], 'Bilik Akses': ['tempahan'],
    'Bilik Kesihatan': ['hem', 'telefon'], 'Bilik Bimbingan dan Kaunseling': ['sakura', 'hem'],
    'Bilik Guru Wanita': ['kurikulum', 'pentadbiran', 'jadual'], 'Bilik Guru Lelaki': ['kurikulum', 'pentadbiran', 'jadual'], 'Bilik Guru Perempuan J-QAF': ['kurikulum', 'jadual'], 'Bilik Guru PPKI': ['kurikulum', 'hem'],
    'Bilik Pengawas dan Disiplin': ['jsafe', 'hem'], 'Bilik Koko': ['koko'], 'Stor Sukan': ['koko'], 'Bilik Muzik': ['tempahan', 'koko'],
    'Bilik Tayang Studio': ['youtube', 'tiktok', 'tempahan'], 'PSS': ['tempahan', 'youtube', 'delima'], 'Galeri': ['lensa', 'facebook'], 'Bilik Bahasa': ['tempahan', 'kurikulum'],
    'Bilik Pemulihan': ['kurikulum'], 'Bilik Peperiksaan': ['kurikulum'], 'Bilik Tahun 6': ['jadual', 'delima'], 'Bilik SPBT': ['hem'],
    'Dewan Muhammadi': ['tempahan', 'facebook'], 'Tiara Hall PPKI': ['tempahan', 'lensa'], 'Kelas PPKI': ['jadual', 'hem'], 'Bilik Darjah Prasekolah': ['facebook', 'delima'], 'Ruang Prasekolah': ['facebook'],
    'Bilik Sains 1': ['tempahan', 'kurikulum'], 'Bilik Sains 2': ['tempahan', 'kurikulum'], 'Bilik PSV': ['tempahan', 'lensa'], 'Bilik RBT': ['tempahan', 'delima'],
    'Kantin': ['hem'], 'Kafe': ['facebook'], 'Bilik Makan Guru': ['facebook'], 'Surau': ['hem', 'facebook'],
    padang: ['koko', 'tiktok'], gelanggang: ['koko', 'youtube'], dataran: ['facebook', 'rasmi'], laman: ['lensa', 'tiktok'], taman: ['facebook'],
    pondok: ['jsafe', 'telefon'], parkirstaf: ['rasmi', 'telefon'], parkirguru: ['kurikulum'], kuarters: ['telefon']
  },
  /* Tag untuk semua bilik daripada jenis yang sama, jika tiada dalam senarai di atas */
  jenis: { kelas: ['jadual', 'delima'] },
  /* Tag pada label bangunan apabila seluruh kampus dipaparkan */
  blok: { 'Blok kiri': 'jadual', 'Blok kanan': 'delima', 'Blok pejabat': 'rasmi', 'Dewan dan PSS': 'tempahan', 'Blok sains': 'kurikulum', 'Kantin dan surau': 'hem', 'PPKI dan prasekolah': 'lensa' },
  /* Pautan pada setiap hentian lawatan, mengikut turutan */
  lawatan: ['linktree', 'jsafe', 'rasmi', 'facebook', 'youtube', 'tempahan', 'hem', 'lensa', 'koko', 'koko'],
  /* Tiang QR pautan utama: [x, z, sudut darjah]. x ke kanan pelan, z ke bawah pelan, dalam meter dari tengah Dataran Intelek */
  tiang: [[-10.6, 107.2, 0], [12, 99.8, 90], [49.6, 51.6, 0], [-19.4, 46.6, 20], [29.9, 35.1, 180], [17.6, 31.6, 0], [12.2, -7, 225], [36, -2, 200], [31, -36, 30], [22.8, -42.2, 180], [-9, -46, 160], [-17.4, -80, 60]]
};

/* Ikon garisan 24 x 24, digunakan pada panel, label 3D dan peta 2D */
window.SKTBT_IKON = {
  rantai: 'M10 14a4 4 0 005.700 0l3-3a4 4 0 00-5.700-5.700l-1.200 1.200M14 10a4 4 0 00-5.700 0l-3 3a4 4 0 005.700 5.700l1.200-1.200', rumah: 'M4 11l8-6.500 8 6.500M6 10v9h12v-9M10 19v-5h4v5', fail: 'M6 3.500h8l4 4v13H6zM14 3.500v4h4M9 12h6M9 16h6',
  buku: 'M12 6.500C9.500 4.800 6.500 4.800 4 5.500v13c2.500-.7 5.500-.7 8 1 2.500-1.700 5.500-1.700 8-1v-13c-2.500-.7-5.500-.7-8 1zM12 6.500v13', orang: 'M9 11a3.200 3.200 0 100-6.400A3.200 3.200 0 009 11zM3 19.500c0-3.500 2.500-5.500 6-5.500s6 2 6 5.500M16 5a3 3 0 010 5.600M17 14.300c2.400.6 4 2.300 4 5.200',
  piala: 'M8 4h8v6a4 4 0 01-8 0zM8 6H4.500c0 3 1 4.500 3.800 5M16 6h3.500c0 3-1 4.500-3.800 5M12 14v3.500M8.500 20h7M10 17.500h4V20h-4z', kunci: 'M8 15.500a4 4 0 100-8 4 4 0 000 8zM12 11.500h8.500v3.500M17 11.500v2.500', kalendar: 'M4.500 6h15v13.500h-15zM4.500 10h15M8.500 3.500v4M15.500 3.500v4M8 13.500h2M14 13.500h2M8 16.500h2',
  skrin: 'M3.500 5h17v11h-17zM9 20h6M12 16v4', hati: 'M12 19.500C6 15.500 4 12.500 4 9.500a4 4 0 018-1.500 4 4 0 018 1.500c0 3-2 6-8 10z', perisai: 'M12 3.500l7 2.500v5.500c0 4.500-3 7.300-7 9-4-1.700-7-4.500-7-9V6zM9 11.800l2.200 2.200 4-4.200', gambar: 'M3.500 5h17v14h-17zM3.500 16l5-5 4.500 4.500 2.500-2.500 5 4.500M15.500 9.500h.1',
  main: 'M3.500 5.500h17v13h-17zM10 9v6l5-3z', telefon: 'M6.500 3.500l3.500.5 1 4-2 1.700c1 2.200 2.800 4 5 5l1.800-2 4 1 .5 3.500c-.2 1.900-1.800 3.200-3.700 3C9.700 19.500 4.500 14.300 3.700 7.200c-.2-1.900 1-3.500 2.800-3.700z',
  pin: 'M12 21c-4.500-5-6.500-8-6.500-11a6.500 6.500 0 0113 0c0 3-2 6-6.500 11zM12 12.500a2.500 2.500 0 100-5 2.500 2.500 0 000 5z', qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.500v2.500H14zM18 18h2v2h-2zM18 14h2M14 18.500V20'
};

/* Penjana kod QR ringkas (mod bait, pembetulan ralat M, versi 1 hingga 10). Pulangkan matriks boolean. */
window.SKQR = function (teks) {
  const B = [...new TextEncoder().encode(teks)], T = [0, [10, 1, 16], [16, 1, 28], [26, 1, 44], [18, 2, 32], [24, 2, 43], [16, 4, 27], [18, 4, 31], [22, 2, 38, 2, 39], [22, 3, 36, 2, 37], [26, 4, 43, 1, 44]], PJ = [0, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  const muat = v => T[v][1] * T[v][2] + (T[v][3] || 0) * (T[v][4] || 0); let v = 1; while (v <= 10 && B.length + (v > 9 ? 3 : 2) > muat(v)) v++; if (v > 10) return null;
  const bit = []; const tolak = (n, l) => { for (let i = l - 1; i >= 0; i--) bit.push(n >> i & 1); }; tolak(4, 4); tolak(B.length, v > 9 ? 16 : 8); B.forEach(b => tolak(b, 8)); const N = muat(v) * 8; tolak(0, Math.min(4, N - bit.length)); while (bit.length % 8) bit.push(0); const D = []; for (let i = 0; i < bit.length; i += 8) D.push(parseInt(bit.slice(i, i + 8).join(''), 2)); for (let p = 236; D.length < N / 8; p ^= 253) D.push(p);
  const E = [], G = []; for (let i = 0, x = 1; i < 255; i++) { E[i] = x; G[x] = i; x <<= 1; if (x > 255) x ^= 285; } const kali = (a, b) => a && b ? E[(G[a] + G[b]) % 255] : 0; const n = T[v][0]; let g = [1]; for (let i = 0; i < n; i++) { const h = Array(g.length + 1).fill(0); g.forEach((c, k) => { h[k] ^= c; h[k + 1] ^= kali(c, E[i]); }); g = h; }
  const bl = [], ec = []; let o = 0; for (let q = 1; q < T[v].length; q += 2) for (let i = 0; i < T[v][q]; i++) { const d = D.slice(o, o += T[v][q + 1]), r = d.concat(Array(n).fill(0)); for (let k = 0; k < d.length; k++) { const c = r[k]; if (c) g.forEach((z, w) => r[k + w] ^= kali(z, c)); } bl.push(d); ec.push(r.slice(d.length)); }
  const S = []; for (let i = 0; i < Math.max(...bl.map(b => b.length)); i++) bl.forEach(b => i < b.length && S.push(b[i])); for (let i = 0; i < n; i++) ec.forEach(b => S.push(b[i]));
  const W = 17 + 4 * v, M = Array.from({ length: W }, () => Array(W).fill(null)), set = (r, c, b) => { if (r >= 0 && c >= 0 && r < W && c < W) M[r][c] = !!b; };
  [[0, 0], [0, W - 7], [W - 7, 0]].forEach(([r, c]) => { for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) set(r + i, c + j, i >= 0 && i < 7 && j >= 0 && j < 7 && (i === 0 || i === 6 || j === 0 || j === 6 || (i > 1 && i < 5 && j > 1 && j < 5))); });
  PJ[v].forEach(r => PJ[v].forEach(c => { if (M[r][c] !== null) return; for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) set(r + i, c + j, Math.max(Math.abs(i), Math.abs(j)) !== 1); })); for (let i = 8; i < W - 8; i++) { if (M[6][i] === null) M[6][i] = i % 2 === 0; if (M[i][6] === null) M[i][6] = i % 2 === 0; }
  if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >> 11) * 7973; const b = v << 12 | r; for (let i = 0; i < 18; i++) { set(Math.floor(i / 3), W - 11 + i % 3, b >> i & 1); set(W - 11 + i % 3, Math.floor(i / 3), b >> i & 1); } }
  const fmt = (Q, m) => { let r = m; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >> 9) * 1335; const b = (m << 10 | r) ^ 21522, q = i => b >> i & 1; for (let i = 0; i < 6; i++) Q[i][8] = !!q(i); Q[7][8] = !!q(6); Q[8][8] = !!q(7); Q[8][7] = !!q(8); for (let i = 9; i < 15; i++) Q[8][14 - i] = !!q(i); for (let i = 0; i < 8; i++) Q[8][W - 1 - i] = !!q(i); for (let i = 8; i < 15; i++) Q[W - 15 + i][8] = !!q(i); Q[W - 8][8] = true; };
  fmt(M, 0); const tetap = M.map(r => r.map(c => c !== null)), sb = S.flatMap(b => Array.from({ length: 8 }, (_, i) => b >> 7 - i & 1)); let k = 0; for (let c = W - 1; c > 0; c -= 2) { if (c === 6) c--; for (let i = 0; i < W; i++) { const r = (c + 1 & 2) === 0 ? i : W - 1 - i, R = Math.floor((W - 1 - (c < 6 ? c + 1 : c)) / 2) % 2 ? i : W - 1 - i; for (let j = 0; j < 2; j++) if (!tetap[R][c - j]) M[R][c - j] = !!(sb[k++] || 0); } }
  const F = [(r, c) => (r + c) % 2, r => r % 2, (r, c) => c % 3, (r, c) => (r + c) % 3, (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2, (r, c) => r * c % 2 + r * c % 3, (r, c) => (r * c % 2 + r * c % 3) % 2, (r, c) => ((r + c) % 2 + r * c % 3) % 2];
  let best = null, bs = 1e9; F.forEach((f, m) => { const Q = M.map((r, i) => r.map((c, j) => tetap[i][j] ? c : c !== !f(i, j))); fmt(Q, m); let s = 0, hit = 0; const baris = L => { let run = 1; for (let i = 1; i <= W; i++) { if (i < W && L[i] === L[i - 1]) run++; else { if (run > 4) s += run - 2; run = 1; } } const t = L.map(b => b ? 1 : 0).join(''); for (const p of ['10111010000', '00001011101']) { let q = -1; while ((q = t.indexOf(p, q + 1)) > -1) s += 40; } }; for (let i = 0; i < W; i++) { baris(Q[i]); baris(Q.map(r => r[i])); for (let j = 0; j < W; j++) { if (Q[i][j]) hit++; if (i && j && Q[i][j] === Q[i - 1][j] && Q[i][j] === Q[i][j - 1] && Q[i][j] === Q[i - 1][j - 1]) s += 3; } } s += Math.floor(Math.abs(hit / W / W * 20 - 10)) * 10; if (s < bs) { bs = s; best = Q; } });
  return best;
};
