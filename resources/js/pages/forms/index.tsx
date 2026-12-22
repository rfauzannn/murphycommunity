import { Head, Link } from "@inertiajs/react";
import { useState } from "react";
import { FileText, ArrowRight, Clock, ClipboardList, X, LogIn, MessageCircle } from "lucide-react";

interface FormItem {
    id: number;
    title: string;
    slug: string;
    category: string | null;
    description: string | null;
    cover_image: string | null;
    fields_count: number;
    closed_at: string | null;
}

interface Props {
    forms: FormItem[];
    auth: {
        user: {
            id: number;
        } | null;
    };
}

export default function FormCenter({ forms, auth }: Props) {
    const [selectedForm, setSelectedForm] = useState<string | null>(null);

    const handleFormClick = (slug: string) => {
        if (!auth.user) {
            setSelectedForm(slug);
            return;
        }

        window.location.href = `/forms/${slug}`;
    };

    return (
        <>
            <Head title="Form Center - Murphy Community" />

            <main className="min-h-screen bg-gradient-to-b from-sky-50 via-white to-blue-50 px-5 pb-24 pt-32">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-14 text-center">
                        <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/70 px-4 py-2 text-sm font-semibold text-sky-700 shadow-sm backdrop-blur">
                            <FileText size={16} />
                            Murphy Community
                        </span>

                        <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 md:text-6xl">
                            Form <span className="text-sky-500">Center</span>
                        </h1>

                        <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-500 md:text-lg">
                            Temukan berbagai formulir pendaftaran, pengajuan, dan kolaborasi bersama
                            Murphy Community.
                        </p>
                    </div>

                    {forms.length > 0 ? (
                        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {forms.map((item) => (
                                <div
                                    key={item.id}
                                    className="group overflow-hidden rounded-3xl border border-white/80 bg-white/70 shadow-lg shadow-sky-100/60 backdrop-blur-xl transition duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-sky-200/60"
                                >
                                    {item.cover_image ? (
                                        <img
                                            src={item.cover_image}
                                            alt={item.title}
                                            className="h-44 w-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-44 items-center justify-center bg-gradient-to-br from-sky-100 via-blue-50 to-white">
                                            <FileText size={48} className="text-sky-300" />
                                        </div>
                                    )}

                                    <div className="p-6">
                                        <div className="mb-4 flex items-center justify-between gap-3">
                                            <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-sky-700">
                                                {item.category || "General"}
                                            </span>

                                            <span className="flex items-center gap-1 text-xs text-slate-400">
                                                <ClipboardList size={14} />
                                                {item.fields_count} Pertanyaan
                                            </span>
                                        </div>

                                        <h2 className="text-xl font-bold text-slate-800 transition group-hover:text-sky-600">
                                            {item.title}
                                        </h2>

                                        <p className="mt-3 min-h-12 text-sm leading-6 text-slate-500">
                                            {item.description ||
                                                "Silakan buka formulir ini untuk melihat informasi lebih lanjut."}
                                        </p>

                                        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-5">
                                            <div className="flex items-start gap-1 text-xs text-slate-400">
                                                <Clock size={14} className="mt-0.5 shrink-0" />

                                                {item.closed_at ? (
                                                    <div className="flex flex-col">
                                                        <span>
                                                            Ditutup{" "}
                                                            {new Date(
                                                                item.closed_at,
                                                            ).toLocaleDateString("id-ID", {
                                                                day: "2-digit",
                                                                month: "long",
                                                                year: "numeric",
                                                            })}
                                                        </span>

                                                        <span>
                                                            Pukul{" "}
                                                            {new Date(
                                                                item.closed_at,
                                                            ).toLocaleTimeString("id-ID", {
                                                                hour: "2-digit",
                                                                minute: "2-digit",
                                                                hour12: false,
                                                            })}{" "}
                                                            WIB
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span>Terbuka</span>
                                                )}
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => handleFormClick(item.slug)}
                                                className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-sky-200 transition hover:bg-sky-600"
                                            >
                                                Isi Form
                                                <ArrowRight size={16} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-3xl border border-sky-100 bg-white/70 px-6 py-20 text-center shadow-sm backdrop-blur">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-100 text-sky-500">
                                <FileText size={30} />
                            </div>

                            <h2 className="mt-6 text-xl font-bold text-slate-800">
                                Belum Ada Form Tersedia
                            </h2>

                            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                                Saat ini belum ada formulir yang dibuka. Silakan kunjungi kembali
                                halaman ini nanti.
                            </p>
                        </div>
                    )}
                </div>
            </main>

            {selectedForm && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-5 backdrop-blur-sm"
                    onClick={() => setSelectedForm(null)}
                >
                    <div
                        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/80 bg-white/90 p-8 shadow-2xl shadow-sky-900/20 backdrop-blur-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={() => setSelectedForm(null)}
                            className="absolute right-5 top-5 rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        >
                            <X size={20} />
                        </button>

                        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-100 text-sky-600">
                            <LogIn size={30} />
                        </div>

                        <h2 className="text-center text-2xl font-extrabold text-slate-800">
                            Login Diperlukan
                        </h2>

                        <p className="mt-3 text-center text-sm leading-7 text-slate-500">
                            Silakan login menggunakan akun Discord kamu terlebih dahulu untuk
                            mengisi formulir Murphy Community.
                        </p>

                        <a
                            href={`/auth/discord/redirect?redirect=${encodeURIComponent(`/forms/${selectedForm}`)}`}
                            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#5865F2] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-[#4752C4]"
                        >
                            <MessageCircle size={19} />
                            Login dengan Discord
                        </a>

                        <button
                            type="button"
                            onClick={() => setSelectedForm(null)}
                            className="mt-4 w-full rounded-xl px-6 py-3 text-sm font-semibold text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                        >
                            Nanti Saja
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}
