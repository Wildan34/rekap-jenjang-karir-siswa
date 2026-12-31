<?php

namespace Database\Seeders;

use App\Models\Kelas;
use App\Models\MinatKarir;
use App\Models\Siswa;
use App\Models\SiswaKelas;
use App\Models\TahunAjaran;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['username' => 'admin'],
            [
                'name' => 'Administrator Sekolah',
                'password' => Hash::make('password'),
                'role' => 'admin',
                'is_active' => true,
            ]
        );

        User::updateOrCreate(
            ['username' => 'gurubk'],
            [
                'name' => 'Dra. Siti Rahmawati (Guru BK)',
                'password' => Hash::make('password'),
                'role' => 'guru_bk',
                'is_active' => true,
            ]
        );

        $ta2022 = TahunAjaran::updateOrCreate(
            ['nama' => '2022/2023'],
            ['is_aktif' => false, 'tanggal_mulai' => '2022-07-18', 'tanggal_selesai' => '2023-06-23']
        );
        $ta2023 = TahunAjaran::updateOrCreate(
            ['nama' => '2023/2024'],
            ['is_aktif' => false, 'tanggal_mulai' => '2023-07-17', 'tanggal_selesai' => '2024-06-21']
        );
        $ta2024 = TahunAjaran::updateOrCreate(
            ['nama' => '2024/2025'],
            ['is_aktif' => true, 'tanggal_mulai' => '2024-07-15', 'tanggal_selesai' => '2025-06-20']
        );

        $kelasData = [
            ['tingkat' => 'X', 'jurusan' => 'TJKT', 'nama' => 'X TJKT 1'],
            ['tingkat' => 'X', 'jurusan' => 'TJKT', 'nama' => 'X TJKT 2'],
            ['tingkat' => 'X', 'jurusan' => 'RPL', 'nama' => 'X RPL 1'],
            ['tingkat' => 'XI', 'jurusan' => 'TJKT', 'nama' => 'XI TJKT 1'],
            ['tingkat' => 'XI', 'jurusan' => 'TJKT', 'nama' => 'XI TJKT 2'],
            ['tingkat' => 'XI', 'jurusan' => 'RPL', 'nama' => 'XI RPL 1'],
            ['tingkat' => 'XII', 'jurusan' => 'TJKT', 'nama' => 'XII TJKT 1'],
            ['tingkat' => 'XII', 'jurusan' => 'TJKT', 'nama' => 'XII TJKT 2'],
            ['tingkat' => 'XII', 'jurusan' => 'RPL', 'nama' => 'XII RPL 1'],
        ];

        $kelas = [];
        foreach ($kelasData as $item) {
            $kelas[$item['nama']] = Kelas::updateOrCreate(['nama' => $item['nama']], $item);
        }

        // Angkatan 2022/2023 (sekarang Kelas XII di 2024/2025)
        $siswaFixtures = [
            [
                'nis' => '220101',
                'nama' => 'Reysha Rossriana Arizki',
                'jk' => 'P',
                'hp' => '083867126931',
                'alamat' => 'Jl. Nusa Indah 01, Desa Kertaharja RT 04 RW 02, Kramat',
                'track' => ['X TJKT 2', 'XI TJKT 2', 'XII TJKT 2'],
                'karir' => [
                    ['jenis_karir' => 'melanjutkan', 'pilihan_orang_tua' => 'melanjutkan', 'cita_cita' => 'Guru', 'kampus' => 'Universitas Negeri Malang', 'jurusan_kuliah' => 'Pendidikan Teknik Informatika', 'alasan_pilihan' => 'Meningkatkan daya saing di era globalisasi', 'status_validasi' => 'divalidasi', 'catatan_bk' => 'Pertahankan nilai akademik dan persiapan SNBP.'],
                    ['jenis_karir' => 'melanjutkan', 'pilihan_orang_tua' => 'melanjutkan', 'cita_cita' => 'Konsultan IT', 'kampus' => 'Universitas Negeri Malang', 'jurusan_kuliah' => 'Teknik Informatika', 'alasan_pilihan' => 'Jenjang karir menjanjikan di bidang teknologi informasi', 'status_validasi' => 'divalidasi', 'catatan_bk' => 'Minat konsisten. Mulai riset beasiswa KIP-K.'],
                    ['jenis_karir' => 'bekerja', 'pilihan_orang_tua' => 'melanjutkan', 'cita_cita' => 'Konsultan IT', 'perusahaan' => 'PT Telkom Indonesia', 'posisi' => 'Network Support Specialist', 'alasan_pilihan' => 'Ingin mandiri finansial dulu sebelum kuliah kelas karyawan', 'status_validasi' => 'terkirim', 'catatan_bk' => 'Perlu diskusi bersama orang tua terkait perubahan dari Melanjutkan ke Bekerja.'],
                ],
            ],
            [
                'nis' => '220102',
                'nama' => 'Ahmad Fauzan Pratama',
                'jk' => 'L',
                'hp' => '085212340002',
                'alamat' => 'Jl. Ahmad Yani No. 14, Tegal',
                'track' => ['X TJKT 1', 'XI TJKT 1', 'XII TJKT 1'],
                'karir' => [
                    ['jenis_karir' => 'bekerja', 'pilihan_orang_tua' => 'bekerja', 'cita_cita' => 'Network Engineer', 'perusahaan' => 'ISP Lokal Tegal', 'posisi' => 'Teknisi Jaringan', 'alasan_pilihan' => 'Ingin langsung bekerja sesuai kompetensi SMK', 'status_validasi' => 'divalidasi'],
                    ['jenis_karir' => 'bekerja', 'pilihan_orang_tua' => 'bekerja', 'cita_cita' => 'Network Engineer', 'perusahaan' => 'PT Biznet Networks', 'posisi' => 'Field Engineer', 'alasan_pilihan' => 'Tertarik pengalaman PKL di bidang fiber optik', 'status_validasi' => 'divalidasi'],
                    ['jenis_karir' => 'bekerja', 'pilihan_orang_tua' => 'bekerja', 'cita_cita' => 'Senior Network Engineer', 'perusahaan' => 'PT Biznet Networks', 'posisi' => 'NOC Engineer', 'pelatihan_diikuti' => 'Sertifikasi MTCNA MikroTik', 'alasan_pilihan' => 'Siap masuk dunia kerja setelah lulus dengan sertifikasi', 'status_validasi' => 'divalidasi', 'catatan_bk' => 'Direkomendasikan ikut job fair BKK sekolah.'],
                ],
            ],
            [
                'nis' => '220103',
                'nama' => 'Dina Marlina Sari',
                'jk' => 'P',
                'hp' => '081398760003',
                'alamat' => 'Desa Dukuhturi RT 02 RW 01',
                'track' => ['X TJKT 2', 'XI TJKT 2', 'XII TJKT 2'],
                'karir' => [
                    ['jenis_karir' => 'wirausaha', 'pilihan_orang_tua' => 'bekerja', 'cita_cita' => 'Pengusaha Digital', 'bidang_usaha' => 'Jasa Desain Grafis & Percetakan', 'alasan_pilihan' => 'Suka berkarya dan ingin punya usaha sendiri', 'status_validasi' => 'divalidasi'],
                    ['jenis_karir' => 'wirausaha', 'pilihan_orang_tua' => 'wirausaha', 'cita_cita' => 'Creative Director', 'bidang_usaha' => 'Studio Desain & Social Media Agency', 'alasan_pilihan' => 'Sudah mulai dapat klien kecil dari teman dan UMKM', 'status_validasi' => 'divalidasi'],
                    ['jenis_karir' => 'wirausaha', 'pilihan_orang_tua' => 'wirausaha', 'cita_cita' => 'Owner Agency', 'bidang_usaha' => 'Digital Branding & Percetakan Online', 'pelatihan_diikuti' => 'Kelas Kewirausahaan SMK', 'alasan_pilihan' => 'Orang tua sudah mendukung penuh membuka usaha dari rumah', 'status_validasi' => 'divalidasi', 'catatan_bk' => 'Perkembangan usaha sangat positif.'],
                ],
            ],
            [
                'nis' => '220104',
                'nama' => 'Budi Santoso',
                'jk' => 'L',
                'hp' => '082144550004',
                'alamat' => 'Jl. Diponegoro No. 8, Slawi',
                'track' => ['X RPL 1', 'XI RPL 1', 'XII RPL 1'],
                'karir' => [
                    ['jenis_karir' => 'melanjutkan', 'pilihan_orang_tua' => 'melanjutkan', 'cita_cita' => 'Software Engineer', 'kampus' => 'Politeknik Negeri Semarang', 'jurusan_kuliah' => 'Teknik Informatika', 'alasan_pilihan' => 'Ingin memperdalam algoritma dan sistem', 'status_validasi' => 'divalidasi'],
                    ['jenis_karir' => 'bekerja', 'pilihan_orang_tua' => 'melanjutkan', 'cita_cita' => 'Web Developer', 'perusahaan' => 'Startup Software House', 'posisi' => 'Junior Laravel Developer', 'alasan_pilihan' => 'Sudah bisa bikin website project kecil', 'status_validasi' => 'divalidasi'],
                    ['jenis_karir' => 'melanjutkan', 'pilihan_orang_tua' => 'melanjutkan', 'cita_cita' => 'Fullstack Architect', 'kampus' => 'Politeknik Harapan Bersama', 'jurusan_kuliah' => 'D4 Teknik Informatika', 'pelatihan_diikuti' => 'Bootcamp React & Laravel', 'alasan_pilihan' => 'Ingin gelar D4 sambil freelance coding', 'status_validasi' => 'terkirim'],
                ],
            ],
            [
                'nis' => '220105',
                'nama' => 'Nadia Putri Lestari',
                'jk' => 'P',
                'hp' => '085711220005',
                'alamat' => 'Desa Pepedan RT 05 RW 03',
                'track' => ['X RPL 1', 'XI RPL 1', 'XII RPL 1'],
                'karir' => [
                    ['jenis_karir' => 'bekerja', 'pilihan_orang_tua' => 'bekerja', 'cita_cita' => 'UI/UX Designer', 'perusahaan' => 'Agensi Digital', 'posisi' => 'UI Designer', 'alasan_pilihan' => 'Ingin segera membantu ekonomi keluarga', 'status_validasi' => 'divalidasi'],
                    ['jenis_karir' => 'wirausaha', 'pilihan_orang_tua' => 'bekerja', 'cita_cita' => 'Freelance Designer', 'bidang_usaha' => 'Jasa Pembuatan Template & Undangan Digital', 'alasan_pilihan' => 'Lebih fleksibel waktu dan penghasilan lumayan', 'status_validasi' => 'divalidasi'],
                    ['jenis_karir' => 'wirausaha', 'pilihan_orang_tua' => 'bekerja', 'cita_cita' => 'Digital Product Creator', 'bidang_usaha' => 'Marketplace Produk Digital & Undangan Online', 'alasan_pilihan' => 'Omzet mulai stabil dari pesanan online', 'status_validasi' => 'terkirim', 'catatan_bk' => 'Jadwalkan konseling bersama wali siswa untuk penyelarasan dukungan keluarga.'],
                ],
            ],
            [
                'nis' => '220106',
                'nama' => 'Rizky Ramadhan',
                'jk' => 'L',
                'hp' => '087833440006',
                'alamat' => 'Jl. Sudirman No. 27, Tegal',
                'track' => ['X TJKT 1', 'XI TJKT 1', 'XII TJKT 1'],
                'karir' => [
                    ['jenis_karir' => 'belum_menentukan', 'pilihan_orang_tua' => 'bekerja', 'cita_cita' => null, 'alasan_pilihan' => 'Masih bingung antara kerja atau kuliah', 'status_validasi' => 'terkirim'],
                    ['jenis_karir' => 'bekerja', 'pilihan_orang_tua' => 'bekerja', 'cita_cita' => 'Teknisi Komputer', 'perusahaan' => 'Toko Komputer Utama', 'posisi' => 'Teknisi Hardware', 'alasan_pilihan' => 'Sudah terbiasa servis laptop', 'status_validasi' => 'divalidasi'],
                    ['jenis_karir' => 'wirausaha', 'pilihan_orang_tua' => 'bekerja', 'cita_cita' => 'Teknisi Mandiri', 'bidang_usaha' => 'Servis Laptop & Perakitan PC Gaming', 'alasan_pilihan' => 'Banyak tetangga yang minta servis langsung', 'status_validasi' => 'terkirim'],
                ],
            ],
        ];

        $years = [$ta2022, $ta2023, $ta2024];

        foreach ($siswaFixtures as $data) {
            $user = User::updateOrCreate(
                ['username' => $data['nis']],
                [
                    'name' => $data['nama'],
                    'password' => Hash::make('siswa123'),
                    'role' => 'siswa',
                    'is_active' => true,
                ]
            );

            $siswa = Siswa::updateOrCreate(
                ['nis' => $data['nis']],
                [
                    'user_id' => $user->id,
                    'nama' => $data['nama'],
                    'jenis_kelamin' => $data['jk'],
                    'no_hp' => $data['hp'],
                    'alamat' => $data['alamat'],
                    'status' => 'aktif',
                ]
            );

            foreach ($years as $idx => $ta) {
                $sk = SiswaKelas::updateOrCreate(
                    ['siswa_id' => $siswa->id, 'tahun_ajaran_id' => $ta->id],
                    ['kelas_id' => $kelas[$data['track'][$idx]]->id]
                );

                MinatKarir::updateOrCreate(
                    ['siswa_kelas_id' => $sk->id],
                    $data['karir'][$idx]
                );
            }
        }

        // Angkatan 2023/2024 (sekarang Kelas XI di 2024/2025)
        $xiFixtures = [
            ['nis' => '230201', 'nama' => 'Fajar Hidayat', 'jk' => 'L', 'x' => 'X TJKT 1', 'xi' => 'XI TJKT 1', 'k1' => 'bekerja', 'k2' => 'bekerja', 'ortu' => 'bekerja', 'detail' => ['perusahaan' => 'PT Astra Otoparts', 'posisi' => 'Operator & IT Support']],
            ['nis' => '230202', 'nama' => 'Siti Aisyah', 'jk' => 'P', 'x' => 'X TJKT 2', 'xi' => 'XI TJKT 2', 'k1' => 'melanjutkan', 'k2' => 'melanjutkan', 'ortu' => 'melanjutkan', 'detail' => ['kampus' => 'Universitas Jenderal Soedirman', 'jurusan_kuliah' => 'Informatika']],
            ['nis' => '230203', 'nama' => 'Galih Saputra', 'jk' => 'L', 'x' => 'X RPL 1', 'xi' => 'XI RPL 1', 'k1' => 'melanjutkan', 'k2' => 'wirausaha', 'ortu' => 'melanjutkan', 'detail' => ['bidang_usaha' => 'Jasa Pembuatan Website UMKM']],
            ['nis' => '230204', 'nama' => 'Larasati Dewi', 'jk' => 'P', 'x' => 'X RPL 1', 'xi' => 'XI RPL 1', 'k1' => 'bekerja', 'k2' => 'melanjutkan', 'ortu' => 'bekerja', 'detail' => ['kampus' => 'BINUS Online', 'jurusan_kuliah' => 'Sistem Informasi']],
            ['nis' => '230205', 'nama' => 'Bagus Kurniawan', 'jk' => 'L', 'x' => 'X TJKT 2', 'xi' => 'XI TJKT 2', 'k1' => 'belum_menentukan', 'k2' => 'bekerja', 'ortu' => 'bekerja', 'detail' => ['perusahaan' => 'PT Indosat Ooredoo', 'posisi' => 'Teknisi BTS']],
        ];

        foreach ($xiFixtures as $row) {
            $user = User::updateOrCreate(
                ['username' => $row['nis']],
                ['name' => $row['nama'], 'password' => Hash::make('siswa123'), 'role' => 'siswa', 'is_active' => true]
            );
            $siswa = Siswa::updateOrCreate(
                ['nis' => $row['nis']],
                ['user_id' => $user->id, 'nama' => $row['nama'], 'jenis_kelamin' => $row['jk'], 'status' => 'aktif']
            );
            $sk1 = SiswaKelas::updateOrCreate(['siswa_id' => $siswa->id, 'tahun_ajaran_id' => $ta2023->id], ['kelas_id' => $kelas[$row['x']]->id]);
            MinatKarir::updateOrCreate(['siswa_kelas_id' => $sk1->id], [
                'jenis_karir' => $row['k1'],
                'pilihan_orang_tua' => $row['ortu'],
                'status_validasi' => 'divalidasi',
            ]);
            $sk2 = SiswaKelas::updateOrCreate(['siswa_id' => $siswa->id, 'tahun_ajaran_id' => $ta2024->id], ['kelas_id' => $kelas[$row['xi']]->id]);
            MinatKarir::updateOrCreate(['siswa_kelas_id' => $sk2->id], array_merge([
                'jenis_karir' => $row['k2'],
                'pilihan_orang_tua' => $row['ortu'],
                'status_validasi' => 'terkirim',
            ], $row['detail']));
        }

        // Angkatan 2024/2025 (Kelas X - termasuk yang belum mengisi)
        $xFixtures = [
            ['nis' => '240301', 'nama' => 'Taufik Ismail', 'jk' => 'L', 'kelas' => 'X TJKT 1', 'jenis' => 'bekerja', 'ortu' => 'bekerja', 'detail' => ['perusahaan' => 'PT Telkom Akses', 'posisi' => 'Teknisi FO']],
            ['nis' => '240302', 'nama' => 'Intan Permata', 'jk' => 'P', 'kelas' => 'X TJKT 2', 'jenis' => 'melanjutkan', 'ortu' => 'melanjutkan', 'detail' => ['kampus' => 'Universitas Negeri Semarang', 'jurusan_kuliah' => 'Pendidikan TI']],
            ['nis' => '240303', 'nama' => 'Hendra Wijaya', 'jk' => 'L', 'kelas' => 'X RPL 1', 'jenis' => 'wirausaha', 'ortu' => 'bekerja', 'detail' => ['bidang_usaha' => 'Toko Aksesoris Komputer & Gaming']],
            ['nis' => '240304', 'nama' => 'Putri Amelia', 'jk' => 'P', 'kelas' => 'X TJKT 1', 'jenis' => null, 'ortu' => null, 'detail' => []],
            ['nis' => '240305', 'nama' => 'Dimas Aditya', 'jk' => 'L', 'kelas' => 'X RPL 1', 'jenis' => null, 'ortu' => null, 'detail' => []],
        ];

        foreach ($xFixtures as $row) {
            $user = User::updateOrCreate(
                ['username' => $row['nis']],
                ['name' => $row['nama'], 'password' => Hash::make('siswa123'), 'role' => 'siswa', 'is_active' => true]
            );
            $siswa = Siswa::updateOrCreate(
                ['nis' => $row['nis']],
                ['user_id' => $user->id, 'nama' => $row['nama'], 'jenis_kelamin' => $row['jk'], 'status' => 'aktif']
            );
            $sk = SiswaKelas::updateOrCreate(['siswa_id' => $siswa->id, 'tahun_ajaran_id' => $ta2024->id], ['kelas_id' => $kelas[$row['kelas']]->id]);
            if ($row['jenis']) {
                MinatKarir::updateOrCreate(['siswa_kelas_id' => $sk->id], array_merge([
                    'jenis_karir' => $row['jenis'],
                    'pilihan_orang_tua' => $row['ortu'],
                    'status_validasi' => 'terkirim',
                ], $row['detail']));
            }
        }
    }
}
