import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { BmwBadge, StatusBadge, BMW_META } from '@/Components/BmwBadge';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { Download, Search, MessageSquareText, Eye, X, AlertTriangle } from 'lucide-react';
import { useState } from 'react';

export default function RekapBmwIndex({ records, filters, options }) {
    const [search, setSearch] = useState(filters.search || '');
    const [modalRow, setModalRow] = useState(null);

    const { data, setData, put, processing, reset } = useForm({
        status_validasi: 'divalidasi',
        catatan_bk: '',
    });

    const applyFilter = (overrides = {}) => {
        const params = {
            tahun_ajaran_id: filters.tahun_ajaran_id || undefined,
            tingkat: filters.tingkat || undefined,
            kelas_id: filters.kelas_id || undefined,
            jenis_karir: filters.jenis_karir || undefined,
            status_validasi: filters.status_validasi || undefined,
            beda_ortu: filters.beda_ortu ? 1 : undefined,
            search: search || undefined,
            ...overrides,
        };
        Object.keys(params).forEach((k) => {
            if (params[k] === '' || params[k] === null || params[k] === false) {
                delete params[k];
            }
        });
        router.get('/admin/rekap-bmw', params, { preserveState: true, preserveScroll: true });
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        applyFilter({ search });
    };

    const exportUrl = () => {
        const qs = new URLSearchParams();
        if (filters.tahun_ajaran_id) qs.set('tahun_ajaran_id', filters.tahun_ajaran_id);
        if (filters.tingkat) qs.set('tingkat', filters.tingkat);
        if (filters.kelas_id) qs.set('kelas_id', filters.kelas_id);
        if (filters.jenis_karir) qs.set('jenis_karir', filters.jenis_karir);
        return `/admin/rekap-bmw/export?${qs.toString()}`;
    };

    const openValidasiModal = (row) => {
        setModalRow(row);
        setData({
            status_validasi: row.minat?.status_validasi || 'divalidasi',
            catatan_bk: row.minat?.catatan_bk || '',
        });
    };

    const submitValidasi = (e) => {
        e.preventDefault();
        put(`/admin/rekap-bmw/${modalRow.siswa_kelas_id}/validasi`, {
            preserveScroll: true,
            onSuccess: () => {
                setModalRow(null);
                reset();
            },
        });
    };

    const filteredKelas = filters.tingkat
        ? options.kelas.filter((k) => k.tingkat === filters.tingkat)
        : options.kelas;

    return (
        <AuthenticatedLayout title="Rekap Karir BMW">
            <Head title="Rekap Karir BMW" />

            <div className="space-y-5">
                {/* Filters */}
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                        <form onSubmit={handleSearchSubmit} className="relative flex-1 min-w-[220px]">
                            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama atau NIS siswa..."
                                className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
                            />
                        </form>

                        <a
                            href={exportUrl()}
                            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 text-sm font-semibold transition"
                        >
                            <Download className="h-4 w-4" />
                            Export CSV
                        </a>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <select
                            value={filters.tahun_ajaran_id || ''}
                            onChange={(e) => applyFilter({ tahun_ajaran_id: e.target.value })}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium outline-none"
                        >
                            {options.tahunAjaran.map((ta) => (
                                <option key={ta.id} value={ta.id}>{ta.nama} {ta.is_aktif ? '(Aktif)' : ''}</option>
                            ))}
                        </select>

                        <select
                            value={filters.tingkat || ''}
                            onChange={(e) => applyFilter({ tingkat: e.target.value, kelas_id: '' })}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium outline-none"
                        >
                            <option value="">Semua Tingkat</option>
                            <option value="X">Kelas X</option>
                            <option value="XI">Kelas XI</option>
                            <option value="XII">Kelas XII</option>
                        </select>

                        <select
                            value={filters.kelas_id || ''}
                            onChange={(e) => applyFilter({ kelas_id: e.target.value })}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium outline-none"
                        >
                            <option value="">Semua Kelas</option>
                            {filteredKelas.map((k) => (
                                <option key={k.id} value={k.id}>{k.nama}</option>
                            ))}
                        </select>

                        <select
                            value={filters.jenis_karir || ''}
                            onChange={(e) => applyFilter({ jenis_karir: e.target.value })}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium outline-none"
                        >
                            <option value="">Semua Kategori BMW</option>
                            <option value="bekerja">Bekerja</option>
                            <option value="melanjutkan">Melanjutkan</option>
                            <option value="wirausaha">Wirausaha</option>
                            <option value="belum_menentukan">Belum Menentukan</option>
                            <option value="belum_mengisi">Belum Mengisi</option>
                        </select>

                        <select
                            value={filters.status_validasi || ''}
                            onChange={(e) => applyFilter({ status_validasi: e.target.value })}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium outline-none"
                        >
                            <option value="">Semua Status</option>
                            <option value="terkirim">Terkirim</option>
                            <option value="divalidasi">Divalidasi</option>
                            <option value="draft">Draft</option>
                        </select>

                        <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={!!filters.beda_ortu}
                                onChange={(e) => applyFilter({ beda_ortu: e.target.checked ? 1 : '' })}
                                className="rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                            />
                            Beda dgn Ortu
                        </label>
                    </div>
                </div>

                {/* Table */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-4 py-3">Siswa</th>
                                    <th className="px-4 py-3">Kelas</th>
                                    <th className="px-4 py-3">Pilihan BMW</th>
                                    <th className="px-4 py-3">Detail Tujuan</th>
                                    <th className="px-4 py-3">Orang Tua</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {records.data.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-10 text-center text-sm text-slate-400">
                                            Tidak ada data yang cocok dengan filter.
                                        </td>
                                    </tr>
                                ) : (
                                    records.data.map((row) => (
                                        <tr key={row.siswa_kelas_id} className="hover:bg-slate-50/70">
                                            <td className="px-4 py-3">
                                                <div className="font-semibold text-slate-900">{row.nama}</div>
                                                <div className="text-xs text-slate-500">NIS {row.nis}</div>
                                            </td>
                                            <td className="px-4 py-3 text-slate-700 font-medium whitespace-nowrap">
                                                {row.kelas}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <BmwBadge jenis={row.minat?.jenis_karir} />
                                            </td>
                                            <td className="px-4 py-3 max-w-[260px]">
                                                <div className="text-slate-700 truncate">
                                                    {row.minat?.ringkasan_tujuan || <span className="text-slate-400">-</span>}
                                                </div>
                                                {row.minat?.cita_cita && (
                                                    <div className="text-xs text-slate-500 truncate">Cita-cita: {row.minat.cita_cita}</div>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                {row.minat?.pilihan_orang_tua ? (
                                                    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                                                        {BMW_META[row.minat.pilihan_orang_tua]?.label}
                                                        {row.minat.is_beda_orang_tua && (
                                                            <AlertTriangle className="h-3.5 w-3.5 text-amber-500" title="Berbeda dengan pilihan siswa" />
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-slate-400">-</span>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <StatusBadge status={row.minat?.status_validasi} />
                                            </td>
                                            <td className="px-4 py-3 text-right whitespace-nowrap">
                                                <div className="inline-flex items-center gap-1.5">
                                                    <Link
                                                        href={`/admin/siswa/${row.siswa_id}`}
                                                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                                                        title="Lihat Timeline Perkembangan"
                                                    >
                                                        <Eye className="h-3.5 w-3.5" />
                                                        Timeline
                                                    </Link>
                                                    {row.minat && (
                                                        <button
                                                            type="button"
                                                            onClick={() => openValidasiModal(row)}
                                                            className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 px-2.5 py-1.5 text-xs font-medium cursor-pointer"
                                                        >
                                                            <MessageSquareText className="h-3.5 w-3.5" />
                                                            BK
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {records.last_page > 1 && (
                        <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                            <span>
                                Menampilkan {records.from}–{records.to} dari {records.total} data
                            </span>
                            <div className="flex items-center gap-1">
                                {records.links.map((link, idx) => (
                                    <button
                                        key={idx}
                                        disabled={!link.url}
                                        onClick={() => link.url && router.visit(link.url, { preserveState: true })}
                                        dangerouslySetInnerHTML={{ __html: link.label }}
                                        className={`px-2.5 py-1 rounded-md border text-xs ${
                                            link.active
                                                ? 'bg-indigo-600 text-white border-indigo-600'
                                                : link.url
                                                    ? 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 cursor-pointer'
                                                    : 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed'
                                        }`}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Validasi BK */}
            {modalRow && (
                <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden">
                        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-bold text-slate-900">Validasi & Catatan Guru BK</h3>
                                <p className="text-xs text-slate-500">{modalRow.nama} · {modalRow.kelas} ({modalRow.tahun_ajaran})</p>
                            </div>
                            <button type="button" onClick={() => setModalRow(null)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500">
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        <form onSubmit={submitValidasi} className="p-5 space-y-4">
                            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs space-y-1.5">
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-500">Pilihan Siswa</span>
                                    <BmwBadge jenis={modalRow.minat.jenis_karir} />
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-slate-500">Detail Tujuan</span>
                                    <span className="font-semibold text-slate-800 text-right">{modalRow.minat.ringkasan_tujuan}</span>
                                </div>
                                {modalRow.minat.alasan_pilihan && (
                                    <div className="pt-1.5 border-t border-slate-200 text-slate-600">
                                        <span className="font-semibold text-slate-700">Alasan:</span> {modalRow.minat.alasan_pilihan}
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Status Validasi</label>
                                <select
                                    value={data.status_validasi}
                                    onChange={(e) => setData('status_validasi', e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
                                >
                                    <option value="terkirim">Terkirim (Menunggu Review)</option>
                                    <option value="divalidasi">Divalidasi Guru BK</option>
                                    <option value="draft">Kembalikan ke Draft</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Catatan Konseling BK</label>
                                <textarea
                                    rows={4}
                                    value={data.catatan_bk}
                                    onChange={(e) => setData('catatan_bk', e.target.value)}
                                    placeholder="Tulis saran, tindak lanjut, atau catatan hasil konseling..."
                                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setModalRow(null)}
                                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-4 py-2 text-sm font-semibold cursor-pointer"
                                >
                                    {processing ? 'Menyimpan...' : 'Simpan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
