# Peta fitur SocialBook

| Fitur | Lokasi | Cara kerja |
| --- | --- | --- |
| Layout | `index.html`, `css/style.css`, `css/responsive.css` | Grid membagi beranda menjadi tiga kolom; Flexbox menata navbar, avatar dan tombol dalam kartu. |
| Navbar dan tema | `js/main.js` → `header()`, `actions.theme()` | Tombol akun mengubah `hidden` dan `aria-expanded`. ArrowDown membuka menu dan memfokuskan tautan pertama. Tab berpindah, Escape menutup. Tema mengganti `data-theme` pada `<html>`. |
| Story dan komunitas | `js/data.js`, `js/main.js` → `initHome()`, `createStory()`, `eventCards()`, `contacts()` | Data contoh dirender menjadi tombol `data-action`. Klik diteruskan ke handler yang sesuai. |
| Dialog | `js/ui.js` → `modal()` | `<dialog>` memakai `showModal()` agar fokus tetap di dialog. Klik backdrop, Close atau Escape untuk keluar. |
| Posting | `js/feed.js` → `compose()`, `readImage()`, `commit()` | Teks dipangkas dan divalidasi, gambar diperiksa tipe, ukuran dan kemampuan dekode. Posting baru ditambahkan di awal daftar setelah penyimpanan berhasil. |
| Like dan komentar | `js/feed.js` → listener `click` dan `submit` pada `#feed` | ID posting menjadi penghubung. Like dihitung dari angka awal dan keanggotaan ID dalam `likes`. Komentar lokal digabung dengan komentar contoh. |
| Share dan opsi | `js/feed.js` → `copyLink()`, `showLinkedPost()`, `options()` | URL relatif menyertakan `#post-ID`. Saat URL dibuka, feed diperluas agar target dapat ditemukan. Hapus posting lokal juga membersihkan like dan komentar terkait. |
| Pencarian dan Muat lainnya | `js/feed.js` → `search()`, `renderFeed()` | Pencarian tanpa membedakan huruf besar/kecil. `filter()` mendahului `slice()`, jadi posting yang belum tampil tetap dapat dicari. Batas naik tiga setiap klik. |
| Profil | `profile.html`, `js/profile.js` → `initProfile()`, `showProfile()` | Hash URL memilih tab. `myPosts()` menyediakan posting dan foto pengguna. Event `posts-changed` memperbarui galeri setelah penambahan atau penghapusan. |
| Data dan keamanan input | `js/storage.js`, `js/ui.js` | `load()` memeriksa JSON, `save()` menangkap kegagalan penulisan. `textContent`, `.value` dan `escapeHTML()` mencegah teks pengguna menjadi elemen HTML. |

## Urutan demo praktikum

1. Buka beranda dan tunjukkan Grid di DevTools. Bandingkan 1440, 768, dan 390 px.
2. Cari `hujan` sebelum menekan **Muat lainnya**. Hasil berasal dari artikel yang belum tampil. Hapus pencarian lalu muat semua artikel.
3. Buat posting dengan `assets/images/agil.webp`. Beri like dan komentar, muat ulang, lalu perlihatkan `socialbook:feed` di DevTools.
4. Salin tautan, buka di browser yang sama. Ubah tema dari dropdown dan masuk ke profil.
5. Edit bio, periksa galeri, lalu kembali ke beranda. Tunjukkan perbedaan antara data tersimpan dan konten demo.

## Sepuluh pertanyaan ujian lisan

1. **Apa fungsi HTML semantik?** `nav`, `main`, `aside`, dan `article` memberi struktur yang bisa dikenali pembaca layar serta memudahkan pembacaan kode.
2. **Mengapa menggunakan Grid dan Flexbox sekaligus?** Grid mengatur lebar dan jarak kolom utama. Flexbox menyelaraskan item dalam satu baris seperti tombol Like, Comment, dan Share.
3. **Bagaimana kode dibagi tanpa framework?** ES modules memakai `import` dan `export`. `main.js` memulai halaman, `feed.js` mengelola artikel, dan `profile.js` menangani profil.
4. **Bagaimana tombol pada artikel baru bisa langsung bekerja?** Event klik naik ke `#feed`. `closest('[data-post]')` menemukan tombol, lalu `closest('article')` menemukan ID posting.
5. **Mengapa data tidak hilang setelah refresh?** Browser menyimpan string JSON dalam LocalStorage pada origin yang sama. `load()` membaca ulang data saat modul dijalankan.
6. **Bagaimana mencegah Like berlipat?** ID yang sudah ada di `state.likes` dihapus saat diklik lagi. Render menghitung angka awal ditambah satu hanya jika ID terdaftar.
7. **Bagaimana memvalidasi input?** Form memakai `required`, `maxlength`, dan `trim()`. Teks di-escape sebelum dimasukkan ke template, sehingga tag yang diketik tampil sebagai teks.
8. **Mengapa unggahan dibatasi?** Data URL menambah ukuran dan LocalStorage memiliki kuota. `readImage()` membatasi 512 KiB, sedangkan `commit()` menolak perubahan state jika `save()` gagal.
9. **Bagaimana pencarian tetap menemukan posting yang belum tampil?** `renderFeed()` menyaring semua posting sesuai nama atau teks, baru mengambil sejumlah hasil berdasarkan `limit`.
10. **Mengapa tautan Share tidak selalu bekerja di perangkat lain?** URL berisi ID, bukan isi posting. Data lokal hanya ada di origin dan profil browser pembuatnya. Layanan multi-pengguna membutuhkan penyimpanan bersama dan backend.
