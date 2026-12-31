import { Link, router, usePage } from '@inertiajs/react';
import {
    LayoutDashboard,
    ClipboardList,
    Users,
    CalendarDays,
    School,
    LogOut,
    Menu,
    X,
    Compass,
    CheckCircle2,
    AlertCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';

export default function AuthenticatedLayout({ title, children }) {
    const { auth, tahunAjaranAktif, flash } = usePage().props;
    const user = auth?.user;
    const isAdmin = user?.role === 'admin';
    const isStaff = user?.role === 'admin' || user?.role === 'guru_bk';
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [toast, setToast] = useState(null);

    useEffect(() => {
        if (flash?.success) {
            setToast({ type: 'success', message: flash.success });
            const t = setTimeout(() => setToast(null), 4000);
            return () => clearTimeout(t);
        }
        if (flash?.error) {
            setToast({ type: 'error', message: flash.error });
            const t = setTimeout(() => setToast(null), 5000);
            return () => clearTimeout(t);
        }
    }, [flash]);

    const currentUrl = usePage().url;

    const navItems = isStaff
        ? [
              { label: 'Dashboard BMW', href: '/admin/dashboard', icon: LayoutDashboard, match: '/admin/dashboard' },
              { label: 'Rekap Karir BMW', href: '/admin/rekap-bmw', icon: ClipboardList, match: '/admin/rekap-bmw' },
              { label: 'Data Siswa', href: '/admin/siswa', icon: Users, match: '/admin/siswa' },
              ...(isAdmin
                  ? [
                        { label: 'Tahun Ajaran', href: '/admin/tahun-ajaran', icon: CalendarDays, match: '/admin/tahun-ajaran', section: 'Master Data' },
                        { label: 'Master Kelas', href: '/admin/kelas', icon: School, match: '/admin/kelas' },
                    ]
                  : []),
          ]
        : [
              { label: 'Jenjang Karir Saya', href: '/siswa/dashboard', icon: Compass, match: '/siswa/dashboard' },
          ];

    const roleLabel = {
        admin: 'Administrator',
        guru_bk: 'Guru BK',
        siswa: 'Siswa',
    }[user?.role] || user?.role;

    const handleLogout = (e) => {
        e.preventDefault();
        router.post('/logout');
    };

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Mobile backdrop */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 lg:translate-x-0 lg:static lg:inset-auto ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div className="h-16 px-5 border-b border-slate-100 flex items-center justify-between">
                    <Link href={isStaff ? '/admin/dashboard' : '/siswa/dashboard'} className="flex items-center gap-2.5">
                        <div className="h-9 w-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
                            <Compass className="h-5 w-5" />
                        </div>
                        <div className="leading-tight">
                            <div className="text-sm font-bold text-slate-900">Rekap Karir BMW</div>
                            <div className="text-[11px] text-slate-500">Pelacakan Jenjang Siswa</div>
                        </div>
                    </Link>
                    <button
                        type="button"
                        onClick={() => setSidebarOpen(false)}
                        className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const active = currentUrl.startsWith(item.match);
                        return (
                            <div key={item.href}>
                                {item.section && (
                                    <div className="px-3 pt-4 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                        {item.section}
                                    </div>
                                )}
                                <Link
                                    href={item.href}
                                    onClick={() => setSidebarOpen(false)}
                                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                                        active
                                            ? 'bg-indigo-50 text-indigo-700'
                                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                                    }`}
                                >
                                    <Icon className={`h-4 w-4 ${active ? 'text-indigo-600' : 'text-slate-400'}`} />
                                    {item.label}
                                </Link>
                            </div>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-slate-100 space-y-3">
                    <div className="flex items-center gap-3 px-2">
                        <div className="h-9 w-9 rounded-full bg-slate-900 text-white text-xs font-semibold flex items-center justify-center shrink-0">
                            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                        </div>
                        <div className="min-w-0">
                            <div className="text-sm font-semibold text-slate-900 truncate">{user?.name}</div>
                            <div className="text-xs text-slate-500">{roleLabel} · {user?.username}</div>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition-colors cursor-pointer"
                    >
                        <LogOut className="h-3.5 w-3.5" />
                        Keluar
                    </button>
                </div>
            </aside>

            {/* Main */}
            <div className="flex-1 min-w-0 flex flex-col">
                <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20">
                    <div className="flex items-center gap-3 min-w-0">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
                        >
                            <Menu className="h-5 w-5" />
                        </button>
                        <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">{title}</h1>
                    </div>

                    {tahunAjaranAktif && (
                        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700 shrink-0">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                            TA Aktif: {tahunAjaranAktif.nama}
                        </div>
                    )}
                </header>

                {toast && (
                    <div className="fixed bottom-5 right-5 z-50 max-w-sm">
                        <div
                            className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 shadow-lg text-sm font-medium ${
                                toast.type === 'success'
                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                    : 'bg-rose-50 border-rose-200 text-rose-800'
                            }`}
                        >
                            {toast.type === 'success' ? (
                                <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0 text-emerald-600" />
                            ) : (
                                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-rose-600" />
                            )}
                            <span>{toast.message}</span>
                            <button
                                type="button"
                                onClick={() => setToast(null)}
                                className="ml-2 text-current/60 hover:text-current"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                )}

                <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
