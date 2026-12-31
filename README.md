# Rekap Jenjang Karir Siswa (BMW)

Aplikasi web untuk melacak dan merekap perkembangan pilihan jenjang karir siswa SMK setiap tahun ajaran (Kelas X → XI → XII) berdasarkan kategori **BMW (Bekerja, Melanjutkan, Wirausaha)**.

## Tech Stack
- **Backend:** Laravel 13, PHP 8.2+
- **Frontend:** Inertia.js v3, React, Tailwind CSS v4, Recharts, Lucide Icons
- **Database:** MySQL (kompatibel XAMPP / Laragon)

## Fitur Utama
- **Role-Based Access Control:** `admin`, `guru_bk`, dan `siswa`
- **Dashboard Analitik BMW:** Statistik jumlah & persentase BMW, grafik tren lintas tahun ajaran, komposisi proporsi, ringkasan per tingkat (X/XI/XII)
- **Deteksi Prioritas Konseling BK:** Otomatis mendeteksi siswa yang **berubah pilihan BMW** dibanding tahun sebelumnya dan siswa yang **beda pilihan dengan orang tua**
- **Rekap & Validasi BK:** Filter lengkap (Tahun Ajaran, Tingkat, Kelas, Kategori BMW, Status), catatan konseling BK, dan **Export CSV** (UTF-8 BOM untuk Excel)
- **Manajemen Siswa & Kenaikan Kelas Massal:** Menempatkan/menaikkan siswa ke kelas & tahun ajaran baru tanpa menimpa riwayat BMW tahun sebelumnya
- **Timeline Perkembangan Karir:** Riwayat perjalanan BMW tiap siswa dari kelas X hingga XII
- **Portal Siswa:** Form pengisian BMW dengan field dinamis sesuai pilihan (Bekerja / Melanjutkan / Wirausaha), catatan dari Guru BK, dan riwayat tahun-tahun sebelumnya

## Skema Database Inti
- `users` — kredensial login (`username` = NIS untuk siswa, `role`, `is_active`)
- `tahun_ajaran` — master periode tahun pelajaran (`is_aktif`)
- `kelas` — master kelas (`tingkat`, `jurusan`, `nama`)
- `siswa` — biodata pokok siswa (relasi 1-to-1 ke `users`)
- `siswa_kelas` — penempatan kelas per tahun ajaran (`UNIQUE(siswa_id, tahun_ajaran_id)`)
- `minat_karir` — pilihan BMW per `siswa_kelas` (`UNIQUE(siswa_kelas_id)`)
- `raport_karir_detail` — tabel ekstensi opsional 1-to-1 untuk pengembangan Raport Karir Tahap 2

## Instalasi Lokal (XAMPP)

1. Clone repository & masuk ke folder proyek:
   ```bash
   git clone https://github.com/USERNAME_KAMU/rekap-jenjang-karir-siswa.git
   cd rekap-jenjang-karir-siswa
   ```

2. Install dependency PHP & JavaScript:
   ```bash
   composer install
   npm install
   ```

3. Salin file environment & generate app key:
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

4. Sesuaikan koneksi database MySQL di `.env`:
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=rekap_jenjang_karir_siswa
   DB_USERNAME=root
   DB_PASSWORD=
   ```

5. Nyalakan MySQL di XAMPP, buat database kosong bernama `rekap_jenjang_karir_siswa`, lalu jalankan migrasi & seeder:
   ```bash
   php artisan migrate --seed
   ```

6. Build aset frontend & jalankan server:
   ```bash
   npm run build
   php artisan serve
   ```

7. Buka `http://127.0.0.1:8000` di browser.

## Akun Demo (Hasil Seeder)
| Role | Username / NIS | Password |
|---|---|---|
| Admin | `admin` | `password` |
| Guru BK | `gurubk` | `password` |
| Siswa (Kelas XII) | `220101` | `siswa123` |

## Testing
```bash
php artisan test
```

## Catatan Deploy via Tunnel (HTTPS)
`bootstrap/app.php` sudah dikonfigurasi dengan `$middleware->trustProxies(at: '*');` sehingga kompatibel dengan Cloudflare Tunnel (`cloudflared`) maupun ngrok tanpa error Mixed Content.
