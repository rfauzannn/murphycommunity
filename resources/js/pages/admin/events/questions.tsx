import { Head, router, useForm } from '@inertiajs/react';
import { useState, type FormEvent } from 'react';
import {
    ArrowLeft,
    Plus,
    Pencil,
    Trash2,
    ClipboardList,
    X,
    GripVertical,
    ListChecks,
} from 'lucide-react';

type QuestionType =
    | 'text'
    | 'textarea'
    | 'number'
    | 'select'
    | 'radio'
    | 'checkbox';

type EventQuestion = {
    id: number;
    event_id: number;
    question: string;
    type: QuestionType;
    options: string[] | null;
    is_required: boolean;
    order: number;
};

type EventItem = {
    id: number;
    title: string;
    slug: string;
};

type Props = {
    event: EventItem;
    questions: EventQuestion[];
};

const questionTypes: {
    value: QuestionType;
    label: string;
}[] = [
    { value: 'text', label: 'Teks Singkat' },
    { value: 'textarea', label: 'Paragraf' },
    { value: 'number', label: 'Angka' },
    { value: 'select', label: 'Dropdown' },
    { value: 'radio', label: 'Pilihan Tunggal' },
    { value: 'checkbox', label: 'Pilihan Jamak' },
];

const emptyForm = {
    question: '',
    type: 'text' as QuestionType,
    options: [] as string[],
    is_required: true,
    order: 0,
};

export default function EventQuestions({ event, questions }: Props) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editingQuestion, setEditingQuestion] =
        useState<EventQuestion | null>(null);
    const [optionsText, setOptionsText] = useState('');

    const form = useForm({ ...emptyForm });

    const inputClass =
        'w-full rounded-xl border border-sky-100 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100';

    const hasOptions = ['select', 'radio', 'checkbox'].includes(
        form.data.type,
    );

    const openCreateModal = () => {
        setEditingQuestion(null);
        form.reset();
        form.clearErrors();
        form.setData({
            ...emptyForm,
            order: questions.length,
        });
        setOptionsText('');
        setModalOpen(true);
    };

    const openEditModal = (question: EventQuestion) => {
        setEditingQuestion(question);
        form.clearErrors();

        form.setData({
            question: question.question,
            type: question.type,
            options: question.options ?? [],
            is_required: question.is_required,
            order: question.order,
        });

        setOptionsText((question.options ?? []).join('\n'));
        setModalOpen(true);
    };

    const submitForm = (e: FormEvent) => {
        e.preventDefault();

        const options = optionsText
            .split('\n')
            .map((option) => option.trim())
            .filter((option) => option.length > 0);

        form.transform((data) => ({
            ...data,
            options: ['select', 'radio', 'checkbox'].includes(data.type)
                ? options
                : [],
        }));

        if (editingQuestion) {
            form.put(
                `/admin/events/${event.id}/questions/${editingQuestion.id}`,
                {
                    onSuccess: () => {
                        setModalOpen(false);
                        setEditingQuestion(null);
                        form.reset();
                        setOptionsText('');
                    },
                },
            );
        } else {
            form.post(`/admin/events/${event.id}/questions`, {
                onSuccess: () => {
                    setModalOpen(false);
                    form.reset();
                    setOptionsText('');
                },
            });
        }
    };

    const deleteQuestion = (question: EventQuestion) => {
        if (!confirm(`Hapus pertanyaan "${question.question}"?`)) return;

        router.delete(
            `/admin/events/${event.id}/questions/${question.id}`,
        );
    };

    const typeLabel = (type: QuestionType) =>
        questionTypes.find((item) => item.value === type)?.label ?? type;

    return (
        <>
            <Head title={`Form Builder - ${event.title}`} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <button
                            onClick={() => router.visit('/admin/events')}
                            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-sky-600"
                        >
                            <ArrowLeft size={16} />
                            Kembali ke Event
                        </button>

                        <h1 className="text-2xl font-bold text-slate-800">
                            Form Builder
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Kelola pertanyaan pendaftaran untuk event{' '}
                            <span className="font-semibold text-sky-600">
                                {event.title}
                            </span>
                            .
                        </p>
                    </div>

                    <button
                        onClick={openCreateModal}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-100 transition hover:bg-sky-600"
                    >
                        <Plus size={18} />
                        Tambah Pertanyaan
                    </button>
                </div>

                {/* Info */}
                <div className="flex items-center gap-4 rounded-2xl border border-sky-100 bg-sky-50/70 p-5">
                    <div className="rounded-xl bg-white p-3 text-sky-600 shadow-sm">
                        <ClipboardList size={24} />
                    </div>

                    <div>
                        <p className="font-semibold text-slate-800">
                            {questions.length} Pertanyaan
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                            Pertanyaan berikut akan digunakan pada formulir
                            pendaftaran event ini.
                        </p>
                    </div>
                </div>

                {/* Question List */}
                <div className="space-y-3">
                    {questions.length > 0 ? (
                        questions.map((question, index) => (
                            <div
                                key={question.id}
                                className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm"
                            >
                                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                                    <div className="flex gap-3">
                                        <div className="mt-1 text-slate-300">
                                            <GripVertical size={20} />
                                        </div>

                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-xs font-bold text-sky-600">
                                                    Pertanyaan {index + 1}
                                                </span>

                                                {question.is_required && (
                                                    <span className="rounded-full bg-red-50 px-2.5 py-1 text-[10px] font-semibold text-red-500">
                                                        Wajib
                                                    </span>
                                                )}
                                            </div>

                                            <h3 className="mt-2 font-semibold text-slate-800">
                                                {question.question}
                                            </h3>

                                            <p className="mt-1 text-xs text-slate-400">
                                                {typeLabel(question.type)}
                                            </p>

                                            {question.options &&
                                                question.options.length > 0 && (
                                                    <div className="mt-3 flex flex-wrap gap-2">
                                                        {question.options.map(
                                                            (option, i) => (
                                                                <span
                                                                    key={i}
                                                                    className="rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-600"
                                                                >
                                                                    {option}
                                                                </span>
                                                            ),
                                                        )}
                                                    </div>
                                                )}
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 justify-end gap-2">
                                        <button
                                            onClick={() =>
                                                openEditModal(question)
                                            }
                                            title="Edit pertanyaan"
                                            className="rounded-lg p-2 text-sky-600 hover:bg-sky-50"
                                        >
                                            <Pencil size={17} />
                                        </button>

                                        <button
                                            onClick={() =>
                                                deleteQuestion(question)
                                            }
                                            title="Hapus pertanyaan"
                                            className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                                        >
                                            <Trash2 size={17} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="rounded-2xl border border-dashed border-sky-200 bg-white px-6 py-16 text-center">
                            <ListChecks
                                size={42}
                                className="mx-auto mb-3 text-sky-300"
                            />

                            <h3 className="font-semibold text-slate-700">
                                Belum Ada Pertanyaan
                            </h3>

                            <p className="mt-1 text-sm text-slate-400">
                                Mulai buat pertanyaan untuk formulir
                                pendaftaran event ini.
                            </p>

                            <button
                                onClick={openCreateModal}
                                className="mt-5 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-600"
                            >
                                Buat Pertanyaan
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Create / Edit Modal */}
            {modalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
                    <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">
                            <div>
                                <h2 className="text-lg font-bold text-slate-800">
                                    {editingQuestion
                                        ? 'Edit Pertanyaan'
                                        : 'Tambah Pertanyaan'}
                                </h2>

                                <p className="mt-1 text-xs text-slate-400">
                                    Formulir: {event.title}
                                </p>
                            </div>

                            <button
                                onClick={() => setModalOpen(false)}
                                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form
                            onSubmit={submitForm}
                            className="space-y-5 p-6"
                        >
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Teks Pertanyaan *
                                </label>

                                <input
                                    value={form.data.question}
                                    onChange={(e) =>
                                        form.setData(
                                            'question',
                                            e.target.value,
                                        )
                                    }
                                    className={inputClass}
                                    placeholder="Contoh: Siapa nama lengkap kamu?"
                                    required
                                />

                                {form.errors.question && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {form.errors.question}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Tipe Pertanyaan *
                                </label>

                                <select
                                    value={form.data.type}
                                    onChange={(e) => {
                                        const type = e.target.value as QuestionType;
                                        form.setData('type', type);

                                        if (
                                            ![
                                                'select',
                                                'radio',
                                                'checkbox',
                                            ].includes(type)
                                        ) {
                                            setOptionsText('');
                                        }
                                    }}
                                    className={inputClass}
                                >
                                    {questionTypes.map((type) => (
                                        <option
                                            key={type.value}
                                            value={type.value}
                                        >
                                            {type.label}
                                        </option>
                                    ))}
                                </select>

                                {form.errors.type && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {form.errors.type}
                                    </p>
                                )}
                            </div>

                            {hasOptions && (
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Opsi Jawaban *
                                    </label>

                                    <textarea
                                        value={optionsText}
                                        onChange={(e) =>
                                            setOptionsText(e.target.value)
                                        }
                                        className={inputClass}
                                        rows={5}
                                        placeholder={
                                            'Satu opsi per baris:\nPilihan pertama\nPilihan kedua\nPilihan ketiga'
                                        }
                                    />

                                    <p className="mt-1 text-xs text-slate-400">
                                        Masukkan satu opsi pada setiap baris.
                                    </p>

                                    {form.errors.options && (
                                        <p className="mt-1 text-xs text-red-500">
                                            {form.errors.options}
                                        </p>
                                    )}
                                </div>
                            )}

                            <label className="flex items-center gap-3 rounded-xl bg-sky-50/70 p-4 text-sm text-slate-700">
                                <input
                                    type="checkbox"
                                    checked={form.data.is_required}
                                    onChange={(e) =>
                                        form.setData(
                                            'is_required',
                                            e.target.checked,
                                        )
                                    }
                                    className="h-4 w-4 rounded border-sky-300 text-sky-500"
                                />

                                <span>
                                    <span className="block font-semibold">
                                        Pertanyaan wajib diisi
                                    </span>
                                    <span className="mt-0.5 block text-xs text-slate-500">
                                        Peserta harus menjawab pertanyaan ini.
                                    </span>
                                </span>
                            </label>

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
                                        : editingQuestion
                                          ? 'Simpan Perubahan'
                                          : 'Tambah Pertanyaan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
