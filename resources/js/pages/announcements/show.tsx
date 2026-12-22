import { Head, Link } from '@inertiajs/react';

interface Announcement {
    id: number;
    title: string;
    slug: string;
    content: string;
    excerpt: string | null;
    thumbnail: string | null;
    category: string;
    published_at: string;
    author: string;
}

interface Props {
    announcement: Announcement;
}

export default function AnnouncementShow({
    announcement,
}: Props) {
    return (
        <>
            <Head title={announcement.title} />

            <main className="min-h-screen px-6 py-32">
                <article className="mx-auto max-w-4xl">

                    <Link
                        href="/announcements"
                        className="mb-8 inline-flex text-sm font-medium text-sky-500 hover:text-sky-700"
                    >
                        ← Back to Announcements
                    </Link>

                    <div className="rounded-3xl border border-sky-100 bg-white/80 p-6 shadow-sm backdrop-blur-xl md:p-10">

                        <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-600">
                            {announcement.category}
                        </span>

                        <h1 className="mt-6 text-3xl font-bold leading-tight text-slate-800 md:text-4xl">
                            {announcement.title}
                        </h1>

                        <div className="mt-5 flex flex-wrap gap-4 text-sm text-slate-400">
                            <span>{announcement.author}</span>

                            <span>
                                {new Date(
                                    announcement.published_at
                                ).toLocaleDateString('id-ID')}
                            </span>
                        </div>

                        {announcement.thumbnail && (
                            <img
                                src={`/storage/${announcement.thumbnail}`}
                                alt={announcement.title}
                                className="mt-8 w-full rounded-2xl object-cover"
                            />
                        )}

                        <div className="mt-8 whitespace-pre-line leading-8 text-slate-600">
                            {announcement.content}
                        </div>

                    </div>
                </article>
            </main>
        </>
    );
}
