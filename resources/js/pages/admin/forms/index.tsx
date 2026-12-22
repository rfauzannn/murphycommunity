import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    FileText,
    X,
    ExternalLink,
    Settings2,
} from 'lucide-react';

interface FormItem {
    id: number;
    title: string;
    slug: string;
    category: string | null;
    description: string | null;
    cover_image: string | null;
    is_published: boolean;
    requires_login: boolean;
    published_at: string | null;
    closed_at: string | null;
    sort_order: number;
    fields_count: number;
    submissions_count: number;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    forms: {
        data: FormItem[];
        current_page: number;
        last_page: number;
        total: number;
        links: PaginationLink[];
    };
    filters: {
        search: string | null;
    };
}

interface FormData {
    title: string;
    slug: string;
    category: string;
    description: string;
    cover_image: string;
    is_published: boolean;
    requires_login: boolean;
    published_at: string;
    closed_at: string;
    sort_order: number;
}

const inputClass =
    'w-full rounded-xl border border-sky-100 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-100';

export default function FormManagement({ forms, filters }: Props) {

    const [search, setSearch] = useState(filters.search ?? '');
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const form = useForm<FormData>({
        title: '',
        slug: '',
        category: '',
        description: '',
        cover_image: '',
        is_published: false,
        requires_login: true,
        published_at: '',
        closed_at: '',
        sort_order: 0,
    });



    const handleDelete = (id: number) => {
        if (!confirm('Yakin ingin menghapus formulir ini?')) return;

        setDeletingId(id);

        router.delete(`/admin/forms/${id}`, {
            preserveScroll: true,
            onFinish: () => setDeletingId(null),
        });
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();

        router.get(
            '/admin/forms',
            { search },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    return (
        <>
            <Head title="Form Management" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">
                            Form Management
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Kelola formulir dan pengajuan Murphy Community.
                        </p>
                    </div>

                    <Link
                        href="/admin/forms/create"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-100 transition hover:bg-sky-600"
                    >
                        <Plus size={18} />
                        Buat Form
                    </Link>
                </div>

                {/* Statistics */}
                <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-500">
                                    Total Form
                                </p>
                                <h3 className="mt-2 text-2xl font-bold text-slate-800">
                                    {forms.total}
                                </h3>
                            </div>
                            <div className="rounded-xl bg-sky-100 p-3 text-sky-600">
                                <FileText size={22} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm">
                        <p className="text-sm text-slate-500">Form Aktif</p>
                        <h3 className="mt-2 text-2xl font-bold text-emerald-600">
                            {forms.data.filter((item) => item.is_published).length}
                        </h3>
                    </div>

                    <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm">
                        <p className="text-sm text-slate-500">
                            Total Pengajuan
                        </p>
                        <h3 className="mt-2 text-2xl font-bold text-slate-800">
                            {forms.data.reduce(
                                (total, item) =>
                                    total + item.submissions_count,
                                0,
                            )}
                        </h3>
                    </div>
                </div>

                {/* Search */}
                <div className="rounded-2xl border border-sky-100 bg-white p-4 shadow-sm">
                    <form
                        onSubmit={handleSearch}
                        className="flex flex-col gap-3 sm:flex-row"
                    >
                        <div className="relative flex-1">
                            <Search
                                size={18}
                                className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400"
                            />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama atau kategori form..."
                                className={`${inputClass} pl-11`}
                            />
                        </div>

                        <button
                            type="submit"
                            className="rounded-xl bg-sky-500 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-600"
                        >
                            Cari
                        </button>
                    </form>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm">
                    <div className="border-b border-sky-50 px-5 py-4">
                        <h2 className="font-bold text-slate-800">
                            Daftar Formulir
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Semua formulir yang telah dibuat.
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-sky-50/70 text-xs text-slate-500">
                                <tr>
                                    <th className="px-5 py-4">Formulir</th>
                                    <th className="px-5 py-4">Kategori</th>
                                    <th className="px-5 py-4">Pertanyaan</th>
                                    <th className="px-5 py-4">Pengajuan</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4 text-right">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {forms.data.length > 0 ? (
                                    forms.data.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="transition hover:bg-sky-50/30"
                                        >
                                            <td className="px-5 py-4">
                                                <p className="font-semibold text-slate-800">
                                                    {item.title}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-400">
                                                    /forms/{item.slug}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
                                                    {item.category || 'Umum'}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 text-slate-600">
                                                {item.fields_count}
                                            </td>

                                            <td className="px-5 py-4 text-slate-600">
                                                {item.submissions_count}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                        item.is_published
                                                            ? 'bg-emerald-50 text-emerald-600'
                                                            : 'bg-slate-100 text-slate-500'
                                                    }`}
                                                >
                                                    {item.is_published
                                                        ? 'Dipublikasikan'
                                                        : 'Draft'}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex justify-end gap-2">
                                                    <Link
                                                        href={`/admin/forms/${item.id}/builder`}
                                                        title="Kelola pertanyaan"
                                                        className="rounded-lg bg-violet-50 p-2 text-violet-600 transition hover:bg-violet-100"
                                                    >
                                                        <Settings2 size={17} />
                                                    </Link>

                                                    <Link
                                                        href={`/admin/forms/${item.id}/edit`}
                                                        title="Edit form dan pertanyaan"
                                                        className="rounded-lg bg-sky-50 p-2 text-sky-600 transition hover:bg-sky-100"
                                                    >
                                                        <Pencil size={17} />
                                                    </Link>

                                                    <button
                                                        onClick={() =>
                                                            handleDelete(item.id)
                                                        }
                                                        disabled={
                                                            deletingId === item.id
                                                        }
                                                        title="Hapus form"
                                                        className="rounded-lg bg-red-50 p-2 text-red-500 transition hover:bg-red-100 disabled:opacity-50"
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="px-5 py-16 text-center"
                                        >
                                            <FileText
                                                size={36}
                                                className="mx-auto text-slate-300"
                                            />
                                            <p className="mt-3 font-semibold text-slate-600">
                                                Belum ada formulir
                                            </p>
                                            <p className="mt-1 text-xs text-slate-400">
                                                Buat formulir pertama untuk
                                                Murphy Community.
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sky-50 px-5 py-4">
                        <p className="text-xs text-slate-500">
                            Halaman {forms.current_page} dari {forms.last_page}
                        </p>

                        <div className="flex flex-wrap gap-1">
                            {forms.links.map((link, index) => (
                                <button
                                    key={index}
                                    disabled={!link.url}
                                    onClick={() => {
                                        if (link.url) {
                                            router.visit(link.url, {
                                                preserveScroll: true,
                                                preserveState: true,
                                            });
                                        }
                                    }}
                                    dangerouslySetInnerHTML={{
                                        __html: link.label,
                                    }}
                                    className={`rounded-lg px-3 py-2 text-xs ${
                                        link.active
                                            ? 'bg-sky-500 font-semibold text-white'
                                            : 'bg-slate-50 text-slate-600 hover:bg-sky-50'
                                    } disabled:cursor-not-allowed disabled:opacity-40`}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}