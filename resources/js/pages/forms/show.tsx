import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    FileText,
    Send,
    CheckCircle2,
} from 'lucide-react';

interface FormField {
    id: number;
    label: string;
    name: string;
    description: string | null;
    type: string;
    options: string[] | null;
    is_required: boolean;
}

interface DiscordDivision {
    id: string;
    name: string;
}

interface FormItem {
    id: number;
    title: string;
    slug: string;
    type: string;
    category: string | null;
    description: string | null;
    fields: FormField[];
}

interface Props {
    form: FormItem;
    hasSubmitted: boolean;
    availableDivisions: DiscordDivision[];
}

export default function FormSubmission({
    form,
    hasSubmitted,
    availableDivisions,
}: Props) {
    const initialAnswers = Object.fromEntries(
        form.fields.map((field) => [
            field.name,
            field.type === 'checkbox' ? [] : '',
        ]),
    );

    const { data, setData, post, processing, errors } = useForm({
        division: '',
        answers: initialAnswers as Record<string, string | string[]>,
    });

    const isStaffRecruitment = form.type === 'staff_recruitment';

    const handleChange = (name: string, value: string | string[]) => {
        setData('answers', {
            ...data.answers,
            [name]: value,
        });
    };

    const handleCheckbox = (
        name: string,
        option: string,
        checked: boolean,
    ) => {
        const current = (data.answers[name] as string[]) || [];

        handleChange(
            name,
            checked
                ? [...current, option]
                : current.filter((item) => item !== option),
        );
    };

    const submit = (event: React.FormEvent) => {
        event.preventDefault();

        post(`/forms/${form.slug}`, {
            preserveScroll: true,
        });
    };

    const renderField = (field: FormField) => {
        const value = data.answers[field.name];

        const inputClass =
            'w-full rounded-xl border border-sky-100 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-4 focus:ring-sky-100';

        switch (field.type) {
            case 'textarea':
                return (
                    <textarea
                        rows={5}
                        value={(value as string) || ''}
                        onChange={(e) =>
                            handleChange(field.name, e.target.value)
                        }
                        placeholder="Tuliskan jawaban kamu..."
                        className={inputClass}
                    />
                );

            case 'email':
                return (
                    <input
                        type="email"
                        value={(value as string) || ''}
                        onChange={(e) =>
                            handleChange(field.name, e.target.value)
                        }
                        placeholder="nama@email.com"
                        className={inputClass}
                    />
                );

            case 'number':
                return (
                    <input
                        type="number"
                        value={(value as string) || ''}
                        onChange={(e) =>
                            handleChange(field.name, e.target.value)
                        }
                        placeholder="Masukkan angka"
                        className={inputClass}
                    />
                );

            case 'date':
                return (
                    <input
                        type="date"
                        value={(value as string) || ''}
                        onChange={(e) =>
                            handleChange(field.name, e.target.value)
                        }
                        className={inputClass}
                    />
                );

            case 'select':
                return (
                    <select
                        value={(value as string) || ''}
                        onChange={(e) =>
                            handleChange(field.name, e.target.value)
                        }
                        className={inputClass}
                    >
                        <option value="">Pilih jawaban</option>
                        {field.options?.map((option) => (
                            <option key={option} value={option}>
                                {option}
                            </option>
                        ))}
                    </select>
                );

            case 'radio':
                return (
                    <div className="space-y-3">
                        {field.options?.map((option) => (
                            <label
                                key={option}
                                className="flex cursor-pointer items-center gap-3 text-sm text-slate-600"
                            >
                                <input
                                    type="radio"
                                    name={field.name}
                                    value={option}
                                    checked={value === option}
                                    onChange={() =>
                                        handleChange(field.name, option)
                                    }
                                    className="h-4 w-4 accent-sky-500"
                                />
                                {option}
                            </label>
                        ))}
                    </div>
                );

            case 'checkbox':
                return (
                    <div className="space-y-3">
                        {field.options?.map((option) => (
                            <label
                                key={option}
                                className="flex cursor-pointer items-center gap-3 text-sm text-slate-600"
                            >
                                <input
                                    type="checkbox"
                                    checked={(
                                        (value as string[]) || []
                                    ).includes(option)}
                                    onChange={(e) =>
                                        handleCheckbox(
                                            field.name,
                                            option,
                                            e.target.checked,
                                        )
                                    }
                                    className="h-4 w-4 rounded accent-sky-500"
                                />
                                {option}
                            </label>
                        ))}
                    </div>
                );

            default:
                return (
                    <input
                        type="text"
                        value={(value as string) || ''}
                        onChange={(e) =>
                            handleChange(field.name, e.target.value)
                        }
                        placeholder="Masukkan jawaban kamu..."
                        className={inputClass}
                    />
                );
        }
    };

    return (
        <>
            <Head title={`${form.title} - Murphy Community`} />

            <main className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-blue-50 px-5 pb-24 pt-36">
                <div className="mx-auto max-w-3xl">
                    <Link
                        href="/forms"
                        className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-sky-600 transition hover:text-sky-800"
                    >
                        <ArrowLeft size={17} />
                        Kembali ke Form Center
                    </Link>

                    <div className="mb-8 overflow-hidden rounded-3xl border border-white/80 bg-white/70 shadow-xl shadow-sky-100/60 backdrop-blur-xl">
                        <div className="h-3 bg-gradient-to-r from-sky-400 via-blue-400 to-cyan-300" />

                        <div className="p-7 md:p-10">
                            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-sky-600">
                                <FileText size={28} />
                            </div>

                            {form.category && (
                                <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-700">
                                    {form.category}
                                </span>
                            )}

                            <h1 className="mt-4 text-3xl font-extrabold text-slate-900 md:text-4xl">
                                {form.title}
                            </h1>

                            {form.description && (
                                <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-500">
                                    {form.description}
                                </p>
                            )}

                            <div className="mt-6 border-t border-sky-100 pt-5 text-xs text-slate-400">
                                {form.fields.length} Pertanyaan
                                <span className="mx-2">•</span>
                                <span className="text-rose-500">
                                    * Wajib diisi
                                </span>
                            </div>
                        </div>
                    </div>

                    {isStaffRecruitment && hasSubmitted ? (
                        <div className="rounded-3xl border border-emerald-100 bg-white/80 p-8 text-center shadow-lg shadow-sky-100/40 backdrop-blur-xl">
                            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                                <CheckCircle2 size={34} />
                            </div>

                            <h2 className="text-xl font-extrabold text-slate-800">
                                Kamu Sudah Mendaftar!
                            </h2>

                            <p className="mt-3 text-sm leading-7 text-slate-500">
                                Pendaftaran untuk formulir Oprec ini sudah
                                pernah kamu kirim. Kamu tidak dapat mengirim
                                pendaftaran kedua pada formulir yang sama.
                            </p>

                            <Link
                                href="/forms"
                                className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-sky-600"
                            >
                                <ArrowLeft size={16} />
                                Kembali ke Form Center
                            </Link>
                        </div>
                    ) : (
                        <form onSubmit={submit} className="space-y-5">
                            {isStaffRecruitment && (
                                <div className="rounded-3xl border border-white/80 bg-white/75 p-6 shadow-lg shadow-sky-100/40 backdrop-blur-xl md:p-8">
                                    <div className="mb-5">
                                        <h2 className="text-base font-bold text-slate-800">
                                            Pilih Divisi yang Ingin Kamu Daftarkan
                                            <span className="ml-1 text-rose-500">
                                                *
                                            </span>
                                        </h2>

                                        <p className="mt-2 text-sm leading-6 text-slate-400">
                                            Pilih satu divisi sesuai minat dan
                                            kemampuan kamu. Setiap member hanya
                                            dapat memilih satu divisi untuk
                                            formulir Oprec ini.
                                        </p>
                                    </div>

                                    {availableDivisions.length > 0 ? (
                                        <div className="space-y-3">
                                            {availableDivisions.map((division) => (
                                                <label
                                                    key={division.id}
                                                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                                                        data.division === division.id
                                                            ? 'border-sky-400 bg-sky-50'
                                                            : 'border-sky-100 bg-white/70 hover:border-sky-300'
                                                    }`}
                                                >
                                                    <input
                                                        type="radio"
                                                        name="division"
                                                        value={division.id}
                                                        checked={
                                                            data.division === division.id
                                                        }
                                                        onChange={() =>
                                                            setData(
                                                                'division',
                                                                division.id,
                                                            )
                                                        }
                                                        className="h-4 w-4 accent-sky-500"
                                                    />

                                                    <span className="text-sm font-semibold text-slate-700">
                                                        {division.name}
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-700">
                                            Pilihan divisi belum tersedia.
                                            Silakan hubungi administrator.
                                        </p>
                                    )}

                                    {errors.division && (
                                        <p className="mt-3 text-xs font-medium text-rose-500">
                                            {errors.division}
                                        </p>
                                    )}
                                </div>
                            )}

                            {form.fields.map((field, index) => (
                                <div
                                    key={field.id}
                                    className="rounded-3xl border border-white/80 bg-white/75 p-6 shadow-lg shadow-sky-100/40 backdrop-blur-xl md:p-8"
                                >
                                    <div className="mb-5">
                                        <h2 className="text-base font-bold text-slate-800">
                                            {index + 1}. {field.label}
                                            {field.is_required && (
                                                <span className="ml-1 text-rose-500">
                                                    *
                                                </span>
                                            )}
                                        </h2>

                                        {field.description && (
                                            <p className="mt-2 text-sm leading-6 text-slate-400">
                                                {field.description}
                                            </p>
                                        )}
                                    </div>

                                    {renderField(field)}

                                    {errors[`answers.${field.name}`] && (
                                        <p className="mt-2 text-xs font-medium text-rose-500">
                                            {errors[`answers.${field.name}`]}
                                        </p>
                                    )}
                                </div>
                            ))}

                            <div className="flex flex-col gap-4 pt-3 sm:flex-row sm:items-center sm:justify-between">
                                <Link
                                    href="/forms"
                                    className="text-center text-sm font-semibold text-slate-400 transition hover:text-sky-600"
                                >
                                    Batalkan
                                </Link>

                                <button
                                    type="submit"
                                    disabled={
                                        processing ||
                                        (isStaffRecruitment &&
                                            availableDivisions.length === 0)
                                    }
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-sky-200 transition hover:-translate-y-0.5 hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {processing ? (
                                        'Mengirim...'
                                    ) : (
                                        <>
                                            <Send size={17} />
                                            Kirim Form
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </main>
        </>
    );
}