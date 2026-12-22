import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ClipboardList,
    UserRound,
    CalendarDays,
    Mail,
    FileText,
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

interface FormItem {
    id: number;
    title: string;
    category: string | null;
    fields: FormField[];
}

interface Submission {
    id: number;
    form: FormItem;
    user: {
        id: number;
        name: string;
        email: string | null;
    } | null;
    submitter_name: string | null;
    submitter_email: string | null;
    discord_user_id: string | null;
    answers: Record<string, string | string[] | number | null>;
    status: string;
    admin_notes: string | null;
    reviewed_at: string | null;
    created_at: string;
    reviewer: {
        id: number;
        name: string;
    } | null;
}

interface Props {
    submission: Submission;
}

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

const formatDate = (date: string) =>
    new Date(date).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

const formatAnswer = (
    answer: string | string[] | number | null | undefined,
) => {
    if (answer === null || answer === undefined || answer === '') {
        return 'Tidak dijawab';
    }

    if (Array.isArray(answer)) {
        return answer.length ? answer.join(', ') : 'Tidak dijawab';
    }

    return String(answer);
};

export default function SubmissionShow({ submission }: Props) {
    const submitterName =
        submission.submitter_name ||
        submission.user?.name ||
        'Pengguna';

    const submitterEmail =
        submission.submitter_email ||
        submission.user?.email ||
        'Tidak tersedia';

    return (
        <>
            <Head title={`Submission #${submission.id}`} />

            <div className="space-y-6">
                <div>
                    <Link
                        href="/admin/form-submissions"
                        className="inline-flex items-center gap-2 text-sm font-medium text-sky-600 hover:text-sky-700"
                    >
                        <ArrowLeft size={17} />
                        Kembali ke Submission
                    </Link>

                    <div className="mt-4">
                        <p className="text-sm font-medium text-sky-600">
                            Form Management
                        </p>
                        <h1 className="mt-1 text-2xl font-bold text-slate-800">
                            Detail Submission
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Submission #{submission.id}
                        </p>
                    </div>
                </div>

                <div className="grid w-full grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.8fr)]">
                    <div className="min-w-0 space-y-6">
                        <div className="rounded-2xl border border-sky-100 bg-white p-6 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-sky-100 p-3 text-sky-600">
                                    <UserRound size={21} />
                                </div>
                                <div>
                                    <h2 className="font-bold text-slate-800">
                                        Informasi Pengaju
                                    </h2>
                                    <p className="text-xs text-slate-400">
                                        Identitas pengguna yang mengirim form
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 grid gap-5 sm:grid-cols-2">
                                <div>
                                    <p className="text-xs text-slate-400">
                                        Nama
                                    </p>
                                    <p className="mt-1 font-semibold text-slate-800">
                                        {submitterName}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-400">
                                        Email
                                    </p>
                                    <p className="mt-1 flex items-center gap-2 font-medium text-slate-700">
                                        <Mail size={15} />
                                        {submitterEmail}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-400">
                                        Discord User ID
                                    </p>
                                    <p className="mt-1 font-medium text-slate-700">
                                        {submission.discord_user_id ||
                                            'Tidak tersedia'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-400">
                                        Tanggal Pengajuan
                                    </p>
                                    <p className="mt-1 flex items-center gap-2 font-medium text-slate-700">
                                        <CalendarDays size={15} />
                                        {formatDate(submission.created_at)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-sky-100 bg-white p-6 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="rounded-xl bg-sky-100 p-3 text-sky-600">
                                    <ClipboardList size={21} />
                                </div>
                                <div>
                                    <h2 className="font-bold text-slate-800">
                                        Jawaban Submission
                                    </h2>
                                    <p className="text-xs text-slate-400">
                                        {submission.form?.title}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 space-y-5">
                                {submission.form?.fields?.map(
                                    (field, index) => (
                                        <div
                                            key={field.id}
                                            className="rounded-xl border border-slate-100 bg-slate-50/70 p-4"
                                        >
                                            <p className="text-xs font-semibold text-sky-600">
                                                Pertanyaan {index + 1}
                                            </p>

                                            <h3 className="mt-2 font-semibold text-slate-800">
                                                {field.label}
                                                {field.is_required && (
                                                    <span className="ml-1 text-red-500">
                                                        *
                                                    </span>
                                                )}
                                            </h3>

                                            {field.description && (
                                                <p className="mt-1 text-sm text-slate-400">
                                                    {field.description}
                                                </p>
                                            )}

                                            <div className="mt-3 rounded-lg bg-white p-4 text-sm leading-relaxed whitespace-pre-wrap text-slate-700">
                                                {formatAnswer(
                                                    submission.answers?.[
                                                        field.name
                                                    ],
                                                )}
                                            </div>
                                        </div>
                                    ),
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="min-w-0 space-y-6">
                        <div className="rounded-2xl border border-sky-100 bg-white p-6 shadow-sm">
                            <h2 className="font-bold text-slate-800">
                                Informasi Form
                            </h2>

                            <div className="mt-5 space-y-4">
                                <div>
                                    <p className="text-xs text-slate-400">
                                        Nama Form
                                    </p>
                                    <p className="mt-1 font-semibold text-slate-800">
                                        {submission.form?.title}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-400">
                                        Kategori
                                    </p>
                                    <p className="mt-1 font-medium text-slate-700">
                                        {submission.form?.category || '-'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-400">
                                        Total Pertanyaan
                                    </p>
                                    <p className="mt-1 font-medium text-slate-700">
                                        {submission.form?.fields?.length || 0}{' '}
                                        pertanyaan
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-sky-100 bg-white p-6 shadow-sm">
                            <h2 className="font-bold text-slate-800">
                                Status Pengajuan
                            </h2>

                            <div className="mt-4">
                                <span
                                    className={`inline-flex rounded-full px-4 py-2 text-sm font-semibold ${
                                        statusStyle[submission.status] ||
                                        'bg-slate-100 text-slate-600'
                                    }`}
                                >
                                    {statusLabel[submission.status] ||
                                        submission.status}
                                </span>
                            </div>

                            {submission.reviewed_at && (
                                <div className="mt-5 border-t border-slate-100 pt-4">
                                    <p className="text-xs text-slate-400">
                                        Ditinjau pada
                                    </p>
                                    <p className="mt-1 text-sm font-medium text-slate-700">
                                        {formatDate(submission.reviewed_at)}
                                    </p>

                                    <p className="mt-4 text-xs text-slate-400">
                                        Ditinjau oleh
                                    </p>
                                    <p className="mt-1 text-sm font-medium text-slate-700">
                                        {submission.reviewer?.name || '-'}
                                    </p>
                                </div>
                            )}
                        </div>

                        {submission.admin_notes && (
                            <div className="rounded-2xl border border-amber-100 bg-amber-50 p-6">
                                <h2 className="font-bold text-amber-800">
                                    Catatan Admin
                                </h2>
                                <p className="mt-3 text-sm leading-relaxed whitespace-pre-wrap text-amber-700">
                                    {submission.admin_notes}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
