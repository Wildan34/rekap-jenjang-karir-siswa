<?php

namespace App\Http\Controllers;

use App\Models\Kelas;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class KelasController extends Controller
{
    public function index(): Response
    {
        $kelas = Kelas::withCount('siswaKelas')
            ->orderBy('tingkat')
            ->orderBy('nama')
            ->get();

        return Inertia::render('Admin/Master/Kelas', [
            'kelas' => $kelas,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'tingkat' => ['required', Rule::in(['X', 'XI', 'XII'])],
            'jurusan' => ['nullable', 'string', 'max:50'],
            'nama' => ['required', 'string', 'max:50', 'unique:kelas,nama'],
        ], [
            'nama.required' => 'Nama kelas wajib diisi (contoh: XI TJKT 2).',
            'nama.unique' => 'Nama kelas sudah ada.',
        ]);

        Kelas::create([
            'tingkat' => $data['tingkat'],
            'jurusan' => $data['jurusan'] ? strtoupper(trim($data['jurusan'])) : null,
            'nama' => trim($data['nama']),
        ]);

        return back()->with('success', 'Kelas berhasil ditambahkan.');
    }

    public function update(Request $request, Kelas $kelas): RedirectResponse
    {
        $data = $request->validate([
            'tingkat' => ['required', Rule::in(['X', 'XI', 'XII'])],
            'jurusan' => ['nullable', 'string', 'max:50'],
            'nama' => ['required', 'string', 'max:50', Rule::unique('kelas', 'nama')->ignore($kelas->id)],
        ]);

        $kelas->update([
            'tingkat' => $data['tingkat'],
            'jurusan' => $data['jurusan'] ? strtoupper(trim($data['jurusan'])) : null,
            'nama' => trim($data['nama']),
        ]);

        return back()->with('success', 'Kelas berhasil diperbarui.');
    }

    public function destroy(Kelas $kelas): RedirectResponse
    {
        if ($kelas->siswaKelas()->exists()) {
            return back()->with('error', 'Kelas tidak dapat dihapus karena masih dipakai oleh riwayat siswa.');
        }

        $kelas->delete();

        return back()->with('success', 'Kelas berhasil dihapus.');
    }
}
