import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm } from '@inertiajs/react';
import { Plus, Trash2, School } from 'lucide-react';

export default function KelasPage({ kelas }) {
    const form = useForm({
        tingkat: 'X',
        jurusan: '',
        nama: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        form.post('/admin/kelas', {
            onSuccess: () => form.reset('jurusan', 'nama'),
        });
    };

    const handleDelete = (row) => {
        if (confirm(`Hapus kelas ${row.nama}?`)) {
            router.delete(`/admin/kelas/${row.id}`, { preserveScroll: true });
        }
    };

    return (
        <AuthenticatedLayout title="Master Kelas">
            <Head title="Master Kelas" />

            <div className="grid lg:grid-cols-3 gap-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit">
                    <h2 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                        <Plus className="h-4 w-4 text-indigo-600" />
                        Tambah Kelas Baru
                    </h2>
                    <form onSubmit={handleSubmit} className="space-y-3.5">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Tingkat</label>
                            <select
                                value={form.data.tingkat}
                                onChange={(e) => form.setData('tingkat', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            >
                                <option value="X">Kelas X</option>
                                <option value="XI">Kelas XI</option>
                                <option value="XII">Kelas XII</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Jurusan (Opsional)</label>
                            <input
                                type="text"
                                placeholder="Contoh: TJKT, RPL, AKL"
                                value={form.data.jurusan}
                                onChange={(e) => form.setData('jurusan', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Kelas</label>
                            <input
                                type="text"
                                placeholder="Contoh: XI TJKT 3"
                                value={form.data.nama}
                                onChange={(e) => form.setData('nama', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                required
                            />
                            {form.errors.nama && <p className="text-xs text-rose-600 mt-1">{form.errors.nama}</p>}
                        </div>
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="w-full rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white py-2 text-sm font-semibold cursor-pointer"
                        >
                            Simpan
                        </button>
                    </form>
                </div>

                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                            <tr>
                                <th className="px-5 py-3">Nama Kelas</th>
                                <th className="px-5 py-3">Tingkat</th>
                                <th className="px-5 py-3">Jurusan</th>
                                <th className="px-5 py-3">Riwayat Siswa</th>
                                <th className="px-5 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {kelas.map((k) => (
                                <tr key={k.id} className="hover:bg-slate-50/70">
                                    <td className="px-5 py-3 font-semibold text-slate-900">
                                        <div className="flex items-center gap-2">
                                            <School className="h-4 w-4 text-slate-400" />
                                            {k.nama}
                                        </div>
                                    </td>
                                    <td className="px-5 py-3">
                                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                                            {k.tingkat}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3 text-slate-600">{k.jurusan || '-'}</td>
                                    <td className="px-5 py-3 text-slate-600">{k.siswa_kelas_count}</td>
                                    <td className="px-5 py-3 text-right">
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(k)}
                                            className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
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
