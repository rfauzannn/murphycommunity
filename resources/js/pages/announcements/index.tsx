import { Head, Link } from '@inertiajs/react';

interface Announcement {
    id: number;
    title: string;
    slug: string;
    excerpt: string;
    thumbnail: string | null;
    category: string;
    published_at: string;
    author: string;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface Props {
    announcements: {
        data: Announcement[];
        links: PaginationLink[];
        current_page: number;
        last_page: number;
    };
}

export default function AnnouncementIndex({
    announcements,
}: Props) {
    return (
        <>
            <Head title="Announcements" />

            <main className="min-h-screen px-6 py-32">
                <div className="mx-auto max-w-6xl">

                    <div className="mb-12 text-center">
                        <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-sky-500">
                            Murphy Community
                        </p>

                        <h1 className="text-4xl font-bold text-slate-800">
                            Announcements
                        </h1>

                        <p className="mt-3 text-slate-500">
                            Stay updated with the latest news
                            and announcements from Murphy.
                        </p>
                    </div>

                    {announcements.data.length > 0 ? (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

                            {announcements.data.map((item) => (
                                <Link
                                    key={item.id}
                                    href={`/announcements/${item.slug}`}
                                    className="group overflow-hidden rounded-2xl border border-sky-100 bg-white/70 shadow-sm backdrop-blur-xl transition hover:-translate-y-1 hover:shadow-lg"
                                >
                                    {item.thumbnail && (
                                        <img
                                            src={`/storage/${item.thumbnail}`}
                                            alt={item.title}
                                            className="h-48 w-full object-cover"
                                        />
                                    )}

                                    <div className="p-6">

                                        <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-sky-600">
                                            {item.category}
                                        </span>

                                        <h2 className="mt-4 text-xl font-bold text-slate-800 transition group-hover:text-sky-500">
                                            {item.title}
                                        </h2>

                                        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-500">
                                            {item.excerpt}
                                        </p>

                                        <div className="mt-6 flex items-center justify-between text-xs text-slate-400">
                                            <span>{item.author}</span>

                                            <span>
                                                {new Date(
                                                    item.published_at
                                                ).toLocaleDateString('id-ID')}
                                            </span>
                                        </div>

                                    </div>
                                </Link>
                            ))}

                        </div>
                    ) : (
                        <div className="rounded-2xl border border-sky-100 bg-white/70 p-12 text-center">
                            <h2 className="text-xl font-semibold text-slate-700">
                                No announcements yet
                            </h2>

                            <p className="mt-2 text-slate-500">
                                Stay tuned for upcoming updates!
                            </p>
                        </div>
                    )}

                    {/* Pagination */}
                    <div className="mt-12 flex flex-wrap justify-center gap-2">
                        {announcements.links.map((link, index) => (
                            <Link
                                key={index}
                                href={link.url ?? '#'}
                                preserveScroll
                                className={`rounded-lg px-4 py-2 text-sm ${
                                    link.active
                                        ? 'bg-sky-500 text-white'
                                        : 'bg-white text-slate-600 hover:bg-sky-50'
                                } ${
                                    !link.url
                                        ? 'pointer-events-none opacity-40'
                                        : ''
                                }`}
                                dangerouslySetInnerHTML={{
                                    __html: link.label,
                                }}
                            />
                        ))}
                    </div>

                </div>
            </main>
        </>
    );
}