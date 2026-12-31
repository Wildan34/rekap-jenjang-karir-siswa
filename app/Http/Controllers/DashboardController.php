<?php

namespace App\Http\Controllers;

use App\Models\Kelas;
use App\Models\MinatKarir;
use App\Models\SiswaKelas;
use App\Models\TahunAjaran;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $tahunAjaranList = TahunAjaran::orderByDesc('nama')->get(['id', 'nama', 'is_aktif']);
        $kelasList = Kelas::orderBy('tingkat')->orderBy('nama')->get(['id', 'tingkat', 'jurusan', 'nama']);

        $selectedTahunId = $request->integer('tahun_ajaran_id')
            ?: TahunAjaran::getAktif()?->id;
        $selectedTingkat = $request->string('tingkat')->toString() ?: '';
        $selectedKelasId = $request->integer('kelas_id') ?: null;

        $selectedTahun = $tahunAjaranList->firstWhere('id', $selectedTahunId);

        // Base query for students placed in selected year
        $baseQuery = SiswaKelas::query()
            ->with(['siswa', 'kelas', 'tahunAjaran', 'minatKarir'])
            ->when($selectedTahunId, fn ($q) => $q->where('tahun_ajaran_id', $selectedTahunId))
            ->when($selectedKelasId, fn ($q) => $q->where('kelas_id', $selectedKelasId))
            ->when($selectedTingkat, fn ($q) => $q->whereHas('kelas', fn ($kq) => $kq->where('tingkat', $selectedTingkat)));

        $records = $baseQuery->get();

        $totalSiswa = $records->count();
        $counts = [
            'bekerja' => 0,
            'melanjutkan' => 0,
            'wirausaha' => 0,
            'belum_menentukan' => 0,
            'belum_mengisi' => 0,
        ];

        $bedaOrangTua = [];

        foreach ($records as $record) {
            $minat = $record->minatKarir;
            if (! $minat) {
                $counts['belum_mengisi']++;
                continue;
            }

            $counts[$minat->jenis_karir] = ($counts[$minat->jenis_karir] ?? 0) + 1;

            if ($minat->is_beda_orang_tua) {
                $bedaOrangTua[] = [
                    'siswa_id' => $record->siswa_id,
                    'nis' => $record->siswa->nis,
                    'nama' => $record->siswa->nama,
                    'kelas' => $record->kelas->nama,
                    'jenis_karir' => $minat->jenis_karir,
                    'pilihan_orang_tua' => $minat->pilihan_orang_tua,
                    'status_validasi' => $minat->status_validasi,
                ];
            }
        }

        // Detect students whose BMW changed compared to their previous academic year
        $prevTahun = $selectedTahun
            ? TahunAjaran::where('nama', '<', $selectedTahun->nama)->orderByDesc('nama')->first()
            : null;

        $perubahanMinat = [];
        if ($prevTahun && $records->isNotEmpty()) {
            $prevMap = SiswaKelas::query()
                ->with(['kelas', 'minatKarir'])
                ->where('tahun_ajaran_id', $prevTahun->id)
                ->whereIn('siswa_id', $records->pluck('siswa_id'))
                ->get()
                ->keyBy('siswa_id');

            foreach ($records as $record) {
                $curr = $record->minatKarir;
                $prev = $prevMap->get($record->siswa_id)?->minatKarir;

                if ($curr && $prev && $curr->jenis_karir !== $prev->jenis_karir) {
                    $perubahanMinat[] = [
                        'siswa_id' => $record->siswa_id,
                        'nis' => $record->siswa->nis,
                        'nama' => $record->siswa->nama,
                        'kelas_lama' => $prevMap->get($record->siswa_id)?->kelas?->nama,
                        'kelas_baru' => $record->kelas->nama,
                        'dari' => $prev->jenis_karir,
                        'menjadi' => $curr->jenis_karir,
                    ];
                }
            }
        }

        // Trend across all academic years (chronological)
        $trendTahunan = TahunAjaran::orderBy('nama')->get()->map(function (TahunAjaran $ta) use ($selectedTingkat, $selectedKelasId) {
            $rows = SiswaKelas::query()
                ->with('minatKarir')
                ->where('tahun_ajaran_id', $ta->id)
                ->when($selectedKelasId, fn ($q) => $q->where('kelas_id', $selectedKelasId))
                ->when($selectedTingkat, fn ($q) => $q->whereHas('kelas', fn ($kq) => $kq->where('tingkat', $selectedTingkat)))
                ->get();

            return [
                'tahun_ajaran' => $ta->nama,
                'bekerja' => $rows->filter(fn ($r) => $r->minatKarir?->jenis_karir === 'bekerja')->count(),
                'melanjutkan' => $rows->filter(fn ($r) => $r->minatKarir?->jenis_karir === 'melanjutkan')->count(),
                'wirausaha' => $rows->filter(fn ($r) => $r->minatKarir?->jenis_karir === 'wirausaha')->count(),
                'belum' => $rows->filter(fn ($r) => ! $r->minatKarir || $r->minatKarir->jenis_karir === 'belum_menentukan')->count(),
            ];
        })->values();

        // Distribution per Tingkat for selected year
        $distribusiTingkat = collect(['X', 'XI', 'XII'])->map(function (string $tingkat) use ($selectedTahunId) {
            $rows = SiswaKelas::query()
                ->with('minatKarir')
                ->when($selectedTahunId, fn ($q) => $q->where('tahun_ajaran_id', $selectedTahunId))
                ->whereHas('kelas', fn ($kq) => $kq->where('tingkat', $tingkat))
                ->get();

            return [
                'tingkat' => 'Kelas '.$tingkat,
                'bekerja' => $rows->filter(fn ($r) => $r->minatKarir?->jenis_karir === 'bekerja')->count(),
                'melanjutkan' => $rows->filter(fn ($r) => $r->minatKarir?->jenis_karir === 'melanjutkan')->count(),
                'wirausaha' => $rows->filter(fn ($r) => $r->minatKarir?->jenis_karir === 'wirausaha')->count(),
                'total' => $rows->count(),
            ];
        })->values();

        $divalidasiCount = $records->filter(fn ($r) => $r->minatKarir?->status_validasi === 'divalidasi')->count();

        return Inertia::render('Admin/Dashboard', [
            'filters' => [
                'tahun_ajaran_id' => $selectedTahunId,
                'tingkat' => $selectedTingkat,
                'kelas_id' => $selectedKelasId,
            ],
            'options' => [
                'tahunAjaran' => $tahunAjaranList,
                'kelas' => $kelasList,
            ],
            'stats' => [
                'total_siswa' => $totalSiswa,
                'sudah_mengisi' => $totalSiswa - $counts['belum_mengisi'],
                'divalidasi' => $divalidasiCount,
                'counts' => $counts,
                'prev_tahun_nama' => $prevTahun?->nama,
            ],
            'trendTahunan' => $trendTahunan,
            'distribusiTingkat' => $distribusiTingkat,
            'perubahanMinat' => $perubahanMinat,
            'bedaOrangTua' => $bedaOrangTua,
            'jenisLabels' => MinatKarir::JENIS_LABELS,
        ]);
    }
}
