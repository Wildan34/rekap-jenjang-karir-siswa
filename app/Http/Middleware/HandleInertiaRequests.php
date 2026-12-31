<?php

namespace App\Http\Middleware;

use App\Models\TahunAjaran;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $user = $request->user();
        $tahunAktif = null;

        try {
            $tahunAktif = TahunAjaran::getAktif()?->only(['id', 'nama', 'is_aktif']);
        } catch (\Throwable) {
            $tahunAktif = null;
        }

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'username' => $user->username,
                    'role' => $user->role,
                ] : null,
            ],
            'tahunAjaranAktif' => $tahunAktif,
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}
