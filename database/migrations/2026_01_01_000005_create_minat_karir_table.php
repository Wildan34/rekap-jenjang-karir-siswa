<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('minat_karir', function (Blueprint $table) {
            $table->id();
            $table->foreignId('siswa_kelas_id')->unique()->constrained('siswa_kelas')->cascadeOnDelete();
            $table->enum('jenis_karir', ['bekerja', 'melanjutkan', 'wirausaha', 'belum_menentukan'])
                ->default('belum_menentukan')
                ->index();
            $table->enum('pilihan_orang_tua', ['bekerja', 'melanjutkan', 'wirausaha', 'belum_menentukan'])
                ->nullable();
            $table->string('cita_cita', 150)->nullable();
            $table->string('kampus', 150)->nullable();
            $table->string('jurusan_kuliah', 150)->nullable();
            $table->string('perusahaan', 150)->nullable();
            $table->string('posisi', 150)->nullable();
            $table->string('bidang_usaha', 150)->nullable();
            $table->text('alasan_pilihan')->nullable();
            $table->string('pelatihan_diikuti', 255)->nullable();
            $table->text('catatan_bk')->nullable();
            $table->enum('status_validasi', ['draft', 'terkirim', 'divalidasi'])
                ->default('terkirim')
                ->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('minat_karir');
    }
};
