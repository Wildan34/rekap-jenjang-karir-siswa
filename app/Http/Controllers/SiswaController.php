<?php

namespace App\Http\Controllers;

use App\Models\Kelas;
use App\Models\MinatKarir;
use App\Models\Siswa;
use App\Models\SiswaKelas;
use App\Models\TahunAjaran;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SiswaController extends Controller
{
    public function index(Request $request): Response
    {
        $tahunAjaranList = TahunAjaran::orderByDesc('nama')->get(['id', 'nama', 'is_aktif']);
        $kelasList = Kelas::orderBy('tingkat')->orderBy('nama')->get(['id', 'tingkat', 'jurusan', 'nama']);

        $tahunAktifId = $request->integer('tahun_ajaran_id') ?: TahunAjaran::getAktif()?->id;
        $kelasId = $request->integer('kelas_id') ?: null;
        $search = trim($request->string('search')->toString());

        $query = Siswa::query()
            ->with(['user:id,username,is_active', 'siswaKelas' => function ($q) use ($tahunAktifId) {
                $q->with(['kelas', 'tahunAjaran', 'minatKarir']);
                if ($tahunAktifId) {
                    $q->where('tahun_ajaran_id', $tahunAktifId);
                }
            }])
            ->when($search, function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('nama', 'like', "%{$search}%")
                        ->orWhere('nis', 'like', "%{$search}%");
                });
            })
            ->when($kelasId && $tahunAktifId, function ($q) use ($kelasId, $tahunAktifId) {
                $q->whereHas('siswaKelas', fn ($sk) => $sk->where('tahun_ajaran_id', $tahunAktifId)->where('kelas_id', $kelasId));
            })
            ->orderBy('nama');

        $siswa = $query->paginate(20)->withQueryString()->through(function (Siswa $s) {
            $skAktif = $s->siswaKelas->first();

            return [
                'id' => $s->id,
                'nis' => $s->nis,
                'nama' => $s->nama,
                'jenis_kelamin' => $s->jenis_kelamin,
                'no_hp' => $s->no_hp,
                'alamat' => $s->alamat,
                'status' => $s->status,
                'kelas_aktif' => $skAktif?->kelas?->nama,
                'kelas_aktif_id' => $skAktif?->kelas_id,
                'jenis_karir' => $skAktif?->minatKarir?->jenis_karir,
                'status_validasi' => $skAktif?->minatKarir?->status_validasi,
            ];
        });

        return Inertia::render('Admin/Siswa/Index', [
            'siswa' => $siswa,
            'filters' => [
                'search' => $search,
                'tahun_ajaran_id' => $tahunAktifId,
                'kelas_id' => $kelasId,
            ],
            'options' => [
                'tahunAjaran' => $tahunAjaranList,
                'kelas' => $kelasList,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'nis' => ['required', 'string', 'max:30', 'unique:siswa,nis', 'unique:users,username'],
            'nama' => ['required', 'string', 'max:120'],
            'jenis_kelamin' => ['nullable', Rule::in(['L', 'P'])],
            'no_hp' => ['nullable', 'string', 'max:20'],
            'alamat' => ['nullable', 'string'],
            'kelas_id' => ['required', 'exists:kelas,id'],
            'tahun_ajaran_id' => ['required', 'exists:tahun_ajaran,id'],
            'password' => ['nullable', 'string', 'min:6'],
        ], [
            'nis.unique' => 'NIS sudah terdaftar.',
            'nama.required' => 'Nama siswa wajib diisi.',
            'kelas_id.required' => 'Kelas awal wajib dipilih.',
        ]);

        DB::transaction(function () use ($data) {
            $user = User::create([
                'name' => trim($data['nama']),
                'username' => trim($data['nis']),
                'password' => Hash::make($data['password'] ?: 'siswa123'),
                'role' => 'siswa',
                'is_active' => true,
            ]);

            $siswa = Siswa::create([
                'user_id' => $user->id,
                'nis' => trim($data['nis']),
                'nama' => trim($data['nama']),
                'jenis_kelamin' => $data['jenis_kelamin'] ?? null,
                'no_hp' => $data['no_hp'] ?? null,
                'alamat' => $data['alamat'] ?? null,
                'status' => 'aktif',
            ]);

            SiswaKelas::create([
                'siswa_id' => $siswa->id,
                'kelas_id' => $data['kelas_id'],
                'tahun_ajaran_id' => $data['tahun_ajaran_id'],
            ]);
        });

        return back()->with('success', 'Siswa berhasil ditambahkan. Password default: siswa123');
    }

    public function update(Request $request, Siswa $siswa): RedirectResponse
    {
        $data = $request->validate([
            'nis' => [
                'required', 'string', 'max:30',
                Rule::unique('siswa', 'nis')->ignore($siswa->id),
                Rule::unique('users', 'username')->ignore($siswa->user_id),
            ],
            'nama' => ['required', 'string', 'max:120'],
            'jenis_kelamin' => ['nullable', Rule::in(['L', 'P'])],
            'no_hp' => ['nullable', 'string', 'max:20'],
            'alamat' => ['nullable', 'string'],
            'status' => ['required', Rule::in(['aktif', 'lulus', 'pindah'])],
        ]);

        DB::transaction(function () use ($siswa, $data) {
            $siswa->update([
                'nis' => trim($data['nis']),
                'nama' => trim($data['nama']),
                'jenis_kelamin' => $data['jenis_kelamin'] ?? null,
                'no_hp' => $data['no_hp'] ?? null,
                'alamat' => $data['alamat'] ?? null,
                'status' => $data['status'],
            ]);

            $siswa->user()->update([
                'name' => trim($data['nama']),
                'username' => trim($data['nis']),
                'is_active' => $data['status'] === 'aktif',
            ]);
        });

        return back()->with('success', 'Data siswa berhasil diperbarui.');
    }

    public function show(Siswa $siswa): Response
    {
        $riwayat = $siswa->riwayatKelas()->get()->values();

        $timeline = [];
        $prevJenis = null;
        foreach ($riwayat as $row) {
            $minat = $row->minatKarir;
            $currJenis = $minat?->jenis_karir;
            $berubah = $prevJenis !== null && $currJenis !== null && $prevJenis !== $currJenis;

            $timeline[] = [
                'siswa_kelas_id' => $row->id,
                'tahun_ajaran' => $row->tahunAjaran->nama,
                'tahun_ajaran_id' => $row->tahun_ajaran_id,
                'is_aktif' => $row->tahunAjaran->is_aktif,
                'kelas' => $row->kelas->nama,
                'tingkat' => $row->kelas->tingkat,
                'berubah_dari' => $berubah ? $prevJenis : null,
                'minat' => $minat ? [
                    'id' => $minat->id,
                    'jenis_karir' => $minat->jenis_karir,
                    'pilihan_orang_tua' => $minat->pilihan_orang_tua,
                    'is_beda_orang_tua' => $minat->is_beda_orang_tua,
                    'cita_cita' => $minat->cita_cita,
                    'kampus' => $minat->kampus,
                    'jurusan_kuliah' => $minat->jurusan_kuliah,
                    'perusahaan' => $minat->perusahaan,
                    'posisi' => $minat->posisi,
                    'bidang_usaha' => $minat->bidang_usaha,
                    'ringkasan_tujuan' => $minat->ringkasan_tujuan,
                    'alasan_pilihan' => $minat->alasan_pilihan,
                    'pelatihan_diikuti' => $minat->pelatihan_diikuti,
                    'catatan_bk' => $minat->catatan_bk,
                    'status_validasi' => $minat->status_validasi,
                    'updated_at' => $minat->updated_at?->format('d M Y, H:i'),
                ] : null,
            ];

            if ($currJenis) {
                $prevJenis = $currJenis;
            }
        }

        return Inertia::render('Admin/Siswa/Show', [
            'siswa' => $siswa->only(['id', 'nis', 'nama', 'jenis_kelamin', 'no_hp', 'alamat', 'status']),
            'timeline' => $timeline,
            'jenisLabels' => MinatKarir::JENIS_LABELS,
        ]);
    }

    public function promote(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'siswa_ids' => ['required', 'array', 'min:1'],
            'siswa_ids.*' => ['exists:siswa,id'],
            'tahun_ajaran_id' => ['required', 'exists:tahun_ajaran,id'],
            'kelas_id' => ['required', 'exists:kelas,id'],
        ], [
            'siswa_ids.required' => 'Pilih minimal satu siswa untuk dinaikkan kelas.',
        ]);

        $count = 0;
        DB::transaction(function () use ($data, &$count) {
            foreach ($data['siswa_ids'] as $siswaId) {
                $sk = SiswaKelas::firstOrCreate(
                    [
                        'siswa_id' => $siswaId,
                        'tahun_ajaran_id' => $data['tahun_ajaran_id'],
                    ],
                    [
                        'kelas_id' => $data['kelas_id'],
                    ]
                );

                if ($sk->wasRecentlyCreated) {
                    $count++;
                } else {
                    $sk->update(['kelas_id' => $data['kelas_id']]);
                    $count++;
                }
            }
        });

        return back()->with('success', "{$count} siswa berhasil ditempatkan / dinaikkan ke kelas tujuan tanpa menghapus riwayat tahun sebelumnya.");
    }

    public function destroy(Siswa $siswa): RedirectResponse
    {
        $user = $siswa->user;
        $siswa->delete();
        $user?->delete();

        return back()->with('success', 'Siswa berhasil dihapus.');
    }
}
