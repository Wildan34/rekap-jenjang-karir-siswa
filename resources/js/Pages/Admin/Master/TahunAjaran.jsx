import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm } from '@inertiajs/react';
import { Plus, CheckCircle2, Trash2, CalendarDays } from 'lucide-react';

export default function TahunAjaranPage({ tahunAjaran }) {
    const form = useForm({
        nama: '',
        tanggal_mulai: '',
        tanggal_selesai: '',
        is_aktif: false,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        form.post('/admin/tahun-ajaran', {
            onSuccess: () => form.reset(),
        });
    };

    const setAktif = (id) => {
        router.put(`/admin/tahun-ajaran/${id}/aktif`, {}, { preserveScroll: true });
    };

    const handleDelete = (row) => {
        if (confirm(`Hapus tahun ajaran ${row.nama}?`)) {
            router.delete(`/admin/tahun-ajaran/${row.id}`, { preserveScroll: true });
        }
    };

    return (
        <AuthenticatedLayout title="Master Tahun Ajaran">
            <Head title="Tahun Ajaran" />

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Create Form */}
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit">
                    <h2 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                        <Plus className="h-4 w-4 text-indigo-600" />
                        Tambah Tahun Ajaran
                    </h2>
                    <form onSubmit={handleSubmit} className="space-y-3.5">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Tahun Ajaran</label>
                            <input
                                type="text"
                                placeholder="Contoh: 2025/2026"
                                value={form.data.nama}
                                onChange={(e) => form.setData('nama', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                                required
                            />
                            {form.errors.nama && <p className="text-xs text-rose-600 mt-1">{form.errors.nama}</p>}
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Mulai (Opsional)</label>
                            <input
                                type="date"
                                value={form.data.tanggal_mulai}
                                onChange={(e) => form.setData('tanggal_mulai', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Selesai (Opsional)</label>
                            <input
                                type="date"
                                value={form.data.tanggal_selesai}
                                onChange={(e) => form.setData('tanggal_selesai', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                        </div>
                        <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer pt-1">
                            <input
                                type="checkbox"
                                checked={form.data.is_aktif}
                                onChange={(e) => form.setData('is_aktif', e.target.checked)}
                                className="rounded border-slate-300 text-indigo-600"
                            />
                            Langsung jadikan tahun ajaran aktif
                        </label>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="w-full rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white py-2 text-sm font-semibold cursor-pointer"
                        >
                            Simpan
                        </button>
                    </form>
                </div>

                {/* List */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                            <tr>
                                <th className="px-5 py-3">Tahun Ajaran</th>
                                <th className="px-5 py-3">Jumlah Penempatan</th>
                                <th className="px-5 py-3">Status</th>
                                <th className="px-5 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {tahunAjaran.map((ta) => (
                                <tr key={ta.id} className="hover:bg-slate-50/70">
                                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                                        <div className="flex items-center gap-2">
                                            <CalendarDays className="h-4 w-4 text-slate-400" />
                                            {ta.nama}
                                        </div>
                                    </td>
                                    <td className="px-5 py-3.5 text-slate-600">{ta.siswa_kelas_count} siswa</td>
                                    <td className="px-5 py-3.5">
                                        {ta.is_aktif ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                                                <CheckCircle2 className="h-3.5 w-3.5" /> Aktif
                                            </span>
                                        ) : (
                                            <span className="text-xs text-slate-400">Arsip</span>
                                        )}
                                    </td>
                                    <td className="px-5 py-3.5 text-right space-x-2">
                                        {!ta.is_aktif && (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => setAktif(ta.id)}
                                                    className="rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                                                >
                                                    Aktifkan
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(ta)}
                                                    className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer align-middle"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
