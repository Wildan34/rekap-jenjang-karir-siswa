<?php

use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\KelasController;
use App\Http\Controllers\MinatKarirController;
use App\Http\Controllers\SiswaController;
use App\Http\Controllers\TahunAjaranController;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    if (! Auth::check()) {
        return redirect()->route('login');
    }

    return Auth::user()->isStaff()
        ? redirect()->route('admin.dashboard')
        : redirect()->route('siswa.dashboard');
});

Route::middleware('guest')->group(function () {
    Route::get('/login', [LoginController::class, 'show'])->name('login');
    Route::post('/login', [LoginController::class, 'store'])->name('login.store');
});

Route::post('/logout', [LoginController::class, 'destroy'])
    ->middleware('auth')
    ->name('logout');

// Staff routes (Admin & Guru BK)
Route::middleware(['auth', 'role:admin,guru_bk'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Rekap BMW
    Route::get('/rekap-bmw', [MinatKarirController::class, 'index'])->name('rekap.index');
    Route::put('/rekap-bmw/{siswaKelas}/validasi', [MinatKarirController::class, 'validateByStaff'])->name('rekap.validasi');
    Route::get('/rekap-bmw/export', [MinatKarirController::class, 'exportCsv'])->name('rekap.export');

    // Data Siswa & Timeline Perkembangan
    Route::get('/siswa', [SiswaController::class, 'index'])->name('siswa.index');
    Route::get('/siswa/{siswa}', [SiswaController::class, 'show'])->name('siswa.show');

    // Master & Perubahan Data (khusus Admin)
    Route::middleware('role:admin')->group(function () {
        Route::post('/siswa', [SiswaController::class, 'store'])->name('siswa.store');
        Route::put('/siswa/{siswa}', [SiswaController::class, 'update'])->name('siswa.update');
        Route::delete('/siswa/{siswa}', [SiswaController::class, 'destroy'])->name('siswa.destroy');
        Route::post('/siswa/promote', [SiswaController::class, 'promote'])->name('siswa.promote');

        Route::get('/tahun-ajaran', [TahunAjaranController::class, 'index'])->name('tahun-ajaran.index');
        Route::post('/tahun-ajaran', [TahunAjaranController::class, 'store'])->name('tahun-ajaran.store');
        Route::put('/tahun-ajaran/{tahunAjaran}', [TahunAjaranController::class, 'update'])->name('tahun-ajaran.update');
        Route::put('/tahun-ajaran/{tahunAjaran}/aktif', [TahunAjaranController::class, 'setAktif'])->name('tahun-ajaran.aktif');
        Route::delete('/tahun-ajaran/{tahunAjaran}', [TahunAjaranController::class, 'destroy'])->name('tahun-ajaran.destroy');

        Route::get('/kelas', [KelasController::class, 'index'])->name('kelas.index');
        Route::post('/kelas', [KelasController::class, 'store'])->name('kelas.store');
        Route::put('/kelas/{kelas}', [KelasController::class, 'update'])->name('kelas.update');
        Route::delete('/kelas/{kelas}', [KelasController::class, 'destroy'])->name('kelas.destroy');
    });
});

// Siswa routes
Route::middleware(['auth', 'role:siswa'])->prefix('siswa')->name('siswa.')->group(function () {
    Route::get('/dashboard', [MinatKarirController::class, 'siswaDashboard'])->name('dashboard');
    Route::post('/minat-karir', [MinatKarirController::class, 'storeBySiswa'])->name('minat.store');
});
