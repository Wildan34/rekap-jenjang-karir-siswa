<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Siswa extends Model
{
    protected $table = 'siswa';

    protected $fillable = [
        'user_id',
        'nis',
        'nama',
        'jenis_kelamin',
        'no_hp',
        'alamat',
        'status',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function siswaKelas(): HasMany
    {
        return $this->hasMany(SiswaKelas::class);
    }

    public function riwayatKelas(): HasMany
    {
        return $this->hasMany(SiswaKelas::class)
            ->with(['kelas', 'tahunAjaran', 'minatKarir'])
            ->join('tahun_ajaran', 'siswa_kelas.tahun_ajaran_id', '=', 'tahun_ajaran.id')
            ->orderBy('tahun_ajaran.nama')
            ->select('siswa_kelas.*');
    }

    public function kelasAktif(?int $tahunAjaranId = null): ?SiswaKelas
    {
        $tahunId = $tahunAjaranId ?? TahunAjaran::getAktif()?->id;
        if (! $tahunId) {
            return null;
        }

        return $this->siswaKelas()
            ->with(['kelas', 'tahunAjaran', 'minatKarir'])
            ->where('tahun_ajaran_id', $tahunId)
            ->first();
    }
}
