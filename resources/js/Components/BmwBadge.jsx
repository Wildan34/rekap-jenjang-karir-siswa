import { Briefcase, GraduationCap, Store, HelpCircle, CheckCircle2, Clock, FileText } from 'lucide-react';

export const BMW_META = {
    bekerja: {
        label: 'Bekerja',
        badge: 'bg-sky-50 text-sky-700 ring-sky-200',
        dot: 'bg-sky-500',
        color: '#0284c7',
        icon: Briefcase,
    },
    melanjutkan: {
        label: 'Melanjutkan',
        badge: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
        dot: 'bg-indigo-500',
        color: '#4f46e5',
        icon: GraduationCap,
    },
    wirausaha: {
        label: 'Wirausaha',
        badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
        dot: 'bg-emerald-500',
        color: '#059669',
        icon: Store,
    },
    belum_menentukan: {
        label: 'Belum Menentukan',
        badge: 'bg-amber-50 text-amber-700 ring-amber-200',
        dot: 'bg-amber-500',
        color: '#d97706',
        icon: HelpCircle,
    },
    belum_mengisi: {
        label: 'Belum Mengisi',
        badge: 'bg-slate-100 text-slate-600 ring-slate-200',
        dot: 'bg-slate-400',
        color: '#94a3b8',
        icon: HelpCircle,
    },
};

export function BmwBadge({ jenis, className = '' }) {
    const key = jenis || 'belum_mengisi';
    const meta = BMW_META[key] || BMW_META.belum_mengisi;
    const Icon = meta.icon;

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${meta.badge} ${className}`}
        >
            <Icon className="h-3.5 w-3.5" />
            {meta.label}
        </span>
    );
}

export function StatusBadge({ status }) {
    if (!status) {
        return <span className="text-xs text-slate-400">-</span>;
    }

    const styles = {
        divalidasi: { label: 'Divalidasi', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200', icon: CheckCircle2 },
        terkirim: { label: 'Terkirim', cls: 'bg-blue-50 text-blue-700 ring-blue-200', icon: Clock },
        draft: { label: 'Draft', cls: 'bg-slate-100 text-slate-600 ring-slate-200', icon: FileText },
    };

    const meta = styles[status] || styles.draft;
    const Icon = meta.icon;

    return (
        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${meta.cls}`}>
            <Icon className="h-3 w-3" />
            {meta.label}
        </span>
    );
}
