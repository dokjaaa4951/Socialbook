# Laporan pengujian SocialBook

**Lingkungan:** Windows, Chrome 158.0.8127.109 headless melalui Playwright, server HTTP statis Python di `http://127.0.0.1:8060/`. Playwright dan alat konversi gambar digunakan dari direktori sementara di luar proyek. Tidak diperlukan untuk menjalankan SocialBook.

**Bukti tampilan:** [beranda 1440 px](index1440.webp) · [profil 768 px](profile768.webp) · [beranda 390 px](index390.webp) · [tema gelap 1440 px](dark1440.webp).

## Antarmuka bahasa Indonesia

Pengujian ulang menggunakan Chrome dengan bahasa peramban `en-US`. Teks postingan yang ditentukan pengguna tetap dalam bahasa aslinya.

| Skenario | Hasil yang diharapkan | Hasil aktual |
| --- | --- | --- |
| Buka beranda, profil dan formulir Perasaan/Aktivitas pada lebar 320, 390, 768, 1024 dan 1440 px | Label Indonesia muat tanpa gulir horizontal | Lulus pada kelima lebar. Kedua dokumen memakai `lang="id"`. |
| Buat cerita tanpa foto, lalu pilih foto WebP | Pesan validasi, nama berkas, dan pratinjau tampil | Lulus. Muncul “Pilih foto terlebih dahulu.” lalu “Pratinjau cerita”. |
| Buat postingan dengan perasaan dan foto, beri suka, komentar, lalu bagikan | Aktivitas, jumlah komentar, dan notifikasi berbahasa Indonesia | Lulus. Tampil “Merasa bahagia”, “1 komentar”, dan “Tautan postingan disalin.” |
| Batalkan lalu konfirmasi penghapusan | Batal mempertahankan postingan, Hapus menghilangkannya | Lulus untuk kedua tindakan. |
| Kosongkan bio lalu simpan bio valid | Formulir menampilkan kesalahan dalam bahasa Indonesia dan menerima perbaikan | Lulus. Bio yang diperbarui tampil di profil. |

## Layout dan aset

| Skenario | Hasil yang diharapkan | Hasil aktual |
| --- | --- | --- |
| Buka beranda dan profil pada 1440 dan 1024 px | Beranda tiga kolom, profil dapat diakses, tanpa overflow horizontal | Lulus. Kedua lebar menampilkan panel kanan dan kiri. |
| Buka kedua halaman pada 768 px | Panel kanan hilang dan ruang feed tetap cukup | Lulus. Dua kolom di beranda, profil dan dropdown berada dalam viewport. |
| Buka kedua halaman pada 390 dan 320 px | Feed satu kolom, menu mobile, story terpisah | Lulus setelah koreksi lebar story. Pengukuran posisi kelima kartu tidak lagi menemukan tumpang tindih. Menu grup dapat dibuka dari ☰. |
| Periksa gambar dan ikon pada lima lebar | `img.decode()` berhasil, SVG yang terlihat mempunyai bentuk, tidak ada HTTP error | Lulus pada kedua halaman. |
| Pemeriksaan sintaks dan runtime | JS valid dan tidak ada kesalahan saat berinteraksi | `node --check` lulus untuk seluruh berkas JS. Dua SVG lolos parsing XML. Tidak ada `pageerror`, console error atau respons HTTP ≥400 dalam rangkaian akhir. |

## Alur pengguna

Baris berikut dijalankan pada lebar **1440, 768, dan 390 px**, dengan penyimpanan browser uji direset untuk tiap lebar.

| Skenario | Hasil yang diharapkan | Hasil aktual |
| --- | --- | --- |
| Klik akun dua kali, klik di luar, ArrowDown dan Escape | Menu membuka dan menutup sesuai input | Lulus. Status terlihat/tersembunyi sesuai aksi. |
| Aktifkan Dark Mode, refresh, pindah profil, kembalikan ke Light Mode | Tema bertahan di kedua halaman | Lulus. `data-theme` terbaca `dark`, kemudian `light`. |
| Klik Load More sampai akhir | Artikel bertambah maksimal tiga per batch, tombol hilang saat habis | Lulus. Pengujian awal: 3 → 6 → 7 artikel. Setelah penambahan “W friends”, uji ulang Chrome desktop: 3 → 6 → 8 di beranda dan 3 → 4 di profil. |
| Cari `HUJAN`, `agil`, teks tanpa hasil lalu reset | Pencarian teks dan nama tidak sensitif kapitalisasi | Uji ulang Chrome desktop setelah perubahan caption: 1, 3, lalu 0 artikel terlihat. Reset memulihkan 3 artikel awal. |
| Buka story, klik backdrop, buka notifikasi, klik Close | Pratinjau dan tiga notifikasi dapat dilihat serta ditutup | Lulus. Dialog menutup sesuai aksi. |
| Kirim posting berisi spasi, foto 524.289 byte dan PNG rusak | Semua input ditolak dengan pesan | Lulus. Form tetap terbuka dan menampilkan alasan. |
| Kirim posting berisi `<b>literal</b>` dengan `agil.webp` | Teks literal, foto tampil, data bertahan setelah refresh | Lulus. Tidak terbentuk elemen `b` dari input. Gambar berhasil didekode setelah refresh. |
| Like posting baru, refresh, Unlike, lalu kembali dari profil | Angka dan status bertahan | Lulus. Hitungan 0 → 1 → 1 → 0 dan tetap 0 di beranda. |
| Kirim komentar spasi, lalu komentar dengan teks `<em>ok</em>` | Spasi ditolak, teks valid langsung tampil dan tersimpan | Lulus. Jumlah berubah dari 0 ke 1. Teks tetap literal setelah refresh. |
| Share lalu buka hasil clipboard pada browser yang sama | Tautan mengarah ke posting yang dimaksud | Lulus. Hash `#post-p…` ditemukan dan teks artikel target cocok. |
| Pindah melalui dropdown, coba nama spasi lalu edit nama, program dan bio | Data tidak valid ditolak, perubahan valid tampil setelah reload | Lulus. Nama `Agil <Demo>` dan bio tersimpan; program `Informatics` tampil di About. |
| Navigasi About, Friends, Photos dan Posts | Informasi, dialog teman, pratinjau foto dan feed dapat diakses | Lulus. Posting lokal juga tampil di profil. |
| Buka menu titik tiga, hapus posting lokal, setujui konfirmasi | Artikel lokal hilang | Lulus. Tidak ada lagi artikel lokal di feed. |

## Pemeriksaan tambahan pada 1440 px

| Skenario | Hasil yang diharapkan | Hasil aktual |
| --- | --- | --- |
| Acara → Lihat detail | Tiga jadwal final praktikum lengkap dengan tanggal dan ruangan | Lulus. Daftar sesuai pada 1440, 1024, 768 dan 390 px. Pada 1440 px, ketiga dialog detail menampilkan 17, 23 dan 25 Desember 2026 di ruangan 406, 403 dan 406. |
| Cari `Raffy` di Conversation, buka teman | Satu kontak cocok, dialog menampilkan foto yang sesuai | Lulus. Andhika Raffy ditemukan dan dialog memuat `Raffy.jfif`. |
| Periksa Friends, Conversation, empat story dan pratinjaunya | Empat nama, avatar dan foto story sesuai urutan | Lulus. Profil menampilkan 4 friends dan semua foto berhasil dimuat. |
| Periksa panel kanan | Obrolan langsung mengikuti Acara | Lulus. Bagian iklan sudah dihapus. |
| Create Story dengan WebP, buat posting Feeling/Activity | Pratinjau gambar, aktivitas masuk teks posting | Lulus. Gambar berhasil didekode dan teks memuat `Feeling happy`. |
| Simulasikan `clipboard.writeText()` ditolak | Dialog berisi URL yang dapat disalin manual | Lulus. Input `readonly` tampil. |
| Simulasikan `QuotaExceededError` pada `Storage.setItem()` | Posting tidak ditambahkan dan Like tidak berubah | Lulus. Pesan gagal simpan tampil, artikel sebelumnya tetap pertama dan Like tetap 0. |

### Pemeriksaan singkat saat presentasi

Di beranda, jalankan ini di Console DevTools setelah halaman selesai dimuat. Ulangi setelah mengubah ukuran layar. `console.assert` hanya mencetak kegagalan.

```js
console.assert(document.documentElement.scrollWidth <= innerWidth, 'Overflow horizontal');
console.assert(document.querySelectorAll('.story').length === 5, 'Jumlah story');
const cards = [...document.querySelectorAll('.story')].map(el => el.getBoundingClientRect());
console.assert(cards.every((card, i) => !i || cards[i - 1].right <= card.left), 'Story bertumpuk');
console.assert([...document.images].every(img => img.naturalWidth > 0), 'Foto belum termuat');
```

**Batas pengujian:** ukuran layar disimulasikan di Chrome desktop. Belum diuji langsung pada ponsel fisik, browser lain, Live Server, maupun XAMPP. Kegagalan kuota dan clipboard disimulasikan di halaman uji, bukan dengan memenuhi disk atau mengubah izin sistem.
