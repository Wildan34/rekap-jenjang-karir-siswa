<?php

namespace App\Http\Controllers;

use App\Models\Kelas;
use App\Models\MinatKarir;
use App\Models\SiswaKelas;
use App\Models\TahunAjaran;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class MinatKarirController extends Controller
{
    public function index(Request $request): Response
    {
        $tahunAjaranList = TahunAjaran::orderByDesc('nama')->get(['id', 'nama', 'is_aktif']);
        $kelasList = Kelas::orderBy('tingkat')->orderBy('nama')->get(['id', 'tingkat', 'jurusan', 'nama']);

        $selectedTahunId = $request->integer('tahun_ajaran_id') ?: TahunAjaran::getAktif()?->id;
        $selectedTingkat = $request->string('tingkat')->toString();
        $selectedKelasId = $request->integer('kelas_id') ?: null;
        $selectedJenis = $request->string('jenis_karir')->toString();
        $selectedStatus = $request->string('status_validasi')->toString();
        $onlyBedaOrtu = $request->boolean('beda_ortu');
        $search = trim($request->string('search')->toString());

        $query = SiswaKelas::query()
            ->with(['siswa', 'kelas', 'tahunAjaran', 'minatKarir'])
            ->when($selectedTahunId, fn ($q) => $q->where('tahun_ajaran_id', $selectedTahunId))
            ->when($selectedKelasId, fn ($q) => $q->where('kelas_id', $selectedKelasId))
            ->when($selectedTingkat, fn ($q) => $q->whereHas('kelas', fn ($kq) => $kq->where('tingkat', $selectedTingkat)))
            ->when($search, fn ($q) => $q->whereHas('siswa', fn ($sq) => $sq->where('nama', 'like', "%{$search}%")->orWhere('nis', 'like', "%{$search}%")))
            ->when($selectedJenis === 'belum_mengisi', fn ($q) => $q->doesntHave('minatKarir'))
            ->when($selectedJenis && $selectedJenis !== 'belum_mengisi', fn ($q) => $q->whereHas('minatKarir', fn ($mq) => $mq->where('jenis_karir', $selectedJenis)))
            ->when($selectedStatus, fn ($q) => $q->whereHas('minatKarir', fn ($mq) => $mq->where('status_validasi', $selectedStatus)))
            ->when($onlyBedaOrtu, function ($q) {
                $q->whereHas('minatKarir', function ($mq) {
                    $mq->whereNotNull('pilihan_orang_tua')
                        ->where('pilihan_orang_tua', '!=', 'belum_menentukan')
                        ->where('jenis_karir', '!=', 'belum_menentukan')
                        ->whereColumn('pilihan_orang_tua', '!=', 'jenis_karir');
                });
            })
            ->join('siswa', 'siswa_kelas.siswa_id', '=', 'siswa.id')
            ->orderBy('siswa.nama')
            ->select('siswa_kelas.*');

        $records = $query->paginate(20)->withQueryString()->through(function (SiswaKelas $sk) {
            $m = $sk->minatKarir;

            return [
                'siswa_kelas_id' => $sk->id,
                'siswa_id' => $sk->siswa_id,
                'nis' => $sk->siswa->nis,
                'nama' => $sk->siswa->nama,
                'kelas' => $sk->kelas->nama,
                'tingkat' => $sk->kelas->tingkat,
                'tahun_ajaran' => $sk->tahunAjaran->nama,
                'minat' => $m ? [
                    'id' => $m->id,
                    'jenis_karir' => $m->jenis_karir,
                    'pilihan_orang_tua' => $m->pilihan_orang_tua,
                    'is_beda_orang_tua' => $m->is_beda_orang_tua,
                    'cita_cita' => $m->cita_cita,
                    'kampus' => $m->kampus,
                    'jurusan_kuliah' => $m->jurusan_kuliah,
                    'perusahaan' => $m->perusahaan,
                    'posisi' => $m->posisi,
                    'bidang_usaha' => $m->bidang_usaha,
                    'ringkasan_tujuan' => $m->ringkasan_tujuan,
                    'alasan_pilihan' => $m->alasan_pilihan,
                    'pelatihan_diikuti' => $m->pelatihan_diikuti,
                    'catatan_bk' => $m->catatan_bk,
                    'status_validasi' => $m->status_validasi,
                    'updated_at' => $m->updated_at?->format('d M Y'),
                ] : null,
            ];
        });

        return Inertia::render('Admin/RekapBmw/Index', [
            'records' => $records,
            'filters' => [
                'tahun_ajaran_id' => $selectedTahunId,
                'tingkat' => $selectedTingkat,
                'kelas_id' => $selectedKelasId,
                'jenis_karir' => $selectedJenis,
                'status_validasi' => $selectedStatus,
                'beda_ortu' => $onlyBedaOrtu,
                'search' => $search,
            ],
            'options' => [
                'tahunAjaran' => $tahunAjaranList,
                'kelas' => $kelasList,
            ],
            'jenisLabels' => MinatKarir::JENIS_LABELS,
        ]);
    }

    public function validateByStaff(Request $request, SiswaKelas $siswaKelas): RedirectResponse
    {
        $data = $request->validate([
            'status_validasi' => ['required', Rule::in(['draft', 'terkirim', 'divalidasi'])],
            'catatan_bk' => ['nullable', 'string'],
        ]);

        $minat = $siswaKelas->minatKarir;
        if (! $minat) {
            return back()->with('error', 'Siswa belum mengisi pilihan karir pada tahun ajaran ini.');
        }

        $minat->update($data);

        return back()->with('success', 'Catatan & status validasi BK berhasil disimpan.');
    }

    public function exportCsv(Request $request): StreamedResponse
    {
        $selectedTahunId = $request->integer('tahun_ajaran_id') ?: TahunAjaran::getAktif()?->id;
        $selectedTingkat = $request->string('tingkat')->toString();
        $selectedKelasId = $request->integer('kelas_id') ?: null;
        $selectedJenis = $request->string('jenis_karir')->toString();

        $rows = SiswaKelas::query()
            ->with(['siswa', 'kelas', 'tahunAjaran', 'minatKarir'])
            ->when($selectedTahunId, fn ($q) => $q->where('tahun_ajaran_id', $selectedTahunId))
            ->when($selectedKelasId, fn ($q) => $q->where('kelas_id', $selectedKelasId))
            ->when($selectedTingkat, fn ($q) => $q->whereHas('kelas', fn ($kq) => $kq->where('tingkat', $selectedTingkat)))
            ->when($selectedJenis && $selectedJenis !== 'belum_mengisi', fn ($q) => $q->whereHas('minatKarir', fn ($mq) => $mq->where('jenis_karir', $selectedJenis)))
            ->when($selectedJenis === 'belum_mengisi', fn ($q) => $q->doesntHave('minatKarir'))
            ->join('siswa', 'siswa_kelas.siswa_id', '=', 'siswa.id')
            ->orderBy('siswa.nama')
            ->select('siswa_kelas.*')
            ->get();

        $tahunLabel = TahunAjaran::find($selectedTahunId)?->nama ?? 'semua';
        $filename = 'rekap-bmw-'.str_replace('/', '-', $tahunLabel).'.csv';

        return response()->streamDownload(function () use ($rows) {
            $out = fopen('php://output', 'w');
            // UTF-8 BOM so Microsoft Excel reads Indonesian characters cleanly
            fwrite($out, "\xEF\xBB\xBF");
            fputcsv($out, [
                'Tahun Ajaran', 'NIS', 'Nama Siswa', 'Kelas', 'Tingkat',
                'Pilihan BMW', 'Pilihan Orang Tua', 'Cita-Cita', 'Detail Tujuan',
                'Alasan', 'Pelatihan', 'Status Validasi', 'Catatan BK',
            ]);

            foreach ($rows as $sk) {
                $m = $sk->minatKarir;
                fputcsv($out, [
                    $sk->tahunAjaran->nama,
                    $sk->siswa->nis,
                    $sk->siswa->nama,
                    $sk->kelas->nama,
                    $sk->kelas->tingkat,
                    $m ? (MinatKarir::JENIS_LABELS[$m->jenis_karir] ?? $m->jenis_karir) : 'Belum Mengisi',
                    $m && $m->pilihan_orang_tua ? (MinatKarir::JENIS_LABELS[$m->pilihan_orang_tua] ?? $m->pilihan_orang_tua) : '-',
                    $m?->cita_cita ?? '-',
                    $m?->ringkasan_tujuan ?? '-',
                    $m?->alasan_pilihan ?? '-',
                    $m?->pelatihan_diikuti ?? '-',
                    $m ? (MinatKarir::STATUS_LABELS[$m->status_validasi] ?? $m->status_validasi) : '-',
                    $m?->catatan_bk ?? '-',
                ]);
            }

            fclose($out);
        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    public function siswaDashboard(): Response
    {
        $user = Auth::user();
        $siswa = $user->siswa;

        if (! $siswa) {
            abort(403, 'Profil siswa belum terhubung dengan akun ini.');
        }

        $riwayat = $siswa->riwayatKelas()->get()->values();
        $tahunAktif = TahunAjaran::getAktif();
        $skAktif = $tahunAktif
            ? $riwayat->firstWhere('tahun_ajaran_id', $tahunAktif->id)
            : $riwayat->last();

        $timeline = $riwayat->map(function (SiswaKelas $row) {
            $m = $row->minatKarir;

            return [
                'siswa_kelas_id' => $row->id,
                'tahun_ajaran' => $row->tahunAjaran->nama,
                'is_aktif' => $row->tahunAjaran->is_aktif,
                'kelas' => $row->kelas->nama,
                'tingkat' => $row->kelas->tingkat,
                'minat' => $m ? [
                    'jenis_karir' => $m->jenis_karir,
                    'pilihan_orang_tua' => $m->pilihan_orang_tua,
                    'is_beda_orang_tua' => $m->is_beda_orang_tua,
                    'cita_cita' => $m->cita_cita,
                    'kampus' => $m->kampus,
                    'jurusan_kuliah' => $m->jurusan_kuliah,
                    'perusahaan' => $m->perusahaan,
                    'posisi' => $m->posisi,
                    'bidang_usaha' => $m->bidang_usaha,
                    'ringkasan_tujuan' => $m->ringkasan_tujuan,
                    'alasan_pilihan' => $m->alasan_pilihan,
                    'pelatihan_diikuti' => $m->pelatihan_diikuti,
                    'catatan_bk' => $m->catatan_bk,
                    'status_validasi' => $m->status_validasi,
                    'updated_at' => $m->updated_at?->format('d M Y, H:i'),
                ] : null,
            ];
        })->values();

        return Inertia::render('Siswa/Dashboard', [
            'siswa' => $siswa->only(['id', 'nis', 'nama', 'jenis_kelamin', 'no_hp', 'alamat', 'status']),
            'kelasAktif' => $skAktif ? [
                'siswa_kelas_id' => $skAktif->id,
                'kelas' => $skAktif->kelas->nama,
                'tingkat' => $skAktif->kelas->tingkat,
                'tahun_ajaran' => $skAktif->tahunAjaran->nama,
            ] : null,
            'minatAktif' => $skAktif?->minatKarir ? [
                'jenis_karir' => $skAktif->minatKarir->jenis_karir,
                'pilihan_orang_tua' => $skAktif->minatKarir->pilihan_orang_tua ?? '',
                'cita_cita' => $skAktif->minatKarir->cita_cita ?? '',
                'kampus' => $skAktif->minatKarir->kampus ?? '',
                'jurusan_kuliah' => $skAktif->minatKarir->jurusan_kuliah ?? '',
                'perusahaan' => $skAktif->minatKarir->perusahaan ?? '',
                'posisi' => $skAktif->minatKarir->posisi ?? '',
                'bidang_usaha' => $skAktif->minatKarir->bidang_usaha ?? '',
                'alasan_pilihan' => $skAktif->minatKarir->alasan_pilihan ?? '',
                'pelatihan_diikuti' => $skAktif->minatKarir->pelatihan_diikuti ?? '',
                'catatan_bk' => $skAktif->minatKarir->catatan_bk,
                'status_validasi' => $skAktif->minatKarir->status_validasi,
            ] : null,
            'timeline' => $timeline,
            'jenisLabels' => MinatKarir::JENIS_LABELS,
        ]);
    }

    public function storeBySiswa(Request $request): RedirectResponse
    {
        $siswa = Auth::user()->siswa;
        if (! $siswa) {
            abort(403);
        }

        $skAktif = $siswa->kelasAktif();
        if (! $skAktif) {
            return back()->with('error', 'Anda belum ditempatkan di kelas untuk tahun ajaran aktif. Hubungi Admin/Guru BK.');
        }

        $data = $request->validate([
            'jenis_karir' => ['required', Rule::in(['bekerja', 'melanjutkan', 'wirausaha', 'belum_menentukan'])],
            'pilihan_orang_tua' => ['nullable', Rule::in(['bekerja', 'melanjutkan', 'wirausaha', 'belum_menentukan'])],
            'cita_cita' => ['nullable', 'string', 'max:150'],
            'kampus' => ['nullable', 'string', 'max:150'],
            'jurusan_kuliah' => ['nullable', 'string', 'max:150'],
            'perusahaan' => ['nullable', 'string', 'max:150'],
            'posisi' => ['nullable', 'string', 'max:150'],
            'bidang_usaha' => ['nullable', 'string', 'max:150'],
            'alasan_pilihan' => ['nullable', 'string'],
            'pelatihan_diikuti' => ['nullable', 'string', 'max:255'],
        ]);

        // Keep only relevant target fields based on selected BMW category
        $payload = [
            'jenis_karir' => $data['jenis_karir'],
            'pilihan_orang_tua' => ($data['pilihan_orang_tua'] ?? null) ?: null,
            'cita_cita' => ($data['cita_cita'] ?? null) ?: null,
            'kampus' => $data['jenis_karir'] === 'melanjutkan' ? (($data['kampus'] ?? null) ?: null) : null,
            'jurusan_kuliah' => $data['jenis_karir'] === 'melanjutkan' ? (($data['jurusan_kuliah'] ?? null) ?: null) : null,
            'perusahaan' => $data['jenis_karir'] === 'bekerja' ? (($data['perusahaan'] ?? null) ?: null) : null,
            'posisi' => $data['jenis_karir'] === 'bekerja' ? (($data['posisi'] ?? null) ?: null) : null,
            'bidang_usaha' => $data['jenis_karir'] === 'wirausaha' ? (($data['bidang_usaha'] ?? null) ?: null) : null,
            'alasan_pilihan' => ($data['alasan_pilihan'] ?? null) ?: null,
            'pelatihan_diikuti' => ($data['pelatihan_diikuti'] ?? null) ?: null,
            'status_validasi' => 'terkirim',
        ];

        MinatKarir::updateOrCreate(
            ['siswa_kelas_id' => $skAktif->id],
            $payload
        );

        return back()->with('success', 'Pilihan jenjang karir BMW Anda berhasil disimpan.');
    }
}
