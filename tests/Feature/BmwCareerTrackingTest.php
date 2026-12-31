<?php

namespace Tests\Feature;

use App\Models\Kelas;
use App\Models\MinatKarir;
use App\Models\Siswa;
use App\Models\SiswaKelas;
use App\Models\TahunAjaran;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BmwCareerTrackingTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_unique_constraints_prevent_duplicate_class_and_bmw_per_year(): void
    {
        $siswa = Siswa::where('nis', '220101')->firstOrFail();
        $ta = TahunAjaran::where('nama', '2024/2025')->firstOrFail();
        $kelas = Kelas::where('nama', 'XII TJKT 1')->firstOrFail();

        try {
            SiswaKelas::create([
                'siswa_id' => $siswa->id,
                'kelas_id' => $kelas->id,
                'tahun_ajaran_id' => $ta->id,
            ]);
            $this->fail('Expected QueryException for duplicate (siswa_id, tahun_ajaran_id)');
        } catch (QueryException) {
            $this->assertTrue(true);
        }

        $sk = SiswaKelas::where('siswa_id', $siswa->id)->where('tahun_ajaran_id', $ta->id)->firstOrFail();

        try {
            MinatKarir::create([
                'siswa_kelas_id' => $sk->id,
                'jenis_karir' => 'wirausaha',
            ]);
            $this->fail('Expected QueryException for duplicate siswa_kelas_id in minat_karir');
        } catch (QueryException) {
            $this->assertTrue(true);
        }
    }

    public function test_role_access_control_works_properly(): void
    {
        $siswaUser = User::where('username', '220101')->firstOrFail();
        $guruBk = User::where('username', 'gurubk')->firstOrFail();
        $admin = User::where('username', 'admin')->firstOrFail();

        // Siswa cannot access admin dashboard
        $this->actingAs($siswaUser)->get('/admin/dashboard')->assertForbidden();
        $this->actingAs($siswaUser)->get('/siswa/dashboard')->assertOk();

        // Guru BK can view dashboard, rekap, and timeline, but cannot manage master tahun ajaran
        $this->actingAs($guruBk)->get('/admin/dashboard')->assertOk();
        $this->actingAs($guruBk)->get('/admin/rekap-bmw')->assertOk();
        $this->actingAs($guruBk)->get('/admin/tahun-ajaran')->assertForbidden();

        // Admin has full access
        $this->actingAs($admin)->get('/admin/dashboard')->assertOk();
        $this->actingAs($admin)->get('/admin/tahun-ajaran')->assertOk();
        $this->actingAs($admin)->get('/admin/kelas')->assertOk();
        $this->actingAs($admin)->get('/admin/siswa')->assertOk();
    }

    public function test_siswa_can_update_active_bmw_without_overwriting_previous_years(): void
    {
        $siswaUser = User::where('username', '220101')->firstOrFail();
        $siswa = $siswaUser->siswa;

        $ta2023 = TahunAjaran::where('nama', '2023/2024')->firstOrFail();
        $sk2023 = SiswaKelas::where('siswa_id', $siswa->id)->where('tahun_ajaran_id', $ta2023->id)->firstOrFail();
        $previousChoice = $sk2023->minatKarir->jenis_karir;

        $response = $this->actingAs($siswaUser)->post('/siswa/minat-karir', [
            'jenis_karir' => 'wirausaha',
            'pilihan_orang_tua' => 'melanjutkan',
            'cita_cita' => 'Founder Digital Agency',
            'bidang_usaha' => 'Studio Desain & Web',
            'alasan_pilihan' => 'Ingin membangun bisnis sendiri sejak lulus',
        ]);

        $response->assertRedirect();

        // Current year updated
        $aktif = $siswa->kelasAktif();
        $this->assertEquals('wirausaha', $aktif->minatKarir->fresh()->jenis_karir);
        $this->assertEquals('Studio Desain & Web', $aktif->minatKarir->fresh()->bidang_usaha);
        $this->assertNull($aktif->minatKarir->fresh()->kampus);

        // Previous year untouched
        $this->assertEquals($previousChoice, $sk2023->minatKarir->fresh()->jenis_karir);
    }

    public function test_admin_can_promote_students_to_new_academic_year(): void
    {
        $admin = User::where('username', 'admin')->firstOrFail();
        $newTa = TahunAjaran::create(['nama' => '2025/2026', 'is_aktif' => false]);
        $targetKelas = Kelas::where('nama', 'XII TJKT 1')->firstOrFail();
        $siswa = Siswa::where('nis', '230201')->firstOrFail();

        $this->actingAs($admin)->post('/admin/siswa/promote', [
            'siswa_ids' => [$siswa->id],
            'tahun_ajaran_id' => $newTa->id,
            'kelas_id' => $targetKelas->id,
        ])->assertRedirect();

        $this->assertDatabaseHas('siswa_kelas', [
            'siswa_id' => $siswa->id,
            'tahun_ajaran_id' => $newTa->id,
            'kelas_id' => $targetKelas->id,
        ]);

        // Previous year records still exist
        $this->assertEquals(3, $siswa->siswaKelas()->count());
    }

    public function test_export_csv_endpoint_returns_download(): void
    {
        $guruBk = User::where('username', 'gurubk')->firstOrFail();
        $response = $this->actingAs($guruBk)->get('/admin/rekap-bmw/export');
        $response->assertOk();
        $response->assertHeader('content-type', 'text/csv; charset=UTF-8');
    }
}
