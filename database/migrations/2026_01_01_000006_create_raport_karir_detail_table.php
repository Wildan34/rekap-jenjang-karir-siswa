<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('raport_karir_detail', function (Blueprint $table) {
            $table->id();
            $table->foreignId('minat_karir_id')->unique()->constrained('minat_karir')->cascadeOnDelete();
            $table->json('pendidikan_pembelajaran')->nullable();
            $table->json('bakat_minat')->nullable();
            $table->json('keadaan_fisik')->nullable();
            $table->json('langkah_pencapaian')->nullable();
            $table->text('harapan_sekolah')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('raport_karir_detail');
    }
};
