import { Head, Link, useForm } from "@inertiajs/react";
import { FormEvent } from "react";
import {
    CalendarDays,
    Clock,
    MapPin,
    Users,
    ArrowLeft,
    Cloud,
    CheckCircle2,
    AlertCircle,
} from "lucide-react";

interface EventQuestion {
    id: number;
    question: string;
    type: "text" | "textarea" | "number" | "select" | "radio" | "checkbox";
    options: string[];
    is_required: boolean;
}

interface EventData {
    id: number;
    title: string;
    slug: string;
    description: string | null;
    banner: string | null;
    location: string | null;
    starts_at: string | null;
    ends_at: string | null;
    registration_opens_at: string | null;
    registration_closes_at: string | null;
    capacity: number | null;
    registered_count: number;
    remaining_capacity: number | null;
    registration_available: boolean;
    questions: EventQuestion[];
}

interface Props {
    event: EventData;
    isAuthenticated: boolean;
    userRegistration: {
        id: number;
        status: "pending" | "approved" | "rejected";
    } | null;
}

type AnswerValue = string | string[];

export default function EventShow({ event, isAuthenticated, userRegistration }: Props) {
    const { data, setData, post, processing, errors } = useForm<{
        answers: Record<number, AnswerValue>;
    }>({
        answers: {},
    });

    const formatDate = (date: string | null) => {
        if (!date) return "Belum ditentukan";

        return new Date(date).toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    };

    const formatTime = (date: string | null) => {
        if (!date) return "";

        return (
            new Date(date).toLocaleTimeString("id-ID", {
                hour: "2-digit",
                minute: "2-digit",
            }) + " WIB"
        );
    };

    const updateAnswer = (questionId: number, value: AnswerValue) => {
        setData("answers", {
            ...data.answers,
            [questionId]: value,
        });
    };

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        post(`/events/${event.id}/registrations`, {
            preserveScroll: true,
        });
    };

    const statusLabel = {
        pending: "Menunggu Persetujuan",
        approved: "Pendaftaran Disetujui",
        rejected: "Pendaftaran Ditolak",
    };

    return (
        <>
            <Head title={`${event.title} | Murphy Community`} />

            <main className="min-h-screen bg-gradient-to-br from-sky-50 via-white to-blue-100 px-5 py-12 md:px-8">
                <div className="mx-auto max-w-5xl">
                    {/* Back Button */}
                    <Link
                        href="/#events"
                        className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-sky-700 transition hover:text-sky-950"
                    >
                        <ArrowLeft size={17} />
                        Kembali ke Homepage
                    </Link>

                    {/* Event Banner */}
                    <div className="relative overflow-hidden rounded-3xl border border-white/80 bg-white/60 shadow-xl shadow-sky-100/50 backdrop-blur-xl">
                        <div className="relative flex h-64 items-center justify-center overflow-hidden bg-gradient-to-br from-sky-200 to-blue-100 md:h-96">
                            {event.banner ? (
                                <img
                                    src={event.banner}
                                    alt={event.title}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <Cloud size={100} className="text-white/80" />
                            )}

                            <div className="absolute inset-0 bg-gradient-to-t from-sky-950/50 via-transparent to-transparent" />

                            <div className="absolute bottom-7 left-7 right-7">
                                <span className="rounded-full border border-white/40 bg-white/20 px-4 py-2 text-xs font-bold tracking-widest text-white backdrop-blur-md">
                                    MURPHY COMMUNITY EVENT
                                </span>

                                <h1 className="mt-4 text-3xl font-extrabold text-white drop-shadow-lg md:text-5xl">
                                    {event.title}
                                </h1>
                            </div>
                        </div>

                        {/* Event Information */}
                        <div className="grid gap-5 p-6 sm:grid-cols-2 md:grid-cols-3 md:p-8">
                            <InfoItem
                                icon={<CalendarDays size={20} />}
                                label="Tanggal"
                                value={formatDate(event.starts_at)}
                            />

                            <InfoItem
                                icon={<Clock size={20} />}
                                label="Waktu"
                                value={
                                    event.starts_at
                                        ? formatTime(event.starts_at)
                                        : "Belum ditentukan"
                                }
                            />

                            <InfoItem
                                icon={<MapPin size={20} />}
                                label="Lokasi"
                                value={event.location || "Belum ditentukan"}
                            />

                            <InfoItem
                                icon={<Users size={20} />}
                                label="Pendaftar"
                                value={`${event.registered_count} anggota`}
                            />

                            <InfoItem
                                icon={<Users size={20} />}
                                label="Sisa Kuota"
                                value={
                                    event.remaining_capacity === null
                                        ? "Tidak terbatas"
                                        : `${event.remaining_capacity} slot`
                                }
                            />
                        </div>
                    </div>

                    {/* Event Description */}
                    <section className="mt-8 rounded-3xl border border-white/80 bg-white/60 p-7 shadow-lg shadow-sky-100/40 backdrop-blur-xl md:p-9">
                        <h2 className="text-xl font-extrabold text-sky-950">Tentang Event</h2>

                        <div className="mt-4 whitespace-pre-line text-sm leading-8 text-slate-600">
                            {event.description || "Belum ada deskripsi event."}
                        </div>
                    </section>

                    {/* Registration Section */}
                    <section
                        id="registration"
                        className="mt-8 rounded-3xl border border-white/80 bg-white/70 p-7 shadow-lg shadow-sky-100/40 backdrop-blur-xl md:p-9"
                    >
                        <div>
                            <span className="text-xs font-bold tracking-[0.2em] text-sky-500">
                                JOIN THE EVENT
                            </span>

                            <h2 className="mt-2 text-2xl font-extrabold text-sky-950">
                                Formulir Pendaftaran
                            </h2>

                            <p className="mt-2 text-sm leading-7 text-slate-500">
                                Lengkapi formulir berikut untuk bergabung dalam kegiatan Murphy
                                Community.
                            </p>
                        </div>

                        <div className="mt-7">
                            {!isAuthenticated ? (
                                <div className="rounded-2xl border border-sky-100 bg-sky-50/80 p-6 text-center">
                                    <AlertCircle size={32} className="mx-auto text-sky-500" />

                                    <h3 className="mt-3 font-bold text-sky-950">
                                        Login Diperlukan
                                    </h3>

                                    <p className="mt-2 text-sm text-slate-500">
                                        Silakan login menggunakan akun Discord sebelum mendaftar
                                        event.
                                    </p>

                                    <a
                                        href="/auth/discord/redirect"
                                        className="mt-5 inline-flex rounded-xl bg-sky-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-sky-200 transition hover:bg-sky-600"
                                    >
                                        Login dengan Discord
                                    </a>
                                </div>
                            ) : userRegistration ? (
                                <div className="rounded-2xl border border-sky-100 bg-sky-50/80 p-6 text-center">
                                    <CheckCircle2 size={35} className="mx-auto text-sky-500" />

                                    <h3 className="mt-3 font-bold text-sky-950">
                                        {statusLabel[userRegistration.status]}
                                    </h3>

                                    <p className="mt-2 text-sm text-slate-500">
                                        Kamu sudah mengirimkan pendaftaran untuk event ini.
                                    </p>

                                    <span className="mt-4 inline-block rounded-full bg-white px-4 py-2 text-xs font-bold uppercase text-sky-700">
                                        {userRegistration.status}
                                    </span>
                                </div>
                            ) : !event.registration_available ? (
                                <div className="rounded-2xl border border-amber-100 bg-amber-50 p-6 text-center">
                                    <AlertCircle size={32} className="mx-auto text-amber-500" />

                                    <h3 className="mt-3 font-bold text-amber-900">
                                        Pendaftaran Tidak Tersedia
                                    </h3>

                                    <p className="mt-2 text-sm text-amber-700">
                                        Pendaftaran event belum dibuka, sudah ditutup, atau kuota
                                        telah penuh.
                                    </p>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    {event.questions.length > 0 ? (
                                        event.questions.map((question, index) => (
                                            <div key={question.id}>
                                                <label className="mb-3 block text-sm font-bold text-sky-950">
                                                    {index + 1}. {question.question}
                                                    {question.is_required && (
                                                        <span className="ml-1 text-red-500">*</span>
                                                    )}
                                                </label>

                                                {question.type === "text" && (
                                                    <input
                                                        type="text"
                                                        required={question.is_required}
                                                        value={
                                                            (data.answers[question.id] as string) ||
                                                            ""
                                                        }
                                                        onChange={(e) =>
                                                            updateAnswer(
                                                                question.id,
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="w-full rounded-xl border border-sky-100 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                                                        placeholder="Masukkan jawaban..."
                                                    />
                                                )}

                                                {question.type === "textarea" && (
                                                    <textarea
                                                        required={question.is_required}
                                                        rows={4}
                                                        value={
                                                            (data.answers[question.id] as string) ||
                                                            ""
                                                        }
                                                        onChange={(e) =>
                                                            updateAnswer(
                                                                question.id,
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="w-full rounded-xl border border-sky-100 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                                                        placeholder="Tuliskan jawaban..."
                                                    />
                                                )}

                                                {question.type === "number" && (
                                                    <input
                                                        type="number"
                                                        required={question.is_required}
                                                        value={
                                                            (data.answers[question.id] as string) ||
                                                            ""
                                                        }
                                                        onChange={(e) =>
                                                            updateAnswer(
                                                                question.id,
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="w-full rounded-xl border border-sky-100 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
                                                        placeholder="Masukkan angka..."
                                                    />
                                                )}

                                                {question.type === "select" && (
                                                    <select
                                                        required={question.is_required}
                                                        value={
                                                            (data.answers[question.id] as string) ||
                                                            ""
                                                        }
                                                        onChange={(e) =>
                                                            updateAnswer(
                                                                question.id,
                                                                e.target.value,
                                                            )
                                                        }
                                                        className="w-full rounded-xl border border-sky-100 bg-white/80 px-4 py-3 text-sm text-slate-700 outline-none focus:border-sky-400"
                                                    >
                                                        <option value="">Pilih jawaban</option>

                                                        {question.options.map((option) => (
                                                            <option key={option} value={option}>
                                                                {option}
                                                            </option>
                                                        ))}
                                                    </select>
                                                )}

                                                {question.type === "radio" && (
                                                    <div className="space-y-3">
                                                        {question.options.map((option) => (
                                                            <label
                                                                key={option}
                                                                className="flex cursor-pointer items-center gap-3 rounded-xl border border-sky-100 bg-white/70 p-4 text-sm text-slate-600 transition hover:bg-sky-50"
                                                            >
                                                                <input
                                                                    type="radio"
                                                                    name={`question-${question.id}`}
                                                                    required={
                                                                        question.is_required &&
                                                                        !data.answers[question.id]
                                                                    }
                                                                    checked={
                                                                        data.answers[
                                                                            question.id
                                                                        ] === option
                                                                    }
                                                                    onChange={() =>
                                                                        updateAnswer(
                                                                            question.id,
                                                                            option,
                                                                        )
                                                                    }
                                                                    className="accent-sky-500"
                                                                />

                                                                {option}
                                                            </label>
                                                        ))}
                                                    </div>
                                                )}

                                                {question.type === "checkbox" && (
                                                    <div className="space-y-3">
                                                        {question.options.map((option) => {
                                                            const selected =
                                                                (data.answers[
                                                                    question.id
                                                                ] as string[]) || [];

                                                            return (
                                                                <label
                                                                    key={option}
                                                                    className="flex cursor-pointer items-center gap-3 rounded-xl border border-sky-100 bg-white/70 p-4 text-sm text-slate-600 transition hover:bg-sky-50"
                                                                >
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={selected.includes(
                                                                            option,
                                                                        )}
                                                                        onChange={(e) => {
                                                                            const updated = e.target
                                                                                .checked
                                                                                ? [
                                                                                      ...selected,
                                                                                      option,
                                                                                  ]
                                                                                : selected.filter(
                                                                                      (item) =>
                                                                                          item !==
                                                                                          option,
                                                                                  );

                                                                            updateAnswer(
                                                                                question.id,
                                                                                updated,
                                                                            );
                                                                        }}
                                                                        className="h-4 w-4 accent-sky-500"
                                                                    />

                                                                    {option}
                                                                </label>
                                                            );
                                                        })}
                                                    </div>
                                                )}

                                                {errors[
                                                    `answers.${question.id}` as keyof typeof errors
                                                ] && (
                                                    <p className="mt-2 text-xs text-red-500">
                                                        {
                                                            errors[
                                                                `answers.${question.id}` as keyof typeof errors
                                                            ]
                                                        }
                                                    </p>
                                                )}
                                            </div>
                                        ))
                                    ) : (
                                        <p className="rounded-xl bg-sky-50 p-5 text-sm text-sky-700">
                                            Belum ada pertanyaan pendaftaran untuk event ini.
                                        </p>
                                    )}

                                    {(errors as Record<string, string | undefined>).event && (
                                        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
                                            {(errors as Record<string, string | undefined>).event}
                                        </p>
                                    )}

                                    {errors.answers && (
                                        <p className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
                                            {errors.answers}
                                        </p>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="w-full rounded-xl bg-gradient-to-r from-sky-500 to-blue-500 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-sky-200 transition hover:-translate-y-0.5 hover:from-sky-600 hover:to-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {processing
                                            ? "Mengirim Pendaftaran..."
                                            : "Daftar Event Sekarang"}
                                    </button>

                                    <p className="text-center text-xs text-slate-400">
                                        Pendaftaran akan menunggu persetujuan admin Murphy
                                        Community.
                                    </p>
                                </form>
                            )}
                        </div>
                    </section>

                    {/* Footer */}
                    <div className="py-10 text-center text-xs text-slate-400">
                        © {new Date().getFullYear()} Murphy Community. Made with care for our
                        community.
                    </div>
                </div>
            </main>
        </>
    );
}

function InfoItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
    return (
        <div className="flex items-start gap-3">
            <div className="rounded-xl bg-sky-100 p-3 text-sky-600">{icon}</div>

            <div className="min-w-0">
                <p className="text-xs font-medium text-slate-400">{label}</p>

                <p className="mt-1 break-words text-sm font-bold text-sky-950">{value}</p>
            </div>
        </div>
    );
}
