import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import {
    ClipboardList,
    Search,
    Eye,
    Clock,
    CheckCircle2,
    XCircle,
    RotateCcw,
} from 'lucide-react';

interface FormItem {
    id: number;
    title: string;
}

interface Submission {
    id: number;
    form: FormItem;
    user: {
        id: number;
        name: string;
    } | null;
    submitter_name: string | null;
    submitter_email: string | null;
    status: string;
    created_at: string;
}

interface PaginatedData {
    data: Submission[];
    current_page: number;
    last_page: number;
    total: number;
    links: {
        url: string | null;
        label: string;
        active: boolean;
    }[];
}

interface Props {
    submissions: PaginatedData;
    forms: FormItem[];
    filters: {
        search: string | null;
        status: string | null;
        form_id: string | null;
    };
}

const statusOptions = [
    { value: '', label: 'Semua Status' },
    { value: 'pending', label: 'Pending' },
    { value: 'reviewing', label: 'Reviewing' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
];

const statusStyle: Record<string, string> = {
    pending: 'bg-amber-100 text-amber-700',
    reviewing: 'bg-blue-100 text-blue-700',
    approved: 'bg-emerald-100 text-emerald-700',
    rejected: 'bg-red-100 text-red-700',
};

const statusLabel: Record<string, string> = {
    pending: 'Pending',
    reviewing: 'Reviewing',
    approved: 'Approved',
    rejected: 'Rejected',
};

export default function SubmissionIndex({
    submissions,
    forms,
    filters,
}: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? '');
    const [formId, setFormId] = useState(filters.form_id ?? '');

    const applyFilters = () => {
        router.get(
            '/admin/form-submissions',
            {
                search: search || undefined,
                status: status || undefined,
                form_id: formId || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const resetFilters = () => {
        setSearch('');
        setStatus('');
        setFormId('');

        router.get('/admin/form-submissions');
    };

    const formatDate = (date: string) =>
        new Date(date).toLocaleString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });

    return (
        <>
            <Head title="Form Submissions" />

            <div className="space-y-6">
                <div>
                    <p className="text-sm font-medium text-sky-600">
                        Form Management
                    </p>
                    <h1 className="mt-1 text-2xl font-bold text-slate-800">
                        Form Submissions
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Kelola dan tinjau semua pengajuan yang masuk melalui
                        Form Center Murphy.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-sky-100 p-3 text-sky-600">
                                <ClipboardList size={21} />
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">
                                    Total Submission
                                </p>
                                <p className="text-2xl font-bold text-slate-800">
                                    {submissions.total}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-amber-100 p-3 text-amber-600">
                                <Clock size={21} />
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">
                                    Pending di halaman ini
                                </p>
                                <p className="text-2xl font-bold text-slate-800">
                                    {
                                        submissions.data.filter(
                                            (item) => item.status === 'pending',
                                        ).length
                                    }
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-emerald-100 p-3 text-emerald-600">
                                <CheckCircle2 size={21} />
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">
                                    Total Data
                                </p>
                                <p className="text-2xl font-bold text-slate-800">
                                    {submissions.total}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
                        <div className="relative md:col-span-2">
                            <Search
                                size={18}
                                className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                            />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) =>
                                    e.key === 'Enter' && applyFilters()
                                }
                                placeholder="Cari nama atau judul form..."
                                className="w-full rounded-xl border border-slate-200 py-3 pr-4 pl-10 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                            />
                        </div>

                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-sky-400"
                        >
                            {statusOptions.map((option) => (
                                <option
                                    key={option.value}
                                    value={option.value}
                                >
                                    {option.label}
                                </option>
                            ))}
                        </select>

                        <select
                            value={formId}
                            onChange={(e) => setFormId(e.target.value)}
                            className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-sky-400"
                        >
                            <option value="">Semua Form</option>
                            {forms.map((form) => (
                                <option key={form.id} value={form.id}>
                                    {form.title}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="mt-3 flex flex-wrap justify-end gap-2">
                        <button
                            onClick={resetFilters}
                            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                        >
                            <RotateCcw size={15} />
                            Reset
                        </button>
                        <button
                            onClick={applyFilters}
                            className="rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-700"
                        >
                            Terapkan Filter
                        </button>
                    </div>
                </div>

                <div className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm">
                    <div className="border-b border-slate-100 px-5 py-4">
                        <h2 className="font-bold text-slate-800">
                            Daftar Pengajuan
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                            {submissions.total} pengajuan ditemukan
                        </p>
                    </div>

                    {submissions.data.length === 0 ? (
                        <div className="px-5 py-16 text-center">
                            <ClipboardList
                                size={40}
                                className="mx-auto text-slate-300"
                            />
                            <p className="mt-3 font-semibold text-slate-700">
                                Belum ada submission
                            </p>
                            <p className="mt-1 text-sm text-slate-400">
                                Pengajuan yang dikirim melalui Form Center akan
                                muncul di sini.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-xs text-slate-500">
                                    <tr>
                                        <th className="px-5 py-4">Pengaju</th>
                                        <th className="px-5 py-4">Nama Form</th>
                                        <th className="px-5 py-4">Tanggal</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4 text-right">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {submissions.data.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="hover:bg-sky-50/50"
                                        >
                                            <td className="px-5 py-4">
                                                <p className="font-semibold text-slate-800">
                                                    {item.submitter_name ||
                                                        item.user?.name ||
                                                        'Pengguna'}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-400">
                                                    {item.submitter_email ||
                                                        'Email tidak tersedia'}
                                                </p>
                                            </td>
                                            <td className="px-5 py-4 font-medium text-slate-700">
                                                {item.form?.title || '-'}
                                            </td>
                                            <td className="px-5 py-4 whitespace-nowrap text-slate-500">
                                                {formatDate(item.created_at)}
                                            </td>
                                            <td className="px-5 py-4">
                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                        statusStyle[
                                                            item.status
                                                        ] ||
                                                        'bg-slate-100 text-slate-600'
                                                    }`}
                                                >
                                                    {statusLabel[item.status] ||
                                                        item.status}
                                                </span>
                                            </td>
                                            <td className="px-5 py-4 text-right">
                                                <Link
                                                    href={`/admin/form-submissions/${item.id}`}
                                                    className="inline-flex items-center gap-2 rounded-lg bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700 hover:bg-sky-100"
                                                >
                                                    <Eye size={15} />
                                                    Detail
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {submissions.last_page > 1 && (
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
                            <p className="text-xs text-slate-500">
                                Halaman {submissions.current_page} dari{' '}
                                {submissions.last_page}
                            </p>
                            <div className="flex flex-wrap gap-1">
                                {submissions.links.map((link, index) => (
                                    <button
                                        key={index}
                                        disabled={!link.url}
                                        onClick={() =>
                                            link.url &&
                                            router.visit(link.url, {
                                                preserveScroll: true,
                                            })
                                        }
                                        className={`rounded-lg px-3 py-2 text-xs ${
                                            link.active
                                                ? 'bg-sky-600 text-white'
                                                : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
                                        } disabled:cursor-not-allowed disabled:opacity-40`}
                                        dangerouslySetInnerHTML={{
                                            __html: link.label,
                                        }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
