/* Pembina geometri kampus daripada data.js */
(function () {
  'use strict';
  const S = window.SKTBT, { FH, FB } = S;
  const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const rr = (a, b) => a + (b - a) * rnd();

  /* warna daripada foto fasad sebenar */
  const GY = .1; /* semua lapisan tanah sama tinggi, dilukis mengikut turutan */
  const C = { krim: '#EFD9B4', krim2: '#E9CDA4', kuning: '#EFC964', pic: '#E3BB98', putih: '#F1ECE0', kelabu: '#5D6975', firus: '#23A9B7', biru: '#2467B0', merah: '#C2202E', bata: '#A83A32',
    bumbung: '#57352B', bumbung2: '#623C30', terakota: '#9C4632', atapmerah: '#B23424', kaca: '#7FA7BD', kayu: '#7A4326', pintu: '#2F6FA6', konkrit: '#B4AFA4', besi: '#8B8F96', emas: '#E8B93E', hijau: '#7FA35A' };

  class Bina {
    constructor() { this.v = []; this.i = this.utama = []; this.dalam = []; this.n = 0; this.f = { ox: 0, oz: 0, ang: 0 }; this.set(0, 0, 0); this.anim(0, .01, 0, 0); this.setF(null); }
    setF(f) { this.f = f || { ox: 0, oz: 0, ang: 0 }; this.c = Math.cos(this.f.ang); this.s = Math.sin(this.f.ang); }
    set(lv, ex, room) { this.lv = lv; this.ex = ex; this.room = room || 0; }
    anim(t0, dur, mode, base) { this.t0 = t0; this.dur = dur; this.mode = mode; this.base = base; }
    wp(x, z) { let X = this.f.ox + x * this.c + z * this.s, Z = this.f.oz - x * this.s + z * this.c; if (this.bend) { const k = Math.min(1, Math.max(0, (Z + 28) / 12)); Z += 1.25 * Math.max(0, Math.cos(Math.PI * (X - 1.15) / 30)) * k * k * (3 - 2 * k); } return [X, Z]; }
    vert(x, y, z, nx, ny, nz, col, mat, u, v, extra) { const [X, Z] = this.wp(x, z); this.v.push(X, y, Z, nx * this.c + nz * this.s, ny, -nx * this.s + nz * this.c, col[0], col[1], col[2], mat, u, v, this.t0, this.dur, extra === undefined ? this.base : extra, this.mode, this.lv, this.ex, this.room, 0); return this.n++; }
    quad(a, b, c, d, col, mat = 0, uv, ex) {
      if (typeof col === 'string') col = hex(col);
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      const p = [a, b, c, d], q = p.map((k, i) => this.vert(k[0], k[1], k[2], nx, ny, nz, col, mat, uv ? uv[i][0] : 0, uv ? uv[i][1] : 0, ex ? ex[i] : undefined));
      this.i.push(q[0], q[1], q[2], q[0], q[2], q[3]);
    }
    tri(a, b, c, col, mat = 0) { if (typeof col === 'string') col = hex(col); const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; const q = [a, b, c].map(k => this.vert(k[0], k[1], k[2], nx / l, ny / l, nz / l, col, mat, 0, 0)); this.i.push(...q); }
    box(x0, y0, z0, x1, y1, z1, col, mat = 0, skip = '') {
      if (typeof col === 'string') col = hex(col);
      if (!skip.includes('t')) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], col, mat);
      if (!skip.includes('b')) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], col, mat);
      if (!skip.includes('f')) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], col, mat);
      if (!skip.includes('k')) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], col, mat);
      if (!skip.includes('r')) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], col, mat);
      if (!skip.includes('l')) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], col, mat);
    }
    cyl(x, z, r, y0, y1, n, col, mat = 0, r2 = r) { if (typeof col === 'string') col = hex(col); for (let k = 0; k < n; k++) { const a = k / n * 6.2832, b = (k + 1) / n * 6.2832; this.quad([x + r * Math.sin(a), y0, z + r * Math.cos(a)], [x + r * Math.sin(b), y0, z + r * Math.cos(b)], [x + r2 * Math.sin(b), y1, z + r2 * Math.cos(b)], [x + r2 * Math.sin(a), y1, z + r2 * Math.cos(a)], col, mat); if (r2 > .02) this.tri([x, y1, z], [x + r2 * Math.sin(a), y1, z + r2 * Math.cos(a)], [x + r2 * Math.sin(b), y1, z + r2 * Math.cos(b)], col, mat); } }
    /* bumbung limas */
    hip(x0, z0, x1, z1, y, pitch, col, o = {}) {
      const w = x1 - x0, d = z1 - z0, h = Math.min(w, d) / 2, H = h * pitch, m = 1, fc = o.fascia === false ? null : (o.fascia || C.putih), th = o.th || .26;
      if (fc) { this.box(x0, y - th, z0, x1, y, z1, fc, 0, 't'); }
      let r0, r1; const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      if (w >= d) { r0 = [x0 + h * .92, y + H, cz]; r1 = [x1 - h * .92, y + H, cz]; } else { r0 = [cx, y + H, z0 + h * .92]; r1 = [cx, y + H, z1 - h * .92]; }
      const A = [x0, y, z0], B = [x1, y, z0], D = [x1, y, z1], E = [x0, y, z1];
      if (w >= d) { this.quad(E, D, r1, r0, col, m); this.quad(B, A, r0, r1, col, m); this.tri(D, B, r1, col, m); this.tri(A, E, r0, col, m); }
      else { this.quad(D, B, r0, r1, col, m); this.quad(A, E, r1, r0, col, m); this.tri(E, D, r1, col, m); this.tri(B, A, r0, col, m); }
      if (o.rabung !== false) { const g = o.rabung || '#8A5A48', k = .13; if (w >= d) this.box(r0[0], y + H - .05, cz - k, r1[0], y + H + .13, cz + k, g, 0, 'b'); else this.box(cx - k, y + H - .05, r0[2], cx + k, y + H + .13, r1[2], g, 0, 'b'); }
    }
    poly(p, y, col, mat) { y = GY; if (typeof col === 'string') col = hex(col); const t = telinga(p); const q = p.map(k => this.vert(k[0], y, k[1], 0, 1, 0, col, mat, 0, 0)); t.forEach(a => this.i.push(q[a[0]], q[a[2]], q[a[1]])); }
    garis(p, w, y, col, tutup, mat = 12, hujung = 1) { const n = p.length, m0 = this.mode; this.mode = 6; for (let i = 0; i < n - (tutup ? 0 : 1); i++) { const a = p[i], b = p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = Math.min(w, l) / 2, dx = (b[0] - a[0]) / l * w / 2, dz = (b[1] - a[1]) / l * w / 2, ex = dx * hujung, ez = dz * hujung, L = [dz, -dx], R = [-dz, dx]; this.quad([a[0] - ex + dz, GY, a[1] - ez - dx], [a[0] - ex - dz, GY, a[1] - ez + dx], [b[0] + ex - dz, GY, b[1] + ez + dx], [b[0] + ex + dz, GY, b[1] + ez - dx], col, mat, [L, R, R, L]); } this.mode = m0; }
    lengkok(cx, cz, r, a0, a1, w, y, col, n = Math.ceil(Math.abs(a1 - a0) * 11)) { const p = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; p.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } this.garis(p, w, y, col, false, 12, .12); }
    pack() {
      const N = this.n, buf = new ArrayBuffer(N * 48), F = new Float32Array(buf), I = new Int8Array(buf), U = new Uint8Array(buf), v = this.v;
      for (let k = 0; k < N; k++) { const s = k * 20, f = k * 12, b = k * 48; F[f] = v[s]; F[f + 1] = v[s + 1]; F[f + 2] = v[s + 2]; I[b + 12] = v[s + 3] * 127; I[b + 13] = v[s + 4] * 127; I[b + 14] = v[s + 5] * 127; U[b + 16] = v[s + 6]; U[b + 17] = v[s + 7]; U[b + 18] = v[s + 8]; U[b + 19] = v[s + 9]; F[f + 5] = v[s + 10]; F[f + 6] = v[s + 11]; F[f + 7] = v[s + 12]; F[f + 8] = v[s + 13]; F[f + 9] = v[s + 14]; F[f + 10] = v[s + 15]; U[b + 44] = v[s + 16]; U[b + 45] = v[s + 17]; U[b + 46] = v[s + 18]; }
      const ib = new Uint32Array(this.utama.length + this.dalam.length); ib.set(this.utama); ib.set(this.dalam, this.utama.length); return { vb: buf, ib, n: N, tanah: this.nTanah, luar: this.utama.length };
    }
  }

  /* triangulasi poligon (ear clipping) */
  function telinga(p) {
    const n = p.length, idx = [...Array(n).keys()]; let ar = 0; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; } if (ar < 0) idx.reverse();
    const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); const out = []; let g = 0;
    while (idx.length > 3 && g++ < 4000) { let ok = false; for (let i = 0; i < idx.length; i++) { const a = idx[(i + idx.length - 1) % idx.length], b = idx[i], c = idx[(i + 1) % idx.length]; if (cr(p[a], p[b], p[c]) <= 1e-9) continue; let di = false; for (const k of idx) { if (k === a || k === b || k === c) continue; if (cr(p[a], p[b], p[k]) >= 0 && cr(p[b], p[c], p[k]) >= 0 && cr(p[c], p[a], p[k]) >= 0) { di = true; break; } } if (di) continue; out.push([a, b, c]); idx.splice(i, 1); ok = true; break; } if (!ok) break; }
    out.push([idx[0], idx[1], idx[2]]); return out;
  }

  /* ---------- lapisan tanah, dikongsi oleh paparan 2D ---------- */
  const K = id => S.KAWASAN.find(k => k.id === id).poli;
  const TAPAK = [
    { p: [[-1600, -1600], [1600, -1600], [1600, 1600], [-1600, 1600]], y: 0, w: '#5B7A37', m: 8, id: 'dunia' },
    { p: K('kampus'), y: .02, w: '#688F3F', m: 8, id: 'kampus' },
    { p: [[-41, -126], [-25.5, -112], [-25.5, -40], [-26, 36], [-23, 46], [-13, 60], [-12.6, 107], [-6, 110], [2, 110], [2, 126.6], [-4, 126.6], [-14, 119], [-26, 118], [-30.5, 98], [-32, 80], [-35.6, 50], [-40.4, 40]], y: .05, w: '#74777C', m: 9, id: 'jalan' },
    { p: [[-12, 117.2], [1500, 117.2], [1500, 124.6], [66, 124.6], [4, 126.8], [-2, 126.8]], y: .05, w: '#6B6E74', m: 9, id: 'jalan' },
    { p: [[-9, 124], [1, 126.5], [1, 1500], [-9, 1500]], y: .045, w: '#6B6E74', m: 9, id: 'jalan' },
    { p: [[2, 133], [62, 134], [64, 196], [2, 196]], y: .03, w: '#B59E77', m: 11, id: 'pasir' },
    { p: [[-90, -1500], [-68, -120], [-67, -20], [-69, 40], [-66, 80], [-58, 120], [-48, 146], [-20, 134], [-10, 128], [-10, 135], [-46, 152], [-62, 124], [-71, 82], [-74, 40], [-72, -20], [-73, -120], [-95, -1500]], y: .03, w: '#A97C48', m: 11, id: 'tanah' },
    { p: [[-24.5, 28], [28, 28], [28, 36], [29, 41.4], [64, 41.4], [68, 48], [62, 50], [48, 49.4], [47.5, 46.6], [32.5, 46.6], [30, 48.6], [12, 47.2], [2, 50], [1, 107], [-12.8, 107], [-13, 60], [-23, 46]], y: .08, w: '#B9B3A6', m: 9, id: 'konkrit' },
    { p: [[-32, -44.6], [28, -44.6], [28, 29], [-25.4, 29], [-25.4, -40], [-32, -40]], y: .08, w: '#B5AFA3', m: 9, id: 'konkrit' },
    { p: [[26, -28], [32, -22], [50, 10], [48, 19.8], [27, 19.8]], y: .08, w: '#A9A59A', m: 9, id: 'konkrit' },
    { p: [[-9, -66], [12, -78], [29, -45], [22, -40], [2, -40], [-8, -45]], y: .08, w: '#ADA79B', m: 9, id: 'konkrit' },
    { p: K('laman'), y: .1, w: '#4F8433', m: 8, id: 'laman' },
    { p: [[8, 44], [17, 45], [26, 46.8], [30, 48.6], [14, 53], [8.5, 55], [4.5, 59], [4, 50]], y: .11, w: '#5A8C3A', m: 8, id: 'laman' },
    { p: K('padang'), y: .1, w: '#4C8A2E', m: 8, id: 'padang' },
    { p: K('dataran'), y: .12, w: '#B07A66', m: 3, id: 'dataran' },
    { p: [[29, 19.8], [60.6, 19.8], [60.6, 35.6], [29, 35.6]], y: .12, w: '#4C807E', m: 12, id: 'gelanggang' },
    { p: [[28.3, 8.4], [40, 8.4], [40, 19.8], [28.3, 19.8]], y: .12, w: '#1A7443', m: 12, id: 'gelanggang' },
    { p: K('taman'), y: .12, w: '#D77B4A', m: 12, id: 'taman' }
  ];
  /* bangunan sokongan yang kelihatan pada satelit tetapi tiada label dalam pelan 2027 */
  const SOKONG = [
    { x0: -9.6, z0: 50.2, x1: .4, z1: 73.6, h: 3.3 }, { x0: -8.8, z0: 77, x1: -.4, z1: 89, h: 3.1 }, { x0: -9.6, z0: 95, x1: -4.6, z1: 101.6, h: 2.7 }, { x0: -7.4, z0: 102.8, x1: 13, z1: 108.4, h: 3 }
  ];
  const LALUAN = [[.6, 69, 4.4, 102.6], [-31, -43.4, 1.5, -41], [27, -26, 31.4, -21.6]];

  /* ---------- atlas teks, logo dan bendera ---------- */
  const AT = 2048, UV = {};
  function atlas(imgs) {
    const c = document.createElement('canvas'); c.width = c.height = AT; const g = c.getContext('2d');
    const reg = (k, x, y, w, h) => { UV[k] = [x / AT, y / AT, (x + w) / AT, (y + h) / AT]; return [x, y, w, h]; };
    const emas = (x, y, h) => { const l = g.createLinearGradient(0, y, 0, y + h); [[0, '#FFF6C9'], [.35, '#F5D061'], [.55, '#B8862B'], [.75, '#F2CC5C'], [1, '#8C6018']].forEach(a => l.addColorStop(...a)); return l; };
    const muat = (t, x, y, w, s, f) => { do { g.font = f.replace('$', s); s -= 2; } while (g.measureText(t).width > w && s > 10); g.fillText(t, x, y); };
    g.textAlign = 'center'; g.textBaseline = 'middle';
    let [x, y, w, h] = reg('banner', 4, 4, 1500, 170); let l = g.createLinearGradient(x, 0, x + w, 0); l.addColorStop(0, '#8C0A1C'); l.addColorStop(.5, '#1C2E74'); l.addColorStop(1, '#8C0A1C'); g.fillStyle = l; g.fillRect(x, y, w, h); g.fillStyle = '#F6D31B'; g.fillRect(x, y, w, 8); g.fillRect(x, y + h - 8, w, 8); g.drawImage(imgs.sk, x + 22, y + 18, 128, 134); g.fillStyle = '#fff'; muat('SEKOLAH KEBANGSAAN TAMAN BUKIT TIRAM', x + w / 2 + 60, y + h / 2, w - 250, 74, '600 $px Fira');
    [x, y, w, h] = reg('gerbang', 4, 184, 1500, 210); g.fillStyle = '#3A0A13'; g.fillRect(x, y, w, h); g.strokeStyle = emas(x, y, h); g.lineWidth = 10; g.strokeRect(x + 8, y + 8, w - 16, h - 16); g.drawImage(imgs.kpm, x + 30, y + 40, 180, 180 * imgs.kpm.height / imgs.kpm.width); g.drawImage(imgs.sk, x + w - 180, y + 28, 146, 154); g.fillStyle = emas(x, y + 40, 90); muat('SK TAMAN BUKIT TIRAM', x + w / 2, y + 86, w - 460, 92, '$px Gemilang'); g.fillStyle = '#F7E7BE'; muat('Jalan Banang 2, 81800 Ulu Tiram, Johor', x + w / 2, y + 156, w - 460, 40, '500 $px Fira');
    const plat = (k, t, X, Y, W = 700, H = 88, bg = '#2A0710') => { reg(k, X, Y, W, H); g.fillStyle = bg; g.fillRect(X, Y, W, H); g.strokeStyle = emas(X, Y, H); g.lineWidth = 5; g.strokeRect(X + 5, Y + 5, W - 10, H - 10); g.fillStyle = emas(X, Y + 14, H - 28); muat(t, X + W / 2, Y + H / 2 + 2, W - 50, 54, '$px Gemilang'); };
    plat('pDataran', 'DATARAN INTELEK', 4, 404); plat('pDewan', 'DEWAN MUHAMMADI', 714, 404); plat('pPadang', 'PADANG SEKOLAH', 4, 500); plat('pKantin', 'KANTIN', 714, 500, 400); plat('pSurau', 'SURAU', 1124, 500, 380, 88, '#0E4A3A'); plat('pPss', 'PUSAT SUMBER SEKOLAH', 4, 596); plat('pPejabat', 'PEJABAT', 714, 596, 400); plat('pPpki', 'PPKI', 1124, 596, 380, 88, '#1F5A2E'); plat('pSains', 'BLOK SAINS', 4, 692, 500); plat('pGel', 'GELANGGANG SERBAGUNA', 514, 692, 600);
    reg('sk', 1520, 4, 500, 522); g.drawImage(imgs.sk, 1520, 4, 500, 522);
    reg('kpm', 1520, 540, 500, 500 * imgs.kpm.height / imgs.kpm.width); g.drawImage(imgs.kpm, 1520, 540, 500, 500 * imgs.kpm.height / imgs.kpm.width);
    [x, y, w, h] = reg('my', 4, 900, 560, 280); for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#fff' : '#CC0001'; g.fillRect(x, y + i * h / 14, w, h / 14 + 1); } g.fillStyle = '#010066'; g.fillRect(x, y, w / 2, h * 8 / 14); g.fillStyle = '#FFCC00'; g.beginPath(); g.arc(x + 118, y + 80, 58, 0, 7); g.fill(); g.fillStyle = '#010066'; g.beginPath(); g.arc(x + 136, y + 80, 50, 0, 7); g.fill(); g.fillStyle = '#FFCC00'; g.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832 - 1.571, r = i % 2 ? 22 : 46; g.lineTo(x + 176 + Math.cos(a) * r, y + 80 + Math.sin(a) * r); } g.fill();
    [x, y, w, h] = reg('jhr', 574, 900, 560, 280); g.fillStyle = '#000080'; g.fillRect(x, y, w, h); g.fillStyle = '#CC0000'; g.fillRect(x, y, w / 2, h / 2); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 128, y + 70, 48, 0, 7); g.fill(); g.fillStyle = '#CC0000'; g.beginPath(); g.arc(x + 144, y + 70, 42, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832 - 1.571, r = i % 2 ? 11 : 28; g.lineTo(x + 166 + Math.cos(a) * r, y + 70 + Math.sin(a) * r); } g.fill();
    [x, y, w, h] = reg('bsk', 1144, 900, 370, 280); g.fillStyle = '#F6D31B'; g.fillRect(x, y, w, h); g.fillStyle = '#C4000C'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x, y + h); g.fill(); g.drawImage(imgs.sk, x + 80, y + 30, 210, 219);
    /* papan QR pautan utama sekolah, dijana daripada js/pautan.js */
    const P = window.SKTBT_PAUTAN, pu = P && P.senarai[P.utama], qr = pu && window.SKQR(pu.u);
    if (qr) {
      [x, y, w, h] = reg('qr', 4, 1200, 600, 740); g.fillStyle = '#3A0A13'; g.fillRect(x, y, w, h); g.strokeStyle = emas(x, y, h); g.lineWidth = 16; g.strokeRect(x + 12, y + 12, w - 24, h - 24);
      g.fillStyle = emas(x, y + 30, 70); muat('IMBAS PAUTAN SEKOLAH', x + w / 2, y + 68, w - 80, 58, '$px Gemilang'); g.fillStyle = '#fff'; g.fillRect(x + 48, y + 112, 504, 504); const m = Math.floor(504 / (qr.length + 6)), o = (504 - m * qr.length) / 2; g.fillStyle = '#16040A'; qr.forEach((r, i) => r.forEach((b, j) => { if (b) g.fillRect(x + 48 + o + j * m, y + 112 + o + i * m, m, m); }));
      g.fillStyle = '#F7E7BE'; muat(pu.u.replace(/^https?:\/\/(www\.)?/, ''), x + w / 2, y + 670, w - 80, 44, '600 $px Fira');
    }
    return c;
  }
  const uvq = k => { const u = UV[k]; return [[u[0], u[3]], [u[2], u[3]], [u[2], u[1]], [u[0], u[1]]]; };

  /* ---------- perabot bilik ---------- */
  function perabot(b, r, y) {
    const t = r.opt.isi || { kelas: 'kelas', guru: 'meja', tandas: 'tandas', stor: 'rak' }[r.jenis] || 'kosong';
    const a = r.s0 + .3, z = r.s1 - .3, c = r.d0 + .4, d = r.d1 - .3, w = z - a, D = d - c, nb = 'b';
    const meja = (x, k, W, dd, col, kerusi) => { b.box(x, y + .6, k, x + W, y + .68, k + dd, col, 0); b.box(x + .05, y, k + .05, x + W - .05, y + .6, k + .1, '#6B6F76', 0, 'bt'); if (kerusi) b.box(x + W * .2, y, k + dd + .12, x + W * .8, y + .42, k + dd + .46, kerusi, 0, nb); };
    if (t === 'kelas') {
      b.box(z + .12, y + .9, c + D * .18, z + .18, y + 2.1, c + D * .82, '#F7FAF8', 0); b.box(z + .1, y + .84, c + D * .16, z + .2, y + .9, c + D * .84, '#8C6018', 0); b.box(z - 1.1, y, c + D * .42, z - .5, y + .72, c + D * .62, '#8C5A33', 0, nb);
      const nx = Math.max(2, Math.floor((w - 2.2) / 1.35)), nz = Math.max(3, Math.floor(D / 1.35)); const sx = (w - 2.2) / nx, sz = D / nz;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = a + .2 + i * sx, k = c + j * sz + .25; b.box(x + .42, y + .58, k, x + .9, y + .65, k + .66, '#D9A866', 0, nb); b.box(x, y, k + .14, x + .34, y + .4, k + .5, '#2B62A8', 0, nb); }
    } else if (t === 'meja') { const nx = Math.max(1, Math.floor(w / 2.1)), nz = Math.max(1, Math.floor(D / 2.2)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = a + (i + .5) * w / nx - .7, k = c + (j + .5) * D / nz - .6; meja(x, k, 1.4, .7, '#B98352', '#3B3F48'); b.box(x + .4, y + .68, k + .2, x + .95, y + 1.05, k + .24, '#20242B', 0, nb); } }
    else if (t === 'komputer') { const nz = Math.max(2, Math.floor(D / 1.9)); for (let j = 0; j < nz; j++) { const k = c + (j + .4) * D / nz; b.box(a, y + .62, k, z, y + .7, k + .7, '#C9CDD3', 0); const n = Math.floor(w / .95); for (let i = 0; i < n; i++) { b.box(a + i * .95 + .15, y + .74, k + .1, a + i * .95 + .7, y + 1.12, k + .14, '#4FC3E8', 4, nb); b.box(a + i * .95 + .2, y, k + .85, a + i * .95 + .6, y + .42, k + 1.2, '#D0353F', 0, nb); } } }
    else if (t === 'rak') { const n = Math.max(1, Math.floor(D / 1.8)); for (let j = 0; j < n; j++) { const k = c + (j + .5) * D / n - .25; b.box(a + .3, y, k, z - .6, y + 1.9, k + .45, '#9B6B3E', 0, nb); b.box(a + .4, y + .5, k - .02, z - .7, y + .85, k + .47, ['#C2202E', '#2467B0', '#EFC964', '#2E9A5B'][j % 4], 0, 'tb'); b.box(a + .4, y + 1.2, k - .02, z - .7, y + 1.55, k + .47, ['#2E9A5B', '#EFC964', '#2467B0', '#C2202E'][j % 4], 0, 'tb'); } }
    else if (t === 'pustaka') { for (let i = 0; i < 4; i++) { const x = a + .4 + i * 1.5; b.box(x, y, c + D * .45, x + .5, y + 1.8, d - .3, '#8C5A33', 0, nb); b.box(x - .02, y + .45, c + D * .46, x + .52, y + .8, d - .35, ['#C2202E', '#23A9B7', '#EFC964', '#7B4FB0'][i], 0, 'tb'); b.box(x - .02, y + 1.1, c + D * .46, x + .52, y + 1.45, d - .35, ['#23A9B7', '#EFC964', '#C2202E', '#2E9A5B'][i], 0, 'tb'); } for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const x = z - 4.6 + i * 1.6, k = c + .8 + j * 3.4; b.cyl(x, k + .8, .6, y, y + .62, 8, '#E06FA6'); } for (let i = 0; i < 3; i++) b.box(a + .3 + i * 2, y, c + .4, a + 1.7 + i * 2, y + .6, c + 1.5, '#E06FA6', 0, nb); }
    else if (t === 'makmal') { const n = Math.floor(D / 2.6), m = Math.max(1, Math.floor(w / 4.2)); for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const x = a + .5 + i * (w / m), k = c + .5 + j * (D / n); b.box(x, y, k, x + 2.6, y + .85, k + 1, '#E9E5DA', 0, nb); b.box(x - .05, y + .85, k - .05, x + 2.65, y + .92, k + 1.05, '#2E3A44', 0); for (let q = 0; q < 3; q++) b.cyl(x + .4 + q * .9, k + 1.45, .17, y, y + .55, 6, '#C2202E'); } }
    else if (t === 'mesyuarat') { b.box(a + w * .22, y + .66, c + D * .2, z - w * .22, y + .76, d - D * .2, '#8C5A33', 0); b.box(a + w * .3, y, c + D * .3, z - w * .3, y + .66, d - D * .3, '#5F3B20', 0, nb); const n = Math.floor(D * .6 / .85); for (let j = 0; j < n; j++) { const k = c + D * .2 + j * .85 + .1; b.box(a + w * .22 - .6, y, k, a + w * .22 - .15, y + .48, k + .45, '#7E1423', 0, nb); b.box(z - w * .22 + .15, y, k, z - w * .22 + .6, y + .48, k + .45, '#7E1423', 0, nb); } }
    else if (t === 'katil') { for (let j = 0; j < 3; j++) { const k = c + .4 + j * 2.8; b.box(a + .2, y, k, a + 2.3, y + .5, k + 1, '#F5F7F8', 0, nb); b.box(a + .25, y + .5, k + .1, a + .7, y + .6, k + .9, '#7FC4DB', 0, nb); } b.box(z - .5, y, c + 1, z - .1, y + 1.7, c + 3, '#FFFFFF', 0, nb); }
    else if (t === 'tandas') { const n = Math.max(2, Math.floor(D / 1.35)); for (let j = 0; j <= n; j++) { const k = c + j * D / n; b.box(z - 1.5, y, k - .04, z, y + 1.9, k + .04, '#CFE3F4', 0, nb); } for (let j = 0; j < n; j++) b.box(z - .75, y, c + (j + .3) * D / n, z - .2, y + .4, c + (j + .7) * D / n, '#FFFFFF', 0, nb); b.box(a, y + .7, c + .6, a + .5, y + .85, d - .6, '#FFFFFF', 0); }
    else if (t === 'muzik') { b.box(a + .4, y, c + .4, a + 2, y + 1.1, c + 1, '#2A1712', 0, nb); b.box(a + .4, y + .7, c + 1, a + 2, y + .78, c + 1.35, '#F5F5F0', 0); for (let i = 0; i < 4; i++) { b.cyl(a + 3.6 + i * 1.1, c + 1.2, .38, y + .2, y + .8, 9, ['#C2202E', '#EFC964', '#2467B0', '#C2202E'][i]); } for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) b.box(a + 1 + i * 1.5, y, c + 3.6 + j * 1.6, a + 1.45 + i * 1.5, y + .45, c + 4.05 + j * 1.6, '#23A9B7', 0, nb); }
    else if (t === 'dewan') { b.box(a + .5, y, d - 2.6, z - .5, y + .8, d - .1, '#8C3B2B', 0, nb); b.box(a + .5, y + .8, d - .3, z - .5, y + 2.7, d - .15, '#A5122A', 0, nb); const n = Math.floor((w - 1) / .95), m = Math.floor((D - 5) / 1.25); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (Math.abs(i - (n - 1) / 2) > .6) b.box(a + .5 + i * .95, y, c + 1.2 + j * 1.25, a + 1 + i * .95, y + .45, c + 1.65 + j * 1.25, '#1F7F95', 0, nb); }
    else if (t === 'kantin') { for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const x = a + .6 + i * 3.4, k = c + 5.6 + j * 3.1; b.box(x, y + .66, k, x + 2.6, y + .74, k + .8, '#F2F0E8', 0); b.box(x, y, k - .5, x + 2.6, y + .42, k - .2, '#23A9B7', 0, nb); b.box(x, y, k + 1, x + 2.6, y + .42, k + 1.3, '#23A9B7', 0, nb); } b.box(a + .4, y, c + 1.8, z - .4, y + 1.05, c + 2.4, '#D9E4E6', 0, nb); b.box(a + .4, y, c, z - .4, y + 2.6, c + .5, '#EFC964', 5, nb); }
    else if (t === 'kafe') { const n = Math.max(2, Math.floor(w / 2.2)); for (let i = 0; i < n; i++) { const x = a + (i + .5) * w / n, k = c + D * .55; b.cyl(x, k, .5, y + .62, y + .7, 9, '#F2F0E8'); b.cyl(x, k, .07, y, y + .62, 5, '#444'); [[.8, 0], [-.8, 0], [0, .8], [0, -.8]].forEach(q => b.box(x + q[0] - .18, y, k + q[1] - .18, x + q[0] + .18, y + .42, k + q[1] + .18, '#F27C5E', 0, nb)); } }
    else if (t === 'surau') { for (let j = 0; j < 9; j++) b.box(a + .5, y + .02, c + 1.2 + j * 1.6, z - .5, y + .06, c + 2.4 + j * 1.6, j % 2 ? '#147A5B' : '#1B9A72', 0, nb); b.box(a + w / 2 - 1.2, y, c, a + w / 2 + 1.2, y + 2.6, c + .5, '#E8D9A8', 0, nb); }
    else if (t === 'tadika') { for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const x = a + 1.6 + i * 3.6, k = c + 1.6 + j * 3; const w2 = ['#C2202E', '#EFC964', '#2467B0', '#2E9A5B', '#F08A2C'][(i + j) % 5]; b.cyl(x, k, .75, y + .4, y + .48, 8, w2); b.cyl(x, k, .1, y, y + .4, 5, '#666'); for (let q = 0; q < 4; q++) b.box(x + Math.cos(q * 1.571 + .78) * 1.05 - .15, y, k + Math.sin(q * 1.571 + .78) * 1.05 - .15, x + Math.cos(q * 1.571 + .78) * 1.05 + .15, y + .28, k + Math.sin(q * 1.571 + .78) * 1.05 + .15, w2, 0, nb); } b.box(a, y + .02, d - 1.6, z, y + .05, d, '#F2A7C3', 0); }
  }

  const potong = (a, z, m) => { const n = Math.max(1, Math.ceil((z - a) / m)); return Array.from({ length: n }, (_, i) => [a + (z - a) * i / n, a + (z - a) * (i + 1) / n]); };

  function tingkap(b, s0, s1, y0, y1, zc, arah, bingkai, pane = 3) {
    /* arah +1 menghadap +z tempatan, -1 menghadap -z */
    const e = .1 * arah, q = (x0, x1, a, c, o, col, m) => { const z = zc + e + o * arah; arah > 0 ? b.quad([x0, a, z], [x1, a, z], [x1, c, z], [x0, c, z], col, m) : b.quad([x1, a, z], [x0, a, z], [x0, c, z], [x1, c, z], col, m); };
    q(s0, s1, y0, y1, .015, bingkai, 0); const w = (s1 - s0 - .08) / pane; for (let i = 0; i < pane; i++) q(s0 + .08 + i * w, s0 + i * w + w, y0 + .08, y1 - .08, .03, C.kaca, 2);
  }

  function blok(b, B) {
    b.setF(B.frame); b.bend = !!B.lengkung; const g = B.gaya, seg = B.lengkung ? 3.2 : 99;
    const wL = g === 'sains' ? '#8DB255' : g === 'ppki' ? '#A9CF8E' : g === 'kantin' ? '#3DB9C6' : '#D9C49E', wU = g === 'kantin' ? '#E4F0EC' : C.krim;
    const tL = g === 'sains' ? '#D2502F' : g === 'ppki' ? '#3E8E4E' : g === 'kantin' ? C.firus : C.kelabu, tU = g ? C.putih : C.pic, pr = g === 'sains' ? '#F0EADB' : g === 'ppki' ? '#F3E3A8' : g === 'kantin' ? C.firus : C.kuning;
    const mula = B.hanyaAras || 1, sekat = new Set();
    for (let f = mula; f <= B.aras; f++) {
      const y = FB + (f - 1) * FH, H = FH - .25, t = 1.9 + B.bina + (f - 1) * 1.5, rs = S.bilik.filter(r => r.blok === B && r.aras === f), w1 = f === 1 ? wL : wU, tg = f === 1 ? tL : tU;
      b.set(f, f - 1, 0);
      b.anim(t, .55, 1, 0); potong(0, B.L, seg).forEach(p => b.box(p[0], f === 1 ? 0 : y - .25, -.05, p[1], y, B.D + .08, f === 1 ? '#8F8B84' : '#BFB39B', 0));
      b.anim(t + .15, .6, 0, y);
      /* tiang koridor */
      const bays = [...new Set(rs.flatMap(r => { const n = Math.max(1, Math.round((r.s1 - r.s0) / 4.8)); return Array.from({ length: n + 1 }, (_, i) => +(r.s0 + (r.s1 - r.s0) * i / n).toFixed(2)); }).concat(B.tangga || []))];
      if (B.cw || rs.some(r => r.opt.terbuka)) bays.forEach(s => { const s1 = Math.min(Math.max(s, .2), B.L - .2); b.box(s1 - .2, y, 0, s1 + .2, y + H, .4, tg, 5, 'tb'); if (f === 1) b.box(s1 - .24, y, -.04, s1 + .24, y + .9, .44, g === 'sains' ? '#7FA35A' : C.firus, 0, 'b'); });
      if (B.cw) {
        b.quad([0, y + .02, B.cw], [B.L, y + .02, B.cw], [B.L, y + .02, .05], [0, y + .02, .05], f === 1 ? '#9C6B58' : '#B7A88D', 0);
        if (f > 1) potong(0, B.L, seg).forEach(p => { b.box(p[0], y - .25, -.02, p[1], y + 1.02, .12, pr, 5); b.box(p[0], y + 1.02, -.06, p[1], y + 1.12, .16, C.putih, 0); });
      }
      potong(0, B.L, seg).forEach(p => b.box(p[0], y + H - .35, -.04, p[1], y + H - .01, .46, C.putih, 0));
      if (B.id === 'hadapan' && f === 1) { [11.7, 15.7, 19.7, 23.6].forEach(q => { b.box(q - .22, y, B.D - .4, q + .22, y + H, B.D, tg, 5, 'tb'); b.box(q - .26, y, B.D - .44, q + .26, y + .9, B.D + .04, C.firus, 0, 'b'); }); [[0, 13.6], [21.7, B.L]].forEach(q => { b.box(q[0], y, -.02, q[1], y + .22, .14, C.biru, 0); b.box(q[0], y + .78, -.04, q[1], y + .92, .16, C.biru, 0); for (let k = q[0] + .3; k < q[1]; k += .5) b.box(k - .07, y + .22, 0, k + .07, y + .78, .12, C.merah, 0, 'tb'); }); }
      /* dinding */
      b.anim(t + .35, .7, 0, y);
      rs.forEach(r => {
        b.set(f, f - 1, r.i); const col = S.JENIS[r.jenis].warna;
        potong(r.s0, r.s1, seg).forEach(p => b.quad([p[0], y + .03, r.d1], [p[1], y + .03, r.d1], [p[1], y + .03, r.d0], [p[0], y + .03, r.d0], campur(col, '#D8C7A4', r.jenis === 'kelas' ? .30 : .22), 0));
        b.set(f, f - 1, 0);
        if (!r.opt.terbuka) {
          const pc = r.jenis === 'kelas' && f === 1 ? '#E2B73A' : w1;
          potong(r.s0, r.s1, seg).forEach(p => b.box(p[0], y, r.d0 - .1, p[1], y + H, r.d0 + .1, pc, 5));
        }
        [r.s0, r.s1].forEach(s => { const kd = f + '|' + s.toFixed(2); if (sekat.has(kd)) return; if (!r.opt.terbuka) sekat.add(kd); const e = s < .01 ? .1 : s > B.L - .01 ? -.1 : 0; if (!(r.opt.terbuka && B.id === 'hadapan')) if (!(r.opt.terbuka && g === 'kantin')) b.box(s - .1 + e, y, r.d0, s + .1 + e, y + H, Math.min(r.d1, B.D), w1, 5); });
      });
      if (!B.tanpaDindingBelakang) rs.forEach(r => { if (!r.opt.terbuka || r.jenis === 'surau') b.box(r.s0, y, B.D - .1, r.s1, y + H, B.D + .1, w1, 5); });
      if (B.id === 'kantin' && f === 2) { b.box(-.1, y, 0, .1, y + H, B.D, w1, 5); b.box(B.L - .1, y, 0, B.L + .1, y + H, B.D, w1, 5); b.box(0, y, -.1, B.L, y + H, .1, w1, 5); }
      if (g === 'kantin' && f === 1) { for (let i = 0; i <= 5; i++) for (const k of [B.D - .3]) b.box(B.L * i / 5 - .22, y, k, B.L * i / 5 + .22, y + H, k + .4, C.kelabu, 5); }
      /* pintu dan tingkap */
      b.anim(t + .85, .5, 0, y);
      rs.forEach(r => {
        const w = r.s1 - r.s0, bk = g || f === 1 ? '#5F2E24' : '#EFE9DC';
        if (!r.opt.terbuka) {
          const n = w > 14 ? 2 : 1; for (let i = 0; i < n; i++) { const s = r.s0 + .7 + i * (w - 3.2); [-1, 1].forEach(q => { const z = r.d0 + q * .13; q < 0 ? b.quad([s + 1, y, z], [s, y, z], [s, y + 2.15, z], [s + 1, y + 2.15, z], C.pintu, 0) : b.quad([s, y, z], [s + 1, y, z], [s + 1, y + 2.15, z], [s, y + 2.15, z], C.pintu, 0); }); }
          const a = r.s0 + 2.2, z = r.s1 - (n > 1 ? 3 : .6), m = Math.max(1, Math.floor((z - a) / 2.3)); if (z - a > 1) for (let i = 0; i < m; i++) { const s = a + (z - a) * i / m; [-1, 1].forEach(q => tingkap(b, s, s + (z - a) / m - .35, y + (r.jenis === 'tandas' ? 2 : 1.05), y + 2.6, r.d0, q, bk)); }
        }
        if (!B.tanpaDindingBelakang && (!r.opt.terbuka || r.jenis === 'surau')) { const m = Math.max(1, Math.round((w - .8) / 2.3)); for (let i = 0; i < m; i++) { const s = r.s0 + .5 + (w - 1) * i / m; [1, -1].forEach(q => tingkap(b, s, s + (w - 1) / m - .4, y + (r.jenis === 'tandas' ? 2 : .95), y + 2.65, B.D, q, bk, 4)); } }
        b.set(f, f - 1, 0); b.anim(t + 1, .5, 0, y); if (!r.opt.terbuka) b.i = b.dalam; perabot(b, r, y + .03); b.i = b.utama; b.anim(t + .85, .5, 0, y);
      });
      if (B.id === 'kantin' && f === 2) for (let i = 0; i < 6; i++) { tingkap(b, 1.2 + i * 3.4, 3.6 + i * 3.4, y + .8, y + 2.6, 0, -1, '#EFE9DC'); }
      /* cucur terakota di antara aras */
      if (!B.tanpaDindingBelakang && (f < B.aras) && B.id !== 'sayap' && !B.id.startsWith('tandas') && B.id !== 'kafe') { b.anim(t + 1.1, .5, 1, 0); const dr = B.id === 'hadapan' ? 2.4 : 1.35; b.quad([-.3, y + H - .5, B.D + dr], [B.L + .3, y + H - .5, B.D + dr], [B.L + .3, y + H + .1, B.D + .05], [-.3, y + H + .1, B.D + .05], C.terakota, 1); b.box(-.3, y + H - .62, B.D + dr - .1, B.L + .3, y + H - .48, B.D + dr, C.putih, 0); }
      if (B.tangga) { b.anim(t + .3, .8, 0, y); tangga(b, B.tangga[0], .3, B.tangga[1], B.D, y, f < B.aras); b.box(B.tangga[0], y, B.D - .1, B.tangga[1], y + H, B.D + .1, w1, 5); }
    }
    b.bend = false;
    if (B.bumbung) { const y = FB + B.aras * FH, t = 1.9 + B.bina + B.aras * 1.5 + .6; b.set(4, B.aras, 0); b.anim(t, .8, 1, 0); const o = 1.1; if (B.bumbung === 'merah') { b.quad([-o, y - .5, B.D + o], [B.L + o, y - .5, B.D + o], [B.L + o, y + .5, -.4], [-o, y + .5, -.4], C.atapmerah, 1); b.box(-o, y - .62, B.D + o - .1, B.L + o, y - .46, B.D + o, C.putih, 0); } else { b.hip(-o, -o, B.L + o, B.D + o, y, .42, B.id === 'kantin' ? C.bumbung2 : C.bumbung); if (B.id === 'kantin') { const H = (B.D / 2 + o) * .42; b.hip(B.L / 2 - 2.4, B.D / 2 - 2.4, B.L / 2 + 2.4, B.D / 2 + 2.4, y + H + .5, .6, C.bumbung); b.cyl(B.L / 2, B.D / 2, .06, y + H + 1.8, y + H + 3.4, 5, C.emas, 6); b.cyl(B.L / 2, B.D / 2, .22, y + H + 3, y + H + 3.3, 8, C.emas, 6); } } }
    b.setF(null);
  }

  function tangga(b, x0, z0, x1, z1, y, naik) {
    const w = (x1 - x0) / 2; if (naik) { const n = 9, L = Math.min(z1 - z0 - 1.6, 5.4), st = z0 + .6; for (let i = 0; i < n; i++) { b.box(x0 + .15, y + FH / 2 * i / n, st + L * i / n, x0 + w - .1, y + FH / 2 * (i + 1) / n, st + L * (i + 1) / n + .05, '#D9B64C', 0, 'b'); b.box(x0 + w + .1, y + FH / 2 + FH / 2 * i / n, st + L - L * (i + 1) / n - .05, x1 - .15, y + FH / 2 + FH / 2 * (i + 1) / n, st + L - L * i / n, '#D9B64C', 0); } b.box(x0 + .1, y + FH / 2 - .15, st + L, x1 - .1, y + FH / 2, st + L + 1.3, '#CBBFA8', 0); b.box(x0 + w - .06, y + .2, st, x0 + w + .06, y + FH / 2 + 1, st + L, '#C2202E', 0); }
  }
  const campur = (a, c, k) => { a = hex(a); c = hex(c); return a.map((v, i) => Math.round(v + (c[i] - v) * k)); };

  function menara(b, x0, z0, x1, z1, n, bn) {
    for (let f = 1; f <= n; f++) { const y = FB + (f - 1) * FH, t = 1.9 + bn + (f - 1) * 1.5; b.set(f, f - 1, 0); b.anim(t, .5, 1, 0); b.box(x0, f === 1 ? 0 : y - .25, z0, x1, y, z1, '#C9BCA2', 0); b.anim(t + .2, .7, 0, y); tangga(b, x0, z0, x1, z1, y, f < n); [[x0, z0], [x1 - .35, z0], [x0, z1 - .35], [x1 - .35, z1 - .35]].forEach(p => b.box(p[0], y, p[1], p[0] + .35, y + FH - .25, p[1] + .35, f === 1 ? C.kelabu : C.pic, 5)); if (f > 1) b.box(x0, y, z1 - .12, x1, y + 1.05, z1, C.kuning, 5); if (f > 1) b.box(x0, y, z0, x1, y + 1.05, z0 + .12, C.kuning, 5); }
  }

  function dirian(b, x0, z0, x1, z1, y, h, col, o = {}) { /* struktur berbumbung terbuka */
    const n = o.n || Math.max(1, Math.round(Math.max(x1 - x0, z1 - z0) / 4.5)); const px = z1 - z0 > x1 - x0; for (let i = 0; i <= n; i++) { const k = i / n; const P = px ? [[x0 + .25, z0 + .25 + (z1 - z0 - .5) * k], [x1 - .25, z0 + .25 + (z1 - z0 - .5) * k]] : [[x0 + .25 + (x1 - x0 - .5) * k, z0 + .25], [x0 + .25 + (x1 - x0 - .5) * k, z1 - .25]]; P.forEach(p => b.box(p[0] - .1, y, p[1] - .1, p[0] + .1, y + h, p[1] + .1, o.tiang || '#7B2F24', 0, 'tb')); }
    b.hip(x0 - .4, z0 - .4, x1 + .4, z1 + .4, y + h + .2, o.pitch || .3, col, { th: .16, rabung: o.rabung });
  }

  function papan(b, x, y, z, w, h, k, ang = 0, tiang = true) { const f = b.f; b.setF({ ox: x, oz: z, ang }); b.quad([-w / 2, y, .06], [w / 2, y, .06], [w / 2, y + h, .06], [-w / 2, y + h, .06], '#FFFFFF', 7, uvq(k)); b.quad([w / 2, y, -.06], [-w / 2, y, -.06], [-w / 2, y + h, -.06], [w / 2, y + h, -.06], '#FFFFFF', 7, uvq(k)); if (tiang) { b.box(-w / 2 + .1, 0, -.05, -w / 2 + .22, y + h, .05, '#6B4710', 6); b.box(w / 2 - .22, 0, -.05, w / 2 - .1, y + h, .05, '#6B4710', 6); } b.setF(f); }

  function bina() {
    const b = new Bina();
    /* tanah */
    b.set(0, 0, 0); b.anim(-1, .01, 5, 0); TAPAK.forEach(t => b.poly(t.p, t.y, t.w, t.m));
    const Y = .15, P = '#F4F2EA';
    /* garisan Dataran Intelek (futsal) */
    b.garis([[-7, -10], [10.4, -10], [10.4, 14], [-7, 14]], .1, Y, P, true); b.garis([[-7, 2], [10.4, 2]], .1, Y, P); b.lengkok(1.7, 2, 2.6, 0, 6.2832, .1, Y, P); b.lengkok(1.7, -10, 5, 0, Math.PI, .1, Y, P); b.lengkok(1.7, 14, 5, Math.PI, 6.2832, .1, Y, P);
    b.garis([[-10, -6], [13, -6]], .08, Y, '#E8C33A'); b.garis([[-10, 8], [13, 8]], .08, Y, '#E8C33A');
    /* gelanggang serbaguna */
    b.garis([[31, 21.2], [58.6, 21.2], [58.6, 34.2], [31, 34.2]], .1, Y, P, true); b.garis([[44.8, 21.2], [44.8, 34.2]], .1, Y, P); b.lengkok(44.8, 27.7, 1.8, 0, 6.2832, .1, Y, P); b.lengkok(31, 27.7, 4.6, -1.571, 1.571, .1, Y, '#F2D24A'); b.lengkok(58.6, 27.7, 4.6, 1.571, 4.712, .1, Y, '#F2D24A'); b.garis([[29.6, 9.6], [38.8, 9.6], [38.8, 18.8], [29.6, 18.8]], .08, Y, P, true); b.garis([[34.2, 9.6], [34.2, 18.8]], .08, Y, P); b.garis([[29.6, 14.2], [38.8, 14.2]], .08, Y, '#E8C33A');
    /* padang */
    b.garis([[14, 60], [76, 60], [76, 99], [14, 99]], .12, Y - .03, P, true); b.garis([[45, 60], [45, 99]], .12, Y - .03, P); b.lengkok(45, 79.5, 5.5, 0, 6.2832, .12, Y - .03, P); [[14, 1], [76, -1]].forEach(q => { b.garis([[q[0], 70.5], [q[0] + 9 * q[1], 70.5], [q[0] + 9 * q[1], 88.5], [q[0], 88.5]], .12, Y - .03, P); b.garis([[q[0], 75.5], [q[0] + 3.6 * q[1], 75.5], [q[0] + 3.6 * q[1], 83.5], [q[0], 83.5]], .12, Y - .03, P); });
    /* petak kereta serong */
    for (let z = -18; z < 34; z += 5.6) b.garis([[-38.2, z], [-35.6, z]], .12, .09, P); for (let i = 0; i < 17; i++) { const z = 41 + i * 3.1, x = -34.8 + (z - 41) * .1; b.garis([[x, z], [x + 5.2, z + 4.2]], .12, .09, P); }
    for (let i = 0; i <= 12; i++) b.garis([[30 + i * 2.62, 36.4], [30 + i * 2.62, 41.2]], .1, .1, P);
    for (let i = 0; i < 28; i++) b.garis([[8 + i * 7, 120.9], [11.5 + i * 7, 120.9]], .14, .09, P); for (let i = 0; i < 8; i++) b.garis([[-12.6 + i * 1.3, 31], [-12.6 + i * 1.3, 34]], .6, .1, P);

    b.nTanah = b.i.length;
    /* blok utama */
    S.BLOK.forEach(B => blok(b, B));
    /* ruang belakang blok dewan (aras 1 dan 2) */
    [1, 2].forEach(f => { const y = FB + (f - 1) * FH, t = 1.9 + .75 + (f - 1) * 1.5; b.set(f, f - 1, 0); b.anim(t, .5, 1, 0); if (f === 1) { b.box(-16.8, 0, -38.2, -5.7, y, -28.1, '#9A958C', 0); b.box(9.6, 0, -38.2, 16.4, y, -28.1, '#9A958C', 0); b.box(-5.7, 0, -38.2, 9.6, y, -28.1, '#9A958C', 0); } else b.box(-16.8, y - .25, -38.2, 16.4, y, -28.1, '#BFB39B', 0); b.anim(t + .4, .7, 0, y); b.box(-16.8, y, -38.3, 16.4, y + FH - .25, -38.1, f === 1 ? '#D9C49E' : C.krim, 5); b.anim(t + .9, .5, 0, y); for (let i = 0; i < 12; i++) [1, -1].forEach(q => tingkap(b, -16 + i * 2.7, -13.9 + i * 2.7, y + 1, y + 2.6, -38.2, q, '#EFE9DC')); b.anim(t + .3, .6, 0, y); if (f === 1) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) if (j) b.box(-5.7 + i * 5.1 - .25, y, -20 - j * 6 - .25, -5.7 + i * 5.1 + .25, y + FH - .25, -20 - j * 6 + .25, C.kelabu, 5); });
    /* menara tangga */
    menara(b, -25, -38.2, -21.4, -28.4, 3, .6); menara(b, 21, -38.2, 25.4, -28.4, 3, .9); menara(b, -19.2, 15, -15.6, 27.8, 3, .2); menara(b, 20.2, 15.2, 25, 27.8, 3, .5);
    { const f = 3, y = FB + (f - 1) * FH, t = 1.9 + .45 + (f - 1) * 1.5; b.set(3, 2, 0); b.anim(t, .5, 1, 0); b.box(-24.2, y - .25, 15.4, -19.4, y, 23.8, '#BFB39B', 0); b.anim(t + .3, .7, 0, y); b.box(-24.2, y, 15.4, -24, y + FH - .25, 23.8, C.krim, 5); b.box(-24.2, y, 23.6, -19.4, y + FH - .25, 23.8, C.krim, 5); b.box(-19.6, y, 15.4, -19.4, y + FH - .25, 23.8, C.krim, 5); b.anim(t + .9, .4, 0, y); tingkap(b, -23.4, -20.2, y + 1, y + 2.5, 23.7, 1, '#EFE9DC'); }
    /* bumbung utama */
    const yr = FB + 3 * FH; b.set(4, 3, 0);
    [[-25.1, -30.5, -12.2, 24, 0], [14.4, -30.5, 27.5, 24, .35], [-19.9, 13.9, 21.2, 29.1, .2], [-18, -39.6, 17.8, -26.2, .6], [-25.6, -39.9, -16, -27.6, .7], [15.6, -39.9, 26.4, -27.6, .8], [19.6, 20.4, 27.7, 29.3, .5]].forEach((r, i) => { b.anim(7 + r[4], .85, 1, 0); b.hip(r[0], r[1], r[2], r[3], yr, .4, i % 2 ? C.bumbung : C.bumbung2); });
        /* bumbung rendah melengkung di hadapan dewan */
    b.bend = true; b.set(3, 2, 0); b.anim(5.6, .8, 1, 0); const y2 = FB + 2 * FH; potong(-13.2, 15.4, 3.2).forEach(p => { b.quad([p[0], y2 - .1, -14.9], [p[1], y2 - .1, -14.9], [p[1], y2 + 1.7, -22.6], [p[0], y2 + 1.7, -22.6], C.bumbung2, 1); b.quad([p[1], y2 + .7, -27.3], [p[0], y2 + .7, -27.3], [p[0], y2 + 1.7, -22.6], [p[1], y2 + 1.7, -22.6], C.bumbung2, 1); b.box(p[0], y2 - .35, -15, p[1], y2 - .08, -14.85, C.putih, 0); });
    /* kanopi jalur merah jambu */
    b.set(1, 0, 0); b.anim(6.6, .6, 1, 0); potong(-12.6, 14.6, .9).forEach((p, i) => { b.quad([p[0], 2.95, -12.3], [p[1], 2.95, -12.3], [p[1], 3.45, -15.2], [p[0], 3.45, -15.2], i % 2 ? '#F4EFE8' : '#D77A86', 0); }); b.bend = false; for (let i = 0; i < 7; i++) b.box(-12.4 + i * 4.4, .1, -11.5 + 1.2 * (1 - Math.abs(i - 3) / 3) - .9, -12.3 + i * 4.4, 3, -11.4 + 1.2 * (1 - Math.abs(i - 3) / 3) - .9, '#C9CDD2', 6);
    /* papan nama */
    b.set(2, 1, 0); b.anim(7.4, .5, 1, 0); { const y = FB + FH; b.quad([-3.6, y + .02, -14.62], [5.9, y + .02, -14.62], [5.9, y + 1, -14.62], [-3.6, y + 1, -14.62], '#FFFFFF', 7, uvq('banner')); }
    b.quad([-7, FB + FH + .02, 28.05 + 0], [7, FB + FH + .02, 28.05], [7, FB + FH + .92, 28.05], [-7, FB + FH + .92, 28.05], '#FFFFFF', 7, uvq('banner'));
    b.set(3, 2, 0); b.quad([3, FB + 2 * FH + .06, 28.05], [9, FB + 2 * FH + .06, 28.05], [9, FB + 2 * FH + .82, 28.05], [3, FB + 2 * FH + .82, 28.05], '#FFFFFF', 7, uvq('pPejabat'));
    b.set(1, 0, 0); b.quad([-3, FB + 2.55, -14.4], [5.4, FB + 2.55, -14.4], [5.4, FB + 3.3, -14.4], [-3, FB + 3.3, -14.4], '#FFFFFF', 7, uvq('pDewan'));
    /* bata merah di kaki koridor */
    b.set(0, 0, 0); b.anim(7, .5, 0, 0); [[-13.05, -10, -12.35, 12], [14.7, -10, 15.35, 12]].forEach(p => { b.box(p[0], .1, p[1], p[2], .75, p[3], C.bata, 0); b.box(p[0] - .02, .72, p[1] - .02, p[2] + .02, .84, p[3] + .02, C.putih, 0); }); for (let z = -9.4; z < 12; z += 1.5) [[-12.7], [15.02]].forEach(p => { b.cyl(p[0], z, .42, .84, 1.5, 6, '#4E8F3A', 10, .16); });
    [[-10, 14.6], [12, 14.6]].forEach(p => { b.box(p[0] - 2, .1, p[1] - .6, p[0] + 2, .8, p[1] + .1, C.bata, 0); });
    papan(b, 1.2, .5, 13.9, 6.4, .8, 'pDataran', Math.PI, true);

    /* tiang bendera */
    const bendera = (x, z, h, k, s = 1, ang = .5) => { b.anim(9.6, .8, 0, 0); b.cyl(x, z, .07, 0, h, 6, '#E9EDF0', 6, .05); b.cyl(x, z, .16, h, h + .22, 6, C.emas, 6); const u = UV[k], n = 7, W = 2.6 * s, H = 1.3 * s, dx = Math.cos(ang), dz = Math.sin(ang); b.anim(10.2, .5, 3, 0); for (let i = 0; i < n; i++) { const a = i / n, c = (i + 1) / n; b.quad([x + dx * W * a, h - H - .1, z + dz * W * a], [x + dx * W * c, h - H - .1, z + dz * W * c], [x + dx * W * c, h - .1, z + dz * W * c], [x + dx * W * a, h - .1, z + dz * W * a], '#FFFFFF', 7, [[u[0] + (u[2] - u[0]) * a, u[3]], [u[0] + (u[2] - u[0]) * c, u[3]], [u[0] + (u[2] - u[0]) * c, u[1]], [u[0] + (u[2] - u[0]) * a, u[1]]], [W * a, W * c, W * c, W * a]); } };
    bendera(11, 34, 12, 'my', 1.25); bendera(8.6, 35.2, 11, 'jhr', 1.15); bendera(13.4, 32.8, 11, 'bsk', 1.05); b.anim(9.2, .5, 0, 0); b.box(7, 0, 32, 15, .55, 36.4, C.bata, 0); b.box(6.9, .55, 31.9, 15.1, .68, 36.5, C.putih, 0); for (let i = 0; i < 14; i++) b.cyl(7.6 + (i % 7) * 1.15, i < 7 ? 32.5 : 36, .4, .68, 1.35, 6, i % 3 ? '#5FA33E' : '#C93E58', 10, .12);

    /* anjung tinggi, laluan berbumbung, bangunan sokongan */
    b.set(0, 0, 0); b.anim(6.6, .7, 0, 0); b.setF({ ox: -12, oz: 41.5, ang: -.32 }); dirian(b, -2.7, -9.6, 2.7, 9.6, 0, 5.4, C.bumbung, { n: 3, tiang: '#8E2B22', pitch: .35 }); b.setF(null);
    b.anim(6.9, .7, 0, 0); LALUAN.forEach(l => dirian(b, l[0], l[1], l[2], l[3], .08, 2.6, C.bumbung, { tiang: '#6B7680', pitch: .28 }));
    dirian(b, -16, 48, -12.6, 76, .06, 2.4, C.atapmerah, { tiang: '#8B8F96', pitch: .25, rabung: '#8E2B22' }); dirian(b, 29.4, 36.4, 62, 41.2, .06, 2.7, C.bumbung, { tiang: '#6B7680', pitch: .22 });
    dirian(b, -2.6, 33.4, 7.4, 40.6, .08, 3, C.bumbung2, { n: 2, tiang: '#C2202E', pitch: .5 }); b.box(-2, .08, 34, 6.8, .3, 40, '#C9B08A', 0); b.box(-1.4, .3, 34.6, 6.2, .75, 35.1, '#7B4A2C', 0); b.box(-1.4, .3, 38.9, 6.2, .75, 39.4, '#7B4A2C', 0);
    dirian(b, 3.8, 59.8, 8.2, 65.2, .1, 2.6, C.bumbung, { n: 1, tiang: '#8DB255', pitch: .55 }); b.cyl(6, 62.5, .7, .1, .75, 8, '#B9B3A6');
    dirian(b, -18, -62, -13.6, -57.4, .1, 2.5, C.terakota, { n: 1, tiang: '#8DB255', pitch: .55 }); b.cyl(-15.8, -59.7, .7, .1, .75, 8, '#8FA57A'); for (let i = 0; i < 6; i++) b.cyl(-15.8 + Math.cos(i * 1.05) * 1.35, -59.7 + Math.sin(i * 1.05) * 1.35, .2, .1, .5, 6, '#6A4A32');
    b.anim(6.2, .8, 0, 0); SOKONG.forEach(s => { b.box(s.x0, 0, s.z0, s.x1, s.h, s.z1, '#EAD6B0', 5, 'tb'); b.box(s.x0 - .03, 0, s.z0 - .03, s.x1 + .03, .8, s.z1 + .03, '#9E3B33', 0, 'tb'); const n = Math.floor((s.z1 - s.z0) / 3); for (let i = 0; i < n; i++) { const z = s.z0 + .8 + i * (s.z1 - s.z0 - .8) / n; b.quad([s.x1 + .05, 1.1, z + 1.7], [s.x1 + .05, 1.1, z], [s.x1 + .05, 2.3, z], [s.x1 + .05, 2.3, z + 1.7], C.kaca, 2); b.quad([s.x0 - .05, 1.1, z], [s.x0 - .05, 1.1, z + 1.7], [s.x0 - .05, 2.3, z + 1.7], [s.x0 - .05, 2.3, z], C.kaca, 2); } });
    b.anim(7.2, .7, 1, 0); SOKONG.forEach(s => b.hip(s.x0 - .9, s.z0 - .9, s.x1 + .9, s.z1 + .9, s.h, .42, C.bumbung));
    /* dapur kantin (tiada label dalam pelan) */
    b.setF({ ox: -12.4, oz: -73.4, ang: .42 }); b.anim(5, .8, 0, 0); b.box(0, 0, 0, 18, 3.2, 9, '#EAD6B0', 5, 'tb'); b.anim(6.6, .7, 1, 0); b.hip(-1, -1, 19, 10, 3.2, .42, C.bumbung); b.setF(null);
    /* kuarters guru */
    [[-26, -110], [-13.5, -112]].forEach((p, i) => { const A = 122.5 * Math.PI / 180, c = Math.cos(A), s = Math.sin(A); b.setF({ ox: p[0] - 10 * c - 4 * s, oz: p[1] + 10 * s - 4 * c, ang: A }); b.anim(4 + i * .4, 1.2, 0, 0); b.box(0, 0, 0, 20, 6.2, 8, '#F0E2C4', 5, 'tb'); for (let q = 0; q < 2; q++) for (let k = 0; k < 6; k++) { tingkap(b, 1 + k * 3.2, 2.8 + k * 3.2, 1 + q * 3.1, 2.4 + q * 3.1, 8, 1, '#F7F3EA', 2); tingkap(b, 1 + k * 3.2, 2.8 + k * 3.2, 1 + q * 3.1, 2.4 + q * 3.1, 0, -1, '#F7F3EA', 2); } b.anim(6 + i * .3, .7, 1, 0); b.hip(-1, -1, 21, 9, 6.2, .5, C.bumbung2); }); b.setF(null);

    /* pondok keselamatan dan gerbang */
    b.anim(7.4, .7, 0, 0); b.box(5.8, 0, 111, 12.2, 2.9, 115.2, '#F0E2C4', 5, 'tb'); b.box(5.75, 0, 110.95, 12.25, .9, 115.25, C.merah, 0, 'tb'); b.quad([6.4, 1.1, 115.26], [11.6, 1.1, 115.26], [11.6, 2.4, 115.26], [6.4, 2.4, 115.26], C.kaca, 2); b.quad([5.74, 1.1, 111.4], [5.74, 1.1, 114.8], [5.74, 2.4, 114.8], [5.74, 2.4, 111.4], C.kaca, 2);
    b.anim(8, .7, 1, 0); b.hip(4.8, 110, 13.2, 116.2, 2.9, .5, C.atapmerah, { rabung: '#8E2B22' });
    b.anim(8, .8, 0, 0); [[-13, 110.6], [2.2, 110.6]].forEach(p => { b.box(p[0] - .5, 0, p[1] - .5, p[0] + .5, 5.4, p[1] + .5, '#7E1423', 0); b.box(p[0] - .62, 0, p[1] - .62, p[0] + .62, 1, p[1] + .62, C.emas, 6); b.box(p[0] - .6, 5.2, p[1] - .6, p[0] + .6, 5.6, p[1] + .6, C.emas, 6); });
    b.anim(8.7, .8, 1, 0); b.box(-13.8, 5.6, 109.9, 3, 5.9, 111.3, C.emas, 6); b.hip(-14, 109.4, 3.2, 111.8, 7.75, .7, C.atapmerah, { rabung: '#8E2B22' }); b.box(-12.4, 5.9, 110.3, 1.6, 7.7, 110.9, '#3A0A13', 0); b.quad([-12.2, 5.95, 110.96], [1.4, 5.95, 110.96], [1.4, 7.65, 110.96], [-12.2, 7.65, 110.96], '#FFFFFF', 7, uvq('gerbang')); b.quad([1.4, 5.95, 110.24], [-12.2, 5.95, 110.24], [-12.2, 7.65, 110.24], [1.4, 7.65, 110.24], '#FFFFFF', 7, uvq('gerbang'));
    b.anim(8.6, .6, 0, 0); b.cyl(-22, 114, .1, 0, 2.6, 5, '#C9CDD2'); dirian(b, -24.6, 111.6, -19.4, 116.6, .05, 2.4, '#ECEAE4', { n: 1, tiang: '#C9CDD2', pitch: .8, rabung: false });

    /* astaka padang (struktur bumbung merah pada satelit) */
    b.anim(7.8, .7, 0, 0); b.box(33.6, .1, 48, 46.4, .7, 55.4, '#C9B08A', 0); for (let i = 0; i < 3; i++) b.box(34.2, .7, 48.4 + i * 1.7, 45.8, .7 + (3 - i) * .42, 50.1 + i * 1.7, ['#C2202E', '#EFC964', '#C2202E'][i], 0); dirian(b, 33.2, 47.6, 46.8, 55.8, .7, 3.2, C.atapmerah, { n: 3, tiang: '#F0EADB', pitch: .45, rabung: '#8E2B22' });
    /* gol, tiang bola jaring, taman permainan */
    b.anim(9, .6, 0, .1); const gol = (x, z, s, w = 5, h = 2.1) => { [[-w / 2], [w / 2]].forEach(k => b.box(x - .06, .1, z + k[0] - .06, x + .06, .1 + h, z + k[0] + .06, '#FFFFFF', 0)); b.box(x - .06, h + .04, z - w / 2, x + .06, h + .16, z + w / 2, '#FFFFFF', 0); for (let i = 0; i <= 10; i++) { const k = z - w / 2 + w * i / 10; b.quad([x, h + .1, k - .012], [x, h + .1, k + .012], [x + 1.4 * s, .1, k + .012], [x + 1.4 * s, .1, k - .012], '#E8ECEE', 14); } for (let i = 1; i < 6; i++) { const k = i / 6; b.quad([x + 1.4 * s * k, h + .1 - h * k - .012, z - w / 2], [x + 1.4 * s * k, h + .1 - h * k - .012, z + w / 2], [x + 1.4 * s * k, h + .1 - h * k + .012, z + w / 2], [x + 1.4 * s * k, h + .1 - h * k + .012, z - w / 2], '#E8ECEE', 14); } }; gol(14, 79.5, -1); gol(76, 79.5, 1); 
    [[30.6, 27.7, 1], [59, 27.7, -1]].forEach(p => { b.cyl(p[0], p[1], .08, .1, 3.1, 6, '#C2202E'); b.box(Math.min(p[0], p[0] + .5 * p[2]), 3, p[1] - .02, Math.max(p[0], p[0] + .5 * p[2]), 3.05, p[1] + .02, '#C2202E', 0); b.cyl(p[0] + .7 * p[2], p[1], .24, 3, 3.06, 8, '#F08A2C'); });
    { const x = 35, z = -28.6; b.box(x - 1, .12, z - 1, x + 1, 1.6, z + 1, '#2467B0', 0, 'tb'); b.box(x - 1.1, 1.5, z - 1.1, x + 1.1, 1.65, z + 1.1, '#EFC964', 0); b.hip(x - 1.3, z - 1.3, x + 1.3, z + 1.3, 3.4, .8, '#C2202E', { fascia: false, rabung: false }); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => b.box(x + q[0] - .06, 1.6, z + q[1] - .06, x + q[0] + .06, 3.4, z + q[1] + .06, '#2E9A5B', 0)); b.quad([x + 1, .2, z + 3.6], [x + 1, .2, z + 3.6], [x + 1, 1.6, z + 1], [x + 1, 1.6, z + 1], '#F08A2C', 0); b.quad([x - .5, .25, z + 4], [x + .5, .25, z + 4], [x + .5, 1.6, z + 1], [x - .5, 1.6, z + 1], '#F08A2C', 6); b.box(x + 3, .12, z + .2, x + 3.12, 2.3, z + .32, '#7B4FB0', 0); b.box(x + 3, .12, z + 3, x + 3.12, 2.3, z + 3.12, '#7B4FB0', 0); b.box(x + 3, 2.2, z + .2, x + 3.12, 2.32, z + 3.12, '#7B4FB0', 0); [1.1, 2.1].forEach(k => b.box(x + 2.85, .55, z + k - .2, x + 3.25, .62, z + k + .2, '#C2202E', 0)); }
    papan(b, 28.5, 1, 49.2, 4.4, .55, 'pPadang', 0); papan(b, 34, 1, 19.4, 5, .72, 'pGel', 0); papan(b, 5, 1.4, -40.2, 3, .66, 'pKantin', Math.PI / 6); papan(b, -19, 1, -42.6, 3.4, .6, 'pSains', Math.PI / 2); papan(b, 31.8, 1.1, -15, 2.6, .6, 'pPpki', -1.06);
    /* tiang QR pautan sekolah, bertaburan di seluruh kampus */
    if (UV.qr) { b.anim(9.3, .6, 0, 0); (window.SKTBT_PAUTAN.tiang || []).forEach(([x, z, a = 0]) => { papan(b, x, .95, z, 1.9, 2.34, 'qr', a * Math.PI / 180); const f = { ox: x, oz: z, ang: a * Math.PI / 180 }; b.setF(f); b.box(-1.02, 3.29, -.1, 1.02, 3.41, .1, C.emas, 6); b.box(-1.02, .85, -.1, 1.02, .95, .1, C.emas, 6); b.box(-1.03, .85, -.09, -.93, 3.41, .09, C.emas, 6); b.box(.93, .85, -.09, 1.03, 3.41, .09, C.emas, 6); b.box(-1, 0, -.3, 1, .16, .3, '#7E1423', 0); b.setF(null); }); }
    /* kon larian halangan */
    b.anim(9.8, .4, 0, .1); for (let i = 0; i < 8; i++) b.cyl(19 + i * 2.6, 95, .24, .1, .75, 7, i % 2 ? '#F08A2C' : '#F2C230', 0, .03); [[17.5, 72], [17.5, 87.5], [31.5, 72], [31.5, 87.5]].forEach(p => b.cyl(p[0], p[1], .2, .1, .55, 7, '#C2202E', 0, .03));

    /* pagar */
    b.anim(8.4, .9, 0, 0); const pg = K('kampus'); for (let i = 0; i < pg.length; i++) { const a = pg[i], c = pg[(i + 1) % pg.length]; if (i >= 17 && i <= 19) continue; const l = Math.hypot(c[0] - a[0], c[1] - a[1]), n = Math.ceil(l / 3); for (let k = 0; k < n; k++) { const x = a[0] + (c[0] - a[0]) * k / n, z = a[1] + (c[1] - a[1]) * k / n; b.box(x - .05, 0, z - .05, x + .05, 1.7, z + .05, '#3F6B4A', 14, 'b'); } const dx = (c[0] - a[0]) / l * .03, dz = (c[1] - a[1]) / l * .03; b.mode = 7; [.35, .8, 1.25, 1.62].forEach(h => b.quad([a[0], h, a[1]], [c[0], h, c[1]], [c[0], h + .05, c[1]], [a[0], h + .05, a[1]], '#4C7D58', 0, [[-.025, 0], [-.025, 0], [.025, 0], [.025, 0]])); b.mode = 0; }
    /* tiang lampu */
    const lampu = [[-24.5, -10], [-24.5, 40], [-20, 66], [-19, 92], [-15, 107], [26.6, 44], [64.5, 46], [10, 48.5], [-10.6, 11.8], [13, 11.8], [-10.6, -9.6], [13, -9.6], [24, 30.8], [30, -34], [61, 18], [-20.5, -90], [30, 100.6], [62, 103], [8, 58], [82, 62]]; b.anim(8.8, .6, 0, 0); lampu.forEach(p => { b.cyl(p[0], p[1], .07, 0, 5, 5, '#4A3A20', 6, .05); b.box(p[0] - .3, 5, p[1] - .3, p[0] + .3, 5.14, p[1] + .3, '#8C6018', 6); b.box(p[0] - .2, 4.8, p[1] - .2, p[0] + .2, 5, p[1] + .2, '#FFE9B0', 0); });
    /* deretan rumah teres di timur (Jalan Soga), dipermudah */
    b.anim(9, 1, 0, 0); for (let r = 0; r < 9; r++) { const z = -120 + r * 26; for (let q = 0; q < 2; q++) { const x = 108 + r * 3 + q * 46; b.setF({ ox: x, oz: z, ang: -.35 }); b.box(0, 0, 0, 40, 5.6, 9, '#E8DAC0', 0, 'tb'); b.hip(-.6, -.8, 40.6, 9.8, 5.6, .5, r % 2 ? '#6E4336' : '#824D3C', { rabung: false, fascia: false }); } } b.setF(null);

    /* kren pembinaan, hanya semasa animasi bina */
    [[1, 1, 27, 0], [-8, -48, 23, 2.4], [47, 44, 20, 4.2]].forEach(k => { const [x, z, h, ph] = k; b.set(0, 0, 0); const kr = (mode, fn) => { b.anim(.9, .9, mode, ph); fn(); }; const v0 = b.v.length; kr(4, () => { for (let i = 0; i < 4; i++) { const dx = i & 1 ? .7 : -.7, dz = i & 2 ? .7 : -.7; b.box(x + dx - .1, 0, z + dz - .1, x + dx + .1, h, z + dz + .1, '#F2B71F', 6); } for (let y = 0; y < h; y += 1.6) { b.box(x - .75, y, z - .75, x + .75, y + .1, z + .75, '#C98F14', 6); } b.box(x - 2, 0, z - 2, x + 2, .5, z + 2, '#8D8A84', 0); }); const uvp = b.v.length; kr(2, () => { b.box(x - .9, h, z - .9, x + .9, h + 1.7, z + .9, '#C2202E', 0); for (let i = 0; i < 2; i++) b.box(x - 7, h + 1.7, z - .5 + i * .9, x + 21, h + 1.86, z - .4 + i * .9, '#F2B71F', 6); for (let i = 0; i < 18; i++) b.box(x - 7 + i * 1.6, h + 1.7, z - .5, x - 6.88 + i * 1.6, h + 2.8, z + .5, '#D9A01A', 6); b.box(x - 7, h + 2.7, z - .06, x + 18, h + 2.84, z + .06, '#F2B71F', 6); b.box(x - 7, h + .2, z - .8, x - 5, h + 1.8, z + .8, '#7D7A74', 0); b.box(x + 14, h - 9, z - .04, x + 14.08, h + 1.8, z + .04, '#333', 0); b.box(x + 12.6, h - 10.2, z - 1, x + 15.4, h - 9, z + 1, '#C98F6A', 0); }); for (let i = uvp; i < b.v.length; i += 20) { b.v[i + 10] = x; b.v[i + 11] = z; } });
    return { b, lampu };
  }

  /* ---------- mesh berulang ---------- */
  function ico(sub) { const t = (1 + Math.sqrt(5)) / 2; let V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(v => { const l = Math.hypot(...v); return v.map(a => a / l); }); let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]; for (let s = 0; s < sub; s++) { const N = []; F.forEach(f => { const m = [[0, 1], [1, 2], [2, 0]].map(e => { const a = V[f[e[0]]], b = V[f[e[1]]], c = a.map((v, i) => v + b[i]), l = Math.hypot(...c); V.push(c.map(v => v / l)); return V.length - 1; }); N.push([f[0], m[0], m[2]], [f[1], m[1], m[0]], [f[2], m[2], m[1]], m); }); F = N; } return { V, F }; }
  function meshPokok(sub, blobs, trunkN) { const o = []; const col = [.62, .62, .62]; for (let k = 0; k < trunkN; k++) { const a = k / trunkN * 6.2832, b = (k + 1) / trunkN * 6.2832, r = .09, r2 = .06, h = .55; const P = [[r * Math.sin(a), 0, r * Math.cos(a)], [r * Math.sin(b), 0, r * Math.cos(b)], [r2 * Math.sin(b), h, r2 * Math.cos(b)], [r2 * Math.sin(a), h, r2 * Math.cos(a)]], n = [Math.sin((a + b) / 2), 0, Math.cos((a + b) / 2)]; [0, 1, 2, 0, 2, 3].forEach(i => o.push(...P[i], ...n, .36, .25, .17, .3)); } const { V, F } = ico(sub); blobs.forEach(([x, y, z, r, s]) => F.forEach(f => f.forEach(i => { const v = V[i], k = 1 + .16 * Math.sin(v[0] * 7 + x * 9) * Math.cos(v[2] * 6 + v[1] * 5); const sh = s * (.74 + .3 * v[1]); o.push(x + v[0] * r * k, y + v[1] * r * .86 * k, z + v[2] * r * k, v[0], v[1], v[2], col[0] * sh, col[1] * sh, col[2] * sh, 254 / 255); }))); return o; }
  function meshSawit(n, ruas = 3) { const o = []; for (let k = 0; k < 4; k++) { const a = k / 4 * 6.2832, b = (k + 1) / 4 * 6.2832, r = .07; const P = [[r * Math.sin(a), 0, r * Math.cos(a)], [r * Math.sin(b), 0, r * Math.cos(b)], [r * Math.sin(b), .62, r * Math.cos(b)], [r * Math.sin(a), .62, r * Math.cos(a)]]; [0, 1, 2, 0, 2, 3].forEach(i => o.push(...P[i], Math.sin(a), 0, Math.cos(a), .42, .33, .22, .3)); } for (let k = 0; k < n; k++) { const a = k / n * 6.2832 + (k % 2) * .2, up = k % 2 ? .16 : .02, c = Math.sin(a), s = Math.cos(a), pts = ruas === 3 ? [[0, .6, .05], [.26, .74 + up, .11], [.52, .66 + up, .085], [.72, .42 + up, .02]] : [[0, .6, .06], [.36, .74 + up, .15], [.72, .42 + up, .03]]; for (let i = 0; i < ruas; i++) { const A = pts[i], B = pts[i + 1], P = [[A[0] * c - A[2] * s, A[1], A[0] * s + A[2] * c], [A[0] * c + A[2] * s, A[1], A[0] * s - A[2] * c], [B[0] * c + B[2] * s, B[1], B[0] * s - B[2] * c], [B[0] * c - B[2] * s, B[1], B[0] * s + B[2] * c]], sh = .52 + .14 * i; [0, 1, 2, 0, 2, 3].forEach(q => o.push(...P[q], c * .4, .9, s * .4, .6 * sh, .62 * sh, .5 * sh, 254 / 255)); } } return o; }
  function meshKereta() { const o = []; const bx = (x0, y0, z0, x1, y1, z1, c, a, tz = 0, tx = 0) => { const P = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0 + tx, y1, z0 + tz], [x1 - tx, y1, z0 + tz], [x1 - tx, y1, z1 - tz], [x0 + tx, y1, z1 - tz]]; [[4, 7, 6, 5, 0, 1, 0], [3, 2, 6, 7, 0, .3, 1], [1, 0, 4, 5, 0, .3, -1], [2, 1, 5, 6, 1, .2, 0], [0, 3, 7, 4, -1, .2, 0]].forEach(f => [0, 1, 2, 0, 2, 3].forEach(i => o.push(...P[f[i]], f[4], f[5], f[6], ...c, a))); }; const B = [.62, .62, .62]; bx(-.85, .28, -2.1, .85, .82, 2.1, B, 253 / 255, .06, .05); bx(-.78, .82, -1.5, .78, 1.42, 1.05, [.12, .16, .2], 100 / 255, .42, .14); bx(-.64, 1.4, -1.06, .64, 1.46, .62, B, 253 / 255); [[-.86, -1.3], [.86, -1.3], [-.86, 1.3], [.86, 1.3]].forEach(w => { for (let k = 0; k < 8; k++) { const a = k / 8 * 6.2832, b = (k + 1) / 8 * 6.2832, r = .33, x = w[0] + Math.sign(w[0]) * .04; o.push(x, .33, w[1], Math.sign(w[0]), 0, 0, .3, .3, .32, .3, x, .33 + r * Math.sin(a), w[1] + r * Math.cos(a), Math.sign(w[0]), 0, 0, .07, .07, .08, .3, x, .33 + r * Math.sin(b), w[1] + r * Math.cos(b), Math.sign(w[0]), 0, 0, .07, .07, .08, .3); } }); [[-.6], [.6]].forEach(k => { bx(k[0] - .16, .56, 2.05, k[0] + .16, .7, 2.14, [1, .95, .8], 101 / 255); bx(k[0] - .16, .56, -2.14, k[0] + .16, .7, -2.05, [.8, .05, .05], 101 / 255); }); return o; }
  function meshBola() { const o = [], { V, F } = ico(1); F.forEach((f, q) => f.forEach(i => o.push(V[i][0], V[i][1], V[i][2], ...V[i], ...(q % 5 ? [.95, .95, .95] : [.12, .12, .14]), .3))); return o; }

  function meshOrang(ringkas) {
    const o = []; const add = (P, n, pt) => [0, 1, 2, 0, 2, 3].forEach(i => o.push(...P[i], ...n[i], pt));
    const tiub = (pt, cx, cz, ys, rs, N = 7, ez = 1) => { if (ringkas) { N = 4; if (ys.length > 3) { const m = ys.length >> 1; ys = [ys[0], ys[m], ys[ys.length - 1]]; rs = [rs[0], rs[m], Math.max(.06, rs[rs.length - 2])]; } rs = rs.map(v => v * 1.15); } for (let j = 0; j < ys.length - 1; j++) for (let k = 0; k < N; k++) { const a = k / N * 6.2832, b = (k + 1) / N * 6.2832; const p = (y, r, t) => [cx + Math.sin(t) * r, y, cz + Math.cos(t) * r * ez], n = t => [Math.sin(t), .12, Math.cos(t)]; add([p(ys[j], rs[j], a), p(ys[j], rs[j], b), p(ys[j + 1], rs[j + 1], b), p(ys[j + 1], rs[j + 1], a)], [n(a), n(b), n(b), n(a)], pt); } };
    tiub(0, 0, 0, [.84, .92, 1.12, 1.3, 1.4, 1.42], [.15, .165, .16, .2, .13, .04], 9, .66); tiub(1, 0, 0, [1.38, 1.46], [.055, .055], 6);
    const bola = (pt, cx, cy, cz, r, f) => { const { V, F } = ico(ringkas ? 0 : 1); F.forEach(t => { const m = t.map(i => V[i]); if (f && !f(m)) return; m.forEach(v => o.push(cx + v[0] * r * .92, cy + v[1] * r * 1.1, cz + v[2] * r, ...v, pt)); }); };
    bola(1, 0, 1.58, 0, .115); [-.042, .042].forEach(x => add([[x - .013, 1.572, .117], [x + .013, 1.572, .117], [x + .013, 1.604, .113], [x - .013, 1.604, .113]], [[0, 0, 1], [0, 0, 1], [0, 0, 1], [0, 0, 1]], 18)); bola(2, 0, 1.6, -.012, .128, m => m.every(v => v[1] > .1 || v[2] < -.05)); bola(3, 0, 1.6, -.014, .132, m => !m.every(v => v[2] > .35 && v[1] < .75)); tiub(3, 0, -.01, [1.16, 1.3, 1.5], [.215, .2, .1], 9, .74);
    [[4, 14, -1], [5, 15, 1]].forEach(([p, q, s]) => { tiub(p, s * .21, 0, [1.08, 1.36, 1.39], [.052, .062, .02], 6); tiub(q, s * .21, 0, [.76, .84, 1.09], [.036, .042, .045], 6); });
    [[6, 8, 16, -1], [7, 9, 17, 1]].forEach(([p, q, r, s]) => { tiub(p, s * .085, 0, [.44, .88], [.062, .088], 6); tiub(q, s * .085, 0, [.08, .46], [.046, .062], 6); const x = s * .085; const b = [[x - .05, 0, -.07], [x + .05, 0, -.07], [x + .05, 0, .16], [x - .05, 0, .16], [x - .045, .1, -.07], [x + .045, .1, -.07], [x + .04, .05, .16], [x - .04, .05, .16]]; [[4, 7, 6, 5, [0, 1, 0]], [3, 2, 6, 7, [0, 0, 1]], [1, 0, 4, 5, [0, 0, -1]], [2, 1, 5, 6, [1, 0, 0]], [0, 3, 7, 4, [-1, 0, 0]]].forEach(f => add([b[f[0]], b[f[1]], b[f[2]], b[f[3]]], [f[4], f[4], f[4], f[4]], r)); });
    tiub(10, 0, 0, [.1, .5, .94], [.23, .19, .155], 10, .78);
    { const b = [[.13, .72, -.02], [.17, .72, -.02], [.17, .72, .24], [.13, .72, .24], [.13, 1.04, -.02], [.17, 1.04, -.02], [.17, 1.04, .24], [.13, 1.04, .24]].map(p => [p[0] + .1, p[1], p[2] - .1]); [[4, 7, 6, 5, [0, 1, 0]], [3, 2, 6, 7, [0, 0, 1]], [1, 0, 4, 5, [0, 0, -1]], [2, 1, 5, 6, [1, 0, 0]], [0, 3, 7, 4, [-1, 0, 0]]].forEach(f => add([b[f[0]], b[f[1]], b[f[2]], b[f[3]]], [f[4], f[4], f[4], f[4]], 11)); }
    return o;
  }

  /* ---------- taburan pokok dan kereta ---------- */
  const dalam = (p, x, z) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; };
  function taburan(low) {
    const dekat = [], jauh = [], sawit = [], kereta = []; const hijau = [[.30, .50, .18], [.24, .44, .16], [.38, .56, .2], [.28, .48, .24], [.44, .58, .22]];
    const tr = (L, x, z, s, sway = 1) => { const r = Math.hypot(x - 8, z + 4), c = hijau[Math.floor(rnd() * 5)]; L.push(x, 0, z, s, rnd() * 6.28, sway, 7.4 + r / 80 + rnd() * .5, 0, c[0] * rr(.85, 1.15), c[1] * rr(.88, 1.12), c[2], 1); };
    [[14, 53, 8], [23.5, 50, 7.5], [8.5, 86, 6.5], [9, 93, 7], [13, 99.6, 6], [7, 80, 5], [20, 106, 9], [27, 109, 9.5], [34, 107, 8.5], [40, 110, 9], [47, 108, 8], [54, 110, 7.5], [66, 111, 9], [73, 108, 8.5], [83, 109, 9.5], [91, 105, 8], [23, 112, 8], [31, 112.5, 7], [44, 113, 7.4], [77, 112.6, 7.6], [-31, 104, 6], [-27, 101, 4], [-24, 104, 4.5], [29, -33, 6], [26.8, -36.6, 5], [41, -25.4, 5.5], [-28, -37, 4.6], [-17, -66, 5], [-12, -64, 4.4], [-11, -50, 4.2], [-17.6, -48.6, 4], [24, 45.4, 5], [68, 52.6, 6], [77.5, 58, 6.5], [82.4, 70, 7], [64, 30, 6], [63, 24, 5.4], [18, 32.6, 4], [23, 33.4, 4.2], [-22.6, 33, 3.6]].forEach(p => tr(dekat, p[0], p[1], p[2]));
    for (let i = 0; i < 26; i++) tr(dekat, rr(-19, -10.5), rr(-69, -46.5), rr(.8, 1.7), .5); for (let i = 0; i < 20; i++) tr(dekat, rr(17, 27.6), rr(30, 34.4), rr(.8, 1.5), .5); for (let i = 0; i < 9; i++) tr(dekat, -6 + i * 1.7, 48.6 + rr(-.3, .3), rr(.8, 1.2), .4);
    const kp = K('kampus'); const nJ = low ? 330 : 760; for (let i = 0; i < nJ * 1.3 && jauh.length < nJ * 12; i++) { let x, z; const q = rnd(); if (q < .34) { x = rr(-65, -43); z = rr(-190, 112); } else if (q < .86) { z = rr(-170, 116); const e = z < -50 ? 22 + (z + 50) * .22 : z < 20 ? 30 + (z + 50) * .5 : z < 45 ? 65 : 65 + (z - 45) * .52; x = e + 2.5 + 36 * Math.pow(rnd(), 1.3); } else { x = rr(66, 200); z = rr(128, 230); } if (dalam(kp, x, z)) continue; tr(jauh, x, z, rr(6, 11)); }
    const st = low ? 13 : 9.5; for (let x = -300; x < -78; x += st) for (let z = -270; z < 260; z += st * .9) { if (rnd() < .06) continue; const X = x + ((Math.round(z / st) & 1) * st / 2) + rr(-1, 1), Z = z + rr(-1, 1); if (Math.hypot(X, Z) > 300) continue; const c = [.2, .4, .17]; sawit.push(X, 0, Z, rr(8, 10.5), rnd() * 6.28, .6, 7.6 + Math.hypot(X, Z) / 90, 0, c[0] * rr(.85, 1.2), c[1] * rr(.85, 1.15), c[2], 1); }
    [[31, -36], [21.4, -45.6], [-23, 100], [-26.5, 98], [66, 60], [60, 47.4], [28, 18.6]].forEach(p => sawit.push(p[0], 0, p[1], rr(5.5, 7), rnd() * 6, .7, 8.6 + rnd(), 0, .28, .5, .2, 1));
    const cr = [[.92, .92, .93], [.72, .74, .77], [.1, .1, .12], [.75, .08, .1], [.95, .78, .1], [.12, .25, .5], [.35, .36, .4], [.55, .12, .2], [.85, .86, .88]]; const kr = (x, z, r, i) => { const c = cr[Math.floor(rnd() * cr.length)]; kereta.push(x, .06, z, 1, r, 0, 9.2 + i * .035, 0, ...c, 1); };
    let n = 0; for (let i = 0; i < 16; i++) if (rnd() < .82) { const z = 44.6 + i * 3.1, x = -32.4 + (z - 44) * .1; kr(x, z, .89, n++); } for (let i = 0; i < 9; i++) if (rnd() < .8) kr(-36.9, -15.2 + i * 5.6, 0, n++); for (let i = 0; i < 12; i++) if (rnd() < .85) kr(31.3 + i * 2.62, 38.8, Math.PI, n++); [[-20, 33.5], [-17.4, 33.5]].forEach(p => kr(p[0], p[1], 0, n++)); [[-22, -95], [-3, -100]].forEach(p => kr(p[0], p[1], .5, n++));
    return { dekat, jauh, sawit, kereta };
  }

  function lengkap(eng, imgs, low) {
    eng.atlas(atlas(imgs)); const { b, lampu } = bina(); eng.lampu = new Float32Array(lampu.slice(0, 20).flat()); const g = b.pack(); eng.static(g);
    const t = taburan(low); const F = a => new Float32Array(a);
    const mD = meshPokok(low ? 0 : 1, [[0, .72, 0, .3, 1], [.2, .6, .1, .22, .9], [-.17, .62, -.12, .23, .95], [.02, .56, -.2, .2, .85]], 6);
    eng.instanced(mD, F(t.dekat), false, 80); eng.instanced(meshPokok(0, [[0, .72, 0, .34, 1], [.14, .56, .08, .24, .86]], 4), F(t.jauh), false, 80);
    /* sawit: bentuk penuh berhampiran kampus, bentuk ringkas di kejauhan */
    const sd = [], sj = []; for (let i = 0; i < t.sawit.length; i += 12) { const q = t.sawit.slice(i, i + 12); (q[0] > -128 && Math.abs(q[2]) < 150 ? sd : sj).push(...q); }
    eng.instanced(meshSawit(low ? 7 : 10), F(sd), false, 80); eng.instanced(meshSawit(low ? 5 : 6, 2), F(sj), false, 110).noShadow = true;
    /* dua kenderaan bergerak + tiga bola di hujung tampalan dinamik */
    eng.instanced(meshKereta(), F(t.kereta));
    const gerak = eng.instanced(meshKereta(), F([0, -9, 0, 1, 0, 0, 9, 0, .95, .78, .1, 1, 0, -9, 0, 1, 0, 0, 9, 0, .75, .08, .1, 1]), true);
    const bola = eng.instanced(meshBola(), F(Array.from({ length: 6 }, (_, i) => [0, -9, 0, i ? .13 : .16, 0, 0, 9, 0, 1, 1, 1, 0]).flat()), true);
    eng.glow(lampu.flatMap(p => [p[0], 4.9, p[1], 5.5, 1, .66, .26]).concat([[-6, 4, 110.5], [1, 4, -13], [4, 3, 26]].flatMap(p => [p[0], p[1], p[2], 9, .9, .5, .2])));
    return { verts: g.n, tris: g.ib.length / 3, gerak, bola };
  }
  window.SKModel = { lengkap, meshOrang, TAPAK, SOKONG, LALUAN, telinga, dalam, hex };
})();
