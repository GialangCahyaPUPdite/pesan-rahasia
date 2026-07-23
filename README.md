<div align="center">
  <img src="logo.png" alt="Logo Pesan Rahasia" width="200">
</div>

# Pesan Rahasia (Secure Dark Chat)

Aplikasi chat rahasia berbasis web *Full-Stack* (Node.js + Socket.io). Aplikasi ini berjalan di jaringan lokal atau internet secara *real-time* dan menggunakan antarmuka berdesain premium (*Dark Mode*). Aplikasi ini dirancang dengan tingkat keamanan ekstra, menampilkan enkripsi end-to-end (E2EE) dan pengamanan *database* kredensial tingkat tinggi.

## Fitur Utama

- **Pesan Real-time (Socket.io):** Chatting instan tanpa batas di satu jaringan WiFi (LAN) atau *online*.
- **End-to-End Encryption (E2EE):** Pesan Anda dienkripsi sebelum dikirim. Server hanya bertugas sebagai pengantar dan tidak bisa membaca isinya.
- **Keamanan Akun Anti-Bajak:** Data password pengguna tidak disimpan dalam bentuk teks biasa, melainkan diacak (*Hashing SHA-256*). 
- **Backup Terenkripsi Militer (AES-256):** Terdapat file `users_backup.txt` yang menyimpan cadangan password. File ini digembok menggunakan enkripsi AES-256. Untuk meminta sandi pembukanya, silakan [Hubungi WhatsApp](https://wa.me/6281999594487?text=kak%20sandi%20yang%20di%20kunci%2C%20mengunakan%20untuk%20keperluan%20.......%20).
- **Dashboard Admin (Super User):** Halaman khusus bagi Admin untuk mengelola akun (Kredensial Admin tidak bisa digunakan sembarang orang).

## Instalasi

Petunjuk cara mengatur dan menjalankan aplikasi ini secara lokal di komputer Anda:

```bash
# 1. Unduh atau clone repositori, lalu masuk ke folder proyek
cd pesan-rahasia-main

# 2. Instal dependensi Node.js
npm install

# 3. Jalankan Server Utama
npm start
```

**Catatan Penting Kebutuhan Sistem:** Agar server dapat berjalan, Anda diwajibkan untuk mengunduh dan menginstal peranti lunak Node.js resmi terlebih dahulu melalui tautan berikut: [Unduh Node.js](https://nodejs.org/)

## Cara Penggunaan

Setelah server berhasil dijalankan, ikuti langkah berikut untuk menggunakannya:

```bash
# 1. Buat Akun melalui Admin Dashboard
# Buka browser Anda dan kunjungi URL berikut:
http://localhost:3000/admin.html
# (Login default: superadmin / superadmin123)

# 2. Mulai Chatting
# Buka tab baru dan kunjungi halaman utama:
http://localhost:3000

# 3. Membaca File Backup (Jika Lupa Password)
# Buka terminal baru dan jalankan skrip dekripsi:
node baca_backup.js
```

## Memperbarui

Untuk menarik pembaruan kode terbaru dari repositori GitHub:

```bash
git pull origin main
```

## Penyelesaian Masalah & Konfigurasi Lanjutan

Jika Anda perlu mengubah pengaturan (seperti port atau kunci rahasia cadangan), Anda hanya perlu mengubah variabel utama di file `server.js` dan `baca_backup.js`:

```javascript
// Buka file: server.js
// Ubah pengaturan berikut sesuai kebutuhan Anda:

const PORT = 3000;
const BACKUP_SECRET = 'sandi_rahasia_anda'; // Harap hubungi WA pembuat jika butuh default sandi
```

**Catatan Penting Pengunggahan (Deploy):** Jika Anda mengunggah aplikasi ini ke *cloud hosting* seperti Render.com, platform tersebut akan secara otomatis membaca konfigurasi GitHub Anda lalu menjalankan instalasi secara otomatis tanpa perlu *server* fisik.

## Lisensi

Halaman web/aplikasi ini dapat digunakan secara bebas untuk proyek pribadi, edukasi, maupun komersial Anda.

> [!WARNING]
> **DISCLAIMER (Sanggahan):**
> Penulis/Pengembang **TIDAK BERTANGGUNG JAWAB** atas segala bentuk penyalahgunaan, pelanggaran hukum, atau hal-hal yang membahayakan di kemudian hari akibat penggunaan aplikasi dan fitur E2EE di dalamnya. Secara keseluruhan aplikasi ini bebas digunakan, namun **gunakanlah dengan bijaksana dan penuh tanggung jawab**.

Besar harapan saya akan apresiasi dari Anda dengan bersedia mem-follow akun GitHub ini sebagai bentuk dukungan terhadap pengembangan proyek ini:

[![Follow GitHub](https://img.shields.io/badge/FOLLOW_GITHUB-GIALANGCAHYAPUPDITE-1a1a1a?style=for-the-badge&logo=github)](https://github.com/GIALANGCAHYAPUPDITE)

Terima kasih!
