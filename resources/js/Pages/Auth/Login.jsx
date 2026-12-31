import { Head, useForm } from '@inertiajs/react';
import { Compass, Briefcase, GraduationCap, Store, Lock, User } from 'lucide-react';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({
        username: '',
        password: '',
        remember: false,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/login');
    };

    const fillDemo = (username, password) => {
        setData({ username, password, remember: false });
    };

    return (
        <>
            <Head title="Masuk" />
            <div className="min-h-screen grid lg:grid-cols-2 bg-slate-50">
                {/* Left Brand Panel */}
                <div className="hidden lg:flex flex-col justify-between bg-slate-900 text-white p-12 relative overflow-hidden">
                    <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-indigo-600/20 blur-3xl" />
                    <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-emerald-500/15 blur-3xl" />

                    <div className="relative flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-indigo-600 flex items-center justify-center">
                            <Compass className="h-6 w-6 text-white" />
                        </div>
                        <div>
                            <div className="font-bold text-lg leading-tight">Rekap Karir BMW</div>
                            <div className="text-xs text-slate-400">Sistem Pelacakan Jenjang Karir Siswa</div>
                        </div>
                    </div>

                    <div className="relative space-y-6 max-w-md">
                        <h2 className="text-3xl font-bold leading-snug">
                            Pantau perkembangan pilihan karir siswa dari Kelas X hingga XII.
                        </h2>
                        <p className="text-slate-300 text-sm leading-relaxed">
                            Satu platform terstruktur untuk memetakan minat <strong className="text-white">Bekerja</strong>,{' '}
                            <strong className="text-white">Melanjutkan</strong>, dan{' '}
                            <strong className="text-white">Wirausaha</strong> setiap tahun ajaran, lengkap dengan deteksi perubahan minat & catatan BK.
                        </p>

                        <div className="grid grid-cols-3 gap-3 pt-2">
                            <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
                                <Briefcase className="h-5 w-5 text-sky-400 mb-2" />
                                <div className="text-sm font-semibold">Bekerja</div>
                                <div className="text-[11px] text-slate-400">Siap dunia industri</div>
                            </div>
                            <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
                                <GraduationCap className="h-5 w-5 text-indigo-400 mb-2" />
                                <div className="text-sm font-semibold">Melanjutkan</div>
                                <div className="text-[11px] text-slate-400">Perguruan tinggi</div>
                            </div>
                            <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
                                <Store className="h-5 w-5 text-emerald-400 mb-2" />
                                <div className="text-sm font-semibold">Wirausaha</div>
                                <div className="text-[11px] text-slate-400">Usaha mandiri</div>
                            </div>
                        </div>
                    </div>

                    <div className="relative text-xs text-slate-500">
                        SMK · Rekap Jenjang Karir Siswa (BMW)
                    </div>
                </div>

                {/* Right Login Form */}
                <div className="flex items-center justify-center p-6 sm:p-10">
                    <div className="w-full max-w-md space-y-6">
                        <div className="lg:hidden flex items-center gap-2.5 justify-center mb-2">
                            <div className="h-9 w-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                                <Compass className="h-5 w-5" />
                            </div>
                            <div className="font-bold text-slate-900">Rekap Karir BMW</div>
                        </div>

                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
                            <div>
                                <h1 className="text-xl font-bold text-slate-900">Masuk ke Akun</h1>
                                <p className="text-sm text-slate-500 mt-1">
                                    Gunakan username (Admin / Guru BK) atau <strong>NIS</strong> (Siswa).
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                        Username / NIS
                                    </label>
                                    <div className="relative">
                                        <User className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                        <input
                                            type="text"
                                            value={data.username}
                                            onChange={(e) => setData('username', e.target.value)}
                                            placeholder="Contoh: admin atau 220101"
                                            autoFocus
                                            className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition"
                                        />
                                    </div>
                                    {errors.username && (
                                        <p className="mt-1.5 text-xs text-rose-600 font-medium">{errors.username}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                        Password
                                    </label>
                                    <div className="relative">
                                        <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                        <input
                                            type="password"
                                            value={data.password}
                                            onChange={(e) => setData('password', e.target.value)}
                                            placeholder="Masukkan password"
                                            className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition"
                                        />
                                    </div>
                                    {errors.password && (
                                        <p className="mt-1.5 text-xs text-rose-600 font-medium">{errors.password}</p>
                                    )}
                                </div>

                                <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={data.remember}
                                        onChange={(e) => setData('remember', e.target.checked)}
                                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                    />
                                    Ingat saya di perangkat ini
                                </label>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold py-2.5 transition cursor-pointer"
                                >
                                    {processing ? 'Memproses...' : 'Masuk'}
                                </button>
                            </form>

                            <div className="pt-4 border-t border-slate-100">
                                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                                    Akun Demo Cepat
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => fillDemo('admin', 'password')}
                                        className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                    >
                                        Admin
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => fillDemo('gurubk', 'password')}
                                        className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                    >
                                        Guru BK
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => fillDemo('220101', 'siswa123')}
                                        className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                    >
                                        Siswa (XII)
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
