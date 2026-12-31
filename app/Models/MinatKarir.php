<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class MinatKarir extends Model
{
    protected $table = 'minat_karir';

    public const JENIS_LABELS = [
        'bekerja' => 'Bekerja',
        'melanjutkan' => 'Melanjutkan',
        'wirausaha' => 'Wirausaha',
        'belum_menentukan' => 'Belum Menentukan',
    ];

    public const STATUS_LABELS = [
        'draft' => 'Draft',
        'terkirim' => 'Terkirim',
        'divalidasi' => 'Divalidasi',
    ];

    protected $fillable = [
        'siswa_kelas_id',
        'jenis_karir',
        'pilihan_orang_tua',
        'cita_cita',
        'kampus',
        'jurusan_kuliah',
        'perusahaan',
        'posisi',
        'bidang_usaha',
        'alasan_pilihan',
        'pelatihan_diikuti',
        'catatan_bk',
        'status_validasi',
    ];

    public function siswaKelas(): BelongsTo
    {
        return $this->belongsTo(SiswaKelas::class);
    }

    public function raportDetail(): HasOne
    {
        return $this->hasOne(RaportKarirDetail::class);
    }

    public function getRingkasanTujuanAttribute(): string
    {
        return match ($this->jenis_karir) {
            'melanjutkan' => collect([$this->kampus, $this->jurusan_kuliah])->filter()->implode(' — ') ?: 'Belum diisi',
            'bekerja' => collect([$this->posisi, $this->perusahaan])->filter()->implode(' di ') ?: 'Belum diisi',
            'wirausaha' => $this->bidang_usaha ?: 'Belum diisi',
            default => 'Belum menentukan pilihan',
        };
    }

    public function getIsBedaOrangTuaAttribute(): bool
    {
        return $this->pilihan_orang_tua !== null
            && $this->pilihan_orang_tua !== 'belum_menentukan'
            && $this->jenis_karir !== 'belum_menentukan'
            && $this->pilihan_orang_tua !== $this->jenis_karir;
    }
}
