import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import {
    ArrowLeft,
    Plus,
    Pencil,
    Trash2,
    X,
    Save,
    GripVertical,
    FileText,
    List,
    Type,
    Calendar,
    Hash,
    Mail,
    AlignLeft,
    ChevronDown,
} from 'lucide-react';

interface FormField {
    id: number;
    form_id: number;
    label: string;
    name: string;
    description: string | null;
    type: string;
    options: string[] | null;
    is_required: boolean;
    sort_order: number;
}

interface FormItem {
    id: number;
    title: string;
    slug: string;
    category: string | null;
    description: string | null;
    is_published: boolean;
    fields: FormField[];
}

interface Props {
    form: FormItem;
    fieldTypes: string[];
}

interface FieldData {
    label: string;
    name: string;
    description: string;
    type: string;
    options: string[];
    is_required: boolean;
    sort_order: number;
}

const inputClass =
    'w-full rounded-xl border border-sky-100 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-100';

const fieldTypeInfo: Record<
    string,
    { label: string; icon: React.ElementType }
> = {
    text: { label: 'Teks Singkat', icon: Type },
    textarea: { label: 'Paragraf', icon: AlignLeft },
    email: { label: 'Email', icon: Mail },
    number: { label: 'Angka', icon: Hash },
    date: { label: 'Tanggal', icon: Calendar },
    select: { label: 'Dropdown', icon: ChevronDown },
    radio: { label: 'Pilihan Tunggal', icon: List },
    checkbox: { label: 'Pilihan Ganda', icon: List },
};

export default function FormBuilder({ form: formItem, fieldTypes }: Props) {
    const [showModal, setShowModal] = useState(false);
    const [editingField, setEditingField] = useState<FormField | null>(null);

    const fieldForm = useForm<FieldData>({
        label: '',
        name: '',
        description: '',
        type: 'text',
        options: [],
        is_required: false,
        sort_order: formItem.fields.length,
    });

    const needsOptions = ['select', 'radio', 'checkbox'].includes(
        fieldForm.data.type,
    );

    const closeModal = () => {
        setShowModal(false);
        setEditingField(null);
        fieldForm.reset();
        fieldForm.clearErrors();
    };

    const openCreateModal = () => {
        setEditingField(null);
        fieldForm.reset();
        fieldForm.clearErrors();

        fieldForm.setData({
            label: '',
            name: '',
            description: '',
            type: 'text',
            options: [],
            is_required: false,
            sort_order: formItem.fields.length,
        });

        setShowModal(true);
    };

    const openEditModal = (field: FormField) => {
        setEditingField(field);
        fieldForm.clearErrors();

        fieldForm.setData({
            label: field.label,
            name: field.name,
            description: field.description ?? '',
            type: field.type,
            options: field.options ?? [],
            is_required: field.is_required,
            sort_order: field.sort_order,
        });

        setShowModal(true);
    };

    const handleLabelChange = (value: string) => {
        fieldForm.setData((previous) => ({
            ...previous,
            label: value,
            name: editingField
                ? previous.name
                : value
                      .toLowerCase()
                      .trim()
                      .replace(/[^a-z0-9]+/g, '_')
                      .replace(/^_|_$/g, ''),
        }));
    };

    const handleTypeChange = (value: string) => {
        fieldForm.setData((previous) => ({
            ...previous,
            type: value,
            options: ['select', 'radio', 'checkbox'].includes(value)
                ? previous.options.length > 0
                    ? previous.options
                    : ['']
                : [],
        }));
    };

    const addOption = () => {
        fieldForm.setData('options', [...fieldForm.data.options, '']);
    };

    const updateOption = (index: number, value: string) => {
        const options = [...fieldForm.data.options];
        options[index] = value;

        fieldForm.setData('options', options);
    };

    const removeOption = (index: number) => {
        fieldForm.setData(
            'options',
            fieldForm.data.options.filter((_, i) => i !== index),
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const payload = {
            ...fieldForm.data,
            options: needsOptions
                ? fieldForm.data.options.filter((option) => option.trim() !== '')
                : [],
        };

        const options = {
            preserveScroll: true,
            onSuccess: () => closeModal(),
        };

        if (editingField) {
            router.put(
                `/admin/forms/${formItem.id}/fields/${editingField.id}`,
                payload,
                options,
            );
        } else {
            router.post(
                `/admin/forms/${formItem.id}/fields`,
                payload,
                options,
            );
        }
    };

    const handleDelete = (field: FormField) => {
        if (
            !confirm(
                `Yakin ingin menghapus pertanyaan "${field.label}"?`,
            )
        ) {
            return;
        }

        router.delete(
            `/admin/forms/${formItem.id}/fields/${field.id}`,
            {
                preserveScroll: true,
            },
        );
    };

    const sortedFields = [...formItem.fields].sort(
        (a, b) => a.sort_order - b.sort_order,
    );

    return (
        <>
            <Head title={`Form Builder - ${formItem.title}`} />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                        <Link
                            href="/admin/forms"
                            className="mt-1 rounded-xl border border-sky-100 bg-white p-2.5 text-slate-500 transition hover:bg-sky-50 hover:text-sky-600"
                        >
                            <ArrowLeft size={19} />
                        </Link>

                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <h1 className="text-2xl font-bold text-slate-800">
                                    Form Builder
                                </h1>

                                <span
                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                        formItem.is_published
                                            ? 'bg-emerald-50 text-emerald-600'
                                            : 'bg-slate-100 text-slate-500'
                                    }`}
                                >
                                    {formItem.is_published
                                        ? 'Published'
                                        : 'Draft'}
                                </span>
                            </div>

                            <p className="mt-1 text-sm text-slate-500">
                                Kelola pertanyaan untuk {formItem.title}.
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={openCreateModal}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-100 transition hover:bg-sky-600"
                    >
                        <Plus size={18} />
                        Tambah Pertanyaan
                    </button>
                </div>

                {/* Form Information */}
                <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm">
                    <div className="flex items-start gap-4">
                        <div className="rounded-2xl bg-sky-100 p-4 text-sky-600">
                            <FileText size={25} />
                        </div>

                        <div className="min-w-0 flex-1">
                            <h2 className="text-lg font-bold text-slate-800">
                                {formItem.title}
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                {formItem.description ||
                                    'Belum ada deskripsi formulir.'}
                            </p>

                            <div className="mt-3 flex flex-wrap items-center gap-2">
                                {formItem.category && (
                                    <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
                                        {formItem.category}
                                    </span>
                                )}

                                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                                    {formItem.fields.length} Pertanyaan
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Builder Content */}
                <div className="rounded-2xl border border-sky-100 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-sky-50 px-5 py-4">
                        <div>
                            <h2 className="font-bold text-slate-800">
                                Daftar Pertanyaan
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Atur pertanyaan yang akan diisi oleh anggota.
                            </p>
                        </div>

                        <span className="rounded-lg bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-600">
                            {sortedFields.length} Fields
                        </span>
                    </div>

                    <div className="space-y-3 p-5">
                        {sortedFields.length > 0 ? (
                            sortedFields.map((field, index) => {
                                const typeInfo =
                                    fieldTypeInfo[field.type] ?? {
                                        label: field.type,
                                        icon: FileText,
                                    };

                                const Icon = typeInfo.icon;

                                return (
                                    <div
                                        key={field.id}
                                        className="group rounded-2xl border border-slate-100 bg-white p-4 transition hover:border-sky-200 hover:bg-sky-50/20"
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className="mt-1 text-slate-300">
                                                <GripVertical size={20} />
                                            </div>

                                            <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-100 text-xs font-bold text-sky-700">
                                                            {index + 1}
                                                        </span>

                                                        <h3 className="font-semibold text-slate-800">
                                                            {field.label}
                                                        </h3>

                                                        {field.is_required && (
                                                            <span className="text-xs font-semibold text-red-500">
                                                                * Wajib
                                                            </span>
                                                        )}
                                                    </div>

                                                    {field.description && (
                                                        <p className="mt-2 text-xs text-slate-500">
                                                            {field.description}
                                                        </p>
                                                    )}

                                                    <div className="mt-3 flex flex-wrap gap-2">
                                                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 px-2.5 py-1.5 text-xs font-medium text-sky-700">
                                                            <Icon size={13} />
                                                            {typeInfo.label}
                                                        </span>

                                                        <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs text-slate-500">
                                                            {field.name}
                                                        </span>
                                                    </div>

                                                    {field.options &&
                                                        field.options.length >
                                                            0 && (
                                                            <div className="mt-3 flex flex-wrap gap-2">
                                                                {field.options.map(
                                                                    (
                                                                        option,
                                                                        i,
                                                                    ) => (
                                                                        <span
                                                                            key={
                                                                                i
                                                                            }
                                                                            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600"
                                                                        >
                                                                            {
                                                                                option
                                                                            }
                                                                        </span>
                                                                    ),
                                                                )}
                                                            </div>
                                                        )}
                                                </div>

                                                <div className="flex shrink-0 gap-2">
                                                    <button
                                                        onClick={() =>
                                                            openEditModal(
                                                                field,
                                                            )
                                                        }
                                                        title="Edit pertanyaan"
                                                        className="rounded-lg bg-sky-50 p-2.5 text-sky-600 transition hover:bg-sky-100"
                                                    >
                                                        <Pencil size={16} />
                                                    </button>

                                                    <button
                                                        onClick={() =>
                                                            handleDelete(field)
                                                        }
                                                        title="Hapus pertanyaan"
                                                        className="rounded-lg bg-red-50 p-2.5 text-red-500 transition hover:bg-red-100"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="py-16 text-center">
                                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-50 text-sky-400">
                                    <List size={30} />
                                </div>

                                <h3 className="mt-4 font-bold text-slate-700">
                                    Belum ada pertanyaan
                                </h3>

                                <p className="mt-1 text-sm text-slate-400">
                                    Mulai susun formulir dengan menambahkan
                                    pertanyaan pertama.
                                </p>

                                <button
                                    onClick={openCreateModal}
                                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-600"
                                >
                                    <Plus size={17} />
                                    Tambah Pertanyaan
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="border-t border-sky-50 px-5 py-4">
                        <p className="text-xs text-slate-400">
                            Perubahan pertanyaan akan langsung tersimpan
                            setelah admin menekan tombol simpan.
                        </p>
                    </div>
                </div>
            </div>

            {/* Field Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4 backdrop-blur-sm">
                    <div className="my-auto w-full max-w-2xl rounded-3xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                            <div>
                                <h2 className="text-lg font-bold text-slate-800">
                                    {editingField
                                        ? 'Edit Pertanyaan'
                                        : 'Tambah Pertanyaan'}
                                </h2>

                                <p className="mt-1 text-xs text-slate-500">
                                    Atur detail dan jenis jawaban pertanyaan.
                                </p>
                            </div>

                            <button
                                onClick={closeModal}
                                className="rounded-xl bg-slate-100 p-2 text-slate-500 hover:bg-slate-200"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="max-h-[75vh] space-y-5 overflow-y-auto px-6 py-5"
                        >
                            {/* Label */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Pertanyaan *
                                </label>

                                <input
                                    value={fieldForm.data.label}
                                    onChange={(e) =>
                                        handleLabelChange(e.target.value)
                                    }
                                    className={inputClass}
                                    placeholder="Contoh: Siapa nama lengkap kamu?"
                                />

                                {fieldForm.errors.label && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {fieldForm.errors.label}
                                    </p>
                                )}
                            </div>

                            {/* Name */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Identitas Field *
                                </label>

                                <input
                                    value={fieldForm.data.name}
                                    onChange={(e) =>
                                        fieldForm.setData(
                                            'name',
                                            e.target.value,
                                        )
                                    }
                                    className={inputClass}
                                    placeholder="nama_lengkap"
                                />

                                <p className="mt-1 text-xs text-slate-400">
                                    Digunakan sebagai identitas jawaban di
                                    database.
                                </p>

                                {fieldForm.errors.name && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {fieldForm.errors.name}
                                    </p>
                                )}
                            </div>

                            {/* Description */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Deskripsi / Petunjuk
                                </label>

                                <textarea
                                    value={fieldForm.data.description}
                                    onChange={(e) =>
                                        fieldForm.setData(
                                            'description',
                                            e.target.value,
                                        )
                                    }
                                    rows={2}
                                    className={inputClass}
                                    placeholder="Petunjuk tambahan untuk pengisi..."
                                />
                            </div>

                            {/* Type */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Jenis Jawaban *
                                </label>

                                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                    {fieldTypes.map((type) => {
                                        const info =
                                            fieldTypeInfo[type] ?? {
                                                label: type,
                                                icon: FileText,
                                            };

                                        const Icon = info.icon;

                                        return (
                                            <button
                                                key={type}
                                                type="button"
                                                onClick={() =>
                                                    handleTypeChange(type)
                                                }
                                                className={`flex items-center gap-2 rounded-xl border p-3 text-left text-xs font-semibold transition ${
                                                    fieldForm.data.type === type
                                                        ? 'border-sky-400 bg-sky-50 text-sky-700 ring-2 ring-sky-100'
                                                        : 'border-slate-100 text-slate-600 hover:border-sky-200 hover:bg-sky-50/30'
                                                }`}
                                            >
                                                <Icon size={17} />
                                                {info.label}
                                            </button>
                                        );
                                    })}
                                </div>

                                {fieldForm.errors.type && (
                                    <p className="mt-1 text-xs text-red-500">
                                        {fieldForm.errors.type}
                                    </p>
                                )}
                            </div>

                            {/* Options */}
                            {needsOptions && (
                                <div className="rounded-2xl border border-sky-100 bg-sky-50/40 p-4">
                                    <div className="mb-3">
                                        <label className="text-sm font-semibold text-slate-700">
                                            Pilihan Jawaban *
                                        </label>

                                        <p className="mt-1 text-xs text-slate-500">
                                            Tambahkan pilihan yang dapat
                                            dipilih oleh pengisi.
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        {fieldForm.data.options.map(
                                            (option, index) => (
                                                <div
                                                    key={index}
                                                    className="flex items-center gap-2"
                                                >
                                                    <input
                                                        value={option}
                                                        onChange={(e) =>
                                                            updateOption(
                                                                index,
                                                                e.target.value,
                                                            )
                                                        }
                                                        className={inputClass}
                                                        placeholder={`Pilihan ${index + 1}`}
                                                    />

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            removeOption(index)
                                                        }
                                                        className="rounded-lg bg-red-50 p-2.5 text-red-500 hover:bg-red-100"
                                                    >
                                                        <X size={17} />
                                                    </button>
                                                </div>
                                            ),
                                        )}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={addOption}
                                        className="mt-3 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-sky-600 shadow-sm transition hover:bg-sky-50"
                                    >
                                        <Plus size={15} />
                                        Tambah Pilihan
                                    </button>

                                    {fieldForm.errors.options && (
                                        <p className="mt-2 text-xs text-red-500">
                                            {fieldForm.errors.options}
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* Sort Order */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Urutan Pertanyaan
                                </label>

                                <input
                                    type="number"
                                    min="0"
                                    value={fieldForm.data.sort_order}
                                    onChange={(e) =>
                                        fieldForm.setData(
                                            'sort_order',
                                            Number(e.target.value),
                                        )
                                    }
                                    className={inputClass}
                                />
                            </div>

                            {/* Required */}
                            <div className="rounded-2xl bg-sky-50/70 p-4">
                                <label className="flex cursor-pointer items-center gap-3">
                                    <input
                                        type="checkbox"
                                        checked={fieldForm.data.is_required}
                                        onChange={(e) =>
                                            fieldForm.setData(
                                                'is_required',
                                                e.target.checked,
                                            )
                                        }
                                        className="h-4 w-4 rounded border-sky-300 text-sky-500 focus:ring-sky-400"
                                    />

                                    <span>
                                        <strong className="block text-sm text-slate-700">
                                            Wajib Diisi
                                        </strong>

                                        <span className="text-xs text-slate-500">
                                            Pengisi harus menjawab pertanyaan
                                            ini sebelum mengirim formulir.
                                        </span>
                                    </span>
                                </label>
                            </div>

                            {/* Actions */}
                            <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                    Batal
                                </button>

                                <button
                                    type="submit"
                                    disabled={fieldForm.processing}
                                    className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-600 disabled:opacity-50"
                                >
                                    <Save size={16} />

                                    {fieldForm.processing
                                        ? 'Menyimpan...'
                                        : editingField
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