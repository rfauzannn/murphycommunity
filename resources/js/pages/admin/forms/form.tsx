import { Head, Link, useForm } from "@inertiajs/react";
import { ArrowLeft, Plus, Trash2, Save, FileText, GripVertical, Copy, X } from "lucide-react";
import { useState } from "react";

type FieldType =
    | "text"
    | "textarea"
    | "email"
    | "number"
    | "date"
    | "select"
    | "radio"
    | "checkbox";

interface FieldDraft {
    id?: number;
    label: string;
    name: string;
    description: string;
    type: FieldType;
    options: string[];
    is_required: boolean;
    sort_order: number;
}

interface DiscordRole {
    id: string;
    name: string;
    color: number;
    position: number;
}

interface ExistingForm {
    id: number;
    title: string;
    type: "general" | "staff_recruitment";
    divisions: string[] | null;
    slug: string;
    category: string | null;
    description: string | null;
    cover_image: string | null;
    is_published: boolean;
    requires_login: boolean;
    published_at: string | null;
    closed_at: string | null;
    sort_order: number;
    fields: FieldDraft[];
}

interface Props {
    form: ExistingForm | null;
    fieldTypes: string[];
    discordRoles: DiscordRole[];
}

interface FormData {
    title: string;
    type: "general" | "staff_recruitment";
    divisions: string[];
    slug: string;
    category: string;
    description: string;
    cover_image: string;
    is_published: boolean;
    requires_login: boolean;
    published_at: string;
    closed_at: string;
    sort_order: number;
    fields: FieldDraft[];
}

const fieldTypeLabels: Record<FieldType, string> = {
    text: "Jawaban singkat",
    textarea: "Paragraf",
    email: "Email",
    number: "Angka",
    date: "Tanggal",
    select: "Dropdown",
    radio: "Pilihan ganda",
    checkbox: "Kotak centang",
};

const defaultField = (order: number): FieldDraft => ({
    label: "",
    name: "",
    description: "",
    type: "text",
    options: [],
    is_required: false,
    sort_order: order,
});

const staffRecruitmentFields = (): FieldDraft[] => [
    {
        label: "Pengalaman",
        name: "pengalaman",
        description: "Ceritakan pengalaman organisasi atau pengalaman relevan lainnya.",
        type: "textarea",
        options: [],
        is_required: true,
        sort_order: 0,
    },
    {
        label: "Alasan Mendaftar",
        name: "alasan_mendaftar",
        description: "Jelaskan alasan kamu ingin bergabung dengan divisi ini.",
        type: "textarea",
        options: [],
        is_required: true,
        sort_order: 1,
    },
];

const toDatetimeLocal = (value: string | null) => {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    const pad = (number: number) => String(number).padStart(2, "0");

    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const slugify = (value: string) =>
    value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

export default function FormPage({ form, fieldTypes, discordRoles }: Props) {
    const [slugManuallyEdited, setSlugManuallyEdited] = useState(Boolean(form?.slug));

    const formState = useForm<FormData>({
        type: form?.type ?? "general",
        divisions: form?.divisions ?? [],
        title: form?.title ?? "",
        slug: form?.slug ?? "",
        category: form?.category ?? "",
        description: form?.description ?? "",
        cover_image: form?.cover_image ?? "",
        is_published: form?.is_published ?? false,
        requires_login: form?.requires_login ?? true,
        published_at: toDatetimeLocal(form?.published_at ?? null),
        closed_at: toDatetimeLocal(form?.closed_at ?? null),
        sort_order: form?.sort_order ?? 0,
        fields:
            form?.fields?.map((field, index) => ({
                ...field,
                description: field.description ?? "",
                options: field.options ?? [],
                sort_order: field.sort_order ?? index,
            })) ?? [],
    });

    const { data, setData, processing, errors } = formState;

    const changeFormType = (type: "general" | "staff_recruitment") => {
        setData("type", type);

        if (type === "staff_recruitment") {
            setData("requires_login", true);
            setData("fields", staffRecruitmentFields());

            if (!data.category) {
                setData("category", "Recruitment");
            }
        } else {
            setData("divisions", []);
            setData("fields", []);
        }
    };

    const toggleDivision = (roleId: string) => {
        const selected = data.divisions;

        if (selected.includes(roleId)) {
            setData(
                "divisions",
                selected.filter((id) => id !== roleId),
            );
        } else {
            setData("divisions", [...selected, roleId]);
        }
    };

    const updateField = (index: number, updates: Partial<FieldDraft>) => {
        setData(
            "fields",
            data.fields.map((field, i) => (i === index ? { ...field, ...updates } : field)),
        );
    };

    const addField = () => {
        setData("fields", [...data.fields, defaultField(data.fields.length)]);
    };

    const duplicateField = (index: number) => {
        const original = data.fields[index];

        const duplicated: FieldDraft = {
            ...original,
            id: undefined,
            name: "",
            label: original.label ? `${original.label} (Salinan)` : "",
            options: [...original.options],
            sort_order: data.fields.length,
        };

        const fields = [...data.fields];
        fields.splice(index + 1, 0, duplicated);

        setData(
            "fields",
            fields.map((field, i) => ({
                ...field,
                sort_order: i,
            })),
        );
    };

    const removeField = (index: number) => {
        if (!confirm("Yakin ingin menghapus pertanyaan ini?")) return;

        setData(
            "fields",
            data.fields
                .filter((_, i) => i !== index)
                .map((field, i) => ({
                    ...field,
                    sort_order: i,
                })),
        );
    };

    const addOption = (index: number) => {
        const field = data.fields[index];

        updateField(index, {
            options: [...field.options, `Pilihan ${field.options.length + 1}`],
        });
    };

    const updateOption = (fieldIndex: number, optionIndex: number, value: string) => {
        const options = [...data.fields[fieldIndex].options];
        options[optionIndex] = value;

        updateField(fieldIndex, { options });
    };

    const removeOption = (fieldIndex: number, optionIndex: number) => {
        const options = data.fields[fieldIndex].options.filter((_, i) => i !== optionIndex);

        updateField(fieldIndex, { options });
    };

    const submit = (event: React.FormEvent) => {
        event.preventDefault();

        formState.transform((data) => ({
            ...data,
            fields: data.fields.map((field, index) => ({
                ...field,
                sort_order: index,
            })),
        }));

        if (form) {
            formState.put(`/admin/forms/${form.id}`, {
                preserveScroll: true,
            });
        } else {
            formState.post("/admin/forms", {
                preserveScroll: true,
            });
        }
    };

    const isChoiceField = (type: FieldType) => ["select", "radio", "checkbox"].includes(type);

    return (
        <>
            <Head title={form ? "Edit Form" : "Buat Form Baru"} />

            <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-4xl">
                    {/* Header */}
                    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <Link
                                href="/admin/forms"
                                className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-sky-600"
                            >
                                <ArrowLeft size={16} />
                                Kembali ke Form Center
                            </Link>

                            <h1 className="text-2xl font-bold text-slate-800">
                                {form ? "Edit Form" : "Buat Form Baru"}
                            </h1>

                            <p className="mt-1 text-sm text-slate-500">
                                Atur informasi dan pertanyaan form dalam satu halaman.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => {
                                const element = document.getElementById("form-preview");
                                element?.scrollIntoView({ behavior: "smooth" });
                            }}
                            className="rounded-xl border border-sky-200 bg-white px-4 py-2.5 text-sm font-semibold text-sky-700 transition hover:bg-sky-50"
                        >
                            Lihat Pengaturan
                        </button>
                    </div>

                    <form onSubmit={submit} className="space-y-6">
                        {/* Informasi Form */}
                        <section className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm">
                            <div className="h-2 bg-gradient-to-r from-sky-400 via-blue-400 to-cyan-300" />

                            <div className="space-y-5 p-6">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-xl bg-sky-100 p-3 text-sky-600">
                                        <FileText size={22} />
                                    </div>

                                    <div>
                                        <h2 className="font-bold text-slate-800">Informasi Form</h2>
                                        <p className="text-sm text-slate-500">
                                            Informasi dasar formulir.
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Jenis Form *
                                        </label>

                                        <select
                                            value={data.type}
                                            onChange={(e) =>
                                                changeFormType(
                                                    e.target.value as
                                                        | "general"
                                                        | "staff_recruitment",
                                                )
                                            }
                                            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-sky-400"
                                        >
                                            <option value="general">Form Umum</option>
                                            <option value="staff_recruitment">Oprec Staff</option>
                                        </select>

                                        {errors.type && (
                                            <p className="mt-1 text-xs text-red-500">
                                                {errors.type}
                                            </p>
                                        )}
                                    </div>

                                    {data.type === "staff_recruitment" && (
                                        <div className="mt-5">
                                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                                Divisi yang Dibuka *
                                            </label>

                                            <p className="mb-3 text-xs text-slate-500">
                                                Pilih satu atau beberapa role Discord yang ingin
                                                dibuka untuk rekrutmen ini.
                                            </p>

                                            {discordRoles.length === 0 ? (
                                                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
                                                    Role Discord belum berhasil dimuat. Periksa
                                                    koneksi bot Discord dan coba muat ulang halaman.
                                                </div>
                                            ) : (
                                                <div className="grid gap-3 sm:grid-cols-2">
                                                    {discordRoles.map((role) => (
                                                        <label
                                                            key={role.id}
                                                            className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                                                                data.divisions.includes(role.id)
                                                                    ? "border-sky-400 bg-sky-50"
                                                                    : "border-slate-200 bg-white hover:border-sky-200"
                                                            }`}
                                                        >
                                                            <input
                                                                type="checkbox"
                                                                checked={data.divisions.includes(
                                                                    role.id,
                                                                )}
                                                                onChange={() =>
                                                                    toggleDivision(role.id)
                                                                }
                                                                className="h-4 w-4 rounded border-slate-300 text-sky-500 focus:ring-sky-400"
                                                            />

                                                            <div className="min-w-0">
                                                                <span className="block text-sm font-semibold text-slate-700">
                                                                    {role.name}
                                                                </span>
                                                                <span className="text-xs text-slate-400">
                                                                    Role ID: {role.id}
                                                                </span>
                                                            </div>
                                                        </label>
                                                    ))}
                                                </div>
                                            )}

                                            {errors.divisions && (
                                                <p className="mt-2 text-xs text-red-500">
                                                    {errors.divisions}
                                                </p>
                                            )}

                                            <p className="mt-3 text-xs text-slate-500">
                                                Divisi terpilih: {data.divisions.length}
                                            </p>
                                        </div>
                                    )}
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Judul Form *
                                    </label>
                                    <input
                                        value={data.title}
                                        onChange={(e) => {
                                            const title = e.target.value;
                                            setData("title", title);

                                            if (!slugManuallyEdited) {
                                                setData("slug", slugify(title));
                                            }
                                        }}
                                        placeholder="Contoh: Staff Recruitment Murphy"
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                                    />
                                    {errors.title && (
                                        <p className="mt-1 text-xs text-red-500">{errors.title}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Slug *
                                    </label>
                                    <input
                                        value={data.slug}
                                        onChange={(e) => {
                                            setSlugManuallyEdited(true);
                                            setData("slug", slugify(e.target.value));
                                        }}
                                        placeholder="staff-recruitment"
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                                    />
                                    {errors.slug && (
                                        <p className="mt-1 text-xs text-red-500">{errors.slug}</p>
                                    )}
                                </div>

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Kategori
                                        </label>
                                        <input
                                            value={data.category}
                                            onChange={(e) => setData("category", e.target.value)}
                                            placeholder="Contoh: Recruitment"
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-sky-400"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Urutan Tampilan
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={data.sort_order}
                                            onChange={(e) =>
                                                setData("sort_order", Number(e.target.value))
                                            }
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-sky-400"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Deskripsi
                                    </label>
                                    <textarea
                                        rows={4}
                                        value={data.description}
                                        onChange={(e) => setData("description", e.target.value)}
                                        placeholder="Jelaskan tujuan dan informasi form..."
                                        className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-sky-400"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        URL Gambar Cover
                                    </label>
                                    <input
                                        value={data.cover_image}
                                        onChange={(e) => setData("cover_image", e.target.value)}
                                        placeholder="https://..."
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-sky-400"
                                    />
                                </div>
                            </div>
                        </section>

                        {/* Pertanyaan */}
                        {data.type === "general" ? (
                            <section className="space-y-5">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <h2 className="text-lg font-bold text-slate-800">
                                            Pertanyaan Form
                                        </h2>
                                        <p className="text-sm text-slate-500">
                                            Tambahkan pertanyaan yang harus dijawab pengguna.
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={addField}
                                        className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-600"
                                    >
                                        <Plus size={17} />
                                        Tambah Pertanyaan
                                    </button>
                                </div>

                                {data.fields.length === 0 && (
                                    <div className="rounded-2xl border-2 border-dashed border-sky-200 bg-white px-6 py-12 text-center">
                                        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-sky-50 text-sky-500">
                                            <FileText size={25} />
                                        </div>

                                        <h3 className="font-semibold text-slate-700">
                                            Belum ada pertanyaan
                                        </h3>

                                        <p className="mt-1 text-sm text-slate-500">
                                            Mulai tambahkan pertanyaan untuk form ini.
                                        </p>

                                        <button
                                            type="button"
                                            onClick={addField}
                                            className="mt-5 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-600"
                                        >
                                            + Tambahkan Pertanyaan
                                        </button>
                                    </div>
                                )}

                                {data.fields.map((field, index) => (
                                    <div
                                        key={field.id ?? `new-${index}`}
                                        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-sky-200"
                                    >
                                        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-3">
                                            <div className="flex items-center gap-2 text-sm font-semibold text-slate-500">
                                                <GripVertical size={17} />
                                                Pertanyaan {index + 1}
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => duplicateField(index)}
                                                    title="Duplikat pertanyaan"
                                                    className="rounded-lg p-2 text-slate-400 transition hover:bg-sky-50 hover:text-sky-600"
                                                >
                                                    <Copy size={16} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => removeField(index)}
                                                    title="Hapus pertanyaan"
                                                    className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="space-y-5 p-5">
                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <div>
                                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                                        Pertanyaan *
                                                    </label>
                                                    <input
                                                        value={field.label}
                                                        onChange={(e) =>
                                                            updateField(index, {
                                                                label: e.target.value,
                                                            })
                                                        }
                                                        placeholder="Masukkan pertanyaan..."
                                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-sky-400"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                                        Tipe Jawaban
                                                    </label>
                                                    <select
                                                        value={field.type}
                                                        onChange={(e) => {
                                                            const type = e.target
                                                                .value as FieldType;

                                                            updateField(index, {
                                                                type,
                                                                options: isChoiceField(type)
                                                                    ? field.options.length
                                                                        ? field.options
                                                                        : ["Pilihan 1"]
                                                                    : [],
                                                            });
                                                        }}
                                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-sky-400"
                                                    >
                                                        {fieldTypes.map((type) => (
                                                            <option key={type} value={type}>
                                                                {fieldTypeLabels[
                                                                    type as FieldType
                                                                ] ?? type}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>

                                            <div>
                                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                                    Deskripsi / Petunjuk
                                                </label>
                                                <input
                                                    value={field.description}
                                                    onChange={(e) =>
                                                        updateField(index, {
                                                            description: e.target.value,
                                                        })
                                                    }
                                                    placeholder="Petunjuk tambahan untuk pengguna (opsional)"
                                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-sky-400"
                                                />
                                            </div>

                                            {isChoiceField(field.type) && (
                                                <div className="rounded-xl bg-slate-50 p-4">
                                                    <label className="mb-3 block text-sm font-semibold text-slate-700">
                                                        Opsi Jawaban
                                                    </label>

                                                    <div className="space-y-2">
                                                        {field.options.map(
                                                            (option, optionIndex) => (
                                                                <div
                                                                    key={optionIndex}
                                                                    className="flex items-center gap-2"
                                                                >
                                                                    <span className="text-slate-400">
                                                                        {field.type === "checkbox"
                                                                            ? "☐"
                                                                            : "○"}
                                                                    </span>

                                                                    <input
                                                                        value={option}
                                                                        onChange={(e) =>
                                                                            updateOption(
                                                                                index,
                                                                                optionIndex,
                                                                                e.target.value,
                                                                            )
                                                                        }
                                                                        className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-sky-400"
                                                                    />

                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            removeOption(
                                                                                index,
                                                                                optionIndex,
                                                                            )
                                                                        }
                                                                        className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-500"
                                                                    >
                                                                        <X size={15} />
                                                                    </button>
                                                                </div>
                                                            ),
                                                        )}
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() => addOption(index)}
                                                        className="mt-3 text-sm font-semibold text-sky-600 hover:text-sky-700"
                                                    >
                                                        + Tambah opsi
                                                    </button>
                                                </div>
                                            )}

                                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                                                <span className="text-xs text-slate-400">
                                                    Identitas:{" "}
                                                    {field.name || "Dibuat otomatis saat disimpan"}
                                                </span>

                                                <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-600">
                                                    <input
                                                        type="checkbox"
                                                        checked={field.is_required}
                                                        onChange={(e) =>
                                                            updateField(index, {
                                                                is_required: e.target.checked,
                                                            })
                                                        }
                                                        className="h-4 w-4 rounded border-slate-300 text-sky-500 focus:ring-sky-400"
                                                    />
                                                    Wajib diisi
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </section>
                        ) : (
                            <section className="rounded-2xl border border-sky-100 bg-white p-6 shadow-sm">
                                <h2 className="font-bold text-slate-800">Template Oprec Staff</h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Pertanyaan berikut disediakan otomatis oleh sistem.
                                </p>

                                <div className="mt-5 space-y-3">
                                    {staffRecruitmentFields().map((field) => (
                                        <div
                                            key={field.name}
                                            className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                                        >
                                            <p className="font-semibold text-slate-700">
                                                {field.label} *
                                            </p>
                                            <p className="mt-1 text-sm text-slate-500">
                                                {field.description}
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-4 rounded-xl bg-sky-50 p-4 text-sm text-sky-800">
                                    Identitas Discord seperti username, display name, dan User ID
                                    akan diambil otomatis dari akun Discord pendaftar.
                                </div>
                            </section>
                        )}
                        {/* Pengaturan */}
                        <section
                            id="form-preview"
                            className="rounded-2xl border border-sky-100 bg-white p-6 shadow-sm"
                        >
                            <h2 className="mb-5 font-bold text-slate-800">Pengaturan Form</h2>

                            <div className="space-y-5">
                                <label className="flex cursor-pointer items-start gap-3">
                                    <input
                                        type="checkbox"
                                        checked={data.is_published}
                                        onChange={(e) => setData("is_published", e.target.checked)}
                                        className="mt-1 h-4 w-4 rounded border-slate-300 text-sky-500 focus:ring-sky-400"
                                    />
                                    <span>
                                        <span className="block text-sm font-semibold text-slate-700">
                                            Publikasikan form
                                        </span>
                                        <span className="text-xs text-slate-500">
                                            Form dapat ditampilkan kepada pengguna.
                                        </span>
                                    </span>
                                </label>

                                <label className="flex cursor-pointer items-start gap-3">
                                    <input
                                        type="checkbox"
                                        checked={data.requires_login}
                                        onChange={(e) =>
                                            setData("requires_login", e.target.checked)
                                        }
                                        className="mt-1 h-4 w-4 rounded border-slate-300 text-sky-500 focus:ring-sky-400"
                                    />
                                    <span>
                                        <span className="block text-sm font-semibold text-slate-700">
                                            Wajib login
                                        </span>
                                        <span className="text-xs text-slate-500">
                                            Pengguna harus login sebelum mengisi form.
                                        </span>
                                    </span>
                                </label>
                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Mulai Publikasi
                                        </label>
                                        <input
                                            type="datetime-local"
                                            value={data.published_at}
                                            onChange={(e) =>
                                                setData("published_at", e.target.value)
                                            }
                                            className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-sky-400"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Tutup Form
                                        </label>
                                        <input
                                            type="datetime-local"
                                            value={data.closed_at}
                                            onChange={(e) => setData("closed_at", e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-sky-400"
                                        />
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Submit */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-10">
                            <Link
                                href="/admin/forms"
                                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                            >
                                Batal
                            </Link>

                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-sky-200 transition hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <Save size={17} />
                                {processing
                                    ? "Menyimpan..."
                                    : form
                                      ? "Simpan Perubahan"
                                      : "Buat Form"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}
