import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { BmwBadge, StatusBadge, BMW_META } from '@/Components/BmwBadge';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Phone, MapPin, RefreshCw, AlertTriangle, MessageSquareText } from 'lucide-react';

export default function SiswaShow({ siswa, timeline }) {
    return (
        <AuthenticatedLayout title="Timeline Perkembangan Karir">
            <Head title={`Timeline ${siswa.nama}`} />

            <div className="space-y-6">
                <Link
                    href="/admin/siswa"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-600"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Kembali ke Data Siswa
                </Link>

                {/* Profile Header */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="h-14 w-14 rounded-2xl bg-indigo-600 text-white text-xl font-bold flex items-center justify-center">
                            {siswa.nama.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">{siswa.nama}</h2>
                            <div className="text-sm text-slate-500 mt-0.5">
                                NIS <span className="font-mono font-semibold text-slate-700">{siswa.nis}</span> · {siswa.jenis_kelamin === 'P' ? 'Perempuan' : 'Laki-laki'}
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-4 text-xs text-slate-600">
                        {siswa.no_hp && (
                            <div className="flex items-center gap-1.5">
                                <Phone className="h-4 w-4 text-slate-400" />
                                {siswa.no_hp}
                            </div>
                        )}
                        {siswa.alamat && (
                            <div className="flex items-center gap-1.5 max-w-xs">
                                <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                                <span className="truncate">{siswa.alamat}</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Timeline */}
                <div className="space-y-4">
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                        Riwayat Pilihan BMW per Tahun Ajaran
                    </h3>

                    {timeline.length === 0 ? (
                        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-400">
                            Belum ada riwayat penempatan kelas untuk siswa ini.
                        </div>
                    ) : (
                        <div className="relative pl-6 sm:pl-8 space-y-5 before:content-[''] before:absolute before:left-2.5 sm:before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                            {timeline.map((item) => (
                                <div key={item.siswa_kelas_id} className="relative">
                                    <span
                                        className={`absolute -left-[22px] sm:-left-[27px] top-5 h-3.5 w-3.5 rounded-full ring-4 ring-slate-50 ${
                                            item.is_aktif ? 'bg-indigo-600' : 'bg-slate-400'
                                        }`}
                                    />

                                    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div className="flex items-center gap-2.5">
                                                <span className="text-base font-bold text-slate-900">{item.kelas}</span>
                                                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                                                    TA {item.tahun_ajaran}
                                                </span>
                                                {item.is_aktif && (
                                                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                                                        Aktif
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <BmwBadge jenis={item.minat?.jenis_karir} />
                                                <StatusBadge status={item.minat?.status_validasi} />
                                            </div>
                                        </div>

                                        {item.berubah_dari && (
                                            <div className="inline-flex items-center gap-2 rounded-lg bg-indigo-50 border border-indigo-200 px-3 py-1.5 text-xs font-medium text-indigo-700">
                                                <RefreshCw className="h-3.5 w-3.5" />
                                                Berubah dari <strong>{BMW_META[item.berubah_dari]?.label}</strong> menjadi{' '}
                                                <strong>{BMW_META[item.minat?.jenis_karir]?.label}</strong>
                                            </div>
                                        )}

                                        {item.minat ? (
                                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                                                <div>
                                                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Tujuan Spesifik</div>
                                                    <div className="font-semibold text-slate-800 mt-0.5">{item.minat.ringkasan_tujuan}</div>
                                                </div>
                                                <div>
                                                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Cita-Cita</div>
                                                    <div className="text-slate-700 mt-0.5">{item.minat.cita_cita || '-'}</div>
                                                </div>
                                                <div>
                                                    <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Pilihan Orang Tua</div>
                                                    <div className="mt-0.5 flex items-center gap-1.5 text-slate-700">
                                                        <span>
                                                            {item.minat.pilihan_orang_tua
                                                                ? BMW_META[item.minat.pilihan_orang_tua]?.label
                                                                : '-'}
                                                        </span>
                                                        {item.minat.is_beda_orang_tua && (
                                                            <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.5 text-[11px] font-semibold text-amber-700">
                                                                <AlertTriangle className="h-3 w-3" /> Berbeda
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                                {item.minat.alasan_pilihan && (
                                                    <div className="sm:col-span-2 lg:col-span-3">
                                                        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Alasan Pilihan</div>
                                                        <div className="text-slate-700 mt-0.5">{item.minat.alasan_pilihan}</div>
                                                    </div>
                                                )}
                                                {item.minat.pelatihan_diikuti && (
                                                    <div className="sm:col-span-2 lg:col-span-3">
                                                        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Pelatihan / Sertifikasi</div>
                                                        <div className="text-slate-700 mt-0.5">{item.minat.pelatihan_diikuti}</div>
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="text-sm text-slate-400 italic">
                                                Siswa belum mengisi pilihan jenjang karir BMW pada tahun ajaran ini.
                                            </div>
                                        )}

                                        {item.minat?.catatan_bk && (
                                            <div className="rounded-xl bg-amber-50/70 border border-amber-200/80 p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
                                                <MessageSquareText className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                                                <div>
                                                    <div className="font-bold mb-0.5">Catatan Guru BK</div>
                                                    <div>{item.minat.catatan_bk}</div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
