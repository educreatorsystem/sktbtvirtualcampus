# SKTBT Virtual Campus

Kampus maya 2D dan 3D **SK Taman Bukit Tiram**, Ulu Tiram, Johor. Aplikasi web ini (PWA) boleh dipasang pada telefon, tablet dan komputer, dan berfungsi tanpa internet selepas dibuka sekali.

## Terbitkan di GitHub Pages

1. Log masuk ke GitHub dan tekan **New repository**. Namakan `sktbt-virtual-campus` dan pilih **Public**.
2. Tekan **uploading an existing file**. Seret **semua isi** folder ini (bukan folder itu sendiri), kemudian tekan **Commit changes**.
3. Buka **Settings**, **Pages**. Di bawah *Branch*, pilih `main` dan `/ (root)`, kemudian tekan **Save**.
4. Tunggu 1 hingga 2 minit. Pautan anda: `https://NAMA-ANDA.github.io/sktbt-virtual-campus/`

`index.html` mesti berada di aras paling atas repositori.

## Pasang sebagai aplikasi

- **Android / Chrome / Edge:** buka pautan, tekan menu, pilih *Install app* atau *Add to Home screen*.
- **iPhone / iPad:** buka dalam Safari, tekan *Share*, pilih *Add to Home Screen*.

Jika ikon lama masih dipaparkan, buang aplikasi dari telefon dan pasang semula.

## Pautan terus

| Pautan | Fungsi |
| --- | --- |
| `#bilik=3-azalea` | Terus ke bilik 3 Azalea |
| `#bilik=pss` | Terus ke PSS |
| `#kawasan=padang` | Terus ke Padang Sekolah |
| `?langkau` | Buka tanpa animasi pembinaan |
| `?ringan` | Mod ringan untuk peranti lama |

Butang **Kongsi lokasi** dalam panel bilik menghasilkan pautan ini. Pautan boleh dijadikan kod QR untuk pintu kelas.

## Kemas kini maklumat

| Fail | Kandungan |
| --- | --- |
| `js/data.js` | Nama kelas, bilik, aras, kawasan, lawatan dan maklumat sekolah |
| `js/media.js` | Gambar dan video sekolah (letak fail dalam `media/`) |
| `js/pautan.js` | Pautan sekolah, tag pada bilik dan kawasan, kedudukan papan QR |
| `icons/` | Ikon aplikasi: lencana sekolah dengan tulisan Virtual Campus |
| `css/style.css` | Warna dan gaya butang |
| `sw.js` | Naikkan `VERSI` (contoh `sktbt-v5`) setiap kali fail diubah supaya pengguna menerima versi baharu |

## Pautan sekolah

Setiap bilik dan kawasan ditag dengan pautan utama `linktr.ee/tiara2024` dan pautan yang berkaitan, seperti Portal Kokurikulum di padang. Semua tetapan berada dalam `js/pautan.js`.

- **Tukar alamat:** ubah nilai `u` dalam `senarai`. Semua tag yang menggunakannya berubah serentak.
- **Tag bilik lain:** tambah satu baris dalam `tempat`, contohnya `'Bilik Muzik': ['tempahan', 'koko'],`. Pautan pertama dipaparkan pada label.
- **Papan QR:** kod dijana daripada pautan `utama`. Ubah kedudukannya dalam `tiang`.

Laman ini terbuka kepada umum. Elakkan menanda pautan yang memaparkan data peribadi murid atau fail yang boleh disunting.

## Struktur fail

```
index.html               halaman utama
manifest.webmanifest     tetapan PWA dan ikon
sw.js                    fungsi luar talian
favicon.ico
css/  js/  fonts/  assets/  icons/  media/
```

## Sumber dan ketepatan

- Susunan bilik dan kelas: pelan *Kedudukan Kelas 2027*.
- Bentuk bangunan, padang dan keluasan: diukur daripada imej satelit Google (Airbus, Maxar Technologies). Semua nilai ialah anggaran.
- Ketinggian bangunan, perabot dan sesetengah pembahagian dalaman ialah ilustrasi.
- Beberapa bangunan sokongan kelihatan pada satelit tetapi tiada label dalam pelan, jadi ia dibiarkan tanpa nama.
- Watak murid dan guru dalam animasi ialah rekaan.

Lencana sekolah dan Jata Negara milik pemilik masing-masing. Fon Fira Sans dilesenkan di bawah SIL Open Font License (`fonts/FiraSans-OFL.txt`).
