import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { BmwBadge, StatusBadge, BMW_META } from '@/Components/BmwBadge';
import { Head, useForm } from '@inertiajs/react';
import {
    Briefcase,
    GraduationCap,
    Store,
    HelpCircle,
    MessageSquareText,
    Save,
    History,
} from 'lucide-react';

const BMW_CHOICES = [
    { value: 'bekerja', label: 'Bekerja', desc: 'Langsung masuk dunia kerja / industri', icon: Briefcase, activeCls: 'border-sky-500 bg-sky-50 text-sky-900 ring-2 ring-sky-500/20' },
    { value: 'melanjutkan', label: 'Melanjutkan', desc: 'Kuliah di perguruan tinggi / politeknik', icon: GraduationCap, activeCls: 'border-indigo-500 bg-indigo-50 text-indigo-900 ring-2 ring-indigo-500/20' },
    { value: 'wirausaha', label: 'Wirausaha', desc: 'Membangun usaha / bisnis mandiri', icon: Store, activeCls: 'border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20' },
    { value: 'belum_menentukan', label: 'Belum Menentukan', desc: 'Masih mempertimbangkan pilihan', icon: HelpCircle, activeCls: 'border-amber-500 bg-amber-50 text-amber-900 ring-2 ring-amber-500/20' },
];

export default function SiswaDashboard({ siswa, kelasAktif, minatAktif, timeline }) {
    const form = useForm({
        jenis_karir: minatAktif?.jenis_karir || 'melanjutkan',
        pilihan_orang_tua: minatAktif?.pilihan_orang_tua || '',
        cita_cita: minatAktif?.cita_cita || '',
        kampus: minatAktif?.kampus || '',
        jurusan_kuliah: minatAktif?.jurusan_kuliah || '',
        perusahaan: minatAktif?.perusahaan || '',
        posisi: minatAktif?.posisi || '',
        bidang_usaha: minatAktif?.bidang_usaha || '',
        alasan_pilihan: minatAktif?.alasan_pilihan || '',
        pelatihan_diikuti: minatAktif?.pelatihan_diikuti || '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        form.post('/siswa/minat-karir', { preserveScroll: true });
    };

    return (
        <AuthenticatedLayout title="Jenjang Karir Saya (BMW)">
            <Head title="Jenjang Karir Saya" />

            <div className="space-y-6">
                {/* Welcome Banner */}
                <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
                    <div>
                        <div className="text-xs font-medium text-indigo-300 uppercase tracking-wider">Halo, Siswa</div>
                        <h2 className="text-2xl font-bold mt-0.5">{siswa.nama}</h2>
                        <div className="text-sm text-slate-300 mt-1">
                            NIS {siswa.nis} · {kelasAktif ? `${kelasAktif.kelas} (TA ${kelasAktif.tahun_ajaran})` : 'Belum ditempatkan di kelas aktif'}
                        </div>
                    </div>
                    {minatAktif && (
                        <div className="bg-white/10 backdrop-blur border border-white/15 rounded-xl px-4 py-3 text-right space-y-1">
                            <div className="text-[11px] text-slate-300">Status Pengisian Tahun Ini</div>
                            <StatusBadge status={minatAktif.status_validasi} />
                        </div>
                    )}
                </div>

                {minatAktif?.catatan_bk && (
                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
                        <MessageSquareText className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                        <div className="text-sm text-amber-900">
                            <div className="font-bold">Catatan dari Guru BK</div>
                            <p className="mt-0.5 text-amber-800">{minatAktif.catatan_bk}</p>
                        </div>
                    </div>
                )}

                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Form BMW */}
                    <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                        <div className="mb-5">
                            <h3 className="text-base font-bold text-slate-900">Form Pilihan Karir BMW</h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                                {kelasAktif
                                    ? `Isi rencana karirmu untuk kelas ${kelasAktif.kelas} tahun ajaran ${kelasAktif.tahun_ajaran}.`
                                    : 'Anda belum terdaftar di kelas tahun ajaran aktif.'}
                            </p>
                        </div>

                        {kelasAktif ? (
                            <form onSubmit={handleSubmit} className="space-y-5">
                                {/* BMW Selector Cards */}
                                <div>
                                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                                        Pilih Rencana Setelah Lulus SMK *
                                    </label>
                                    <div className="grid sm:grid-cols-2 gap-3">
                                        {BMW_CHOICES.map((opt) => {
                                            const Icon = opt.icon;
                                            const selected = form.data.jenis_karir === opt.value;
                                            return (
                                                <button
                                                    key={opt.value}
                                                    type="button"
                                                    onClick={() => form.setData('jenis_karir', opt.value)}
                                                    className={`text-left rounded-xl border p-3.5 transition cursor-pointer flex items-start gap-3 ${
                                                        selected
                                                            ? opt.activeCls
                                                            : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                                                    }`}
                                                >
                                                    <Icon className="h-5 w-5 mt-0.5 shrink-0" />
                                                    <div>
                                                        <div className="text-sm font-bold">{opt.label}</div>
                                                        <div className="text-xs opacity-75">{opt.desc}</div>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Dynamic fields per BMW */}
                                {form.data.jenis_karir === 'melanjutkan' && (
                                    <div className="grid sm:grid-cols-2 gap-4 rounded-xl bg-indigo-50/50 border border-indigo-100 p-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-700 mb-1">Kampus Tujuan</label>
                                            <input
                                                type="text"
                                                value={form.data.kampus}
                                                onChange={(e) => form.setData('kampus', e.target.value)}
                                                placeholder="Contoh: Universitas Negeri Malang"
                                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-700 mb-1">Jurusan Kuliah</label>
                                            <input
                                                type="text"
                                                value={form.data.jurusan_kuliah}
                                                onChange={(e) => form.setData('jurusan_kuliah', e.target.value)}
                                                placeholder="Contoh: Teknik Informatika"
                                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                                            />
                                        </div>
                                    </div>
                                )}

                                {form.data.jenis_karir === 'bekerja' && (
                                    <div className="grid sm:grid-cols-2 gap-4 rounded-xl bg-sky-50/50 border border-sky-100 p-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-700 mb-1">Perusahaan / Instansi Tujuan</label>
                                            <input
                                                type="text"
                                                value={form.data.perusahaan}
                                                onChange={(e) => form.setData('perusahaan', e.target.value)}
                                                placeholder="Contoh: PT Telkom Indonesia"
                                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-700 mb-1">Posisi / Bidang Kerja</label>
                                            <input
                                                type="text"
                                                value={form.data.posisi}
                                                onChange={(e) => form.setData('posisi', e.target.value)}
                                                placeholder="Contoh: Network Engineer"
                                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-sky-500"
                                            />
                                        </div>
                                    </div>
                                )}

                                {form.data.jenis_karir === 'wirausaha' && (
                                    <div className="rounded-xl bg-emerald-50/50 border border-emerald-100 p-4">
                                        <label className="block text-xs font-semibold text-slate-700 mb-1">Bidang / Rencana Usaha</label>
                                        <input
                                            type="text"
                                            value={form.data.bidang_usaha}
                                            onChange={(e) => form.setData('bidang_usaha', e.target.value)}
                                            placeholder="Contoh: Jasa Desain Grafis & Percetakan Online"
                                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
                                        />
                                    </div>
                                )}

                                <div className="grid sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1">Cita-Cita</label>
                                        <input
                                            type="text"
                                            value={form.data.cita_cita}
                                            onChange={(e) => form.setData('cita_cita', e.target.value)}
                                            placeholder="Contoh: Konsultan IT"
                                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-700 mb-1">Pilihan Karir Menurut Orang Tua</label>
                                        <select
                                            value={form.data.pilihan_orang_tua}
                                            onChange={(e) => form.setData('pilihan_orang_tua', e.target.value)}
                                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                                        >
                                            <option value="">-- Belum diisi --</option>
                                            <option value="bekerja">Bekerja</option>
                                            <option value="melanjutkan">Melanjutkan</option>
                                            <option value="wirausaha">Wirausaha</option>
                                            <option value="belum_menentukan">Belum Menentukan</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Alasan Memilih Jalur Tersebut</label>
                                    <textarea
                                        rows={3}
                                        value={form.data.alasan_pilihan}
                                        onChange={(e) => form.setData('alasan_pilihan', e.target.value)}
                                        placeholder="Jelaskan alasanmu secara singkat..."
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Pelatihan / Sertifikasi yang Sedang Diikuti (Opsional)</label>
                                    <input
                                        type="text"
                                        value={form.data.pelatihan_diikuti}
                                        onChange={(e) => form.setData('pelatihan_diikuti', e.target.value)}
                                        placeholder="Contoh: Kursus Bahasa Inggris, MTCNA MikroTik"
                                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500"
                                    />
                                </div>

                                <div className="pt-2 flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={form.processing}
                                        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white px-5 py-2.5 text-sm font-semibold cursor-pointer transition"
                                    >
                                        <Save className="h-4 w-4" />
                                        {form.processing ? 'Menyimpan...' : 'Simpan Pilihan BMW'}
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="text-sm text-slate-500 py-8 text-center">
                                Silakan hubungi Admin / Guru BK untuk penempatan kelas tahun ajaran aktif.
                            </div>
                        )}
                    </div>

                    {/* Timeline Riwayat */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs h-fit space-y-4">
                        <div className="flex items-center gap-2">
                            <History className="h-4 w-4 text-indigo-600" />
                            <h3 className="text-sm font-bold text-slate-900">Riwayat Perjalanan Karir</h3>
                        </div>

                        {timeline.length === 0 ? (
                            <p className="text-xs text-slate-400">Belum ada riwayat tersimpan.</p>
                        ) : (
                            <div className="relative pl-5 space-y-4 before:content-[''] before:absolute before:left-1.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                                {timeline.map((item) => (
                                    <div key={item.siswa_kelas_id} className="relative">
                                        <span
                                            className={`absolute -left-[18px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-white ${
                                                item.is_aktif ? 'bg-indigo-600' : 'bg-slate-400'
                                            }`}
                                        />
                                        <div className="space-y-1">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="text-xs font-bold text-slate-900">{item.kelas}</span>
                                                <span className="text-[11px] text-slate-500">{item.tahun_ajaran}</span>
                                            </div>
                                            <div>
                                                <BmwBadge jenis={item.minat?.jenis_karir} />
                                            </div>
                                            {item.minat && (
                                                <div className="text-xs text-slate-600 leading-snug">
                                                    {item.minat.ringkasan_tujuan}
                                                </div>
                                            )}
                                            {item.minat?.pilihan_orang_tua && (
                                                <div className="text-[11px] text-slate-400">
                                                    Ortu: {BMW_META[item.minat.pilihan_orang_tua]?.label}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
