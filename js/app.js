/* Antara muka SKTBT Virtual Campus */
(function () {
  'use strict';
  const S = window.SKTBT, O = window.SKOrang, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], { FH, FB } = S;
  const param = new URLSearchParams(location.search), tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mudah = /Android|iPhone|iPad|Mobi/i.test(navigator.userAgent) || (navigator.hardwareConcurrency || 8) < 4 || param.has('ringan');
  const rad = d => d * Math.PI / 180, nf = n => Math.round(n).toLocaleString('ms-MY').replace(/\./g, ','), ekar = m => (m / 4046.86).toFixed(m > 8000 ? 1 : 2);
  const st = { mod: '3d', aras: 0, pisah: false, masa: 0, bilik: null, kawasan: null, luas: false, ikut: null, lawat: -1, geser: false, siap: false, giliran: 8 };
  let eng, info3d, orangBuf, peta, W = innerWidth, HH = innerHeight, dpr = 1, t0 = performance.now(), masaBina = 0, laju = 1;

  /* ---------- suasana cahaya ---------- */
  const SUASANA = [
    { n: 'Pagi', sun: [.70, .74, .40], sunCol: [3.3, 2.85, 2.1], sky: [.66, .80, 1.0], gnd: [.46, .42, .28], fog: [.86, 1.02, 1.12], zen: [.10, .36, .86], night: 0, fogD: .00125 },
    { n: 'Senja', sun: [-.78, .36, .46], sunCol: [4.3, 2.0, .82], sky: [.58, .48, .62], gnd: [.44, .27, .18], fog: [1.35, .74, .38], zen: [.20, .16, .44], night: .35, fogD: .0016 },
    { n: 'Malam', sun: [-.4, .8, .35], sunCol: [.20, .28, .54], sky: [.05, .07, .16], gnd: [.045, .032, .03], fog: [.022, .024, .062], zen: [.003, .006, .032], night: 1, fogD: .0018 }
  ];
  const cahaya = JSON.parse(JSON.stringify(SUASANA[0]));

  /* ---------- kamera ---------- */
  const K = { yaw: rad(-38), pit: rad(12), dist: 150, tx: 8, ty: 4, tz: 6 }, G = { ...K }; const cam = { vp: null, eye: [0, 0, 0] }, kanta = [0, 0]; const ij = { yaw: 0, pit: 0 }; let aksi = 0;
  const ke = (o, segera) => { Object.assign(G, o); aksi = 0; G.dist = Math.min(430, Math.max(11, G.dist)); while (G.yaw - K.yaw > Math.PI) K.yaw += 2 * Math.PI; while (K.yaw - G.yaw > Math.PI) K.yaw -= 2 * Math.PI; if (segera) Object.assign(K, G); ij.yaw = ij.pit = 0; };
  const jauhPadan = d => d * Math.max(1, Math.min(1.9, 1.35 / (W / HH)));
  const potret = () => W / HH < .8;
  const UTAMA = () => potret() ? { yaw: rad(14), pit: rad(46), dist: 318, tx: 14, ty: 0, tz: 8 } : { yaw: rad(33), pit: rad(35), dist: jauhPadan(222), tx: 18, ty: 0, tz: 27 };
  /* ketinggian selamat kamera di atas bangunan, menaik perlahan supaya tidak menembusi bumbung atau dinding */
  const BADAN = S.BLOK.filter(b => !b.id.startsWith('tandas') && b.id !== 'dewan3').map(b => ({ f: b.frame, x0: -1, x1: b.L + 1, z0: -1, z1: b.D + 1, n: b.id === 'dewan' ? 3 : b.aras })).concat(window.SKModel.SOKONG.map(q => ({ f: { ox: 0, oz: 0, ang: 0 }, x0: q.x0 - 1, x1: q.x1 + 1, z0: q.z0 - 1, z1: q.z1 + 1, h: q.h + 2.2 })), [{ f: { ox: 0, oz: 0, ang: 0 }, x0: 32, x1: 48, z0: 47, z1: 57, h: 6.4 }, { f: { ox: 0, oz: 0, ang: 0 }, x0: -26, x1: 27, z0: -40, z1: -27, n: 3 }]);
  function lantaiKam(x, z) {
    let y = 1.1; if (st.pisah) return y;
    for (const b of BADAN) { const c = Math.cos(b.f.ang), n = Math.sin(b.f.ang), X = x - b.f.ox, Z = z - b.f.oz, u = X * c - Z * n, v = X * n + Z * c, d = Math.hypot(Math.max(b.x0 - u, 0, u - b.x1), Math.max(b.z0 - v, 0, v - b.z1)); if (d > 5) continue; const k = 1 - d / 5, h = b.h || (st.aras && st.aras <= b.n ? FB + (st.aras - 1) * FH + 3 : FB + b.n * FH + 4.4); y = Math.max(y, h * k * k * (3 - 2 * k)); }
    return y;
  }
  const TAN = Math.tan(rad(19));
  function matriks(q, o) {
    const c = Math.cos(q.pit), M = window.SKEngine.M; o.eye = [q.tx + q.dist * Math.sin(q.yaw) * c, q.ty + q.dist * Math.sin(q.pit), q.tz + q.dist * Math.cos(q.yaw) * c]; o.eye[1] = Math.max(o.eye[1], lantaiKam(o.eye[0], o.eye[2]));
    o.V = M.look(o.eye, [q.tx, q.ty, q.tz], q.pit > 1.5 ? [-Math.sin(q.yaw), 0, -Math.cos(q.yaw)] : [0, 1, 0]);
    o.P = M.persp(rad(38), W / HH, Math.max(.25, Math.min(q.dist * .03, o.eye[1] * .4)), 2600); o.P[8] = -kanta[0]; o.P[9] = -kanta[1]; o.vp = M.mul(o.P, o.V); o.dist = q.dist; o.tx = q.tx; o.tz = q.tz; return o;
  }
  /* titik pada satah tanah di bawah penunjuk, mengikut kamera sasaran */
  function tanah(px, py) { const o = matriks(G, {}), I = window.SKEngine.M.inv(o.vp), x = px / W * 2 - 1, y = 1 - py / HH * 2, w = I[3] * x + I[7] * y + I[11] + I[15], p = [0, 1, 2].map(i => (I[i] * x + I[4 + i] * y + I[8 + i] + I[12 + i]) / w), d = p.map((v, i) => v - o.eye[i]); if (d[1] > -1e-4) return null; const t = (G.ty - o.eye[1]) / d[1], X = o.eye[0] + d[0] * t, Z = o.eye[2] + d[2] * t; return Math.hypot(X - G.tx, Z - G.tz) < G.dist * 2.2 ? [X, Z] : null; }
  const had = d => Math.min(370, Math.max(11, d));
  /* zum ke arah penunjuk: titik di bawah penunjuk kekal di tempatnya */
  function zumKe(k, px, py) { const d = had(G.dist * k), f = d / G.dist, p = !st.ikut && st.lawat < 0 && px !== undefined ? tanah(px, py) : null; G.dist = d; if (p) { G.tx = p[0] + (G.tx - p[0]) * f; G.tz = p[1] + (G.tz - p[1]) * f; }
    /* zum keluar jauh membawa kampus kembali ke tengah */
    if (k > 1 && !st.ikut) { const u = Math.max(0, Math.min(1, (d - 190) / 150)) * .16; G.tx += (18 - G.tx) * u; G.tz += (14 - G.tz) * u; } aksi = performance.now(); }
  let kadar = 4.6;
  function kemasKamera(dt) {
    if (!gl3.size) { G.yaw += ij.yaw * dt; G.pit += ij.pit * dt; const f = Math.exp(-dt * 4); ij.yaw *= f; ij.pit *= f; }
    G.pit = Math.min(1.553, Math.max(rad(4), G.pit)); G.tx = Math.max(-90, Math.min(130, G.tx)); G.tz = Math.max(-150, Math.min(160, G.tz));
    /* rapat semasa disentuh, lembut semasa terbang */
    const tangan = gl3.size || performance.now() - aksi < 700, sasar = st.mod !== '3d' ? 7 : tangan ? 15 : laju * 4.6; kadar += (sasar - kadar) * Math.min(1, dt * (tangan ? 14 : 3));
    const k = 1 - Math.exp(-dt * kadar); for (const q in K) K[q] += (G[q] - K[q]) * k;
    /* anjakan kanta: pusat pandangan mengelak panel dan dok */
    { const kecil = W <= 900 && HH >= 560, ada = st.siap && st.mod === '3d', pn = ada && !panel.hidden, y = !ada ? 0 : kecil && pn ? .42 : st.lawat >= 0 ? .17 : .05, x = !ada ? 0 : kecil ? (pn ? 0 : .1) : pn ? -.2 : 0, kk = 1 - Math.exp(-dt * 4); kanta[0] += (x - kanta[0]) * kk; kanta[1] += (y - kanta[1]) * kk; }
    matriks(K, cam);
  }
  const unjur = (x, y, z) => { const m = cam.vp, w = m[3] * x + m[7] * y + m[11] * z + m[15]; if (w < .2) return null; return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * .5 + .5) * W, (.5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w * .5) * HH, w]; };

  /* ---------- seret, cubit, roda ---------- */
  const gl3 = new Map(), cv = $('#gl'); let tekan = null, akhir = 0, cubit = null;
  const geserKam = (dx, dy) => { const s = G.dist * 2 * TAN / HH, c = Math.cos(G.yaw), n = Math.sin(G.yaw), f = 1 / Math.max(.35, Math.sin(G.pit)); G.tx -= (dx * c + dy * n * f) * s; G.tz -= (-dx * n + dy * c * f) * s; if (st.ikut) hentiIkut(); };
  /* titik tanah yang digenggam mengikut jari dengan tepat */
  const geserDari = (x0, y0, x1, y1) => { const a = tanah(x0, y0), b = a && tanah(x1, y1); if (!b) return geserKam(x1 - x0, y1 - y0); G.tx += a[0] - b[0]; G.tz += a[1] - b[1]; if (st.ikut) hentiIkut(); };
  const duaJari = () => { const [a, b] = [...gl3.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, s: Math.atan2(b.y - a.y, b.x - a.x), p: cubit ? cubit.p : 0, on: cubit ? cubit.on : false }; };
  cv.addEventListener('pointerdown', e => { if (gl3.size > 1) return; cv.setPointerCapture(e.pointerId); gl3.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (gl3.size === 1) tekan = { t: performance.now(), g: 0, b: e.button }; else { tekan.g = 99; tekan.dua = 1; cubit = null; cubit = duaJari(); } ij.yaw = ij.pit = 0; cv.classList.add('genggam'); aksi = akhir = performance.now(); });
  cv.addEventListener('pointermove', e => {
    const p = gl3.get(e.pointerId); if (!p) return; const x = e.clientX, y = e.clientY, dx = x - p.x, dy = y - p.y, now = performance.now(), dt = Math.max(.008, (now - akhir) / 1000); akhir = aksi = now; if (tekan) tekan.g += Math.abs(dx) + Math.abs(dy);
    if (gl3.size === 1) {
      if (st.geser || tekan.b === 2 || e.shiftKey) geserDari(p.x, p.y, x, y);
      else { const k = 4.2 / Math.max(700, Math.min(W, HH) * 1.2); G.yaw -= dx * k; G.pit += dy * k; const a = Math.min(1, dt * 22); ij.yaw += (Math.max(-2.6, Math.min(2.6, -dx * k / dt)) * .7 - ij.yaw) * a; ij.pit += (Math.max(-1.6, Math.min(1.6, dy * k / dt)) * .5 - ij.pit) * a; if (st.lawat >= 0) st.tawan = true; }
      gl3.set(e.pointerId, { x, y });
    } else {
      gl3.set(e.pointerId, { x, y }); const q = duaJari(), o = cubit; let t = q.s - o.s; t = Math.atan2(Math.sin(t), Math.cos(t)); q.p += t; if (!q.on && Math.abs(q.p) > .21) q.on = true;
      zumKe(o.d / q.d, q.x, q.y); geserDari(o.x, o.y, q.x, q.y); if (q.on) G.yaw += t; cubit = q;
    }
  });
  const lepas = e => { if (!gl3.has(e.pointerId)) return; gl3.delete(e.pointerId); cubit = null; const now = performance.now(); if (!gl3.size) cv.classList.remove('genggam'); if (now - akhir > 70 || (tekan && tekan.dua)) ij.yaw = ij.pit = 0; if (tekan && tekan.g < 7 && now - tekan.t < 500 && tekan.b === 0) klik3d(e.clientX, e.clientY); aksi = now; };
  cv.addEventListener('pointerup', lepas); cv.addEventListener('pointercancel', lepas); cv.addEventListener('contextmenu', e => e.preventDefault());
  const roda = e => { const d = e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? HH : 1); return Math.max(-160, Math.min(160, d)) * (e.ctrlKey ? .0085 : .0013); };
  cv.addEventListener('wheel', e => { e.preventDefault(); zumKe(Math.exp(roda(e)), e.clientX, e.clientY); }, { passive: false });
  /* cubitan pad jejak dan gerak isyarat Safari tidak lagi membesarkan seluruh halaman */
  document.addEventListener('wheel', e => { if (e.ctrlKey && !e.target.closest('#panel')) e.preventDefault(); }, { passive: false }); document.addEventListener('gesturestart', e => e.preventDefault());
  const zum = k => { if (st.mod === '2d') peta.zum(k, W / 2, HH / 2); else zumKe(1 / k); };

  function klik3d(px, py) {
    if (!st.siap) return; const c = cubaLabel(px, py); if (c) { if (c.tag) { tungguBuka = [c.l.tag, performance.now()]; return; } if (c.l.r) return pilihBilik(c.l.r, { kekal: !st.aras }); if (c.l.kw) return pilihKawasan(c.l.kw); }
    const I = window.SKEngine.M.inv(cam.vp), un = z => { const x = px / W * 2 - 1, y = 1 - py / HH * 2, w = I[3] * x + I[7] * y + I[11] * z + I[15]; return [0, 1, 2].map(i => (I[i] * x + I[4 + i] * y + I[8 + i] * z + I[12 + i]) / w); };
    const a = un(-1), b = un(1), d = b.map((v, i) => v - a[i]); let best = null, bt = 9;
    S.bilik.forEach(r => { if (st.aras && r.aras > st.aras) return; const f = r.blok.frame, c = Math.cos(f.ang), s = Math.sin(f.ang), ex = eng.s.explode * (r.aras - 1); const L = (p, o) => { const x = p[0] - (o ? f.ox : 0), z = p[2] - (o ? f.oz : 0); return [x * c - z * s, p[1] - (o ? ex : 0), x * s + z * c]; }; const A = L(a, 1), D = L(d, 0), y0 = FB + (r.aras - 1) * FH, h = st.aras === r.aras ? 1.4 : FH - .2, mn = [r.s0, y0, r.aras === st.aras ? r.d0 : 0], mx = [r.s1, y0 + h, r.d1]; let t0 = 0, t1 = 1; for (let i = 0; i < 3; i++) { if (Math.abs(D[i]) < 1e-9) { if (A[i] < mn[i] || A[i] > mx[i]) return; continue; } let u = (mn[i] - A[i]) / D[i], v = (mx[i] - A[i]) / D[i]; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); } if (t0 <= t1 && t0 < bt) { bt = t0; best = r; } });
    /* tiang QR: kotak kecil di sekeliling papan */
    if (!st.pisah) for (const [x, z] of PT.tiang || []) { let t0 = 0, t1 = 1; for (const [o, e, mn, mx] of [[a[0], d[0], x - 1.05, x + 1.05], [a[1], d[1], 0, 3.45], [a[2], d[2], z - 1.05, z + 1.05]]) { let u = (mn - o) / e, v = (mx - o) / e; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); } if (t0 <= t1 && t0 < bt) return panelPautan(); }
    /* bumbung menghalang pilihan bilik apabila semua aras dipaparkan dari atas */
    if (best) return pilihBilik(best, { kekal: !st.aras });
    const t = -a[1] / d[1], x = a[0] + d[0] * t, z = a[2] + d[2] * t; const k = S.KAWASAN.filter(q => q.id !== 'kampus').find(q => window.SKModel.dalam(q.poli, x, z)); if (k) pilihKawasan(k); else kosong();
  }

  /* ---------- aras, pisah, suasana ---------- */
  function tetapAras(n) { st.aras = n; $$('#lif [data-aras]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.aras === n)); if (n && st.pisah) tetapPisah(false); if (peta) { peta.aras = n; peta.kotor = true; } if (st.bilik && n && st.bilik.aras !== n) kosong(); binaLabel(); }
  function tetapPisah(v) { st.pisah = v; $('#pisah').setAttribute('aria-pressed', v); if (v) { if (st.aras) tetapAras(0); if (st.mod === '2d') tukarMod('3d'); ke({ pit: rad(20), dist: jauhPadan(150), ty: 13, tx: 4, tz: -4 }); } binaLabel(); }
  $$('#lif [data-aras]').forEach(b => b.onclick = () => { const n = +b.dataset.aras; henti(); tetapAras(n); if (st.mod === '3d') { if (n) ke({ yaw: rad(18), pit: rad(56), dist: jauhPadan(104), tx: potret() ? 0 : 1, ty: FB + (n - 1) * FH, tz: -5 }); else ke(UTAMA()); } });
  $('#pisah').onclick = () => { henti(); const v = !st.pisah; tetapPisah(v); if (!v) ke(UTAMA()); };
  function tetapMasa(i) { st.masa = i; $('#nmasa').textContent = SUASANA[i].n; }

  function tukarMod(m) {
    if (st.mod === m) return; if (m === '3d' && !eng) return beritahu('Peranti ini tidak menyokong paparan 3D. Peta 2D kekal boleh digunakan.');
    st.mod = m; $('#b2d').setAttribute('aria-pressed', m === '2d'); $('#b3d').setAttribute('aria-pressed', m === '3d'); $('#alat #tangan').hidden = m === '2d'; $('#skala').hidden = m !== '2d'; henti(true);
    const skalaKeJarak = k => HH / (2 * k * TAN);
    if (m === '2d') {
      if (!st.aras) tetapAras(st.bilik ? st.bilik.aras : 1); if (st.pisah) tetapPisah(false); peta.aras = st.aras; if (st.kawasan || st.luas) peta.padan(true); else peta.padan(false); if (st.bilik) peta.ke(st.bilik.x, st.bilik.z); peta.v = { ...peta.g }; peta.kotor = true;
      ke({ yaw: 0, pit: 1.553, dist: skalaKeJarak(peta.g.s), tx: peta.g.x, ty: 0, tz: peta.g.z }); $('#label').style.opacity = 0; clearTimeout(st.tukar); $('#peta').hidden = false; const tunggu = n => { if (st.mod !== '2d') return; if (n <= 0 || (Math.abs(K.pit - G.pit) < .03 && Math.abs(Math.sin((K.yaw - G.yaw) / 2)) < .012)) $('#peta').classList.add('ada'); else st.tukar = setTimeout(tunggu, 60, n - 60); }; tunggu(tenang ? 0 : 1300);
    } else {
      $('#peta').classList.remove('ada'); clearTimeout(st.tukar); st.tukar = setTimeout(() => { if (st.mod === '3d') $('#peta').hidden = true; }, 420); $('#label').style.opacity = ''; Object.assign(K, { yaw: 0, pit: 1.553, dist: Math.min(430, skalaKeJarak(peta.v.s)), tx: peta.v.x, tz: peta.v.z, ty: 0 }); Object.assign(G, K);
      if (st.bilik) terbang(st.bilik); else if (st.aras) ke({ yaw: rad(18), pit: rad(56), dist: jauhPadan(104), tx: potret() ? 0 : 1, ty: FB + (st.aras - 1) * FH, tz: -5 }); else ke(UTAMA());
    }
  }
  $('#b2d').onclick = () => tukarMod('2d'); $('#b3d').onclick = () => tukarMod('3d');

  /* ---------- pilihan bilik dan kawasan ---------- */
  const panel = $('#panel'), isi = $('#isi'); const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function buka(html, besar) { isi.innerHTML = html; panel.hidden = false; panel.classList.toggle('besar', !!besar); document.body.classList.add('panelbuka'); document.body.classList.toggle('panelbesar', !!besar); isi.scrollTop = 0; tKotak = 0; panel.style.animation = 'none'; void panel.offsetWidth; panel.style.animation = ''; }
  function tutup() { panel.hidden = true; tKotak = 0; document.body.classList.remove('panelbuka', 'panelbesar'); st.luas = false; eng && eng.holo('luas'); if (peta) { peta.luas = null; peta.kotor = true; } isi.innerHTML = ''; tandaDok('pautan', false); }
  const alamat = h => { try { history.replaceState(null, '', h || location.pathname + location.search); } catch (e) { } };
  function kosong() { st.bilik = st.kawasan = null; q.value = ''; if (eng) { eng.s.room = 0; eng.holo('pilih'); eng.holo('kawasan'); } if (peta) { peta.pilih = null; peta.kotor = true; } tutup(); if (location.hash) alamat(); binaLabel(); }
  $('#tutup').onclick = kosong;
  /* ---------- pautan sekolah (js/pautan.js) ---------- */
  const PT = window.SKTBT_PAUTAN || { senarai: {}, tempat: {}, jenis: {}, blok: {} }, IK = window.SKTBT_IKON || {}, ada = id => PT.senarai[id];
  const ikon = i => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IK[i] || IK.rantai}"/></svg>`;
  /* senarai tag sesuatu tempat; pautan utama sentiasa di hujung */
  const tagBilik = r => [...new Set([...r.nama.flatMap(n => PT.tempat[n] || []), ...(PT.jenis[r.jenis] || []), PT.utama])].filter(ada), tagKawasan = k => [...new Set([...(PT.tempat[k.id] || PT.tempat[k.nama] || []), PT.utama])].filter(ada);
  const atr = p => `href="${esc(p.u)}"${/^https?:/.test(p.u) ? ' target="_blank" rel="noopener"' : ''}`;
  const barisPautan = id => { const p = ada(id); return `<a class="ptn${id === PT.utama ? ' utama' : ''}" ${atr(p)}><i>${ikon(p.i)}</i><b>${esc(p.t)}</b><span>${esc(p.k || '')}</span></a>`; };
  const pautanHtml = ids => ids.length ? `<div class="pautan" role="group" aria-label="Pautan di sini">${ids.map(barisPautan).join('')}</div>` : '';
  const bukaPautan = id => { const p = ada(id), a = document.createElement('a'); if (!p) return; a.href = p.u; if (/^https?:/.test(p.u)) { a.target = '_blank'; a.rel = 'noopener'; } document.body.appendChild(a); a.click(); a.remove(); };
  /* pautan dibuka dalam acara klik supaya pelayar tidak menyekatnya */
  let tungguBuka = null; [cv, $('#petaB')].forEach(c => c.addEventListener('click', () => { if (tungguBuka && performance.now() - tungguBuka[1] < 900) bukaPautan(tungguBuka[0]); tungguBuka = null; }));
  const lokasi = id => { const o = []; for (const [n, v] of Object.entries(PT.tempat)) if (v.includes(id)) { const k = S.KAWASAN.find(q => q.id === n || q.nama === n), r = S.bilik.find(q => q.nama.includes(n)); if (k) o.push({ n: k.nama, f: () => pilihKawasan(k), u: v[0] === id }); else if (r) o.push({ n, f: () => pilihBilik(r), u: v[0] === id }); } o.sort((a, b) => b.u - a.u); const j = Object.entries(PT.jenis).find(q => q[1].includes(id)); if (j) o.unshift({ n: 'semua ' + (j[0] === 'kelas' ? 'bilik darjah' : S.JENIS[j[0]].nama.toLowerCase()), f: () => pilihBilik(S.bilik.find(r => r.jenis === j[0])) }); return o; };
  const qrSvg = u => { const m = window.SKQR && window.SKQR(u); if (!m) return ''; const n = m.length + 8; let d = ''; m.forEach((r, i) => r.forEach((b, j) => { if (b) d += `M${j + 4} ${i + 4}h1v1h-1z`; })); return `<svg class="qr" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="Kod QR pautan sekolah"><path fill="#fff" d="M0 0h${n}v${n}H0z"/><path fill="#16040A" d="${d}"/></svg>`; };
  function panelPautan(fokus) {
    henti(); const U = ada(PT.utama), ids = Object.keys(PT.senarai).filter(i => i !== PT.utama);
    buka(`<h2>Pautan sekolah</h2>${U ? `<div class="pautan">${barisPautan(PT.utama)}</div>` : ''}<p class="kecil">Setiap pautan juga ditag pada bilik dan kawasan yang berkaitan. Tekan ikon pin untuk melihat lokasinya.</p><div class="pautan senaraip">${ids.map(i => { const L = lokasi(i); return `<div data-p="${i}">${barisPautan(i)}${L.length ? `<button type="button" class="pin" data-i="${i}" aria-label="Tunjuk ${esc(ada(i).t)} di ${esc(L[0].n)}" title="Di ${esc(L.slice(0, 4).map(q => q.n).join(', '))}">${ikon('pin')}</button>` : ''}</div>`; }).join('')}</div>${U ? `<h3>Kod QR</h3><p class="kecil">Imbas untuk membuka semua pautan pada telefon. Kod yang sama ada pada ${(PT.tiang || []).length} papan di sekitar kampus.</p>${qrSvg(U.u)}` : ''}`, true); tandaDok('pautan', true);
    isi.querySelector('.senaraip').onclick = e => { const b = e.target.closest('.pin'); if (b) lokasi(b.dataset.i)[0].f(); };
    const f = fokus && isi.querySelector(`[data-p="${fokus}"]`); if (f) { f.classList.add('fokus'); isi.scrollTop = f.offsetTop - 90; }
  }
  const media = id => (window.SKTBT_MEDIA || []).filter(m => m.tempat && [].concat(id).some(k => k.toLowerCase() === m.tempat.toLowerCase())).map(mediaHtml).join('');
  const mediaHtml = m => m.jenis === 'youtube' ? `<iframe loading="lazy" style="height:200px" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(m.src)}" title="${esc(m.tajuk || 'Video')}" allowfullscreen></iframe>` : m.jenis === 'video' ? `<video controls playsinline preload="metadata" src="${esc(m.src)}"></video><p class="kecil">${esc(m.tajuk || '')}</p>` : `<img class="md" loading="lazy" src="${esc(m.src)}" alt="${esc(m.tajuk || '')}"><p class="kecil">${esc(m.tajuk || '')}</p>`;
  const terbang = r => { const f = r.blok.frame, n = [Math.sin(f.ang), Math.cos(f.ang)], y = Math.atan2(-n[0], -n[1]) + .42; ke({ yaw: y, pit: rad(50), dist: jauhPadan(r.s1 - r.s0 > 16 ? 44 : 34), tx: r.x, ty: FB + (r.aras - 1) * FH + eng.s.explode * (st.pisah ? r.aras - 1 : 0), tz: r.z }); };
  function pilihBilik(r, o = {}) {
    henti(true); kosong(); st.bilik = r; if (!o.kekal && !st.pisah) tetapAras(r.aras); const y = FB + (r.aras - 1) * FH;
    if (eng) { eng.s.room = r.i; eng.holo('pilih', r.sudut, y + .05, 5.5, [1, .72, .22], .95); if (!o.diam && st.mod === '3d') terbang(r); }
    if (peta) { peta.pilih = r.sudut; peta.kotor = true; if (st.mod === '2d' && !o.diam) peta.ke(r.x, r.z, Math.max(peta.g.s, 9)); }
    const kongsi = r.nama.length > 1; const jiran = S.bilik.filter(q => q.blok.nama === r.blok.nama && q.aras === r.aras && q !== r).map(q => q.nama.join(' dan '));
    buka(`<h2>${r.nama.map(esc).join('</h2><h2>')}</h2><p class="kecil"><i class="warna" style="background:${S.JENIS[r.jenis].warna}"></i>${S.JENIS[r.jenis].nama}</p>
      ${pautanHtml(tagBilik(r))}
      <dl><dt>Aras</dt><dd>${r.aras}</dd><dt>Bangunan</dt><dd>${esc(r.blok.nama)}</dd></dl>
      ${kongsi ? `<p>Bilik ini dikongsi oleh ${esc(r.nama[0])} dan ${esc(r.nama[1])}.</p>` : ''}${media(r.nama)}
      ${jiran.length ? `<p class="kecil">Aras yang sama: ${esc(jiran.join(', '))}.</p>` : ''}
      <div class="barisbtn"><button type="button" class="plat" id="kongsi">Kongsi lokasi</button></div>`);
    alamat('#bilik=' + r.id); binaLabel();
    $('#kongsi').onclick = async () => { const u = location.href; try { if (navigator.share && mudah) await navigator.share({ title: r.nama.join(' dan '), url: u }); else { await navigator.clipboard.writeText(u); beritahu('Pautan ke ' + r.nama.join(' dan ') + ' telah disalin.'); } } catch (e) { if (e.name !== 'AbortError') beritahu('Salin pautan ini: ' + u); } };
  }
  const NOTA = { padang: 'Dua gol dan tapak kelas PJ. Astaka berbumbung merah berada di tepi utara padang.', gelanggang: 'Dua bahagian: gelanggang utama dan petak hijau di sebelah blok kanan.', dataran: 'Dataran berturap bata dengan garisan futsal, di tengah empat blok utama.', laman: 'Taman hijau antara blok sains dan kantin.', taman: 'Ruang permainan murid prasekolah di hujung blok PPKI.', pondok: 'Pelawat mendaftar di sini.', kuarters: 'Kediaman guru di hujung utara kampus.', parkirstaf: 'Petak serong di sepanjang jalan masuk.', parkirguru: 'Tempat letak kereta berbumbung di tepi gelanggang.' };
  function pilihKawasan(k) { henti(true); kosong(); st.kawasan = k; if (st.aras && st.mod === '3d') tetapAras(0); if (eng) { eng.holo('kawasan', k.poli, .2, 5, [1, .72, .22], .9); const r = Math.sqrt(k.luas); if (st.mod === '3d') ke({ yaw: rad(26), pit: rad(40), dist: jauhPadan(Math.max(38, r * 1.75)), tx: k.pusat[0], ty: 1, tz: k.pusat[1] }); } if (peta) { peta.pilih = k.poli; peta.kotor = true; if (st.mod === '2d') peta.ke(k.pusat[0], k.pusat[1]); }
    buka(`<h2>${esc(k.nama)}</h2><p>${NOTA[k.id] || ''}</p>${pautanHtml(tagKawasan(k))}${k.ukur ? `<dl><dt>Keluasan</dt><dd>${nf(k.luas)} m² (${ekar(k.luas)} ekar)</dd></dl><p class="kecil">Anggaran daripada imej satelit.</p>` : ''}${media([k.id, k.nama])}`); alamat('#kawasan=' + k.id); binaLabel(); }

  /* ---------- carian ---------- */
  const q = $('#q'), hasil = $('#hasil'); let akt = 0, senarai = []; const norm = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  const indeks = S.bilik.flatMap(r => r.nama.map(n => ({ n, k: norm(n + ' ' + (n === 'PSS' ? 'perpustakaan pusat sumber' : '') + (r.jenis === 'tandas' ? ' tandas' : '')), d: `Aras ${r.aras}, ${r.blok.nama.split(' (')[0].replace('Muhammadi dan ', 'dan ')}`, f: () => pilihBilik(r) }))).concat(S.KAWASAN.filter(k => k.id !== 'kampus').map(k => ({ n: k.nama, k: norm(k.nama), d: 'Kawasan luar', f: () => pilihKawasan(k) })), Object.entries(PT.senarai).map(([i, p]) => ({ n: p.t, k: norm(p.t + ' ' + (p.k || '') + ' pautan link'), d: 'Pautan', f: () => panelPautan(i) })));
  function cari() { const t = norm(q.value); if (!t) { hasil.hidden = true; return; } const w = t.replace(/^(\d)([a-z])/, '$1 $2').split(' '); senarai = indeks.filter(i => w.every(x => i.k.split(' ').some(y => y.startsWith(x)) || i.k.includes(x) && x.length > 2)).sort((a, b) => a.n.localeCompare(b.n, 'ms', { numeric: true })).slice(0, 12); akt = 0; hasil.innerHTML = senarai.length ? senarai.map((i, k) => `<li class="${k ? '' : 'aktif'}"><button type="button" data-k="${k}"><b>${esc(i.n)}</b><span>${esc(i.d)}</span></button></li>`).join('') : '<p>Tiada padanan. Cuba "3 Azalea", "PSS" atau "surau".</p>'; hasil.hidden = false; }
  const pilihHasil = k => { const i = senarai[k]; if (!i) return; hasil.hidden = true; q.blur(); i.f(); q.value = i.n; };
  q.oninput = cari; q.onfocus = () => { q.select(); cari(); }; q.onkeydown = e => { if (['ArrowDown', 'ArrowUp'].includes(e.key) && senarai.length) { e.preventDefault(); akt = (akt + (e.key === 'ArrowDown' ? 1 : -1) + senarai.length) % senarai.length; [...hasil.children].forEach((l, k) => l.classList.toggle('aktif', k === akt)); hasil.children[akt].scrollIntoView({ block: 'nearest' }); } if (e.key === 'Escape') { hasil.hidden = true; q.blur(); } };
  $('#cari').onsubmit = e => { e.preventDefault(); if (!hasil.hidden) pilihHasil(akt); }; hasil.onclick = e => { const b = e.target.closest('button'); if (b) pilihHasil(+b.dataset.k); }; document.addEventListener('pointerdown', e => { if (!e.target.closest('#cari')) hasil.hidden = true; });

  /* ---------- lawatan ---------- */
  let tLawat = 0; const TEMPOH = 8.5, kap = $('#kapsyen');
  function lawat(i) { kosong(); hentiIkut(); if (st.mod === '2d') tukarMod('3d'); if (st.pisah) tetapPisah(false); if (st.aras) tetapAras(0); const n = S.LAWATAN.length; st.lawat = (i + n) % n; st.tawan = false; tLawat = 0; const L = S.LAWATAN[st.lawat]; kap.hidden = false; document.body.classList.add('lawat'); kap.querySelector('h2').textContent = L.t; kap.querySelector('p').textContent = L.p; { const t = (PT.lawatan || [])[st.lawat], a = kap.querySelector('a'), p = ada(t); a.hidden = !p; if (p) { a.href = p.u; a.innerHTML = ikon(p.i) + esc(p.t); if (/^https?:/.test(p.u)) { a.target = '_blank'; a.rel = 'noopener'; } else a.removeAttribute('target'); } } $('#tno').textContent = `${st.lawat + 1} / ${n}`; laju = .5; ke({ yaw: rad(L.sudut), pit: rad(L.junam), dist: jauhPadan(L.jarak), tx: L.x, ty: L.y, tz: L.z }); tandaDok('lawatan', true); }
  function henti(diam) { if (st.lawat >= 0) { st.lawat = -1; kap.hidden = true; document.body.classList.remove('lawat'); laju = 1; tandaDok('lawatan', false); } hentiIkut(); if (!diam && (st.bilik || st.kawasan || st.luas)) kosong(); else if (!diam) tutup(); }
  $('#tprev').onclick = () => lawat(st.lawat - 1); $('#tnext').onclick = () => lawat(st.lawat + 1); $('#tstop').onclick = () => { henti(); ke(UTAMA()); };

  /* ---------- ikut guru ---------- */
  function ikut() { const L = O.guruIkut().filter(o => !o.lv); henti(); if (st.mod === '2d') tukarMod('3d'); if (st.aras) tetapAras(0); if (st.pisah) tetapPisah(false); const o = L[st.giliran++ % L.length]; st.ikut = o; ke({ yaw: o.r + Math.PI + .5, pit: rad(24), dist: 15, tx: o.x, ty: 1.1, tz: o.z }); tandaDok('guru', true); beritahu('Mengikut guru. Tekan "Ikut guru" sekali lagi untuk guru lain.'); }
  function hentiIkut() { if (st.ikut) { st.ikut = null; tandaDok('guru', false); } }
  const tandaDok = (a, v) => $(`#dok [data-a=${a}]`).setAttribute('aria-pressed', !!v);

  /* ---------- dok ---------- */
  const AKSI = {
    lawatan: () => st.lawat >= 0 ? (henti(), ke(UTAMA())) : lawat(0),
    pj: () => { henti(); if (st.masa === 2) tetapMasa(0); if (st.mod === '2d') return pilihKawasan(S.KAWASAN[1]); if (st.aras) tetapAras(0); if (st.pisah) tetapPisah(false); ke({ yaw: rad(st.pjv ? -150 : 24), pit: rad(st.pjv ? 24 : 28), dist: jauhPadan(st.pjv ? 40 : 47), tx: st.pjv ? 58 : 42, ty: .5, tz: 76 }); st.pjv = !st.pjv; },
    guru: ikut,
    luas: () => { const on = st.luas; henti(); if (on) return ke(UTAMA()); if (st.aras && st.mod === '3d') tetapAras(0); st.luas = true; panelLuas(); if (st.mod === '3d') ke(LUAS()); else peta.padan(true); },
    masa: () => tetapMasa((st.masa + 1) % 3), pautan: () => $('#dok [data-a=pautan]').getAttribute('aria-pressed') === 'true' ? henti() : panelPautan(), media: () => { henti(); panelMedia(); }, info: () => { henti(); panelInfo(); },
    bina: () => { henti(); if (st.mod === '2d') tukarMod('3d'); if (st.aras) tetapAras(0); if (st.pisah) tetapPisah(false); mulaBina(); }
  };
  $$('#dok button').forEach((b, i) => { b.style.setProperty('--i', i); b.onclick = () => AKSI[b.dataset.a](); });
  const LUAS = () => potret() ? { yaw: rad(10), pit: rad(64), dist: 420, tx: 24, ty: 0, tz: 0 } : { yaw: rad(16), pit: rad(60), dist: jauhPadan(300), tx: 26, ty: 0, tz: 6 };
  function panelLuas() {
    const L = S.KAWASAN.filter(k => k.ukur).sort((a, b) => b.luas - a.luas); const tunjuk = k => { if (eng) eng.holo('luas', k.poli, .15, k.id === 'kampus' ? 9 : 5, [1, .74, .26], k.id === 'kampus' ? .55 : 1, window.SKModel.telinga(k.poli).map(t => t.map(i => k.poli[i]))); if (peta) { peta.luas = [k]; peta.kotor = true; } $$('#isi .senarai button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k.id)); };
    buka(`<h2>Keluasan kampus</h2><div class="senarai">${L.map(k => `<button type="button" data-k="${k.id}"><b>${esc(k.nama)}</b><b>${nf(k.luas)} m²</b><span>${ekar(k.luas)} ekar</span></button>`).join('')}</div><p class="kecil">Diukur daripada imej satelit Google, jadi nilai ini anggaran. Laporan perantisan sekolah merekodkan tapak ${S.INFO.rekodTanah}.</p>`, true); st.luas = true; tunjuk(L[0]);
    isi.querySelector('.senarai').onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = L.find(x => x.id === b.dataset.k); tunjuk(k); if (st.mod === '2d') peta.ke(k.pusat[0], k.pusat[1]); else ke(k.id === 'kampus' ? LUAS() : { pit: rad(50), dist: jauhPadan(Math.max(55, Math.sqrt(k.luas) * 2)), tx: k.pusat[0], tz: k.pusat[1], ty: 0 }); };
  }
  function panelMedia() {
    const M = window.SKTBT_MEDIA || []; buka(`<h2>Media sekolah</h2><p>Foto dan video terkini terus daripada halaman Facebook rasmi sekolah.</p><div class="barisbtn"><button type="button" class="plat" id="fb">Papar suapan Facebook</button><a class="plat" href="${S.INFO.facebook}" target="_blank" rel="noopener">Buka Facebook</a></div><div id="fbk"></div><h3>Lokasi sebenar</h3><div class="barisbtn"><a class="plat" href="${S.INFO.gearth}" target="_blank" rel="noopener">Google Earth</a><a class="plat" href="${S.INFO.gmaps}" target="_blank" rel="noopener">Google Maps</a></div><h3>Galeri sekolah</h3>${M.length ? M.map(mediaHtml).join('') : '<p class="kecil">Belum ada gambar. Tambah gambar atau video sekolah dalam fail js/media.js dan ia akan muncul di sini serta pada lokasi yang dipilih.</p>'}`, true);
    $('#fb').onclick = e => { if (!navigator.onLine) return beritahu('Suapan Facebook memerlukan sambungan internet.'); const w = Math.min(500, Math.floor(isi.clientWidth)); $('#fbk').innerHTML = `<iframe title="Suapan Facebook SK Taman Bukit Tiram" src="https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(S.INFO.facebook)}&tabs=timeline&width=${w}&height=440&small_header=true&adapt_container_width=true" allow="encrypted-media; picture-in-picture; web-share" referrerpolicy="no-referrer-when-downgrade"></iframe><p class="kecil">Jika suapan kosong, tekan "Buka Facebook". Sesetengah pelayar menyekat kandungan luar.</p>`; e.target.remove(); };
  }
  function panelInfo() {
    const I = S.INFO; buka(`<h2>SK Taman Bukit Tiram</h2><p class="kecil">${I.moto}</p><dl><dt>Kod sekolah</dt><dd>${I.kod}</dd><dt>Pentadbiran</dt><dd>${I.ppd}</dd><dt>Dibuka</dt><dd>${I.buka}</dd><dt>Kelas 2027</dt><dd>${S.kelas.length} kelas</dd><dt>Bilik dipetakan</dt><dd>${S.bilik.length}</dd><dt>Telefon</dt><dd><a href="tel:+6078615026">${I.telefon}</a></dd></dl><p>${I.alamat}</p>
      <h3>Petunjuk warna</h3><p>${Object.entries(S.JENIS).filter(j => j[0] !== 'luar').map(j => `<span style="white-space:nowrap;margin-right:12px"><i class="warna" style="background:${j[1].warna}"></i>${j[1].nama}</span> `).join('')}</p>
      <h3>Kawalan</h3><p>Seret untuk memutar kampus. Roda tetikus atau dua jari untuk zum. Tekan "Geser" untuk menggerakkan paparan ke kiri dan ke kanan. Tekan mana-mana bilik untuk butirannya.</p>
      <h3>Sumber</h3><p class="kecil">Susunan bilik: pelan Kedudukan Kelas 2027. Bentuk dan ukuran: imej satelit Google, anggaran. Ketinggian, perabot dan sesetengah pembahagian dalaman ialah ilustrasi. Watak dalam animasi ialah rekaan.</p>
      <div class="barisbtn">${pasang ? '<button type="button" class="plat" id="pasang">Pasang aplikasi</button>' : ''}<button type="button" class="plat" id="skrin">Skrin penuh</button></div>`, true);
    if (pasang) $('#pasang').onclick = async () => { pasang.prompt(); await pasang.userChoice; pasang = null; $('#pasang').remove(); };
    $('#skrin').onclick = () => document.fullscreenElement ? document.exitFullscreen() : (document.documentElement.requestFullscreen ? document.documentElement.requestFullscreen() : beritahu('Pelayar ini tidak menyokong skrin penuh.'));
  }
  let pasang = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); pasang = e; });
  let tn; function beritahu(t) { const n = $('#notis'); n.textContent = t; n.hidden = false; clearTimeout(tn); tn = setTimeout(() => n.hidden = true, 3600); }

  /* ---------- alat ---------- */
  $('#zin').onclick = () => zum(1.35); $('#zut').onclick = () => zum(1 / 1.35); $('#kompas').onclick = () => { henti(); if (st.mod === '2d') peta.padan(false); else { if (st.aras) tetapAras(0); if (st.pisah) tetapPisah(false); ke(UTAMA()); } };
  $('#tangan').onclick = () => { st.geser = !st.geser; $('#tangan').setAttribute('aria-pressed', st.geser); beritahu(st.geser ? 'Seret kini menggerakkan paparan ke kiri, kanan, atas dan bawah.' : 'Seret kini memutar kampus.'); };
  addEventListener('keydown', e => { if (e.target === q || e.metaKey || e.ctrlKey || !st.siap) return; const k = e.key; if (k === 'Escape') { henti(); } else if (/^[0-3]$/.test(k)) $(`#lif [data-aras="${k}"]`).click(); else if (k === '+' || k === '=') zum(1.2); else if (k === '-') zum(1 / 1.2); else if (k.startsWith('Arrow')) { if (e.target.closest && e.target.closest('#dok,#panel')) return; const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[k]; if (st.mod === '2d') { peta.g.x += d[0] * 60 / peta.v.s; peta.g.z -= d[1] * 60 / peta.v.s; } else if (st.geser || e.shiftKey) geserKam(-d[0] * 60, d[1] * 60); else { G.yaw += d[0] * .14; G.pit += d[1] * .08; } } });
  /* pantulan cahaya pada logam mengikut penunjuk */
  document.addEventListener('pointermove', e => { const b = e.target.closest && e.target.closest('button,.plat'); if (!b) return; const r = b.getBoundingClientRect(); b.style.setProperty('--mx', e.clientX - r.left + 'px'); b.style.setProperty('--my', e.clientY - r.top + 'px'); b.style.setProperty('--ada', 1); b.onpointerleave = () => b.style.setProperty('--ada', 0); }, { passive: true });

  /* ---------- label terapung ---------- */
  const wl = $('#label'); let L = [];
  const BLOKLBL = [['Blok kiri', -18.6, 13.6, -2], ['Blok kanan', 21, 13.6, -4], ['Blok pejabat', 1, 14.2, 21.5], ['Dewan dan PSS', -2, 14, -30], ['Blok sains', -25.5, 10, -63], ['Kantin dan surau', 11, 12.4, -57], ['PPKI dan prasekolah', 48, 9, 5]];
  function binaLabel() {
    if (!st.siap) return; wl.innerHTML = ''; L = [];
    /* tag penuh: butang emas bernama; tag kecil: syiling emas dengan ikon pautan bilik itu */
    const tambah = (nama, x, y, z, c, w, p, r, tag, penuh) => { const d = document.createElement('div'), t = ada(tag); d.className = 'lb ' + c; d.innerHTML = '<div>' + (t && !penuh ? `<u>${ikon(t.i)}</u>` : '') + (nama.length ? '<span>' + nama.map(esc).join('<br>') + '</span>' : '') + (t && penuh ? `<b>${ikon(t.i)}${esc(t.t)}</b>` : '') + '</div>'; if (w) d.style.setProperty('--w', w); wl.appendChild(d); const s = d.firstChild, b = penuh && t && s.lastChild; L.push({ d, x, y, z, p, r, tag: b ? tag : null, el: b, tk: b && [b.offsetLeft, b.offsetTop, b.offsetWidth, b.offsetHeight], w: s.offsetWidth, h: s.offsetHeight, on: false }); };
    if (st.bilik) { const r = st.bilik; tambah(r.nama, r.x, FB + (r.aras - 1) * FH + 3, r.z, 'pl', 0, 0, r, tagBilik(r)[0], true); }
    if (st.aras) S.bilik.filter(r => r.aras === st.aras && r !== st.bilik).forEach(r => tambah(r.nama, r.x, FB + (r.aras - 1) * FH + 1.5, r.z, '', S.JENIS[r.jenis].warna, r.jenis === 'kelas' ? 2 : r.jenis === 'tandas' || r.jenis === 'stor' ? 5 : 3, r, tagBilik(r)[0]));
    else if (st.pisah) S.bilik.filter(r => r !== st.bilik && r.jenis !== 'tandas' && r.jenis !== 'stor').forEach(r => tambah(r.nama, r.x, FB + (r.aras - 1) * FH + 2, r.z, '', S.JENIS[r.jenis].warna, r.jenis === 'kelas' ? 2 : 3, r, tagBilik(r)[0]));
    else BLOKLBL.forEach(b => tambah([b[0]], b[1], b[2], b[3], 'kw', 0, 2, null, PT.blok[b[0]], true));
    if (!st.pisah) S.KAWASAN.forEach(k => { if (k.label !== false && !(st.aras && ['dataran', 'laman'].includes(k.id) && false)) tambah([k.nama], k.pusat[0] - (k.id === 'padang' && potret() ? 15 : 0), k.id === 'kuarters' ? 10 : k.id === 'pondok' ? 5.4 : k.id === 'parkirguru' ? 4.5 : 1.2, k.pusat[1], 'kw', 0, k === st.kawasan ? 0 : k.id === 'padang' ? 1 : 4, null, tagKawasan(k)[0], true); else return; const l = L[L.length - 1]; l.k = k.id !== 'kuarters'; l.kw = k; });
    if (!st.pisah && !st.aras) (PT.tiang || []).forEach(t => { tambah([], t[0], 3.6, t[1], 'qrl', 0, 6, null, PT.utama, true); const l = L[L.length - 1]; l.k = true; l.hampir = 95; });
     kira = 0; tKotak = 0;
  }
  /* label kawasan disembunyikan apabila bangunan menghalang pandangan */
  const HALANG = [[-25, -30, -12.4, 24, 12], [14.6, -30, 27.4, 24, 12], [-19.6, 14, 21, 29, 12], [-25, -39.6, 26, -15, 11], [-32, -82, -19.6, -44, 8], [-8, -67, 20, -44, 8], [30, -24, 56, 14, 6.5], [33.2, 47.6, 46.8, 55.8, 5.4], [-9.6, 50.2, .4, 73.6, 4.6], [-8.8, 77, -.4, 89, 4.4], [-7.4, 102.8, 13, 108.4, 4.4]];
  const terhalang = (x, y, z) => HALANG.some(b => { if (x > b[0] && x < b[2] && z > b[1] && z < b[3]) return false; let t0 = 0, t1 = .985; const e = cam.eye, d = [x - e[0], y - e[1], z - e[2]], mn = [b[0], 0, b[1]], mx = [b[2], b[4], b[3]]; for (let i = 0; i < 3; i++) { if (Math.abs(d[i]) < 1e-6) { if (e[i] < mn[i] || e[i] > mx[i]) return false; continue; } let u = (mn[i] - e[i]) / d[i], v = (mx[i] - e[i]) / d[i]; if (u > v) [u, v] = [v, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, v); } return t0 < t1; });
  /* label stabil: yang sudah kelihatan mendapat keutamaan dan ruang longgar, jadi ia tidak hidup-padam semasa zum */
  let kira = 0, kotak = [], tKotak = 0; const bacaKotak = () => { kotak = $$('.jenama,#lif,#alat,#panel,#kapsyen').filter(e => !e.hidden && !(W <= 900 && !panel.hidden && e.id !== 'panel' && e.id)).map(e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }); };
  function kemasLabel() {
    if (st.mod === '2d') return; const nilai = kira++ % 8 === 0, now = performance.now(); if (nilai && now - tKotak > 400) { bacaKotak(); tKotak = now; }
    const atas = W > 900 || HH < 560 ? 70 : 134, bawah = HH - (W > 900 ? 104 : 92);
    for (const l of L) l.s = unjur(l.x, l.y + (l.r ? eng.s.explode * (l.r.aras - 1) : 0), l.z);
    if (nilai) {
      const guna = kotak.slice(), susun = L.map((l, i) => [l.p * 10 + (l.on ? 0 : 5), i, l]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      for (const [, , l] of susun) {
        let ok = !!l.s; if (ok) {
          const [x, Y, w] = l.s, m = l.on ? -5 : 9, b = [x - l.w / 2 - m, Y - l.h - 14 - m, x + l.w / 2 + m, Y - 10 + m], t = l.on ? -6 : 6;
          const jauh = !l.r && K.dist < 70 && w > K.dist + (l.p === 2 ? 55 : 30) + (l.on ? 8 : 0);
          ok = !(l.hampir && w > l.hampir + (l.on ? 8 : 0)) && b[0] > t && b[2] < W - t && b[1] > atas + t && b[3] < bawah - t && K.dist < (l.on ? 395 : 380) && !jauh && !guna.some(g => b[0] < g[2] && b[2] > g[0] && b[1] < g[3] && b[3] > g[1]) && !(st.lawat >= 0 && l.p > 4) && !st.ikut && !(l.k && !st.aras && terhalang(l.x, l.y, l.z));
          /* tunggu sekejap sebelum bertukar keadaan */
          if (ok !== l.on && now - (l.t || 0) < 450 && l.t) ok = l.on;
          if (ok) guna.push([x - l.w / 2 - 3, Y - l.h - 16, x + l.w / 2 + 3, Y - 8]);
        }
        if (ok !== l.on) { l.on = ok; l.t = now; l.d.classList.toggle('on', ok); }
      }
    }
    for (const l of L) if (l.s && (l.on || now - (l.t || 0) < 300)) l.d.style.transform = `translate3d(${l.s[0].toFixed(2)}px,${(l.s[1] - 14).toFixed(2)}px,0)`;
  }

  /* label tidak menerima sentuhan supaya seretan tidak terhalang; ketukan disemak dengan koordinat */
  function cubaLabel(px, py) {
    const j = matchMedia('(pointer:coarse)').matches ? 7 : 2; let k = null;
    for (const l of L) { if (!l.on || !l.s) continue; const x = l.s[0] - l.w / 2, y = l.s[1] - 14 - l.h; if (l.tk && px > x + l.tk[0] - j && px < x + l.tk[0] + l.tk[2] + j && py > y + l.tk[1] - 2 && py < y + l.tk[1] + l.tk[3] + j) return { l, tag: true }; if (!k && px > x && px < x + l.w && py > y && py < y + l.h) k = { l }; }
    return k;
  }
  let elTag = null; cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || gl3.size) return; const c = st.siap && cubaLabel(e.clientX, e.clientY), t = c && c.tag ? c.l.el : null; if (t !== elTag) { if (elTag) elTag.classList.remove('atas'); if (t) t.classList.add('atas'); elTag = t; } const u = c && (c.tag || c.l.r || c.l.kw) ? 'pointer' : ''; if (cv.style.cursor !== u) cv.style.cursor = u; });

  /* ---------- animasi bina ---------- */
  const FASA = [[0, 'Menyediakan tapak kampus'], [1.9, 'Memacak tiang dan lantai aras 1'], [3.5, 'Membina kelas di aras 2'], [5, 'Menyiapkan aras 3'], [6.8, 'Memasang bumbung'], [8.2, 'Menanam rumput dan pokok'], [9.6, 'Menaikkan bendera'], [10.7, 'Murid dan guru tiba']];
  function mulaBina() { st.siap = false; masaBina = 0; document.body.classList.add('membina'); $('#muat').classList.remove('siap'); eng.s.build = 0; eng.s.reveal = [0, 1]; Object.assign(K, { yaw: rad(-46), pit: rad(13), dist: jauhPadan(128), tx: 6, ty: 5, tz: -2 }); Object.assign(G, K); laju = 1; }
  function siap() { st.siap = true; eng.s.build = 1e3; eng.s.reveal = [999, 0]; document.body.classList.remove('membina'); $('#muat').classList.add('siap'); laju = .55; ke(UTAMA()); setTimeout(() => { if (st.lawat < 0) laju = 1; }, 2600); aksi = performance.now(); binaLabel(); bacaHash(); }
  $('#langkau').onclick = () => { if (!eng) return; masaBina = eng.s.end + 1; };
  function kemasBina(dt) {
    if (!st.tunda) masaBina += dt; const e = eng.s.end, p = Math.min(1, masaBina / e); eng.s.build = masaBina; const r = Math.max(0, (masaBina - 5.8) / 4.4); eng.s.reveal = [r * r * 330, 1 - Math.max(0, Math.min(1, (masaBina - 10) / 1.4))];
    const u = p * p * (3 - 2 * p); { const A = { yaw: rad(-46), pit: rad(13), dist: jauhPadan(128), tx: 6, ty: 5, tz: -2 }, Z = UTAMA(); for (const q in A) G[q] = A[q] + (Z[q] - A[q]) * u; } Object.assign(K, G);
    $('#bar').style.width = p * 100 + '%'; $('#pct').textContent = Math.floor(p * 100) + '%'; const f = FASA.filter(a => a[0] <= masaBina).pop()[1]; if ($('#fasa').textContent !== f) $('#fasa').textContent = f; if (masaBina >= e) siap();
  }
  function bacaHash() { const m = decodeURIComponent(location.hash).match(/^#(bilik|kawasan)=(.+)$/); if (!m) return; if (m[1] === 'bilik') { const r = S.bilik.find(b => b.id === m[2] || norm(b.nama.join(' ')).replace(/ /g, '-') === m[2] || b.nama.some(n => norm(n).replace(/ /g, '-') === m[2])); if (r) pilihBilik(r); } else { const k = S.KAWASAN.find(b => b.id === m[2]); if (k) pilihKawasan(k); } }
  addEventListener('hashchange', () => st.siap && bacaHash());

  /* ---------- gelung utama ---------- */
  let mutu = 1; function saiz() { W = innerWidth; HH = innerHeight; dpr = Math.min(devicePixelRatio || 1, mudah ? 1.5 : 2) * mutu; if (eng) { const w = Math.round(W * dpr), h = Math.round(HH * dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } } if (peta) peta.saiz(W, HH, Math.min(2, devicePixelRatio || 1)); tKotak = 0; }
  addEventListener('resize', saiz); let lalu = performance.now(), purata = 16, bil = 0; const elJarum = $('#jarum'), elSk = [$('#skala i'), $('#skala span')];
  const lerp = (a, b, k) => Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k;
  function gelung(now) {
    requestAnimationFrame(gelung); if (document.hidden) { lalu = now; return; } const mentah = Math.max(0, now - lalu) / 1000, dt = Math.min(.1, mentah); lalu = now; const t = (now - t0) / 1000;
    /* resolusi diturunkan sedikit demi sedikit, hanya ketika kamera tidak disentuh */
    if (st.siap && mentah < .5) { purata += (mentah * 1000 - purata) * .05; if (++bil > 80 && purata > 24 && mutu > .56 && !gl3.size && now - aksi > 500 && !param.has('uji')) { mutu *= .85; saiz(); bil = 0; purata = 16; } }
    if (eng && !st.siap) kemasBina(dt);
    O.kemas(t, dt, orangBuf, info3d && info3d.gerak.inst, info3d && info3d.bola.inst, st.masa === 2);
    if (st.mod === '2d' || !$('#peta').hidden) { peta.titik(O.orang, dt); const s = [2, 5, 10, 20, 50].find(v => v * peta.v.s > 54) || 50; const wd = (s * peta.v.s).toFixed(1) + 'px'; if (elSk[0].style.width !== wd) { elSk[0].style.width = wd; elSk[1].textContent = s + ' m'; } }
    if (!eng) return;
    if (st.mod === '3d' || !$('#peta').classList.contains('ada')) {
      const s = eng.s, k = 1 - Math.exp(-dt * 2.6), tg = SUASANA[st.masa]; for (const q of ['sun', 'sunCol', 'sky', 'gnd', 'fog', 'zen', 'night', 'fogD']) { cahaya[q] = lerp(cahaya[q], tg[q], k); s[q] = cahaya[q]; } s.fogD *= Math.min(1, 215 / K.dist);
      s.time = t; s.pxm = 2 * TAN / cv.height; s.dekat = K.dist < (s.dekat ? 104 : 96); const e = 1 - Math.exp(-dt * 4.2); s.explode += ((st.pisah ? 9.5 : 0) - s.explode) * e; if (s.explode < .004) s.explode = 0;
      for (let i = 1; i < 5; i++) { const v = !st.aras || i <= st.aras ? 1 : 0; s.vis[i] += (v - s.vis[i]) * e; if (Math.abs(v - s.vis[i]) < .01) s.vis[i] = v; } for (let i = 1; i < 4; i++) { const c = st.aras === i ? 1.35 : 3.5; s.cut[i] += (c - s.cut[i]) * e; if (Math.abs(c - s.cut[i]) < .01) s.cut[i] = c; }
      s.dalam = !!st.aras || st.pisah || !st.siap || s.explode > 0 || s.vis[4] < 1;
      const h = eng.holos.pilih; if (h && st.bilik) h.lift = s.explode * (st.bilik.aras - 1);
      if (st.ikut) { const o = st.ikut; G.tx = o.x; G.tz = o.z; if (!gl3.size && now - aksi > 2500) { let d = o.r + Math.PI + .55 - G.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); G.yaw += d * Math.min(1, dt * .8); } }
      if (st.lawat >= 0) { tLawat += dt; if (!st.tawan) G.yaw += dt * .035; $('#tbar').style.width = Math.min(100, tLawat / TEMPOH * 100) + '%'; if (tLawat > TEMPOH) { if (st.lawat === S.LAWATAN.length - 1) { henti(); ke(UTAMA()); } else lawat(st.lawat + 1); } }
      else if (st.siap && !tenang && !st.ikut && !st.bilik && !st.kawasan && !st.luas && !st.aras && !gl3.size && now - aksi > 9000) G.yaw += dt * .028;
      kemasKamera(dt); eng.render(cam); if (st.siap) kemasLabel();
    }
    const y = st.mod === '2d' ? 0 : K.yaw, n = S.UTARA, up = -(n[0] * Math.sin(y) + n[1] * Math.cos(y)), ri = n[0] * Math.cos(y) - n[1] * Math.sin(y); const jr = `rotate(${Math.atan2(ri, up).toFixed(3)}rad)`; if (elJarum.t !== jr) elJarum.style.transform = elJarum.t = jr;
    const gerak = !!gl3.size || now - aksi < 250 || !!(peta && peta.pt.size); if (gerak !== st.gerak) { st.gerak = gerak; document.body.classList.toggle('gerak', gerak); }
  }

  /* ---------- mula ---------- */
  const imej = u => new Promise((a, b) => { const i = new Image(); i.onload = () => a(i); i.onerror = b; i.src = u; });
  async function mula() {
    orangBuf = O.mula(); peta = new window.SKPeta($('#petaA'), $('#petaB'), { bilik: r => pilihBilik(r, { diam: true }), kawasan: k => { const g = { ...peta.g }; pilihKawasan(k); peta.g = g; }, kosong, tagBilik, tagKawasan, ada, tiang: PT.tiang || [], buka: id => { tungguBuka = [id, performance.now()]; }, panel: () => panelPautan() });
    try { await Promise.all([document.fonts.load('400 20px Gemilang'), document.fonts.load('600 20px Fira'), document.fonts.load('500 20px Fira')]); } catch (e) { }
    try { eng = new window.SKEngine.Engine(cv, mudah); const [sk, kpm] = await Promise.all([imej('assets/logo-sktbt.png'), imej('assets/logo-kpm-jata.png')]); info3d = window.SKModel.lengkap(eng, { sk, kpm }, mudah); eng.orang(window.SKModel.meshOrang(), window.SKModel.meshOrang(true), orangBuf); }
    catch (e) { console.error(e); eng = null; }
    saiz(); if (eng) { if (param.has('langkau') || tenang || location.hash) masaBina = 99; mulaBinaAwal(); } else { document.body.classList.remove('membina'); $('#muat').classList.add('siap'); st.siap = true; cv.hidden = true; st.mod = ''; tukarMod('2d'); beritahu('Peranti ini tidak menyokong WebGL2, jadi hanya peta 2D dipaparkan.'); bacaHash(); }
    lalu = performance.now(); requestAnimationFrame(gelung);
  }
  function mulaBinaAwal() { const m = masaBina; mulaBina(); masaBina = m; }
  window.SKApp = { st, K, G, ke, get eng() { return eng; }, get peta() { return peta; }, get info() { return info3d; }, tetapAras, tetapMasa, pilihBilik, lawat, mulaBina, tundaBina(v) { st.tunda = v; }, set bina(v) { masaBina = v; } };
  mula();
  cv.addEventListener('dblclick', e => { if (st.siap) zumKe(.55, e.clientX, e.clientY); });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }));
})();
