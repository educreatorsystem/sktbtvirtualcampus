/* Animasi murid PJ di padang, guru berjalan dan pergerakan harian kampus */
(function () {
  'use strict';
  const S = window.SKTBT, { FH, FB } = S; let sd = 99; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rnd(), pick = a => a[Math.floor(rnd() * a.length)];
  const H = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const KULIT = ['#C98F62', '#B97F55', '#D9A67C', '#A66E48', '#8A5A3B'].map(H), RAMBUT = ['#1B1512', '#241A14', '#120F0E'].map(H);
  const RUMAH = [['#D21F2B', '#7E0F18'], ['#1F5FC4', '#143E86'], ['#F4C81E', '#B98A05'], ['#1E9A4C', '#0F5E2C']].map(a => a.map(H));
  const orang = [];

  class Orang {
    constructor(o) { Object.assign(this, { x: 0, y: 0, z: 0, r: 0, sc: 1, lv: 0, fase: rnd() * 6.28, laju: 0, hip: [0, 0], lutut: [0, 0], ln: [0, 0], angkat: 0, condong: 0, naik: 0 }, o); this.i = orang.length; orang.push(this); }
    /* kitar berjalan atau berlari ikut kelajuan */
    gait(dt, v) { const run = v > 2.1, st = run ? 1.5 : .74; this.fase += dt * v / (st * this.sc) * 3.1416; const s = Math.sin(this.fase), c = Math.cos(this.fase), A = Math.min(1, v / 1.1) * (run ? .82 : .46); this.hip[0] = -s * A; this.hip[1] = s * A; this.lutut[0] = Math.max(0, -c) * (run ? 1.35 : .75) * Math.min(1, v); this.lutut[1] = Math.max(0, c) * (run ? 1.35 : .75) * Math.min(1, v); const L = run ? .95 : .42; this.ln[0] = s * L * Math.min(1, v); this.ln[1] = -s * L * Math.min(1, v) * (this.fail ? .15 : 1) - (this.fail ? .25 : 0); this.angkat = run ? .16 : .05; this.condong = run ? .16 : .02; this.naik = Math.abs(c) * (run ? .07 : .022) * Math.min(1, v); }
    diam(dt) { this.fase += dt; const k = Math.min(1, dt * 8); this.hip[0] += -this.hip[0] * k; this.hip[1] += -this.hip[1] * k; this.lutut[0] += -this.lutut[0] * k; this.lutut[1] += -this.lutut[1] * k; this.ln[0] += (Math.sin(this.fase * 1.3) * .05 - this.ln[0]) * k; this.ln[1] += ((this.fail ? -.7 : -Math.sin(this.fase * 1.1) * .05) - this.ln[1]) * k; this.angkat += (.06 - this.angkat) * k; this.condong += -this.condong * k; this.naik = 0; }
    pusing(a, dt, w = 9) { let d = a - this.r; d = Math.atan2(Math.sin(d), Math.cos(d)); this.r += d * Math.min(1, dt * w); }
    ke(x, z, v, dt) { const dx = x - this.x, dz = z - this.z, l = Math.hypot(dx, dz); if (l < .12) return true; const s = Math.min(l, v * dt); this.x += dx / l * s; this.z += dz / l * s; this.pusing(Math.atan2(dx, dz), dt); this.gait(dt, v); return false; }
  }

  const murid = (o, rumah) => { const pr = rnd() < .5, R = RUMAH[rumah ?? Math.floor(rnd() * 4)]; return new Orang(Object.assign({ sc: rr(.74, .86), top: R[0], bot: H('#1C2233'), skin: pick(KULIT), tud: pr, head: pr ? pick([H('#F4F4F2'), R[1], H('#1B1B20')]) : pick(RAMBUT), jenis: 'pj' }, o)); };
  const seragam = o => { const pr = rnd() < .5; return new Orang(Object.assign({ sc: rr(.72, .84), top: pr ? H('#F7F8FA') : H('#F7F8FA'), bot: H('#1D2B55'), skirt: pr, skin: pick(KULIT), tud: pr, head: pr ? H('#F7F8FA') : pick(RAMBUT), jenis: 'murid' }, o)); };
  const guru = o => { const pr = rnd() < .62, k = pick(['#8E2F5C', '#1F7A8C', '#C05A2B', '#5B3F8C', '#2E7D4F', '#B0203A', '#D9A441', '#3C5FA8']); return new Orang(Object.assign({ sc: rr(.95, 1.05), top: H(k), bot: pr ? H(k).map(v => v * .82) : H(pick(['#23262E', '#3A3128', '#2B3547'])), skirt: pr, skin: pick(KULIT), tud: pr, head: pr ? H(pick(['#F1D9C8', '#C9B7E0', '#F2E4B8', '#33333A', '#C94F6D', '#A9D3D6'])) : pick(RAMBUT), fail: rnd() < .55, jenis: 'guru' }, o)); };

  /* ---------- laluan guru (x, z) mengikut aras ---------- */
  const LAL = [
    [0, [[-31, 62], [-24, 46], [-15, 38], [-6, 31], [1.6, 30], [2.2, 22], [2.2, 12], [2.2, 30], [-6, 31], [-15, 38], [-24, 46]]],
    [0, [[3, 104], [2.5, 86], [2.5, 70], [1.6, 58], [4, 46], [2, 31], [4, 46], [1.6, 58], [2.5, 70], [2.5, 86]]],
    [0, [[-7, -6], [6, -8], [9, 6], [0, 10], [-9, 6]]], [0, [[12, 10], [12, -8], [4, -11.4], [-10, -9], [-10, 10], [2, 12]]],
    [0, [[24, 36], [20, 44], [38, 44], [56, 44], [38, 44], [20, 44]]], [0, [[29.8, -20], [33.6, -14], [40, -2], [46, 9], [40, -2], [33.6, -14]]],
    [0, [[-19.4, -78], [-19.4, -62], [-19.4, -47], [-8, -42.2], [1, -42.2], [-8, -42.2], [-19.4, -47], [-19.4, -62]]], [0, [[24, 40], [27, 22], [28.4, 4], [28, -12], [29.8, -22], [28, -12], [28.4, 4], [27, 22]]],
    [0, [[-27.4, 6], [-27.4, -30], [-27.4, 26], [-24, 42]]], [0, [[60, 30], [44, 32], [34, 24], [44, 22]]],
    [1, [[-14.5, 13.6], [-14.5, -25]]], [1, [[16.8, 13.6], [16.8, -25]]], [1, [[-13.6, 16.4], [18.6, 16.4]]],
    [2, [[-14.5, -25], [-14.5, 13.6]]], [2, [[-14.5, 6], [-14.5, -12]]], [2, [[16.8, -24], [16.8, 13.6]]], [2, [[18.6, 16.4], [-13.6, 16.4]]], [2, [[-10, -17], [12, -17]]],
    [3, [[-14.5, 13.6], [-14.5, -25]]], [3, [[16.8, 13.6], [16.8, -25]]], [3, [[-13.6, 16.4], [18.6, 16.4]]], [3, [[16.8, -10], [16.8, 8]]], [3, [[-15, -28.6], [15, -28.6]]]
  ];
  const LSISWA = [[1, [[-14.9, -20], [-14.9, 14]]], [1, [[17.2, 12], [17.2, -22]]], [2, [[17.2, 4], [17.2, -20]]], [3, [[-14.9, 10], [-14.9, -18]]], [0, [[8, -39.9], [4, -40.6], [-10, -42.2], [4, -40.6]]], [0, [[20, -44], [24, -36], [28.4, -14], [24, -36]]], [0, [[4, 2], [10, 12], [-6, 12]]], [0, [[0, 46], [10, 44], [22, 44], [32, 45], [22, 44], [10, 44]]], [2, [[-14.9, -4], [-14.9, 12]]], [3, [[17.2, -2], [17.2, 13]]]];
  const jalan = [];
  const langkah = (o, L, sisi = 0) => { const P = L[1], y = L[0] ? FB + (L[0] - 1) * FH + .03 : .12; const k = Math.floor(rnd() * P.length); Object.assign(o, { lv: L[0], y, P, k, v: rr(.95, 1.35) * (o.jenis === 'guru' ? 1.05 : 1), sisi, rehat: 0 }); const a = P[k], b = P[(k + 1) % P.length], t = rnd(); o.x = a[0] + (b[0] - a[0]) * t + sisi; o.z = a[1] + (b[1] - a[1]) * t; o.k = (k + 1) % P.length; jalan.push(o); };

  /* ---------- zon PJ ---------- */
  const Yp = .11, bola = Array.from({ length: 6 }, () => ({ x: 0, y: -9, z: 0, r: .13 }));
  const pasukan = [], sen = [], lari = [], baling = [], duduk = []; let pengadil, ketua, bs;
  function mulaPJ() {
    /* A: bola sepak mini, separuh padang sebelah kanan */
    for (let t = 0; t < 2; t++) for (let i = 0; i < 6; i++) { const o = murid({ y: Yp, x: 58 + rr(-12, 12), z: 79 + rr(-12, 12) }, t); o.t = t; o.no = i; o.gol = i === 0; pasukan.push(o); }
    pengadil = new Orang({ y: Yp, x: 58, z: 70, sc: 1.02, top: H('#111317'), bot: H('#1A1D24'), skin: KULIT[1], head: RAMBUT[0], jenis: 'guru', gelar: 'Guru PJ' });
    bs = { x: 60, z: 79, y: Yp + .16, vx: 0, vz: 0, vy: 0, o: pasukan[2], tk: .8, skor: 0 };
    /* B: senaman lompat bintang */
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) sen.push(murid({ y: Yp, x: 17 + c * 2.3 + (r % 2) * .5, z: 62 + r * 2.3, r: Math.PI, d: (r + c) * .05 }, r === 1 ? 2 : 3));
    ketua = new Orang({ y: Yp, x: 23, z: 58.4, r: 0, sc: .98, top: H('#D21F2B'), bot: H('#20242E'), skin: KULIT[0], tud: true, head: H('#23252C'), jenis: 'guru', gelar: 'Guru PJ' });
    /* C: larian halangan zigzag */
    for (let i = 0; i < 7; i++) lari.push(Object.assign(murid({ y: Yp }, i % 4), { s: -i * 8 }));
    /* D: balingan bola berpasangan */
    for (let i = 0; i < 4; i++) { const z = 73 + i * 4, a = murid({ y: Yp, x: 20, z, r: 1.571 }, 0), b = murid({ y: Yp, x: 28.5, z, r: -1.571 }, 1); baling.push({ a, b, t: i * .7, d: 0, bola: bola[1 + i] }); }
    /* menunggu giliran di tepi astaka */
    for (let i = 0; i < 6; i++) { const o = murid({ y: Yp, x: 35 + i * 1.7, z: 59.4 + rr(-.2, .2), r: rr(-.3, .3) }); o.sit = true; duduk.push(o); }
  }
  const tuju = (o, x, z, v, dt) => { if (o.ke(x, z, v, dt)) o.diam(dt); };
  function mainBola(dt) {
    const B = bs, X0 = 46, X1 = 75.6, Z0 = 62, Z1 = 97; B.tk -= dt;
    if (B.o) { const o = B.o, gx = o.t ? X0 + 1 : X1 - 1, gz = 79.5, fd = Math.hypot(gx - o.x, gz - o.z); const lawan = pasukan.filter(p => p.t !== o.t && !p.gol); const near = lawan.reduce((m, p) => Math.min(m, Math.hypot(p.x - o.x, p.z - o.z)), 99);
      const tx = gx - Math.sign(gx - o.x) * 3, tz = gz + Math.sin(B.f = (B.f || 0) + dt * 1.4) * 7; tuju(o, tx, tz, 3.1, dt); { const g = 1 - Math.exp(-dt * 13); B.x += (o.x + Math.sin(o.r) * .55 - B.x) * g; B.z += (o.z + Math.cos(o.r) * .55 - B.z) * g; B.y += (Yp + .16 - B.y) * g; }
      if (B.tk < 0) { let dx, dz, v; if (fd < 13 && o.no) { dx = gx + Math.sign(gx - 60) * 2 - B.x; dz = gz + rr(-3.4, 3.4) - B.z; v = 13; B.vy = rr(.6, 2.6); } else { const kw = pasukan.filter(p => p.t === o.t && p !== o && !p.gol).sort((a, b) => Math.abs(a.x - gx) - Math.abs(b.x - gx))[Math.floor(rnd() * 3)]; dx = kw.x + Math.sin(kw.r) * 1.4 - B.x; dz = kw.z + Math.cos(kw.r) * 1.4 - B.z; v = 6.5 + Math.hypot(dx, dz) * .42; B.vy = rr(.2, 1.6); } const l = Math.hypot(dx, dz) || 1; B.vx = dx / l * v; B.vz = dz / l * v; o.sepak = .32; B.o = null; B.tk = .28; }
      else if (near < .75 && rnd() < dt * 1.6) { const p = lawan.sort((a, b) => Math.hypot(a.x - B.x, a.z - B.z) - Math.hypot(b.x - B.x, b.z - B.z))[0]; B.o = p; B.tk = rr(.9, 1.8); }
    } else { B.x += B.vx * dt; B.z += B.vz * dt; B.y += B.vy * dt; B.vy -= 9.8 * dt; if (B.y < Yp + .16) { B.y = Yp + .16; B.vy = Math.abs(B.vy) * .45; if (B.vy < .4) B.vy = 0; } const f = Math.exp(-dt * .85); B.vx *= f; B.vz *= f; if (B.x < X0 || B.x > X1 + (Math.abs(B.z - 79.5) < 2.5 ? 1.2 : 0)) { B.vx *= -.35; B.x = Math.min(Math.max(B.x, X0), X1 + 1); } if (B.z < Z0 || B.z > Z1) { B.vz *= -.4; B.z = Math.min(Math.max(B.z, Z0), Z1); } if (B.tk < 0) for (const p of pasukan) if (Math.hypot(p.x - B.x, p.z - B.z) < .8 && B.y < 1.3) { B.o = p; B.tk = p.gol ? .5 : rr(.7, 2); break; } }
    const kejar = [0, 1].map(t => pasukan.filter(p => p.t === t && !p.gol && p !== B.o).sort((a, b) => Math.hypot(a.x - B.x, a.z - B.z) - Math.hypot(b.x - B.x, b.z - B.z))[0]);
    pasukan.forEach(p => { if (p === B.o) return; if (p.gol) { const gx = p.t ? X1 - .6 : X0 + .6; tuju(p, gx, 79.5 + Math.max(-2.1, Math.min(2.1, (B.z - 79.5) * .35)), 2, dt); if (Math.hypot(p.x - gx, 0) < .3) p.pusing(Math.atan2(B.x - p.x, B.z - p.z), dt); p.angkat = .45; return; }
      const ada = B.o && B.o.t === p.t; if (p === kejar[p.t] && !ada) { tuju(p, B.x, B.z, 3.35, dt); return; } const ar = p.t ? -1 : 1, off = [[0, 0], [-6, 0], [5, -8], [5, 8], [-3, -10], [-3, 10]][p.no]; const tx = Math.min(X1 - 3, Math.max(X0 + 3, 60 + (B.x - 60) * .62 + off[0] * ar + (ada ? 3 * ar : -1.5 * ar) + Math.sin(p.fase * .11 + p.no) * 1.6)), tz = Math.min(Z1 - 1, Math.max(Z0 + 1, 79.5 + (B.z - 79.5) * .4 + off[1] + Math.cos(p.fase * .09 + p.no * 2) * 1.8)); const d = Math.hypot(tx - p.x, tz - p.z); if (d < 1.1) { p.diam(dt); p.pusing(Math.atan2(B.x - p.x, B.z - p.z), dt, 5); } else p.ke(tx, tz, Math.min(3, 1 + d * .4), dt); });
    pasukan.forEach(p => { if (p.sepak > 0) { p.sepak -= dt; const k = Math.sin((1 - Math.max(0, p.sepak) / .32) * 3.14); p.hip[1] = -1.15 * k; p.lutut[1] = .2; p.condong = -.15 * k; } });
    { const px = B.x - 6 + Math.sin(pengadil.fase * .05) * 2, pz = 79.5 + (B.z - 79.5) * .5 - 7, d = Math.hypot(px - pengadil.x, pz - pengadil.z); if (d < 1.4) { pengadil.diam(dt); pengadil.pusing(Math.atan2(B.x - pengadil.x, B.z - pengadil.z), dt, 5); } else pengadil.ke(px, pz, Math.min(2.6, .8 + d * .3), dt); }
    bola[0].x = B.x; bola[0].y = B.y; bola[0].z = B.z; bola[0].r = .15; bola[0].rot = (bola[0].rot || 0) + dt * 6;
  }
  const bintang = (o, t) => { const k = (t * 1.05) % 1, s = .5 - .5 * Math.cos(k * 6.2832); o.angkat = .12 + s * 2.65; o.ln[0] = o.ln[1] = 0; o.naik = Math.abs(Math.sin(k * 6.2832)) * .2; o.hip[0] = o.hip[1] = 0; o.lutut[0] = o.lutut[1] = (1 - Math.abs(Math.sin(k * 6.2832))) * .28; o.kangkang = s * .36; o.condong = 0; };
  function pj(t, dt) {
    mainBola(dt); sen.forEach(o => bintang(o, t + o.d)); bintang(ketua, t);
    lari.forEach(o => { o.s += dt * 3.2; const L = 74, s = ((o.s % L) + L) % L; let x, z, v = 3.2; if (s < 26) { x = 16 + s; const u = (x - 19) / 2.6; const kk = Math.min(1, Math.max(0, (x - 16) / 2.2)) * Math.min(1, Math.max(0, (42 - x) / 2.2)), ks = kk * kk * (3 - 2 * kk); z = 95 + .4 * (1 - ks) + Math.sin(u * 3.1416 + 1.571) * .95 * ks; } else if (s < 30) { x = 42; z = 95.4 + (s - 26); } else if (s < 62) { x = 42 - (s - 30) * .82; z = 99.4; } else { x = 15.8; z = 99.4 - Math.min(4, (s - 62) * .8); if (s > 67) v = 0; } const dx = x - o.x, dz = z - o.z; if (Math.hypot(dx, dz) > 9) { o.x = x; o.z = z; } if (v) { o.pusing(Math.atan2(dx, dz), dt, 12); o.gait(dt, 3.2); } else { o.diam(dt); o.pusing(1.57, dt); } o.x = x; o.z = z; });
    baling.forEach(p => { p.t += dt; const T = 1.7, k = p.t / T; if (k >= 1) { p.t = 0; p.d ^= 1; } const u = Math.min(1, Math.max(0, (k - .22) / .5)), A = p.d ? p.b : p.a, B = p.d ? p.a : p.b, hA = [A.x + Math.sin(A.r) * .3, 1.15, A.z], hB = [B.x + Math.sin(B.r) * .3, 1.15, B.z]; p.bola.x = hA[0] + (hB[0] - hA[0]) * u; p.bola.z = hA[2]; p.bola.y = Yp + 1.15 + Math.sin(u * 3.1416) * 1.7; p.bola.r = .13; const th = k < .22 ? -1.2 - k * 5 : k < .5 ? -2.2 + (k - .22) * 4 : -.5; A.diam(dt); A.ln[0] = A.ln[1] = th; A.condong = k < .4 ? .12 : 0; B.diam(dt); const c = k > .35 ? -1.35 : -.5; B.ln[0] += (c - B.ln[0]) * Math.min(1, dt * 9); B.ln[1] = B.ln[0]; B.lutut[0] = B.lutut[1] = .25; });
    duduk.forEach(o => { o.hip[0] = o.hip[1] = -1.35; o.lutut[0] = o.lutut[1] = 1.25; o.naik = -.62 * o.sc; o.ln[0] = -.7; o.ln[1] = Math.sin(t * 2 + o.i) > .7 ? -2.6 : -.7; o.angkat = .1; o.condong = .05; });
  }
  const kereta = [{ t: 0, P: [[150, 122.6], [4, 122.6], [-5, 119], [-14, 108], [-20, 90], [-24, 62], [-30, 40], [-32, 0], [-32, -70], [-32, -100]] }, { t: 60, P: [[-6.4, 260], [-6.4, 128], [2, 119.6], [60, 119], [200, 119]] }];
  function pandu(dt, buf) { kereta.forEach((k, i) => { if (!k.L) { k.L = [0]; for (let j = 1; j < k.P.length; j++) k.L.push(k.L[j - 1] + Math.hypot(k.P[j][0] - k.P[j - 1][0], k.P[j][1] - k.P[j - 1][1])); } const T = k.L[k.L.length - 1]; k.t += dt * (i ? 7 : 5.5); if (k.t > T + 40) k.t = 0; const s = Math.min(k.t, T), j = Math.max(1, k.L.findIndex(v => v >= s)), u = (s - k.L[j - 1]) / (k.L[j] - k.L[j - 1]), a = k.P[j - 1], b = k.P[j]; const x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u, h = Math.atan2(b[0] - a[0], b[1] - a[1]); k.r = k.r === undefined ? h : k.r + Math.atan2(Math.sin(h - k.r), Math.cos(h - k.r)) * Math.min(1, dt * 2.4); const o = i * 12; buf[o] = x; const had = Math.min(1, s / 6, (T - s) / 6); buf[o + 1] = had <= .01 ? -20 : .07; buf[o + 3] = Math.max(.01, had); buf[o + 2] = z; buf[o + 4] = k.r; k.x = x; k.z = z; k.ada = k.t < T; }); }

  function mula() {
    LAL.forEach((L, i) => { langkah(guru({}), L, 0); if (i < 4 || i === 6) { const o = guru({}); langkah(o, L, .75); } });
    LSISWA.forEach(L => { langkah(seragam({}), L, 0); const o = seragam({}); langkah(o, L, .55); });
    const jaga = new Orang({ y: .1, x: 4.2, z: 112.6, r: -1.2, sc: 1.02, top: H('#DCE6EE'), bot: H('#1B2336'), skin: KULIT[3], head: H('#1B2336'), jenis: 'pengawal' }); jaga.tetap = true;
    mulaPJ(); return new Float32Array(orang.length * 32);
  }
  function kemas(t, dt, buf, gerak, bolaBuf, malam) {
    dt = Math.min(dt, .05);
    jalan.forEach(o => { if (o.rehat > 0) { o.rehat -= dt; o.diam(dt); return; } const p = o.P[o.k]; if (o.ke(p[0] + o.sisi, p[1], o.v, dt)) { o.k = (o.k + 1) % o.P.length; if (rnd() < .22) o.rehat = rr(.8, 3.5); } });
    pj(t, dt); orang.forEach(o => { if (o.tetap) o.diam(dt); });
    orang.forEach((o, i) => { const k = i * 32; buf[k] = o.x; buf[k + 1] = o.y; buf[k + 2] = o.z; buf[k + 3] = o.r; buf[k + 4] = o.hip[0]; buf[k + 5] = o.hip[1]; buf[k + 6] = o.lutut[0]; buf[k + 7] = o.lutut[1]; buf[k + 8] = o.ln[0]; buf[k + 9] = o.ln[1]; buf[k + 10] = o.angkat; buf[k + 11] = o.condong; buf.set(o.top, k + 12); buf[k + 15] = o.fail ? 1 : 0; buf.set(o.bot, k + 16); buf[k + 19] = o.skirt ? 1 : 0; buf.set(o.skin, k + 20); buf.set(o.head, k + 24); buf[k + 27] = o.tud ? 1 : 0; buf[k + 28] = malam && (o.jenis === 'pj' || o.jenis === 'murid' || o.gelar) ? 0 : o.sc; buf[k + 29] = o.naik; buf[k + 30] = o.lv; buf[k + 31] = o.kangkang || 0; });
    if (gerak) pandu(dt, gerak); if (bolaBuf) bola.forEach((b, i) => { const k = i * 12; bolaBuf[k] = b.x; bolaBuf[k + 1] = b.y; bolaBuf[k + 2] = b.z; bolaBuf[k + 3] = malam ? 0 : b.r; bolaBuf[k + 4] = b.rot || t * 3; });
  }
  window.SKOrang = { mula, kemas, orang, kereta, bola, guruIkut: () => jalan.filter(o => o.jenis === 'guru') };
})();
