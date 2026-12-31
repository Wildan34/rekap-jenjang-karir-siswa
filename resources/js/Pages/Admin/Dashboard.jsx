import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { BmwBadge, BMW_META } from '@/Components/BmwBadge';
import { Head, Link, router } from '@inertiajs/react';
import {
    Briefcase,
    GraduationCap,
    Store,
    Users,
    ArrowRight,
    AlertTriangle,
    RefreshCw,
    CheckCircle2,
} from 'lucide-react';
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    CartesianGrid,
    Legend,
    PieChart,
    Pie,
    Cell,
} from 'recharts';

export default function Dashboard({
    filters,
    options,
    stats,
    trendTahunan,
    distribusiTingkat,
    perubahanMinat,
    bedaOrangTua,
}) {
    const updateFilter = (key, value) => {
        const next = {
            ...filters,
            [key]: value || undefined,
        };
        if (key === 'tingkat') {
            next.kelas_id = undefined;
        }
        router.get('/admin/dashboard', next, { preserveState: true, preserveScroll: true });
    };

    const filteredKelas = filters.tingkat
        ? options.kelas.filter((k) => k.tingkat === filters.tingkat)
        : options.kelas;

    const total = stats.total_siswa || 0;
    const pct = (n) => (total > 0 ? Math.round((n / total) * 100) : 0);

    const pieData = [
        { name: 'Bekerja', value: stats.counts.bekerja, color: BMW_META.bekerja.color },
        { name: 'Melanjutkan', value: stats.counts.melanjutkan, color: BMW_META.melanjutkan.color },
        { name: 'Wirausaha', value: stats.counts.wirausaha, color: BMW_META.wirausaha.color },
        { name: 'Belum Menentukan', value: stats.counts.belum_menentukan, color: BMW_META.belum_menentukan.color },
        { name: 'Belum Mengisi', value: stats.counts.belum_mengisi, color: BMW_META.belum_mengisi.color },
    ].filter((d) => d.value > 0);

    return (
        <AuthenticatedLayout title="Dashboard Analitik BMW">
            <Head title="Dashboard BMW" />

            <div className="space-y-6">
                {/* Filter Bar */}
                <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-end gap-3 shadow-xs">
                    <div className="min-w-[160px]">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                            Tahun Ajaran
                        </label>
                        <select
                            value={filters.tahun_ajaran_id || ''}
                            onChange={(e) => updateFilter('tahun_ajaran_id', e.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
                        >
                            {options.tahunAjaran.map((ta) => (
                                <option key={ta.id} value={ta.id}>
                                    {ta.nama} {ta.is_aktif ? '(Aktif)' : ''}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="min-w-[140px]">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                            Tingkat
                        </label>
                        <select
                            value={filters.tingkat || ''}
                            onChange={(e) => updateFilter('tingkat', e.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
                        >
                            <option value="">Semua Tingkat</option>
                            <option value="X">Kelas X</option>
                            <option value="XI">Kelas XI</option>
                            <option value="XII">Kelas XII</option>
                        </select>
                    </div>

                    <div className="min-w-[170px]">
                        <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                            Kelas
                        </label>
                        <select
                            value={filters.kelas_id || ''}
                            onChange={(e) => updateFilter('kelas_id', e.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
                        >
                            <option value="">Semua Kelas</option>
                            {filteredKelas.map((k) => (
                                <option key={k.id} value={k.id}>{k.nama}</option>
                            ))}
                        </select>
                    </div>

                    <div className="ml-auto flex items-center gap-2 text-xs text-slate-500">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        <span>
                            Tervalidasi: <strong className="text-slate-800">{stats.divalidasi}</strong> / {stats.sudah_mengisi} terisi
                        </span>
                    </div>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-500">Total Siswa</span>
                            <span className="h-9 w-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
                                <Users className="h-4 w-4" />
                            </span>
                        </div>
                        <div className="mt-3 text-3xl font-bold text-slate-900">{stats.total_siswa}</div>
                        <div className="mt-1 text-xs text-slate-500">
                            {stats.sudah_mengisi} sudah mengisi · {stats.counts.belum_mengisi} belum
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-sky-700">Bekerja</span>
                            <span className="h-9 w-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                                <Briefcase className="h-4 w-4" />
                            </span>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-3xl font-bold text-slate-900">{stats.counts.bekerja}</span>
                            <span className="text-xs font-semibold text-sky-600">{pct(stats.counts.bekerja)}%</span>
                        </div>
                        <div className="mt-2 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                            <div className="h-full bg-sky-500 rounded-full" style={{ width: `${pct(stats.counts.bekerja)}%` }} />
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-indigo-700">Melanjutkan</span>
                            <span className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                                <GraduationCap className="h-4 w-4" />
                            </span>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-3xl font-bold text-slate-900">{stats.counts.melanjutkan}</span>
                            <span className="text-xs font-semibold text-indigo-600">{pct(stats.counts.melanjutkan)}%</span>
                        </div>
                        <div className="mt-2 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                            <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${pct(stats.counts.melanjutkan)}%` }} />
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-emerald-700">Wirausaha</span>
                            <span className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                                <Store className="h-4 w-4" />
                            </span>
                        </div>
                        <div className="mt-3 flex items-baseline gap-2">
                            <span className="text-3xl font-bold text-slate-900">{stats.counts.wirausaha}</span>
                            <span className="text-xs font-semibold text-emerald-600">{pct(stats.counts.wirausaha)}%</span>
                        </div>
                        <div className="mt-2 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                            <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${pct(stats.counts.wirausaha)}%` }} />
                        </div>
                    </div>
                </div>

                {/* Charts Row */}
                <div className="grid lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h2 className="text-sm font-bold text-slate-900">Tren BMW Lintas Tahun Ajaran</h2>
                                <p className="text-xs text-slate-500">Perbandingan pilihan Bekerja, Melanjutkan, dan Wirausaha tiap tahun</p>
                            </div>
                        </div>
                        <div className="h-72">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={trendTahunan} margin={{ top: 5, right: 10, left: -15, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                                    <XAxis dataKey="tahun_ajaran" tick={{ fontSize: 12, fill: '#475569' }} />
                                    <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                                    <Tooltip
                                        contentStyle={{
                                            borderRadius: '12px',
                                            border: '1px solid #e2e8f0',
                                            fontSize: '12px',
                                        }}
                                    />
                                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                                    <Bar dataKey="bekerja" name="Bekerja" fill="#0284c7" radius={[6, 6, 0, 0]} />
                                    <Bar dataKey="melanjutkan" name="Melanjutkan" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                                    <Bar dataKey="wirausaha" name="Wirausaha" fill="#059669" radius={[6, 6, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col">
                        <h2 className="text-sm font-bold text-slate-900">Proporsi BMW</h2>
                        <p className="text-xs text-slate-500 mb-2">Komposisi pada filter aktif</p>
                        {pieData.length > 0 ? (
                            <div className="flex-1 min-h-[240px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={pieData}
                                            dataKey="value"
                                            nameKey="name"
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={56}
                                            outerRadius={86}
                                            paddingAngle={3}
                                        >
                                            {pieData.map((entry) => (
                                                <Cell key={entry.name} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                                        <Legend wrapperStyle={{ fontSize: '11px' }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="flex-1 flex items-center justify-center text-xs text-slate-400">
                                Belum ada data siswa pada filter ini.
                            </div>
                        )}
                    </div>
                </div>

                {/* Distribusi per Tingkat */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                    <h2 className="text-sm font-bold text-slate-900 mb-3">Ringkasan per Tingkat (X / XI / XII)</h2>
                    <div className="grid sm:grid-cols-3 gap-4">
                        {distribusiTingkat.map((row) => (
                            <div key={row.tingkat} className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
                                <div className="flex items-center justify-between mb-3">
                                    <span className="text-sm font-bold text-slate-900">{row.tingkat}</span>
                                    <span className="text-xs font-medium text-slate-500">{row.total} siswa</span>
                                </div>
                                <div className="space-y-1.5 text-xs">
                                    <div className="flex justify-between">
                                        <span className="text-sky-700 font-medium">Bekerja</span>
                                        <span className="font-bold text-slate-800">{row.bekerja}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-indigo-700 font-medium">Melanjutkan</span>
                                        <span className="font-bold text-slate-800">{row.melanjutkan}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-emerald-700 font-medium">Wirausaha</span>
                                        <span className="font-bold text-slate-800">{row.wirausaha}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Priority BK Insights */}
                <div className="grid lg:grid-cols-2 gap-6">
                    {/* Perubahan Minat dari Tahun Sebelumnya */}
                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                <div className="h-8 w-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                                    <RefreshCw className="h-4 w-4" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-slate-900">Perubahan Minat BMW</h3>
                                    <p className="text-xs text-slate-500">
                                        {stats.prev_tahun_nama
                                            ? `Dibanding tahun ajaran ${stats.prev_tahun_nama}`
                                            : 'Tidak ada tahun ajaran pembanding sebelumnya'}
                                    </p>
                                </div>
                            </div>
                            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                                {perubahanMinat.length}
                            </span>
                        </div>
                        <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                            {perubahanMinat.length === 0 ? (
                                <div className="p-6 text-center text-xs text-slate-400">
                                    Tidak ada perubahan pilihan BMW pada filter ini.
                                </div>
                            ) : (
                                perubahanMinat.map((item) => (
                                    <Link
                                        key={item.siswa_id}
                                        href={`/admin/siswa/${item.siswa_id}`}
                                        className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50 transition"
                                    >
                                        <div className="min-w-0">
                                            <div className="text-sm font-semibold text-slate-900 truncate">{item.nama}</div>
                                            <div className="text-xs text-slate-500">{item.kelas_lama} → {item.kelas_baru}</div>
                                        </div>
                                        <div className="flex items-center gap-1.5 shrink-0">
                                            <BmwBadge jenis={item.dari} />
                                            <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                                            <BmwBadge jenis={item.menjadi} />
                                        </div>
                                    </Link>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Beda Pilihan dengan Orang Tua */}
                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
                        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                <div className="h-8 w-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                                    <AlertTriangle className="h-4 w-4" />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-slate-900">Beda Pilihan dengan Orang Tua</h3>
                                    <p className="text-xs text-slate-500">Prioritas konseling Guru BK</p>
                                </div>
                            </div>
                            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                                {bedaOrangTua.length}
                            </span>
                        </div>
                        <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                            {bedaOrangTua.length === 0 ? (
                                <div className="p-6 text-center text-xs text-slate-400">
                                    Semua pilihan siswa selaras dengan orang tua.
                                </div>
                            ) : (
                                bedaOrangTua.map((item) => (
                                    <Link
                                        key={item.siswa_id}
                                        href={`/admin/siswa/${item.siswa_id}`}
                                        className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50 transition"
                                    >
                                        <div className="min-w-0">
                                            <div className="text-sm font-semibold text-slate-900 truncate">{item.nama}</div>
                                            <div className="text-xs text-slate-500">{item.kelas} · NIS {item.nis}</div>
                                        </div>
                                        <div className="text-right shrink-0 space-y-1">
                                            <div className="text-[11px] text-slate-500">
                                                Siswa: <strong className="text-slate-800">{BMW_META[item.jenis_karir]?.label}</strong>
                                            </div>
                                            <div className="text-[11px] text-amber-700">
                                                Ortu: <strong>{BMW_META[item.pilihan_orang_tua]?.label}</strong>
                                            </div>
                                        </div>
                                    </Link>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
