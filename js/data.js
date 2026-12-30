/* SKTBT Virtual Campus - DATA KAMPUS
   Ubah nama bilik, kelas dan fakta di sini. Unit: meter.
   Paksi: X = kanan pelan, Z = bawah pelan, Y = atas. Asal (0,0) = tengah Dataran Intelek.
   Susunan bilik: pelan "Kedudukan Kelas 2027". Ukuran: imej satelit Google (Airbus, Maxar), anggaran. */
(function () {
  const rad = d => d * Math.PI / 180;

  const JENIS = {
    kelas:   { nama: 'Bilik darjah',        warna: '#F2C230' },
    khas:    { nama: 'Bilik khas',          warna: '#1FA9B8' },
    guru:    { nama: 'Bilik guru',          warna: '#9A6BD0' },
    pejabat: { nama: 'Pentadbiran',         warna: '#D2283A' },
    dewan:   { nama: 'Dewan',               warna: '#F08A2C' },
    ppki:    { nama: 'PPKI dan prasekolah', warna: '#4FB262' },
    makan:   { nama: 'Kantin dan kafe',     warna: '#F27C5E' },
    surau:   { nama: 'Surau',               warna: '#1F9A72' },
    tandas:  { nama: 'Tandas',              warna: '#6E9BD8' },
    stor:    { nama: 'Stor',                warna: '#9AA0A8' },
    luar:    { nama: 'Kawasan luar',        warna: '#6FAE3C' }
  };

  /* Bilik: [aras, mula, tamat, jenis, nama, {pilihan}]
     mula/tamat = jarak dalam meter mengikut arah senarai (utara pelan ke selatan pelan, atau kiri ke kanan). */
  const BLOK = [
    { id: 'kiri', nama: 'Blok kiri', aras: 3, bina: 0,
      frame: { ox: -13.2, oz: -27, ang: rad(-90) }, L: 42, D: 10.8, cw: 2.6, flip: false,
      bilik: [
        [3, 0, 8.4, 'kelas', ['3 Akasia', '4 Akasia']],
        [3, 8.4, 16.8, 'kelas', ['3 Adenium', '4 Adenium']],
        [3, 16.8, 25.2, 'kelas', ['3 Azalea', '4 Azalea']],
        [3, 25.2, 33.6, 'kelas', ['3 Amarilis', '4 Amarilis']],
        [3, 33.6, 42, 'kelas', ['2 Amarilis', '4 Angsana']],
        [2, 0, 8.4, 'kelas', ['2 Aubrieta', '5 Aubrieta']],
        [2, 8.4, 16.8, 'kelas', ['2 Aurora', '5 Aurora']],
        [2, 16.8, 42, 'ppki', ['Tiara Hall PPKI'], { isi: 'dewan' }],
        [1, 0, 8.4, 'kelas', ['3 Alamanda', '6 Aurora']],
        [1, 8.4, 12.6, 'pejabat', ['Bilik Peperiksaan'], { isi: 'rak' }],
        [1, 12.6, 16.8, 'khas', ['Bilik Pemulihan'], { isi: 'mesyuarat' }],
        [1, 16.8, 25.2, 'guru', ['Bilik Guru Lelaki']],
        [1, 25.2, 33.6, 'khas', ['Bilik Tahun 6'], { isi: 'kelas' }],
        [1, 33.6, 42, 'stor', ['Bilik SPBT'], { isi: 'rak' }]
      ] },
    { id: 'kanan', nama: 'Blok kanan', aras: 3, bina: .5,
      frame: { ox: 15.5, oz: 15, ang: rad(90) }, L: 42, D: 10.8, cw: 2.6, flip: true,
      bilik: [
        [1, 0, 8.4, 'kelas', ['1 Amarilis', '4 Aubrieta']],
        [1, 8.4, 16.8, 'kelas', ['1 Alamanda', '4 Alamanda']],
        [1, 16.8, 25.2, 'kelas', ['1 Azalea', '4 Aster']],
        [1, 25.2, 33.6, 'khas', ['Bilik Muzik'], { isi: 'muzik' }],
        [1, 33.6, 37.8, 'pejabat', ['Bilik Koko'], { isi: 'rak' }],
        [1, 37.8, 42, 'tandas', ['Tandas OKU']],
        [2, 0, 8.4, 'kelas', ['2 Alamanda', '6 Aubrieta']],
        [2, 8.4, 16.8, 'kelas', ['1 Adenium', '6 Akasia']],
        [2, 16.8, 25.2, 'kelas', ['1 Akasia', '6 Adenium']],
        [2, 25.2, 33.6, 'kelas', ['1 Aubrieta', '6 Azalea']],
        [2, 33.6, 42, 'kelas', ['1 Aurora', '6 Alamanda']],
        [3, 0, 8.4, 'kelas', ['2 Akasia', '5 Azalea']],
        [3, 8.4, 16.8, 'kelas', ['2 Adenium', '5 Alamanda']],
        [3, 16.8, 25.2, 'kelas', ['2 Azalea', '4 Aurora']],
        [3, 25.2, 33.6, 'kelas', ['5 JDT']],
        [3, 33.6, 42, 'kelas', ['6 JDT']]
      ] },
    { id: 'hadapan', nama: 'Blok pejabat (hadapan)', aras: 3, bina: .25,
      frame: { ox: -15.4, oz: 15, ang: 0 }, L: 35.4, D: 12.8, cw: 2.7, flip: false,
      bilik: [
        [1, 0, 5.7, 'khas', ['Kedai Buku'], { isi: 'rak' }],
        [1, 5.7, 11.6, 'khas', ['Bilik Akses'], { isi: 'mesyuarat' }],
        [1, 11.6, 23.7, 'dewan', ['Ruang Foyer'], { terbuka: true, isi: 'kosong' }],
        [1, 23.7, 29.6, 'khas', ['Bilik Kesihatan'], { isi: 'katil' }],
        [1, 29.6, 35.4, 'khas', ['Bilik Bimbingan dan Kaunseling'], { isi: 'mesyuarat' }],
        [2, 0, 5.7, 'stor', ['Stor'], { isi: 'rak' }],
        [2, 5.7, 11.6, 'khas', ['Bilik ICT'], { isi: 'komputer' }],
        [2, 11.6, 17.7, 'khas', ['Bilik Abad ke-21'], { isi: 'kelas' }],
        [2, 17.7, 29.6, 'pejabat', ['Pejabat'], { isi: 'meja' }],
        [2, 29.6, 35.4, 'tandas', ['Tandas Staf dan Guru']],
        [3, 0, 5.7, 'tandas', ['Tandas Murid Perempuan']],
        [3, 5.7, 11.6, 'pejabat', ['Bilik Mesyuarat'], { isi: 'mesyuarat' }],
        [3, 11.6, 29.6, 'guru', ['Bilik Guru Wanita']],
        [3, 29.6, 35.4, 'tandas', ['Tandas Guru Perempuan']]
      ] },
    { id: 'sayap', nama: 'Sayap pengawas', aras: 2, bina: .45,
      frame: { ox: -24.2, oz: 15.4, ang: 0 }, L: 4.8, D: 8.4, cw: 0, flip: false,
      bilik: [
        [1, 0, 4.8, 'pejabat', ['Bilik Pengawas dan Disiplin'], { isi: 'meja' }],
        [2, 0, 4.8, 'stor', ['Stor'], { isi: 'rak' }]
      ] },
    { id: 'dewan', nama: 'Blok Dewan Muhammadi dan PSS', aras: 2, bina: .75, lengkung: true, tanpaBumbung: true,
      frame: { ox: 15.3, oz: -16, ang: rad(180) }, L: 28.3, D: 12, cw: 2.2, flip: true, tanpaDindingBelakang: 1,
      bilik: [
        [1, 0, 7.3, 'kelas', ['1 Aster']],
        [1, 7.3, 22.6, 'dewan', ['Dewan Muhammadi'], { terbuka: true, isi: 'dewan', dalam: 22 }],
        [1, 22.6, 28.3, 'kelas', ['1 Angsana']],
        [2, 0, 7.3, 'khas', ['Bilik Bahasa'], { isi: 'kelas' }],
        [2, 7.3, 10.6, 'khas', ['Galeri'], { isi: 'rak' }],
        [2, 10.6, 22.6, 'khas', ['PSS'], { isi: 'pustaka' }],
        [2, 22.6, 28.3, 'khas', ['Bilik Tayang Studio'], { isi: 'komputer' }]
      ] },
    { id: 'dewan3', nama: 'Blok Dewan Muhammadi dan PSS', aras: 3, bina: .9, hanyaAras: 3,
      frame: { ox: 16.4, oz: -27.4, ang: rad(180) }, L: 33.2, D: 10.8, cw: 2.4, flip: true,
      bilik: [
        [3, 0, 4.9, 'stor', ['Stor Pekerja'], { isi: 'rak' }],
        [3, 4.9, 14.4, 'kelas', ['3 Aubrieta', '5 Akasia']],
        [3, 14.4, 25.6, 'guru', ['Bilik Guru Perempuan J-QAF']],
        [3, 25.6, 33.2, 'kelas', ['3 Aurora', '5 Adenium']]
      ] },
    { id: 'tandasKiri', nama: 'Blok Dewan Muhammadi dan PSS', aras: 3, bina: .8,
      frame: { ox: -16.8, oz: -28.6, ang: rad(180) }, L: 4.4, D: 9.6, cw: 0, flip: true,
      bilik: [
        [1, 0, 4.4, 'tandas', ['Tandas Guru Lelaki']],
        [2, 0, 4.4, 'tandas', ['Tandas Perempuan']],
        [3, 0, 4.4, 'tandas', ['Tandas Perempuan']]
      ] },
    { id: 'tandasKanan', nama: 'Blok Dewan Muhammadi dan PSS', aras: 3, bina: 1,
      frame: { ox: 20.8, oz: -28.6, ang: rad(180) }, L: 4.4, D: 9.6, cw: 0, flip: true,
      bilik: [
        [1, 0, 4.4, 'tandas', ['Tandas Lelaki']],
        [2, 0, 4.4, 'tandas', ['Tandas Lelaki']],
        [3, 0, 4.4, 'tandas', ['Tandas Guru Perempuan']]
      ] },
    { id: 'sains', nama: 'Blok sains', aras: 2, bina: 1, gaya: 'sains', tangga: [32.6, 36.4],
      frame: { ox: -20.4, oz: -81, ang: rad(-90) }, L: 36.4, D: 10.2, cw: 2.3, flip: false, bumbung: true,
      bilik: [
        [1, 0, 10, 'stor', ['Stor'], { isi: 'rak' }],
        [1, 10, 21.4, 'khas', ['Bilik PSV'], { isi: 'makmal' }],
        [1, 21.4, 32.6, 'khas', ['Bilik RBT'], { isi: 'makmal' }],
        [2, 0, 16.2, 'khas', ['Bilik Sains 2'], { isi: 'makmal' }],
        [2, 16.2, 32.6, 'khas', ['Bilik Sains 1'], { isi: 'makmal' }]
      ] },
    { id: 'kantin', nama: 'Blok kantin dan surau', aras: 2, bina: 1.2, gaya: 'kantin',
      frame: { ox: -8.5, oz: -56.7, ang: rad(30) }, L: 22, D: 17, cw: 0, flip: false, bumbung: true,
      bilik: [
        [1, 0, 22, 'makan', ['Kantin'], { terbuka: true, isi: 'kantin' }],
        [2, 0, 22, 'surau', ['Surau'], { isi: 'surau' }]
      ] },
    { id: 'kafe', nama: 'Blok kantin dan surau', aras: 1, bina: 1.6, gaya: 'kantin', bumbung: 'merah',
      frame: { ox: 5.63, oz: -42.98, ang: rad(30) }, L: 16.6, D: 5.2, cw: 0, flip: false,
      bilik: [
        [1, 0, 11, 'makan', ['Kafe'], { terbuka: true, isi: 'kafe' }],
        [1, 11, 16.6, 'makan', ['Bilik Makan Guru'], { isi: 'kafe' }]
      ] },
    { id: 'ppki', nama: 'Blok PPKI dan prasekolah', aras: 2, bina: 1.4, gaya: 'ppki', tangga: [36, 41],
      frame: { ox: 49.3, oz: 16.2, ang: rad(119) }, L: 41, D: 10, cw: 2.3, flip: true, bumbung: true,
      bilik: [
        [1, 0, 7.8, 'guru', ['Bilik Guru PPKI']],
        [1, 7.8, 14.4, 'tandas', ['Tandas Perempuan']],
        [1, 14.4, 23.4, 'ppki', ['Kelas PPKI'], { isi: 'kelas' }],
        [1, 23.4, 30.6, 'stor', ['Stor Sukan'], { isi: 'rak' }],
        [1, 30.6, 36, 'tandas', ['Tandas Lelaki']],
        [2, 0, 7.8, 'stor', ['Ruang Kosong'], { isi: 'kosong' }],
        [2, 7.8, 28.6, 'ppki', ['Bilik Darjah Prasekolah'], { isi: 'tadika' }],
        [2, 28.6, 36, 'ppki', ['Ruang Prasekolah'], { isi: 'kosong' }]
      ] }
  ];

  /* Kawasan luar: poligon [x,z] */
  const KAWASAN = [
    { id: 'kampus', nama: 'Kampus dalam pagar', jenis: 'luar', ukur: true, label: false,
      poli: [[-41,-126],[-8,-127],[2,-97],[14,-74],[23,-51],[29,-40],[43,-28],[61,6],[64,22],[63.6,41],[66,47],[75.5,53],[83,64],[85,76],[91,88],[97,101],[95,113],[20,115.8],[4.5,127],[-4,127],[-14,119],[-26,119],[-40,105]] },
    { id: 'padang', nama: 'Padang Sekolah', jenis: 'luar', ukur: true, pusat: [47, 78],
      poli: [[5.5,62],[9,57],[22,53.4],[31,51],[33,57],[47.5,57],[48.5,50],[62,50.4],[71,54.5],[79,64],[80.5,77],[86,87],[92,100.5],[89,106.5],[60,103.5],[30,101],[15,98],[8,90],[6,75]] },
    { id: 'gelanggang', nama: 'Gelanggang Serbaguna', jenis: 'luar', ukur: true, pusat: [45, 28],
      poli: [[28.3,8.4],[40,8.4],[40,19.8],[60.6,19.8],[60.6,35.6],[29,35.6]] },
    { id: 'dataran', nama: 'Dataran Intelek', jenis: 'luar', ukur: true, pusat: [1.2, 1.5],
      poli: [[-13,-14.2],[15.3,-14.2],[15.3,14.9],[-13,14.9]] },
    { id: 'parkirstaf', nama: 'Parking Guru dan Staf', jenis: 'luar', ukur: true, pusat: [-29, 62],
      poli: [[-38.6,-20],[-26,-20],[-26,36],[-23.5,60],[-22,96],[-29,98],[-31.5,80],[-34.6,50],[-38.6,40]] },
    { id: 'parkirguru', nama: 'Parking Guru', jenis: 'luar', ukur: true, pusat: [45, 38.6],
      poli: [[29.4,36.2],[62,36.2],[62,41.4],[29.4,41.4]] },
    { id: 'laman', nama: 'Laman HUDA', jenis: 'luar', ukur: true, pusat: [-14, -57],
      poli: [[-19.4,-70],[-9.6,-70],[-9.2,-58],[-3,-45.2],[-19.4,-45.2]] },
    { id: 'taman', nama: 'Taman Permainan Prasekolah', jenis: 'luar', pusat: [35, -30.5],
      poli: [[30,-33.5],[37,-30.5],[41.6,-26.6],[37.6,-24.4],[31,-22.6]] },
    { id: 'pondok', nama: 'Pondok Keselamatan', jenis: 'pejabat', pusat: [9, 113.4],
      poli: [[5.6,110.8],[12.4,110.8],[12.4,115.6],[5.6,115.6]] },
    { id: 'kuarters', nama: 'Kuarters Guru', jenis: 'guru', pusat: [-20, -111],
      poli: [[-37,-124],[-8,-124],[-5,-112],[-3,-99],[-31,-99]] }
  ];

  const INFO = {
    kod: 'JBA1121',
    alamat: 'Jalan Banang 2, Taman Bukit Tiram, 81800 Ulu Tiram, Johor',
    telefon: '07-861 5026',
    ppd: 'PPD Pasir Gudang',
    buka: 'Jun 2004',
    moto: 'Usaha, Jaya, Bakti',
    rekodTanah: 'hampir 5 ekar',
    lat: 1.60976, lng: 103.8074,
    facebook: 'https://www.facebook.com/JBA1121/',
    gmaps: 'https://www.google.com/maps/search/?api=1&query=SK+Taman+Bukit+Tiram+Ulu+Tiram',
    gearth: 'https://earth.google.com/web/search/1.60976,103.8074/@1.60976,103.8074,40a,420d,35y,0h,45t,0r'
  };

  /* Lawatan maya: sudut = arah kamera (darjah), junam = kecondongan, jarak = meter */
  const LAWATAN = [
    { t: 'Selamat datang ke SKTBT', p: 'Kampus di Jalan Banang 2 ini menerima murid sejak Jun 2004.', x: 8, y: 4, z: 6, sudut: 32, junam: 28, jarak: 190 },
    { t: 'Pintu masuk dan Pondok Keselamatan', p: 'Pelawat mendaftar di sini sebelum masuk ke kawasan sekolah.', x: 4, y: 3, z: 113, sudut: 24, junam: 22, jarak: 52 },
    { t: 'Blok pejabat dan Ruang Foyer', p: 'Foyer terbuka terus ke Dataran Intelek. Pejabat berada di aras 2.', x: 2, y: 5, z: 26, sudut: 18, junam: 18, jarak: 58 },
    { t: 'Dataran Intelek', p: 'Tempat perhimpunan, dikelilingi empat blok kelas dan bilik khas.', x: 1, y: 3, z: 0, sudut: -18, junam: 40, jarak: 62 },
    { t: 'Dewan Muhammadi dan PSS', p: 'Dewan terbuka di aras 1. PSS, Galeri dan Bilik Bahasa di atasnya.', x: 1, y: 5, z: -20, sudut: 8, junam: 24, jarak: 46 },
    { t: 'Blok sains dan Laman HUDA', p: 'Bilik Sains, PSV dan RBT menghadap taman hijau.', x: -18, y: 3, z: -58, sudut: 52, junam: 26, jarak: 50 },
    { t: 'Kantin dan Surau', p: 'Kantin di aras 1 dan surau di aras 2.', x: 5, y: 3, z: -54, sudut: 64, junam: 34, jarak: 50 },
    { t: 'PPKI dan prasekolah', p: 'Kelas PPKI di aras 1, bilik darjah prasekolah di aras 2.', x: 40, y: 2, z: -3, sudut: -20, junam: 36, jarak: 58 },
    { t: 'Gelanggang Serbaguna', p: 'Gelanggang bersambung dengan tempat letak kereta guru berbumbung.', x: 45, y: 1, z: 27, sudut: 12, junam: 36, jarak: 52 },
    { t: 'Waktu PJ di Padang Sekolah', p: 'Bola sepak mini, senaman, larian halangan dan balingan bola berjalan serentak.', x: 46, y: 1, z: 79, sudut: 26, junam: 24, jarak: 58 }
  ];

  /* ---------- terbitan ---------- */
  const tf = (f, x, z) => { const c = Math.cos(f.ang), s = Math.sin(f.ang); return [f.ox + x * c + z * s, f.oz - x * s + z * c]; };
  const bilik = [];
  BLOK.forEach(b => b.bilik.forEach(r => {
    const [aras, a, z, jenis, nama, opt = {}] = r;
    const s0 = b.flip ? b.L - z : a, s1 = b.flip ? b.L - a : z;
    const d0 = b.cw, d1 = opt.dalam || b.D;
    const m = tf(b.frame, (s0 + s1) / 2, (d0 + d1) / 2);
    const slug = (nama.join('-') + '-' + b.id + aras).toLowerCase().replace(/[^a-z0-9]+/g, '-');
    bilik.push({ i: bilik.length + 1, id: slug, blok: b, aras, s0, s1, d0, d1, jenis, nama, opt, x: m[0], z: m[1],
      sudut: [tf(b.frame, s0, d0), tf(b.frame, s1, d0), tf(b.frame, s1, d1), tf(b.frame, s0, d1)] });
  }));
  const luas = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
  KAWASAN.forEach(k => { k.luas = luas(k.poli); if (!k.pusat) { const n = k.poli.length; k.pusat = [k.poli.reduce((s, a) => s + a[0], 0) / n, k.poli.reduce((s, a) => s + a[1], 0) / n]; } });
  const kelas = bilik.filter(r => r.jenis === 'kelas').flatMap(r => r.nama);

  window.SKTBT = { JENIS, BLOK, KAWASAN, INFO, LAWATAN, bilik, kelas, tf, luas, FH: 3.4, FB: .35,
    /* arah utara sebenar dalam satah X,Z */
    UTARA: [-0.731, -0.682] };
})();
