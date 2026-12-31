import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { BmwBadge } from '@/Components/BmwBadge';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Plus, Search, ArrowUpRight, Trash2, Pencil, Eye, X, GraduationCap } from 'lucide-react';
import { useState } from 'react';

export default function SiswaIndex({ siswa, filters, options }) {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === 'admin';

    const [search, setSearch] = useState(filters.search || '');
    const [selectedIds, setSelectedIds] = useState([]);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [editRow, setEditRow] = useState(null);
    const [showPromoteModal, setShowPromoteModal] = useState(false);

    const createForm = useForm({
        nis: '',
        nama: '',
        jenis_kelamin: 'L',
        no_hp: '',
        alamat: '',
        tahun_ajaran_id: filters.tahun_ajaran_id || options.tahunAjaran[0]?.id || '',
        kelas_id: options.kelas[0]?.id || '',
    });

    const editForm = useForm({
        nis: '',
        nama: '',
        jenis_kelamin: 'L',
        no_hp: '',
        alamat: '',
        status: 'aktif',
    });

    const promoteForm = useForm({
        siswa_ids: [],
        tahun_ajaran_id: filters.tahun_ajaran_id || options.tahunAjaran[0]?.id || '',
        kelas_id: options.kelas[0]?.id || '',
    });

    const applyFilter = (overrides = {}) => {
        const params = {
            search: search || undefined,
            tahun_ajaran_id: filters.tahun_ajaran_id || undefined,
            kelas_id: filters.kelas_id || undefined,
            ...overrides,
        };
        Object.keys(params).forEach((k) => !params[k] && delete params[k]);
        router.get('/admin/siswa', params, { preserveState: true, preserveScroll: true });
    };

    const toggleAll = () => {
        if (selectedIds.length === siswa.data.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(siswa.data.map((s) => s.id));
        }
    };

    const toggleOne = (id) => {
        setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    };

    const submitCreate = (e) => {
        e.preventDefault();
        createForm.post('/admin/siswa', {
            onSuccess: () => {
                setShowCreateModal(false);
                createForm.reset('nis', 'nama', 'no_hp', 'alamat');
            },
        });
    };

    const openEdit = (row) => {
        setEditRow(row);
        editForm.setData({
            nis: row.nis,
            nama: row.nama,
            jenis_kelamin: row.jenis_kelamin || 'L',
            no_hp: row.no_hp || '',
            alamat: row.alamat || '',
            status: row.status,
        });
    };

    const submitEdit = (e) => {
        e.preventDefault();
        editForm.put(`/admin/siswa/${editRow.id}`, {
            onSuccess: () => setEditRow(null),
        });
    };

    const openPromote = () => {
        promoteForm.setData({
            siswa_ids: selectedIds,
            tahun_ajaran_id: filters.tahun_ajaran_id || options.tahunAjaran[0]?.id || '',
            kelas_id: options.kelas[0]?.id || '',
        });
        setShowPromoteModal(true);
    };

    const submitPromote = (e) => {
        e.preventDefault();
        promoteForm.post('/admin/siswa/promote', {
            onSuccess: () => {
                setShowPromoteModal(false);
                setSelectedIds([]);
            },
        });
    };

    const handleDelete = (row) => {
        if (confirm(`Hapus siswa ${row.nama} beserta seluruh riwayat karirnya?`)) {
            router.delete(`/admin/siswa/${row.id}`, { preserveScroll: true });
        }
    };

    return (
        <AuthenticatedLayout title="Data Siswa & Kenaikan Kelas">
            <Head title="Data Siswa" />

            <div className="space-y-5">
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center gap-3">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            applyFilter({ search });
                        }}
                        className="relative flex-1 min-w-[200px]"
                    >
                        <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama atau NIS..."
                            className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                        />
                    </form>

                    <select
                        value={filters.tahun_ajaran_id || ''}
                        onChange={(e) => applyFilter({ tahun_ajaran_id: e.target.value })}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none"
                    >
                        {options.tahunAjaran.map((ta) => (
                            <option key={ta.id} value={ta.id}>{ta.nama} {ta.is_aktif ? '(Aktif)' : ''}</option>
                        ))}
                    </select>

                    <select
                        value={filters.kelas_id || ''}
                        onChange={(e) => applyFilter({ kelas_id: e.target.value })}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none"
                    >
                        <option value="">Semua Kelas</option>
                        {options.kelas.map((k) => (
                            <option key={k.id} value={k.id}>{k.nama}</option>
                        ))}
                    </select>

                    {isAdmin && (
                        <div className="flex items-center gap-2 ml-auto">
                            {selectedIds.length > 0 && (
                                <button
                                    type="button"
                                    onClick={openPromote}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 text-sm font-semibold cursor-pointer"
                                >
                                    <ArrowUpRight className="h-4 w-4" />
                                    Naik Kelas ({selectedIds.length})
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => setShowCreateModal(true)}
                                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 text-sm font-semibold cursor-pointer"
                            >
                                <Plus className="h-4 w-4" />
                                Tambah Siswa
                            </button>
                        </div>
                    )}
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                <tr>
                                    {isAdmin && (
                                        <th className="px-4 py-3 w-10">
                                            <input
                                                type="checkbox"
                                                checked={siswa.data.length > 0 && selectedIds.length === siswa.data.length}
                                                onChange={toggleAll}
                                                className="rounded border-slate-300 text-indigo-600"
                                            />
                                        </th>
                                    )}
                                    <th className="px-4 py-3">NIS</th>
                                    <th className="px-4 py-3">Nama Siswa</th>
                                    <th className="px-4 py-3">Kelas</th>
                                    <th className="px-4 py-3">BMW Tahun Dipilih</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {siswa.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                                            Belum ada data siswa.
                                        </td>
                                    </tr>
                                ) : (
                                    siswa.data.map((row) => (
                                        <tr key={row.id} className="hover:bg-slate-50/70">
                                            {isAdmin && (
                                                <td className="px-4 py-3">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedIds.includes(row.id)}
                                                        onChange={() => toggleOne(row.id)}
                                                        className="rounded border-slate-300 text-indigo-600"
                                                    />
                                                </td>
                                            )}
                                            <td className="px-4 py-3 font-mono text-xs text-slate-600">{row.nis}</td>
                                            <td className="px-4 py-3 font-semibold text-slate-900">{row.nama}</td>
                                            <td className="px-4 py-3 text-slate-700">{row.kelas_aktif || <span className="text-slate-400">Belum ditempatkan</span>}</td>
                                            <td className="px-4 py-3"><BmwBadge jenis={row.jenis_karir} /></td>
                                            <td className="px-4 py-3">
                                                <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
                                                    row.status === 'aktif'
                                                        ? 'bg-emerald-50 text-emerald-700'
                                                        : 'bg-slate-100 text-slate-600'
                                                }`}>
                                                    {row.status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap">
                                                <div className="inline-flex items-center gap-1">
                                                    <Link
                                                        href={`/admin/siswa/${row.id}`}
                                                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                                                    >
                                                        <Eye className="h-3.5 w-3.5" />
                                                        Timeline
                                                    </Link>
                                                    {isAdmin && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={() => openEdit(row)}
                                                                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                                                                title="Edit"
                                                            >
                                                                <Pencil className="h-3.5 w-3.5" />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleDelete(row)}
                                                                className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                                                                title="Hapus"
                                                            >
                                                                <Trash2 className="h-3.5 w-3.5" />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {siswa.last_page > 1 && (
                        <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                            <span>Menampilkan {siswa.from}–{siswa.to} dari {siswa.total} siswa</span>
                            <div className="flex gap-1">
                                {siswa.links.map((link, i) => (
                                    <button
                                        key={i}
                                        disabled={!link.url}
                                        onClick={() => link.url && router.visit(link.url, { preserveState: true })}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                        className={`px-2.5 py-1 rounded border text-xs ${
                                            link.active
                                                ? 'bg-indigo-600 text-white border-indigo-600'
                                                : link.url
                                                    ? 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 cursor-pointer'
                                                    : 'bg-slate-50 text-slate-300 border-slate-100'
                                        }`}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Tambah Siswa */}
            {showCreateModal && (
                <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                            <h3 className="font-bold text-slate-900">Tambah Siswa Baru</h3>
                            <button onClick={() => setShowCreateModal(false)} className="p-1 text-slate-500 hover:bg-slate-100 rounded-lg">
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        <form onSubmit={submitCreate} className="p-5 space-y-3.5">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">NIS (sekaligus username login)</label>
                                <input
                                    type="text"
                                    value={createForm.data.nis}
                                    onChange={(e) => createForm.setData('nis', e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    required
                                />
                                {createForm.errors.nis && <p className="text-xs text-rose-600 mt-1">{createForm.errors.nis}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                                <input
                                    type="text"
                                    value={createForm.data.nama}
                                    onChange={(e) => createForm.setData('nama', e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Jenis Kelamin</label>
                                    <select
                                        value={createForm.data.jenis_kelamin}
                                        onChange={(e) => createForm.setData('jenis_kelamin', e.target.value)}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    >
                                        <option value="L">Laki-laki</option>
                                        <option value="P">Perempuan</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">No. HP</label>
                                    <input
                                        type="text"
                                        value={createForm.data.no_hp}
                                        onChange={(e) => createForm.setData('no_hp', e.target.value)}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Tahun Ajaran</label>
                                    <select
                                        value={createForm.data.tahun_ajaran_id}
                                        onChange={(e) => createForm.setData('tahun_ajaran_id', e.target.value)}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    >
                                        {options.tahunAjaran.map((ta) => (
                                            <option key={ta.id} value={ta.id}>{ta.nama}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Kelas Awal</label>
                                    <select
                                        value={createForm.data.kelas_id}
                                        onChange={(e) => createForm.setData('kelas_id', e.target.value)}
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                    >
                                        {options.kelas.map((k) => (
                                            <option key={k.id} value={k.id}>{k.nama}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Alamat</label>
                                <textarea
                                    rows={2}
                                    value={createForm.data.alamat}
                                    onChange={(e) => createForm.setData('alamat', e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                />
                            </div>
                            <p className="text-[11px] text-slate-500">Password awal akun siswa otomatis diset ke <strong>siswa123</strong>.</p>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setShowCreateModal(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm">Batal</button>
                                <button type="submit" disabled={createForm.processing} className="rounded-lg bg-indigo-600 text-white px-4 py-2 text-sm font-semibold">Simpan</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Edit Siswa */}
            {editRow && (
                <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                            <h3 className="font-bold text-slate-900">Edit Data Siswa</h3>
                            <button onClick={() => setEditRow(null)} className="p-1 text-slate-500 hover:bg-slate-100 rounded-lg">
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        <form onSubmit={submitEdit} className="p-5 space-y-3.5">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">NIS</label>
                                <input type="text" value={editForm.data.nis} onChange={(e) => editForm.setData('nis', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                                <input type="text" value={editForm.data.nama} onChange={(e) => editForm.setData('nama', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" required />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">No. HP</label>
                                    <input type="text" value={editForm.data.no_hp} onChange={(e) => editForm.setData('no_hp', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Status Siswa</label>
                                    <select value={editForm.data.status} onChange={(e) => editForm.setData('status', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                                        <option value="aktif">Aktif</option>
                                        <option value="lulus">Lulus</option>
                                        <option value="pindah">Pindah</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Alamat</label>
                                <textarea rows={2} value={editForm.data.alamat} onChange={(e) => editForm.setData('alamat', e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setEditRow(null)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm">Batal</button>
                                <button type="submit" disabled={editForm.processing} className="rounded-lg bg-indigo-600 text-white px-4 py-2 text-sm font-semibold">Simpan</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Kenaikan Kelas Massal */}
            {showPromoteModal && (
                <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <GraduationCap className="h-5 w-5 text-emerald-600" />
                                <h3 className="font-bold text-slate-900">Kenaikan Kelas Massal</h3>
                            </div>
                            <button onClick={() => setShowPromoteModal(false)} className="p-1 text-slate-500 hover:bg-slate-100 rounded-lg">
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                        <form onSubmit={submitPromote} className="p-5 space-y-4">
                            <p className="text-xs text-slate-600 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                                <strong>{selectedIds.length} siswa</strong> akan ditempatkan ke tahun ajaran & kelas tujuan. Riwayat BMW pada tahun ajaran sebelumnya <strong>tetap tersimpan utuh</strong>.
                            </p>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Tahun Ajaran Tujuan</label>
                                <select
                                    value={promoteForm.data.tahun_ajaran_id}
                                    onChange={(e) => promoteForm.setData('tahun_ajaran_id', e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                >
                                    {options.tahunAjaran.map((ta) => (
                                        <option key={ta.id} value={ta.id}>{ta.nama} {ta.is_aktif ? '(Aktif)' : ''}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Kelas Tujuan</label>
                                <select
                                    value={promoteForm.data.kelas_id}
                                    onChange={(e) => promoteForm.setData('kelas_id', e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                                >
                                    {options.kelas.map((k) => (
                                        <option key={k.id} value={k.id}>{k.nama}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button type="button" onClick={() => setShowPromoteModal(false)} className="rounded-lg border border-slate-200 px-4 py-2 text-sm">Batal</button>
                                <button type="submit" disabled={promoteForm.processing} className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-sm font-semibold">
                                    Proses Kenaikan Kelas
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
