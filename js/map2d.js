/* Peta 2D berskala sebenar: seret untuk gerakkan, roda atau cubit untuk zum */
(function () {
  'use strict';
  const S = window.SKTBT, { TAPAK, SOKONG, LALUAN, dalam } = window.SKModel;
  const ATAP = [[-25.1, -30.5, -12.2, 24], [14.4, -30.5, 27.5, 24], [-18, -39.6, 17.8, -26.2], [-25.6, -39.9, -16, -27.6], [15.6, -39.9, 26.4, -27.6], [-19.9, 13.9, 21.2, 29.1], [19.6, 20.4, 27.7, 29.3]];
  const TANGGA = [[-25, -38.2, -21.4, -28.4], [21, -38.2, 25.4, -28.4], [-19.2, 15, -15.6, 27.8], [20.2, 15.2, 25, 27.8]];

  class Peta {
    constructor(dasar, atas, cb) {
      this.a = dasar; this.b = atas; this.ga = dasar.getContext('2d'); this.gb = atas.getContext('2d'); this.cb = cb;
      this.jl = new Map(); this.v = { x: 1, z: -2, s: 6 }; this.g = { ...this.v }; this.aras = 1; this.pilih = null; this.luas = null; this.kotor = true; this.pt = new Map(); this.ij = { x: 0, z: 0 };
      const el = atas, dua = () => { const [a, b] = [...this.pt.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
      el.addEventListener('pointerdown', e => { if (this.pt.size > 1) return; el.setPointerCapture(e.pointerId); this.pt.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (this.pt.size === 1) this.mula = { t: performance.now(), g: 0 }; else { this.mula.g = 99; this.cb2 = dua(); } this.g = { ...this.v }; el.classList.add('genggam'); this.ij = { x: 0, z: 0 }; this.tm = performance.now(); });
      el.addEventListener('pointermove', e => {
        const p = this.pt.get(e.pointerId); if (!p) return; const q = { x: e.clientX, y: e.clientY }, now = performance.now(), dt = Math.max(.008, (now - this.tm) / 1000); this.tm = now; this.pt.set(e.pointerId, q);
        const gerak = (dx, dy) => { this.g.x -= dx / this.g.s; this.g.z -= dy / this.g.s; this.had(); this.v = { ...this.g }; this.kotor = true; };
        if (this.pt.size === 2) { const a = this.cb2, b = dua(); this.zum(b.d / a.d, a.x, a.y, true); gerak(b.x - a.x, b.y - a.y); this.cb2 = b; }
        else { const dx = q.x - p.x, dy = q.y - p.y; gerak(dx, dy); this.mula.g += Math.abs(dx) + Math.abs(dy); const k = Math.min(1, dt * 22); this.ij.x += (dx / dt / this.g.s - this.ij.x) * k; this.ij.z += (dy / dt / this.g.s - this.ij.z) * k; }
      });
      el.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || this.pt.size) return; const c = this.cubaTag(e.clientX, e.clientY) ? 'pointer' : ''; if (el.style.cursor !== c) el.style.cursor = c; });
      const up = e => { if (!this.pt.has(e.pointerId)) return; this.pt.delete(e.pointerId); if (!this.pt.size) el.classList.remove('genggam'); if (performance.now() - this.tm > 70 || this.mula.g >= 99) this.ij = { x: 0, z: 0 }; if (this.mula.g < 7 && performance.now() - this.mula.t < 500) this.klik(e.clientX, e.clientY); };
      el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      el.addEventListener('wheel', e => { e.preventDefault(); const D = Math.max(-160, Math.min(160, e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? this.h : 1))); this.zum(Math.exp(-D * (e.ctrlKey ? .0085 : .0016)), e.clientX, e.clientY); }, { passive: false });
      el.addEventListener('dblclick', e => this.zum(1.8, e.clientX, e.clientY));
    }
    had() { this.g.x = Math.max(-140, Math.min(160, this.g.x)); this.g.z = Math.max(-170, Math.min(190, this.g.z)); }
    saiz(w, h, d) { [this.a, this.b].forEach(c => { const a = Math.round(w * d), b = Math.round(h * d); if (c.width !== a || c.height !== b) { c.width = a; c.height = b; } }); this.w = w; this.h = h; this.d = d; this.kotor = true; }
    ke(x, z, s) { this.g = { x, z, s: s || this.g.s }; this.ij = { x: 0, z: 0 }; }
    padan(kampus) { const besar = this.w > 900, at = besar ? 24 : 116, bw = 108, h = this.h - at - bw; const s = kampus ? Math.min((this.w - (besar ? 260 : 20)) / 145, h / 262) : Math.min((this.w - (besar ? 420 : 96)) / 55, h / 74, 15); this.ke(kampus ? 26 : besar ? 1 : 1 - 43 / s, (kampus ? 0 : -5.4) - (at - bw) / 2 / s, s); }
    zum(k, px, py, terus) { this.ij = { x: 0, z: 0 }; const s = Math.min(46, Math.max(1.4, this.g.s * k)), wx = this.g.x + (px - this.w / 2) / this.g.s, wz = this.g.z + (py - this.h / 2) / this.g.s; this.g.s = s; this.g.x = wx - (px - this.w / 2) / s; this.g.z = wz - (py - this.h / 2) / s; if (terus) this.v = { ...this.g }; this.kotor = true; }
    klik(px, py) { const t = this.cubaTag(px, py); if (t) return t.id ? this.cb.buka(t.id) : this.cb.panel(); const x = this.v.x + (px - this.w / 2) / this.v.s, z = this.v.z + (py - this.h / 2) / this.v.s; let r = this.aras && S.bilik.find(q => q.aras === this.aras && dalam(q.sudut, x, z)); if (r) return this.cb.bilik(r); const k = S.KAWASAN.filter(q => q.id !== 'kampus').find(q => dalam(q.poli, x, z)); if (k) return this.cb.kawasan(k); this.cb.kosong(); }
    cubaTag(px, py) { return (this.tag || []).find(t => px > t.x0 - 4 && px < t.x1 + 4 && py > t.y0 - 4 && py < t.y1 + 4); }
    /* syiling emas dengan ikon, dilukis sekali dan diguna semula */
    syiling(i) {
      this.sy = this.sy || {}; if (this.sy[i]) return this.sy[i]; const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'), l = g.createLinearGradient(0, 4, 0, 92); [[0, '#FFF8D6'], [.3, '#F2CF68'], [.55, '#B07A22'], [.62, '#D3A342'], [1, '#FFEFB0']].forEach(a => l.addColorStop(...a));
      g.beginPath(); g.arc(48, 48, 45, 0, 7); g.fillStyle = '#4A0A14'; g.fill(); g.beginPath(); g.arc(48, 48, 40, 0, 7); g.fillStyle = l; g.fill(); g.translate(48, 48); g.scale(2.25, 2.25); g.translate(-12, -12); g.strokeStyle = '#2A0E04'; g.lineWidth = 2.3; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(window.SKTBT_IKON[i] || window.SKTBT_IKON.rantai)); return this.sy[i] = c;
    }
    lukisTag(g) {
      const C = this.cb, s = this.v.s, T = this.tag = []; if (!C.tagBilik) return; const px = (x, z) => [(x - this.v.x) * s + this.w / 2, (z - this.v.z) * s + this.h / 2], luar = (X, Y) => X < -90 || Y < -40 || X > this.w + 90 || Y > this.h + 40, cap = (X, Y, r, i) => g.drawImage(this.syiling(i), X - r, Y - r, r * 2, r * 2), pudar = (a, b) => Math.max(0, Math.min(1, (s - a) / (b - a)));
      let a = pudar(5.6, 7); if (this.aras && a) { g.globalAlpha = a; S.bilik.filter(r => r.aras === this.aras).forEach(r => { const p = C.ada(C.tagBilik(r)[0]); if (!p) return; let n = 0; r.sudut.forEach((k, i) => { if (k[0] - k[1] > r.sudut[n][0] - r.sudut[n][1]) n = i; }); const q = r.sudut[n], tuju = k => { const l = Math.hypot(k[0] - q[0], k[1] - q[1]); return [(k[0] - q[0]) / l, (k[1] - q[1]) / l]; }, u = tuju(r.sudut[(n + 1) % 4]), v = tuju(r.sudut[(n + 3) % 4]); const R = Math.min(.8, (r.s1 - r.s0) * .17, (r.d1 - r.d0) * .17), m = R * (r.jenis === 'tandas' ? .45 : 1.25), [X, Y] = px(q[0] + (u[0] + v[0]) * m, q[1] + (u[1] + v[1]) * m); if (!luar(X, Y)) cap(X, Y, Math.min(17, R * s), p.i); }); }
      a = pudar(3.4, 4.2); if (a) S.KAWASAN.forEach(k => { if (k.label === false) return; const id = C.tagKawasan(k)[0], p = C.ada(id), o = this.jl.get(k.id); if (!p) return; let [X, Y] = px(...k.pusat); if (luar(X, Y)) return; const f = Math.max(10, Math.min(26, o ? o.z * s : 12)); Y += f * .57 * (o ? o.b.length : 1) + 15; g.globalAlpha = a; g.font = '600 12.5px Fira, sans-serif'; const w = this.lb = this.lb || {}, tw = w[id] || (w[id] = g.measureText(p.t).width), W = tw + 38, x0 = X - W / 2, y0 = Y - 12, xs = k.poli.map(q => q[0]), b = Math.max(0, Math.min(1, ((Math.max(...xs) - Math.min(...xs)) * s / W - .72) / .12)); /* kawasan sempit: syiling sahaja sehingga butang penuh muat */ if (b < 1) { g.globalAlpha = a * (1 - b); cap(X, Y - 2, 10, p.i); if (b < .5) T.push({ x0: X - 10, y0: Y - 12, x1: X + 10, y1: Y + 8, id }); } if (!b) return; g.globalAlpha = a * b; const l = g.createLinearGradient(0, y0, 0, y0 + 24); [[0, '#FFF3C0'], [.42, '#E3B64E'], [.55, '#B9842A'], [1, '#FBE394']].forEach(q => l.addColorStop(...q)); g.beginPath(); [[6, 0], [W - 6, 0], [W, 6], [W, 18], [W - 6, 24], [6, 24], [0, 18], [0, 6]].forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](x0 + q[0], y0 + q[1])); g.closePath(); g.fillStyle = l; g.fill(); g.strokeStyle = '#4A0A14'; g.lineWidth = 1.5; g.stroke(); g.save(); g.translate(x0 + 8, y0 + 4); g.scale(.67, .67); g.lineWidth = 2.4; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#2A0E04'; g.stroke(new Path2D(window.SKTBT_IKON[p.i] || window.SKTBT_IKON.rantai)); g.restore(); g.fillStyle = '#2A0E04'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(p.t, x0 + 28, Y + .5); if (b >= .5) T.push({ x0, y0, x1: x0 + W, y1: y0 + 24, id }); });
      g.globalAlpha = 1; const r = Math.max(7, Math.min(15, s * 1.15)); C.tiang.forEach(t => { const [X, Y] = px(t[0], t[1]); if (luar(X, Y)) return; cap(X, Y, r, 'qr'); T.unshift({ x0: X - r, y0: Y - r, x1: X + r, y1: Y + r }); });
    }
    P(g, p, tutup = true) { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); if (tutup) g.closePath(); }
    /* susun atur teks dikira sekali dalam meter, jadi saiznya berubah lancar semasa zum tanpa melompat baris */
    susun(kunci, nama, w, h, maks) {
      let o = this.jl.get(kunci); if (o) return o; const g = this.gb; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.font = '600 100px Fira, sans-serif'; const L = t => g.measureText(t).width / 100;
      const pecah = (t, m) => { const k = []; let l = ''; t.split(' ').forEach(c => { const n = l ? l + ' ' + c : c; if (l && L(n) > m) { k.push(l); l = c; } else l = n; }); k.push(l); return k; };
      const cuba = kekal => { for (let z = maks; z > .3; z -= .03) { const b = nama.flatMap(n => kekal && /^\d \S+$/.test(n) ? [n] : pecah(n, w / z)); if (b.length * z * 1.14 <= h && b.every(t => L(t) * z <= w)) return { z, b }; } return { z: .3, b: nama }; };
      const a = cuba(true), b = cuba(false); o = a.z >= b.z * .72 ? a : b; g.restore(); this.jl.set(kunci, o); return o;
    }
    teks(g, kunci, nama, x, z, w, h, col, maks, sudut = 0, had = [0, 34], nampak = 5.6) {
      const o = this.susun(kunci, nama, w, h, maks), asal = o.z * this.v.s, a = Math.max(0, Math.min(1, (asal - nampak + .9) / .9)); if (a <= 0) return; const px = Math.max(had[0], Math.min(had[1], asal)), X = (x - this.v.x) * this.v.s + this.w / 2, Y = (z - this.v.z) * this.v.s + this.h / 2; if (X < -200 || Y < -120 || X > this.w + 200 || Y > this.h + 120) return;
      g.save(); g.globalAlpha = a; g.translate(X, Y); if (sudut) g.rotate(sudut); g.font = `600 ${px.toFixed(2)}px Fira, sans-serif`; g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; o.b.forEach((l, i) => g.fillText(l, 0, (i - (o.b.length - 1) / 2) * px * 1.14)); g.restore();
    }
    lukis() {
      const g = this.ga, { x, z, s } = this.v, d = this.d; g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#2B3B22'; g.fillRect(0, 0, this.w, this.h);
      const T = () => g.setTransform(d * s, 0, 0, d * s, d * (this.w / 2 - x * s), d * (this.h / 2 - z * s)); T();
      TAPAK.forEach(t => { if (t.id === 'dunia') { g.fillStyle = '#4C6B33'; g.fillRect(-1600, -1600, 3200, 3200); return; } this.P(g, t.p); g.fillStyle = t.w; g.fill(); if (['padang', 'dataran', 'gelanggang', 'laman'].includes(t.id)) { g.lineWidth = 1.4 / s; g.strokeStyle = 'rgba(255,244,214,.6)'; g.stroke(); } });
      if (!this.pk) { this.pk = []; let q = 5; const r = () => (q = q * 16807 % 2147483647) / 2147483647; const kp = S.KAWASAN[0].poli; for (let i = 0; i < 420; i++) { const X = r() < .6 ? -44 - r() * 60 : 66 + r() * 60, Z = -150 + r() * 270; if (!dalam(kp, X, Z)) this.pk.push([X, Z, 2 + r() * 2.6, r()]); } [[14, 53, 3.4], [23.5, 50, 3.2], [8.5, 86, 2.6], [9, 93, 3], [13, 99, 2.6], [20, 106, 4], [27, 109, 4], [34, 107, 3.6], [40, 110, 4], [47, 108, 3.4], [54, 110, 3.2], [66, 111, 4], [73, 108, 3.6], [83, 109, 4]].forEach(p => this.pk.push([...p, .5])); }
      if (!this.pkP) { this.pkP = [new Path2D(), new Path2D(), new Path2D()]; this.pk.forEach(p => { const q = this.pkP[p[3] < .5 ? 0 : 1]; q.moveTo(p[0] + p[2], p[1]); q.arc(p[0], p[1], p[2], 0, 7); const c = this.pkP[2]; c.moveTo(p[0] + p[2] * .77, p[1] - p[2] * .22); c.arc(p[0] + p[2] * .22, p[1] - p[2] * .22, p[2] * .55, 0, 7); }); }
      ['rgba(38,74,28,.8)', 'rgba(60,98,38,.8)', 'rgba(120,164,70,.30)'].forEach((c, i) => { g.fillStyle = c; g.fill(this.pkP[i]); });
      /* garisan */
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = Math.max(.12, .9 / s); const R = (a, b, c, e) => g.strokeRect(a, b, c - a, e - b), O = (a, b, r) => { g.beginPath(); g.arc(a, b, r, 0, 7); g.stroke(); };
      R(14, 60, 76, 99); O(45, 79.5, 5.5); g.beginPath(); g.moveTo(45, 60); g.lineTo(45, 99); g.stroke(); R(14, 70.5, 23, 88.5); R(67, 70.5, 76, 88.5); R(31, 21.2, 58.6, 34.2); O(44.8, 27.7, 1.8); g.beginPath(); g.moveTo(44.8, 21.2); g.lineTo(44.8, 34.2); g.stroke(); R(-7, -10, 10.4, 14); O(1.7, 2, 2.6); g.beginPath(); g.moveTo(-7, 2); g.lineTo(10.4, 2); g.stroke(); R(29.6, 9.6, 38.8, 18.8);
      for (let i = 0; i < 17; i++) { const Z = 41 + i * 3.1, X = -34.8 + (Z - 41) * .1; g.beginPath(); g.moveTo(X, Z); g.lineTo(X + 5.2, Z + 4.2); g.stroke(); }
      const kp = S.KAWASAN[0].poli; this.P(g, kp); g.setLineDash([2.2, 1.2]); g.strokeStyle = '#F5D061'; g.lineWidth = Math.max(.35, 2 / s); g.stroke(); g.setLineDash([]);
      /* bumbung sokongan */
      const atap = (a, b, c, e, col) => { g.fillStyle = col; g.fillRect(a, b, c - a, e - b); g.strokeStyle = 'rgba(30,8,6,.55)'; g.lineWidth = .16; g.strokeRect(a, b, c - a, e - b); const w = c - a, h = e - b, k = Math.min(w, h) / 2; g.beginPath(); if (w > h) { g.moveTo(a, b); g.lineTo(a + k, b + k); g.lineTo(c - k, b + k); g.lineTo(c, b); g.moveTo(a, e); g.lineTo(a + k, b + k); g.moveTo(c, e); g.lineTo(c - k, b + k); } else { g.moveTo(a, b); g.lineTo(a + k, b + k); g.lineTo(a + k, e - k); g.lineTo(a, e); g.moveTo(c, b); g.lineTo(a + k, b + k); g.moveTo(c, e); g.lineTo(a + k, e - k); } g.strokeStyle = 'rgba(255,214,170,.28)'; g.stroke(); };
      SOKONG.forEach(q => atap(q.x0 - .9, q.z0 - .9, q.x1 + .9, q.z1 + .9, '#7A5042')); LALUAN.forEach(l => atap(l[0], l[1], l[2], l[3], '#4B4F56')); atap(-16.4, 47.6, -12.2, 76.4, '#B93A2A'); atap(29, 36, 62.4, 41.6, '#6B4A3E'); atap(-3, 33, 7.8, 41, '#7A5042'); atap(32.8, 47.2, 47.2, 56.2, '#B93A2A'); atap(4.8, 110, 13.2, 116.2, '#B93A2A'); atap(3.4, 59.4, 8.6, 65.6, '#7A5042'); atap(-18.4, -62.4, -13.2, -57, '#A7503A');
      const kot = (ox, oz, an, a, b, c, e, col) => { const f = { ox, oz, ang: an }; this.P(g, [S.tf(f, a, b), S.tf(f, c, b), S.tf(f, c, e), S.tf(f, a, e)]); g.fillStyle = col; g.fill(); g.strokeStyle = 'rgba(30,8,6,.5)'; g.lineWidth = .16; g.stroke(); };
      kot(-12.4, -73.4, .42, -1, -1, 19, 10, '#7A5042'); [[-26, -110], [-13.5, -112]].forEach(p => { const A = 122.5 * Math.PI / 180, c = Math.cos(A), n = Math.sin(A); kot(p[0] - 10 * c - 4 * n, p[1] + 10 * n - 4 * c, A, -1, -1, 21, 9, '#7A5042'); });

      if (this.aras) {
        const ar = this.aras; /* lantai, koridor dan bilik */
        S.BLOK.forEach(B => { if (B.aras < ar || (B.hanyaAras && B.hanyaAras !== ar)) { if (B.hanyaAras) return; kot(B.frame.ox, B.frame.oz, B.frame.ang, -1, -1, B.L + 1, B.D + 1, '#6B4236'); return; } kot(B.frame.ox, B.frame.oz, B.frame.ang, 0, 0, B.L, B.D, '#E9D8B4'); if (B.tangga) kot(B.frame.ox, B.frame.oz, B.frame.ang, B.flip ? B.L - B.tangga[1] : B.tangga[0], .3, B.flip ? B.L - B.tangga[0] : B.tangga[1], B.D, '#D9A430'); });
        if (ar < 3) { g.fillStyle = '#D6CBB6'; g.fillRect(-16.8, -38.2, 33.2, 10.2); }
        TANGGA.forEach(t => { g.fillStyle = '#D9A430'; g.fillRect(t[0], t[1], t[2] - t[0], t[3] - t[1]); g.strokeStyle = 'rgba(70,40,0,.4)'; g.lineWidth = .1; for (let q = t[1] + .6; q < t[3]; q += .7) { g.beginPath(); g.moveTo(t[0], q); g.lineTo(t[2], q); g.stroke(); } });
        const Rm = S.bilik.filter(r => r.aras === ar);
        Rm.forEach(r => { this.P(g, r.sudut); g.fillStyle = S.JENIS[r.jenis].warna; g.fill(); g.strokeStyle = '#3A0E10'; g.lineWidth = .22; g.stroke(); });
      } else { ATAP.forEach((q, i) => atap(...q, i % 2 ? '#6E4639' : '#7A5042')); S.BLOK.filter(B => B.bumbung).forEach(B => kot(B.frame.ox, B.frame.oz, B.frame.ang, -1.1, -1.1, B.L + 1.1, B.D + 1.1, B.bumbung === 'merah' ? '#B93A2A' : '#7A5042')); this.P(g, [[-13, -26], [15.3, -26], [15.3, -15], [8, -14.2], [1.2, -13.8], [-6, -14.2], [-13, -15]]); g.fillStyle = '#87594A'; g.fill(); }
      if (this.luas) this.luas.forEach(k => { this.P(g, k.poli); g.fillStyle = 'rgba(245,208,97,.34)'; g.fill(); g.strokeStyle = '#FFF0B8'; g.lineWidth = 2.4 / s; g.stroke(); });
      if (this.pilih) { this.P(g, this.pilih); g.strokeStyle = '#FFFFFF'; g.lineWidth = 6 / s; g.stroke(); g.strokeStyle = '#C4000C'; g.lineWidth = 3 / s; g.stroke(); }

      g.setTransform(d, 0, 0, d, 0, 0);
      if (this.aras) S.bilik.filter(r => r.aras === this.aras).forEach(r => { let an = -r.blok.frame.ang; let w = r.s1 - r.s0, h = r.d1 - r.d0; an = Math.atan2(Math.sin(an), Math.cos(an)); if (Math.abs(Math.abs(an) - Math.PI / 2) < .1) { [w, h] = [h, w]; an = 0; } else if (Math.abs(an) > 1.7) an += an > 0 ? -Math.PI : Math.PI; if (h > w * 1.9 && r.nama.join('').length > 9 && w < 5.2) { [w, h] = [h, w]; an += Math.PI / 2; } if (Math.abs(an) > Math.PI / 2 + .01) an += an > 0 ? -Math.PI : Math.PI; this.teks(g, r.id, r.nama, r.x, r.z, w - .7, h - .5, ['kelas', 'dewan', 'tandas', 'stor', 'makan', 'khas', 'ppki'].includes(r.jenis) ? '#25090B' : '#FFFFFF', 1.45, an); });
      S.KAWASAN.forEach(k => { if (k.label === false) return; const xs = k.poli.map(p => p[0]), zs = k.poli.map(p => p[1]); const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...zs) - Math.min(...zs); g.shadowColor = 'rgba(0,0,0,.75)'; g.shadowBlur = 4; this.teks(g, k.id, [k.nama], k.pusat[0], k.pusat[1], Math.max(w, 12) * .9, Math.max(h, 6), '#FFF6DC', 2.5, 0, [10, 26], 3.6); g.shadowBlur = 0; });
      this.lukisTag(g);
    }
    titik(orang, dt) {
      if (!this.pt.size) {
        const f = Math.exp(-dt * 4.5); if (Math.abs(this.ij.x) + Math.abs(this.ij.z) > .05) { this.g.x -= this.ij.x * dt; this.g.z -= this.ij.z * dt; this.ij.x *= f; this.ij.z *= f; } this.had();
        /* 1/skala, x dan z bergerak pada kadar yang sama, jadi titik di bawah penunjuk tidak hanyut semasa zum */
        const k = 1 - Math.exp(-dt * 12), a = this.v, b = this.g, e = Math.abs(b.x - a.x) * a.s + Math.abs(b.z - a.z) * a.s + Math.abs(b.s / a.s - 1) * 400; if (e > .15) { a.x += (b.x - a.x) * k; a.z += (b.z - a.z) * k; a.s = 1 / (1 / a.s + (1 / b.s - 1 / a.s) * k); this.kotor = true; } else if (e > 0) { this.v = { ...b }; this.kotor = true; }
      }
      if (this.kotor) { this.kotor = false; this.lukis(); }
      const g = this.gb, d = this.d, s = this.v.s; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, this.w, this.h);
      orang.forEach(o => { if (o.lv && o.lv !== this.aras) return; const X = (o.x - this.v.x) * s + this.w / 2, Y = (o.z - this.v.z) * s + this.h / 2; if (X < -20 || Y < -20 || X > this.w + 20 || Y > this.h + 20) return; const guru = o.jenis === 'guru' || o.jenis === 'pengawal', r = Math.max(guru ? 3 : 2.1, s * (guru ? .42 : .33)); g.save(); g.translate(X, Y); g.rotate(-o.r); g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(r * .25, r * .3, r * 1.15, r * .85, 0, 0, 7); g.fill(); g.fillStyle = `rgb(${o.top.map(v => v * 255 | 0)})`; g.beginPath(); g.ellipse(0, 0, r * 1.15, r * .72, 0, 0, 7); g.fill(); g.fillStyle = `rgb(${o.head.map(v => v * 255 | 0)})`; g.beginPath(); g.arc(0, r * .08, r * .56, 0, 7); g.fill(); if (guru) { g.strokeStyle = '#FFE08A'; g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, r * 1.45, 0, 7); g.stroke(); } g.restore(); });
      window.SKOrang.bola.slice(0, 5).forEach(b => { g.fillStyle = '#fff'; g.strokeStyle = '#222'; g.lineWidth = .8; g.beginPath(); g.arc((b.x - this.v.x) * s + this.w / 2, (b.z - this.v.z) * s + this.h / 2, Math.max(1.8, s * (.16 + Math.max(0, b.y) * .05)), 0, 7); g.fill(); g.stroke(); });
    }
  }
  window.SKPeta = Peta;
})();
