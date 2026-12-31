<?php

namespace App\Http\Controllers;

use App\Models\TahunAjaran;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class TahunAjaranController extends Controller
{
    public function index(): Response
    {
        $items = TahunAjaran::withCount('siswaKelas')
            ->orderByDesc('nama')
            ->get();

        return Inertia::render('Admin/Master/TahunAjaran', [
            'tahunAjaran' => $items,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'nama' => ['required', 'string', 'max:20', 'unique:tahun_ajaran,nama'],
            'tanggal_mulai' => ['nullable', 'date'],
            'tanggal_selesai' => ['nullable', 'date', 'after_or_equal:tanggal_mulai'],
            'is_aktif' => ['boolean'],
        ], [
            'nama.required' => 'Nama tahun ajaran wajib diisi (contoh: 2025/2026).',
            'nama.unique' => 'Tahun ajaran tersebut sudah ada.',
        ]);

        DB::transaction(function () use ($data) {
            if (! empty($data['is_aktif'])) {
                TahunAjaran::query()->update(['is_aktif' => false]);
            }

            TahunAjaran::create([
                'nama' => trim($data['nama']),
                'tanggal_mulai' => $data['tanggal_mulai'] ?? null,
                'tanggal_selesai' => $data['tanggal_selesai'] ?? null,
                'is_aktif' => (bool) ($data['is_aktif'] ?? false),
            ]);
        });

        return back()->with('success', 'Tahun ajaran berhasil ditambahkan.');
    }

    public function update(Request $request, TahunAjaran $tahunAjaran): RedirectResponse
    {
        $data = $request->validate([
            'nama' => ['required', 'string', 'max:20', Rule::unique('tahun_ajaran', 'nama')->ignore($tahunAjaran->id)],
            'tanggal_mulai' => ['nullable', 'date'],
            'tanggal_selesai' => ['nullable', 'date', 'after_or_equal:tanggal_mulai'],
        ]);

        $tahunAjaran->update($data);

        return back()->with('success', 'Tahun ajaran berhasil diperbarui.');
    }

    public function setAktif(TahunAjaran $tahunAjaran): RedirectResponse
    {
        DB::transaction(function () use ($tahunAjaran) {
            TahunAjaran::query()->update(['is_aktif' => false]);
            $tahunAjaran->update(['is_aktif' => true]);
        });

        return back()->with('success', "Tahun ajaran {$tahunAjaran->nama} sekarang aktif.");
    }

    public function destroy(TahunAjaran $tahunAjaran): RedirectResponse
    {
        if ($tahunAjaran->siswaKelas()->exists()) {
            return back()->with('error', 'Tahun ajaran tidak dapat dihapus karena sudah memiliki data siswa.');
        }

        if ($tahunAjaran->is_aktif) {
            return back()->with('error', 'Tidak dapat menghapus tahun ajaran yang sedang aktif.');
        }

        $tahunAjaran->delete();

        return back()->with('success', 'Tahun ajaran berhasil dihapus.');
    }
}
