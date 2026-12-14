# SocialBook

Proyek final praktikum Pemrograman Web 1 — Agil Miswary, Teknik Informatika.

SocialBook adalah simulasi media sosial dengan beranda dan halaman profil. Tujuan praktikum ini adalah menerapkan layout responsif, manipulasi DOM, validasi formulir, serta penyimpanan data di browser tanpa backend. Antarmuka menggunakan bahasa Indonesia dengan format waktu `id-ID`.

## Menjalankan

**VS Code Live Server**

1. Buka folder yang berisi `index.html` melalui **File → Open Folder**.
2. Pasang ekstensi **Live Server** (Ritwick Dey).
3. Klik kanan `index.html` → **Open with Live Server**. Contoh alamat: `http://127.0.0.1:5500/index.html`.
4. Klik nama di sisi kiri atau foto akun → **Lihat profil Anda** untuk membuka profil.

**XAMPP**

1. Salin folder proyek menjadi `C:\xampp\htdocs\socialbook`. Pastikan `index.html` langsung berada di situ.
2. Jalankan **Apache** dari XAMPP Control Panel. MySQL tidak diperlukan.
3. Buka `http://localhost/socialbook/`. Jika Apache memakai port lain, sertakan port tersebut.

**Alternatif jika Python tersedia:** buka terminal di folder proyek, jalankan `python -m http.server 8060 --bind 127.0.0.1` lalu buka `http://127.0.0.1:8060/`. Tekan `Ctrl+C` untuk berhenti.

Gunakan HTTP lokal karena browser membatasi pemuatan ES modules dan SVG eksternal melalui `file://`. Tidak ada `npm install`, kompilasi, API, atau koneksi internet saat memakai situs.

## Teknologi dan struktur

HTML5 semantik, CSS3 (custom properties, Flexbox, Grid, media queries), JavaScript ES modules, DOM Events, `<dialog>`, FileReader, Clipboard API, dan LocalStorage.

```text
socialbook/
├── index.html                 Beranda
├── profile.html               Profil dan navigasi tab
├── css/
│   ├── style.css              Variabel tema, tata letak dan komponen
│   └── responsive.css         Penyesuaian ukuran layar
├── js/
│   ├── data.js                Profil awal, teman, grup, acara, posting contoh
│   ├── storage.js             Pembacaan, validasi dan penulisan LocalStorage
│   ├── ui.js                  Avatar, ikon, dialog, notifikasi, escape teks
│   ├── main.js                Titik masuk kedua halaman, navbar, story, sidebar
│   ├── feed.js                Pencarian, composer, artikel dan interaksi feed
│   └── profile.js             Tab, galeri dan edit profil
├── assets/
│   ├── images/                Foto WebP dan SOURCES.md
│   ├── icons/                 Logo dan sprite SVG
│   └── fonts/                 Inter dan lisensi
├── docs/
│   ├── FEATURES.md            Peta fungsi, skenario presentasi dan tanya jawab
│   └── TESTING.md             Skenario dan hasil pengujian
└── README.md
```

## Fitur dan alur aplikasi

- **Beranda:** tiga kolom mulai 1024 px. Pada 768–1023 px panel kanan disembunyikan; **Lihat lainnya** membuka akses acara dan obrolan. Di bawah 768 px, gunakan menu ☰ dan beranda satu kolom.
- **Postingan di Beranda:** delapan contoh postingan, tiga per tampilan. Klik **Muat lainnya** untuk melihat lebih banyak. Cari teks atau nama, lalu gunakan tombol × untuk menghapus pencarian. Klik cerita untuk pratinjau atau **Apa yang Anda pikirkan?** untuk menulis postingan.
- **Interaksi:** klik **Suka** lagi untuk membatalkan. Gunakan **Komentar** untuk menanggapi atau **Bagikan** untuk menyalin tautan. Jumlah dibagikan adalah data contoh. Hapus postingan buatan sendiri melalui menu `…`.
- **Profil:** Postingan, Tentang, Teman, Foto. Edit nama, program studi, dan bio melalui **Edit profil**. Pencarian di profil terbatas pada postingan pengguna.
- **Tema:** klik foto akun → **Mode gelap**. Klik di luar menu atau tekan Escape untuk menutup.

Kedua halaman memuat `js/main.js`. Modul membaca data lokal, membangun navbar dan feed, lalu memilih inisialisasi beranda atau profil berdasarkan elemen halaman. `renderFeed()` memfilter data sebelum membatasi jumlah artikel. Listener pada `#feed` menggunakan `closest()` untuk mendapatkan tombol dan ID artikel walaupun isi feed dirender ulang.

`load()` memanggil `JSON.parse()` dan memeriksa bentuk data. Jika data tidak tersedia atau rusak, aplikasi memakai nilai awal. `save()` memakai `JSON.stringify()` karena LocalStorage hanya menyimpan string. Bila kuota habis atau penyimpanan diblokir, pengguna mendapat pesan gagal dan perubahan tidak dinyatakan berhasil.

| Kunci | Isi |
| --- | --- |
| `socialbook:profile` | `name`, `program`, `bio` |
| `socialbook:theme` | `light` atau `dark` |
| `socialbook:feed` | `posts` buatan pengguna, `likes` berupa daftar ID, `comments` berupa daftar teks per ID |

Periksa melalui DevTools → Application → Local Storage. Untuk mengulang demo dari awal, hapus **hanya tiga kunci tersebut** dan refresh. Tindakan ini menghapus data buatan pengguna. Data berbeda untuk setiap browser, protokol, host dan port. Berpindah dari Live Server ke XAMPP tidak memindahkan data.

## Referensi dan batasan

[GreatStack — How To Make Website Like Facebook Using HTML & CSS](https://www.youtube.com/watch?v=NljIHlZRTTE). Deskripsi resmi menjelaskan template HTML/CSS, dropdown dan pergantian tema lewat JavaScript. Thumbnail memperlihatkan navbar biru, navigasi dan shortcut kiri, lima story, composer dan feed tengah, serta acara, iklan dan kontak di kanan. Transkrip, chapter dan pemutaran lengkap tidak tersedia dalam analisis ini. Kode proyek ditulis sendiri.

Implementasi tugas menambahkan identitas Agil, halaman profil yang dapat diedit, penyimpanan lokal, pencarian, interaksi feed, pratinjau, navigasi keyboard dan adaptasi layar. Ini adalah cakupan tambahan terhadap acuan yang berhasil diverifikasi.

- Hanya satu pengguna lokal, tanpa login, sinkronisasi antartab/perangkat, database, maupun pengiriman data ke jaringan sosial. Gunakan satu tab saat mengubah data. Tautan posting lokal membutuhkan data yang sama di browser tujuan.
- JPEG, PNG, atau WebP maksimal 512 KiB per unggahan. Gambar menjadi Data URL sehingga ukurannya bertambah. Kapasitas total bergantung pada browser. Hapus posting lokal yang tidak dibutuhkan bila penuh.
- **Buat cerita** hanya menampilkan pratinjau. Video, siaran langsung, jual beli, grup, status daring, notifikasi dan obrolan merupakan simulasi. **Acara** menampilkan tiga jadwal final praktikum dari `js/data.js`.
- Clipboard memerlukan izin dan konteks yang didukung. Jika gagal, salin URL dari dialog secara manual.

Foto: [Unsplash dan daftar sumber lokal](assets/images/SOURCES.md). Ikon diadaptasi dari [Lucide](assets/icons/LICENSE); logo SocialBook dibuat untuk proyek ini. Font [Inter](assets/fonts/LICENSE) disertakan secara lokal.

Lanjutkan ke [peta fitur dan persiapan ujian](docs/FEATURES.md) atau [laporan pengujian](docs/TESTING.md).
