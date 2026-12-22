import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import {
    CalendarDays,
    Plus,
    Search,
    Pencil,
    Trash2,
    Users,
    CalendarCheck,
    FileText,
    X,
    ImagePlus,
    ClipboardList,
    ListPlus,
    GripVertical,
} from 'lucide-react';

type QuestionType =
    | 'text'
    | 'textarea'
    | 'number'
    | 'select'
    | 'radio'
    | 'checkbox';

type QuestionForm = {
    id?: number;
    question: string;
    type: QuestionType;
    options: string[];
    is_required: boolean;
    order: number;
};

type EventItem = {
    id: number;
    title: string;
    slug: string;
    description: string | null;
    banner: string | null;
    location: string | null;
    starts_at: string;
    ends_at: string | null;
    registration_opens_at: string | null;
    registration_closes_at: string | null;
    capacity: number | null;
    status: 'draft' | 'published' | 'cancelled' | 'completed';
    registration_open: boolean;
    requires_registration: boolean;
    registrations_count: number;
    questions: QuestionForm[];
    creator?: { id: number; name: string } | null;
};

type Props = {
    events: {
        data: EventItem[];
        links: { url: string | null; label: string; active: boolean }[];
        current_page: number;
        last_page: number;
        total: number;
    };
    filters: { search?: string; status?: string };
    statistics: {
        total: number;
        published: number;
        draft: number;
        completed: number;
    };
};

const emptyForm = {
    title: '',
    description: '',
    banner: null as File | null,
    location: '',
    starts_at: '',
    ends_at: '',
    registration_opens_at: '',
    registration_closes_at: '',
    capacity: '',
    status: 'draft',
    registration_open: true,
    requires_registration: false,
    questions: [] as QuestionForm[],
};

export default function EventsIndex({
    events,
    filters,
    statistics,
}: Props) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
    const [search, setSearch] = useState(filters.search ?? '');
    const [statusFilter, setStatusFilter] = useState(filters.status ?? '');

    const form = useForm({ ...emptyForm });

    const inputClass =
        'w-full rounded-xl border border-sky-100 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100';

    const formatDate = (date: string | null) => {
        if (!date) return '-';

        return new Date(date).toLocaleString('id-ID', {
            dateStyle: 'medium',
            timeStyle: 'short',
        });
    };

    const badgeClass = (status: string) => {
        const styles: Record<string, string> = {
            published: 'bg-green-100 text-green-700',
            draft: 'bg-gray-100 text-gray-600',
            cancelled: 'bg-red-100 text-red-700',
            completed: 'bg-blue-100 text-blue-700',
        };

        return styles[status] ?? 'bg-gray-100 text-gray-600';
    };

    const statusLabel = (status: string) => {
        const labels: Record<string, string> = {
            published: 'Published',
            draft: 'Draft',
            cancelled: 'Cancelled',
            completed: 'Completed',
        };

        return labels[status] ?? status;
    };

    const openCreateModal = () => {
        setEditingEvent(null);
        form.reset();
        form.clearErrors();
        setModalOpen(true);
    };

    const openEditModal = (event: EventItem) => {
        setEditingEvent(event);
        form.clearErrors();

        form.setData({
            title: event.title,
            description: event.description ?? '',
            banner: null,
            location: event.location ?? '',
            starts_at: event.starts_at?.slice(0, 16) ?? '',
            ends_at: event.ends_at?.slice(0, 16) ?? '',
            registration_opens_at:
                event.registration_opens_at?.slice(0, 16) ?? '',
            registration_closes_at:
                event.registration_closes_at?.slice(0, 16) ?? '',
            capacity: event.capacity?.toString() ?? '',
            status: event.status,
            registration_open: event.registration_open,
            requires_registration: event.requires_registration ?? false,
            questions: (event.questions ?? []).map((question, index) => ({
                ...question,
                options: question.options ?? [],
                order: question.order ?? index,
            })),
        });

        setModalOpen(true);
    };

    const addQuestion = () => {
        const newQuestion: QuestionForm = {
            question: '',
            type: 'text',
            options: [],
            is_required: true,
            order: form.data.questions.length,
        };

        form.setData('questions', [
            ...form.data.questions,
            newQuestion,
        ]);
    };

    const updateQuestion = (
        index: number,
        field: keyof QuestionForm,
        value: string | boolean | string[],
    ) => {
        const updatedQuestions = [...form.data.questions];

        updatedQuestions[index] = {
            ...updatedQuestions[index],
            [field]: value,
        };

        form.setData('questions', updatedQuestions);
    };

    const removeQuestion = (index: number) => {
        const updatedQuestions = form.data.questions
            .filter((_, questionIndex) => questionIndex !== index)
            .map((question, order) => ({
                ...question,
                order,
            }));

        form.setData('questions', updatedQuestions);
    };

    const updateQuestionType = (
        index: number,
        type: QuestionType,
    ) => {
        const updatedQuestions = [...form.data.questions];

        updatedQuestions[index] = {
            ...updatedQuestions[index],
            type,
            options: ['select', 'radio', 'checkbox'].includes(type)
                ? updatedQuestions[index].options
                : [],
        };

        form.setData('questions', updatedQuestions);
    };

    const fieldError = (key: string) =>
        (form.errors as Record<string, string | undefined>)[key];

    const submitForm = (e: React.FormEvent) => {
        e.preventDefault();

        const options = {
            forceFormData: true,
            onSuccess: () => {
                setModalOpen(false);
                setEditingEvent(null);
                form.reset();
            },
        };

        if (editingEvent) {
            form.transform((data) => ({
                ...data,
                _method: 'PUT',
            }));

            form.post(`/admin/events/${editingEvent.id}`, options);
        } else {
            form.post('/admin/events', options);
        }
    };

    const deleteEvent = (event: EventItem) => {
        if (!confirm(`Yakin ingin menghapus event "${event.title}"?`)) return;

        router.delete(`/admin/events/${event.id}`);
    };

    const applyFilters = () => {
        router.get(
            '/admin/events',
            { search, status: statusFilter },
            { preserveState: true, replace: true },
        );
    };

    const optionTypes: QuestionType[] = [
        'select',
        'radio',
        'checkbox',
    ];

    return (
        <>
            <Head title="Event Management" />

            <div className="space-y-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">
                            Event Management
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Kelola event dan pendaftaran komunitas Murphy.
                        </p>
                    </div>

                    <button
                        onClick={openCreateModal}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-100 transition hover:bg-sky-600"
                    >
                        <Plus size={18} />
                        Buat Event
                    </button>
                </div>

                {/* Statistics */}
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                        {
                            label: 'Total Event',
                            value: statistics.total,
                            icon: CalendarDays,
                            color: 'bg-sky-100 text-sky-600',
                        },
                        {
                            label: 'Published',
                            value: statistics.published,
                            icon: CalendarCheck,
                            color: 'bg-green-100 text-green-600',
                        },
                        {
                            label: 'Draft',
                            value: statistics.draft,
                            icon: FileText,
                            color: 'bg-amber-100 text-amber-600',
                        },
                        {
                            label: 'Completed',
                            value: statistics.completed,
                            icon: Users,
                            color: 'bg-indigo-100 text-indigo-600',
                        },
                    ].map((item) => (
                        <div
                            key={item.label}
                            className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-500">
                                        {item.label}
                                    </p>
                                    <p className="mt-2 text-2xl font-bold text-slate-800">
                                        {item.value}
                                    </p>
                                </div>

                                <div className={`rounded-xl p-3 ${item.color}`}>
                                    <item.icon size={22} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Event Table */}
                <div className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm">
                    <div className="flex flex-col gap-3 border-b border-slate-100 p-5 md:flex-row">
                        <div className="relative flex-1">
                            <Search
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                size={18}
                            />

                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) =>
                                    e.key === 'Enter' && applyFilters()
                                }
                                placeholder="Cari nama event..."
                                className={`${inputClass} pl-10`}
                            />
                        </div>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className={`${inputClass} md:w-48`}
                        >
                            <option value="">Semua Status</option>
                            <option value="published">Published</option>
                            <option value="draft">Draft</option>
                            <option value="cancelled">Cancelled</option>
                            <option value="completed">Completed</option>
                        </select>

                        <button
                            onClick={applyFilters}
                            className="rounded-xl bg-sky-50 px-5 py-2.5 text-sm font-semibold text-sky-700 hover:bg-sky-100"
                        >
                            Filter
                        </button>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                <tr>
                                    <th className="px-5 py-4">Event</th>
                                    <th className="px-5 py-4">Tanggal</th>
                                    <th className="px-5 py-4">Pendaftar</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4">Pendaftaran</th>
                                    <th className="px-5 py-4 text-right">Aksi</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {events.data.length > 0 ? (
                                    events.data.map((event) => (
                                        <tr
                                            key={event.id}
                                            className="hover:bg-sky-50/40"
                                        >
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    {event.banner ? (
                                                        <img
                                                            src={`/storage/${event.banner}`}
                                                            className="h-12 w-16 rounded-lg object-cover"
                                                            alt={event.title}
                                                        />
                                                    ) : (
                                                        <div className="flex h-12 w-16 items-center justify-center rounded-lg bg-sky-50 text-sky-400">
                                                            <CalendarDays size={22} />
                                                        </div>
                                                    )}

                                                    <div>
                                                        <p className="font-semibold text-slate-800">
                                                            {event.title}
                                                        </p>
                                                        <p className="mt-1 text-xs text-slate-400">
                                                            {event.location ||
                                                                'Lokasi belum ditentukan'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4 text-slate-600">
                                                {formatDate(event.starts_at)}
                                            </td>

                                            <td className="px-5 py-4 text-slate-600">
                                                {event.registrations_count}
                                                {event.capacity
                                                    ? ` / ${event.capacity}`
                                                    : ''}
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${badgeClass(event.status)}`}
                                                >
                                                    {statusLabel(event.status)}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="space-y-1">
                                                    <span
                                                        className={`block text-xs font-semibold ${
                                                            event.registration_open
                                                                ? 'text-green-600'
                                                                : 'text-red-500'
                                                        }`}
                                                    >
                                                        {event.registration_open
                                                            ? 'Terbuka'
                                                            : 'Ditutup'}
                                                    </span>

                                                    <span className="block text-xs text-slate-400">
                                                        {event.requires_registration
                                                            ? 'Form aktif'
                                                            : 'Tanpa formulir'}
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        onClick={() =>
                                                            router.visit(
                                                                `/admin/events/${event.id}/questions`,
                                                            )
                                                        }
                                                        className="rounded-lg p-2 text-indigo-600 hover:bg-indigo-50"
                                                        title="Kelola Form Pendaftaran (alternatif)"
                                                    >
                                                        <ClipboardList size={17} />
                                                    </button>

                                                    <button
                                                        onClick={() =>
                                                            openEditModal(event)
                                                        }
                                                        className="rounded-lg p-2 text-sky-600 hover:bg-sky-50"
                                                        title="Edit event"
                                                    >
                                                        <Pencil size={17} />
                                                    </button>

                                                    <button
                                                        onClick={() =>
                                                            deleteEvent(event)
                                                        }
                                                        className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                                                        title="Hapus event"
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
                                            className="px-5 py-16 text-center text-slate-400"
                                        >
                                            <CalendarDays
                                                size={36}
                                                className="mx-auto mb-3 opacity-40"
                                            />
                                            Belum ada event.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-5 py-4 text-sm sm:flex-row sm:items-center">
                        <p className="text-slate-500">
                            Menampilkan {events.data.length} dari {events.total} event
                        </p>

                        <div className="flex flex-wrap gap-1">
                            {events.links.map((link, index) => (
                                <button
                                    key={index}
                                    disabled={!link.url}
                                    onClick={() =>
                                        link.url && router.visit(link.url)
                                    }
                                    className={`rounded-lg px-3 py-2 text-xs ${
                                        link.active
                                            ? 'bg-sky-500 text-white'
                                            : 'bg-slate-50 text-slate-600 hover:bg-sky-50'
                                    } disabled:opacity-40`}
                                    dangerouslySetInnerHTML={{
                                        __html: link.label,
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Create / Edit Modal */}
            {modalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
                    <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">
                            <div>
                                <h2 className="text-lg font-bold text-slate-800">
                                    {editingEvent
                                        ? 'Edit Event'
                                        : 'Buat Event Baru'}
                                </h2>

                                <p className="mt-1 text-xs text-slate-400">
                                    Lengkapi informasi event Murphy.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form
                            onSubmit={submitForm}
                            className="space-y-6 p-6"
                        >
                            {/* Informasi Event */}
                            <div className="space-y-5">
                                <h3 className="border-b border-slate-100 pb-3 text-sm font-bold text-slate-800">
                                    Informasi Event
                                </h3>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Nama Event *
                                    </label>

                                    <input
                                        value={form.data.title}
                                        onChange={(e) =>
                                            form.setData('title', e.target.value)
                                        }
                                        className={inputClass}
                                        placeholder="Contoh: Murphy Fun Match"
                                        required
                                    />

                                    {form.errors.title && (
                                        <p className="mt-1 text-xs text-red-500">
                                            {form.errors.title}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Deskripsi
                                    </label>

                                    <textarea
                                        value={form.data.description}
                                        onChange={(e) =>
                                            form.setData(
                                                'description',
                                                e.target.value,
                                            )
                                        }
                                        className={inputClass}
                                        rows={4}
                                        placeholder="Jelaskan informasi event..."
                                    />

                                    {form.errors.description && (
                                        <p className="mt-1 text-xs text-red-500">
                                            {form.errors.description}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Banner Event
                                    </label>

                                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-sky-200 bg-sky-50/50 p-4 text-sm text-sky-700 hover:bg-sky-50">
                                        <ImagePlus size={22} />
                                        <span>
                                            {form.data.banner?.name ||
                                                'Pilih gambar banner (maks. 2 MB)'}
                                        </span>

                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e) =>
                                                form.setData(
                                                    'banner',
                                                    e.target.files?.[0] ?? null,
                                                )
                                            }
                                        />
                                    </label>

                                    {form.errors.banner && (
                                        <p className="mt-1 text-xs text-red-500">
                                            {form.errors.banner}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Lokasi
                                    </label>

                                    <input
                                        value={form.data.location}
                                        onChange={(e) =>
                                            form.setData(
                                                'location',
                                                e.target.value,
                                            )
                                        }
                                        className={inputClass}
                                        placeholder="Online / Discord / Lokasi acara"
                                    />
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Mulai Event *
                                        </label>

                                        <input
                                            type="datetime-local"
                                            value={form.data.starts_at}
                                            onChange={(e) =>
                                                form.setData(
                                                    'starts_at',
                                                    e.target.value,
                                                )
                                            }
                                            className={inputClass}
                                            required
                                        />

                                        {form.errors.starts_at && (
                                            <p className="mt-1 text-xs text-red-500">
                                                {form.errors.starts_at}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Selesai Event
                                        </label>

                                        <input
                                            type="datetime-local"
                                            value={form.data.ends_at}
                                            onChange={(e) =>
                                                form.setData(
                                                    'ends_at',
                                                    e.target.value,
                                                )
                                            }
                                            className={inputClass}
                                        />

                                        {form.errors.ends_at && (
                                            <p className="mt-1 text-xs text-red-500">
                                                {form.errors.ends_at}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Pendaftaran Dibuka
                                        </label>

                                        <input
                                            type="datetime-local"
                                            value={form.data.registration_opens_at}
                                            onChange={(e) =>
                                                form.setData(
                                                    'registration_opens_at',
                                                    e.target.value,
                                                )
                                            }
                                            className={inputClass}
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Pendaftaran Ditutup
                                        </label>

                                        <input
                                            type="datetime-local"
                                            value={form.data.registration_closes_at}
                                            onChange={(e) =>
                                                form.setData(
                                                    'registration_closes_at',
                                                    e.target.value,
                                                )
                                            }
                                            className={inputClass}
                                        />
                                    </div>
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Kapasitas Peserta
                                        </label>

                                        <input
                                            type="number"
                                            min="1"
                                            value={form.data.capacity}
                                            onChange={(e) =>
                                                form.setData(
                                                    'capacity',
                                                    e.target.value,
                                                )
                                            }
                                            className={inputClass}
                                            placeholder="Kosongkan jika tidak terbatas"
                                        />

                                        {form.errors.capacity && (
                                            <p className="mt-1 text-xs text-red-500">
                                                {form.errors.capacity}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Status Event
                                        </label>

                                        <select
                                            value={form.data.status}
                                            onChange={(e) =>
                                                form.setData(
                                                    'status',
                                                    e.target.value,
                                                )
                                            }
                                            className={inputClass}
                                        >
                                            <option value="draft">Draft</option>
                                            <option value="published">
                                                Published
                                            </option>
                                            <option value="cancelled">
                                                Cancelled
                                            </option>
                                            <option value="completed">
                                                Completed
                                            </option>
                                        </select>
                                    </div>
                                </div>

                                <label className="flex items-center gap-3 text-sm text-slate-700">
                                    <input
                                        type="checkbox"
                                        checked={form.data.registration_open}
                                        onChange={(e) =>
                                            form.setData(
                                                'registration_open',
                                                e.target.checked,
                                            )
                                        }
                                        className="h-4 w-4 rounded border-sky-300 text-sky-500"
                                    />
                                    Buka pendaftaran event
                                </label>
                            </div>

                            {/* Formulir Pendaftaran */}
                            <div className="rounded-2xl border border-sky-100 bg-sky-50/40 p-5">
                                <div className="flex items-start gap-3">
                                    <div className="rounded-xl bg-sky-100 p-3 text-sky-600">
                                        <ClipboardList size={22} />
                                    </div>

                                    <div className="flex-1">
                                        <h3 className="font-bold text-slate-800">
                                            Formulir Pendaftaran
                                        </h3>

                                        <p className="mt-1 text-xs leading-relaxed text-slate-500">
                                            Aktifkan jika peserta harus mengisi
                                            formulir sebelum mengikuti event.
                                        </p>
                                    </div>
                                </div>

                                <label className="mt-5 flex cursor-pointer items-center gap-3 rounded-xl border border-sky-200 bg-white p-4">
                                    <input
                                        type="checkbox"
                                        checked={form.data.requires_registration}
                                        onChange={(e) =>
                                            form.setData(
                                                'requires_registration',
                                                e.target.checked,
                                            )
                                        }
                                        className="h-5 w-5 rounded border-sky-300 text-sky-500 focus:ring-sky-200"
                                    />

                                    <span>
                                        <span className="block text-sm font-semibold text-slate-800">
                                            Aktifkan Formulir Pendaftaran
                                        </span>
                                        <span className="mt-1 block text-xs text-slate-500">
                                            Peserta wajib mendaftar melalui website.
                                        </span>
                                    </span>
                                </label>

                                {fieldError('requires_registration') && (
                                    <p className="mt-2 text-xs text-red-500">
                                        {fieldError('requires_registration')}
                                    </p>
                                )}

                                {form.data.requires_registration && (
                                    <div className="mt-5 space-y-4">
                                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                            <div>
                                                <h4 className="text-sm font-bold text-slate-800">
                                                    Pertanyaan Formulir
                                                </h4>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    Buat pertanyaan yang harus
                                                    dijawab peserta.
                                                </p>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={addQuestion}
                                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-xs font-semibold text-white hover:bg-sky-600"
                                            >
                                                <ListPlus size={16} />
                                                Tambah Pertanyaan
                                            </button>
                                        </div>

                                        {fieldError('questions') && (
                                            <p className="text-xs text-red-500">
                                                {fieldError('questions')}
                                            </p>
                                        )}

                                        {form.data.questions.length === 0 && (
                                            <div className="rounded-xl border border-dashed border-sky-200 bg-white px-4 py-8 text-center">
                                                <ClipboardList
                                                    size={30}
                                                    className="mx-auto mb-2 text-sky-300"
                                                />
                                                <p className="text-sm font-semibold text-slate-600">
                                                    Belum ada pertanyaan
                                                </p>
                                                <p className="mt-1 text-xs text-slate-400">
                                                    Klik Tambah Pertanyaan untuk
                                                    mulai membuat formulir.
                                                </p>
                                            </div>
                                        )}

                                        {form.data.questions.map(
                                            (question, index) => (
                                                <div
                                                    key={question.id ?? `new-${index}`}
                                                    className="space-y-4 rounded-xl border border-slate-200 bg-white p-4"
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                                                            <GripVertical
                                                                size={17}
                                                                className="text-slate-300"
                                                            />
                                                            Pertanyaan {index + 1}
                                                        </div>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                removeQuestion(index)
                                                            }
                                                            className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                                                            title="Hapus pertanyaan"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>

                                                    <div>
                                                        <label className="mb-2 block text-xs font-semibold text-slate-600">
                                                            Isi Pertanyaan *
                                                        </label>

                                                        <input
                                                            value={question.question}
                                                            onChange={(e) =>
                                                                updateQuestion(
                                                                    index,
                                                                    'question',
                                                                    e.target.value,
                                                                )
                                                            }
                                                            className={inputClass}
                                                            placeholder="Contoh: Masukkan nickname Discord kamu"
                                                        />

                                                        {fieldError(
                                                            `questions.${index}.question`,
                                                        ) && (
                                                            <p className="mt-1 text-xs text-red-500">
                                                                {fieldError(
                                                                    `questions.${index}.question`,
                                                                )}
                                                            </p>
                                                        )}
                                                    </div>

                                                    <div>
                                                        <label className="mb-2 block text-xs font-semibold text-slate-600">
                                                            Tipe Jawaban
                                                        </label>

                                                        <select
                                                            value={question.type}
                                                            onChange={(e) =>
                                                                updateQuestionType(
                                                                    index,
                                                                    e.target.value as QuestionType,
                                                                )
                                                            }
                                                            className={inputClass}
                                                        >
                                                            <option value="text">
                                                                Teks Singkat
                                                            </option>
                                                            <option value="textarea">
                                                                Paragraf
                                                            </option>
                                                            <option value="number">
                                                                Angka
                                                            </option>
                                                            <option value="select">
                                                                Dropdown
                                                            </option>
                                                            <option value="radio">
                                                                Pilihan Tunggal
                                                            </option>
                                                            <option value="checkbox">
                                                                Pilihan Jamak
                                                            </option>
                                                        </select>

                                                        {fieldError(
                                                            `questions.${index}.type`,
                                                        ) && (
                                                            <p className="mt-1 text-xs text-red-500">
                                                                {fieldError(
                                                                    `questions.${index}.type`,
                                                                )}
                                                            </p>
                                                        )}
                                                    </div>

                                                    {optionTypes.includes(
                                                        question.type,
                                                    ) && (
                                                        <div>
                                                            <label className="mb-2 block text-xs font-semibold text-slate-600">
                                                                Pilihan Jawaban *
                                                            </label>

                                                            <textarea
                                                                value={question.options.join('\n')}
                                                                onChange={(e) =>
                                                                    updateQuestion(
                                                                        index,
                                                                        'options',
                                                                        e.target.value
                                                                            .split('\n')
                                                                            .map((option) =>
                                                                                option.trim(),
                                                                            )
                                                                            .filter(Boolean),
                                                                    )
                                                                }
                                                                className={inputClass}
                                                                rows={4}
                                                                placeholder={
                                                                    'Masukkan satu pilihan per baris\nContoh:\nMobile Legends\nValorant\nMinecraft'
                                                                }
                                                            />

                                                            <p className="mt-1 text-xs text-slate-400">
                                                                Pisahkan setiap
                                                                pilihan dengan
                                                                baris baru.
                                                            </p>

                                                            {fieldError(
                                                                `questions.${index}.options`,
                                                            ) && (
                                                                <p className="mt-1 text-xs text-red-500">
                                                                    {fieldError(
                                                                        `questions.${index}.options`,
                                                                    )}
                                                                </p>
                                                            )}
                                                        </div>
                                                    )}

                                                    <label className="flex items-center gap-2 text-xs text-slate-600">
                                                        <input
                                                            type="checkbox"
                                                            checked={question.is_required}
                                                            onChange={(e) =>
                                                                updateQuestion(
                                                                    index,
                                                                    'is_required',
                                                                    e.target.checked,
                                                                )
                                                            }
                                                            className="h-4 w-4 rounded border-sky-300 text-sky-500"
                                                        />
                                                        Wajib diisi oleh peserta
                                                    </label>
                                                </div>
                                            ),
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Actions */}
                            <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                    Batal
                                </button>

                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="rounded-xl bg-sky-500 px-6 py-2.5 text-sm font-semibold text-white hover:bg-sky-600 disabled:opacity-50"
                                >
                                    {form.processing
                                        ? 'Menyimpan...'
                                        : editingEvent
                                          ? 'Simpan Perubahan'
                                          : 'Buat Event'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}