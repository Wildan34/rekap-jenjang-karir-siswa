<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RaportKarirDetail extends Model
{
    protected $table = 'raport_karir_detail';

    protected $fillable = [
        'minat_karir_id',
        'pendidikan_pembelajaran',
        'bakat_minat',
        'keadaan_fisik',
        'langkah_pencapaian',
        'harapan_sekolah',
    ];

    protected function casts(): array
    {
        return [
            'pendidikan_pembelajaran' => 'array',
            'bakat_minat' => 'array',
            'keadaan_fisik' => 'array',
            'langkah_pencapaian' => 'array',
        ];
    }

    public function minatKarir(): BelongsTo
    {
        return $this->belongsTo(MinatKarir::class);
    }
}
