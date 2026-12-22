import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';

const discordInvite = 'https://discord.gg/mU33xUbyf7';

const navigation = [
    { label: 'Form Center', href: '/forms' },
];

interface AuthUser {
    name: string;
    discord_avatar?: string | null;
    discord_global_name?: string | null;
    discord_username?: string | null;
}

interface SharedProps extends Record<string, unknown> {
    auth?: {
        user: AuthUser | null;
    };
}

function DiscordMark() {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="h-5 w-5"
            aria-hidden="true"
        >
            <path d="M19.27 5.33A18.2 18.2 0 0 0 14.8 3.95l-.22.45a16.8 16.8 0 0 0-5.16 0l-.23-.45a18.1 18.1 0 0 0-4.46 1.38C1.9 9.5 1.14 13.57 1.52 17.58a18.3 18.3 0 0 0 5.48 2.77l1.18-1.92c-.65-.24-1.27-.55-1.85-.92l.45-.35c3.56 1.65 7.42 1.65 10.94 0l.46.35c-.59.37-1.21.68-1.86.92l1.18 1.92a18.3 18.3 0 0 0 5.48-2.77c.45-4.65-.77-8.68-3.71-12.25ZM8.55 15.3c-1.07 0-1.94-.98-1.94-2.18s.85-2.18 1.94-2.18 1.96.98 1.94 2.18c0 1.2-.85 2.18-1.94 2.18Zm6.9 0c-1.07 0-1.94-.98-1.94-2.18s.85-2.18 1.94-2.18 1.96.98 1.94 2.18c0 1.2-.85 2.18-1.94 2.18Z" />
        </svg>
    );
}

export default function MurphyLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { auth } = usePage<SharedProps>().props;
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <div className="min-h-screen bg-white">
            {/* NAVBAR */}
            <header className="fixed left-0 top-0 z-50 w-full px-5 pt-5 md:px-10">
                <nav className="mx-auto flex max-w-7xl items-center justify-between rounded-2xl border border-white/70 bg-white/50 px-5 py-4 shadow-lg shadow-sky-100/40 backdrop-blur-2xl md:px-8">
                    <Link href="/" className="flex items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sky-100 shadow-md">
                            <img
                                src="/image/logo.jpg"
                                alt="Murphy Cloud"
                                className="h-10 w-10 rounded-full object-cover"
                            />
                        </div>

                        <div className="flex flex-col items-start">
                            <span className="ml-4 text-lg font-extrabold leading-tight tracking-tight text-sky-950">
                                Murphy | Welcome Home
                                <span className="text-sky-500">.</span>
                            </span>

                            <div className="mt-1 inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/60 px-3 py-1 text-[9px] font-bold tracking-[0.16em] text-sky-700 shadow-sm backdrop-blur-md">
                                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                                YOUR SECOND HOME ON DISCORD
                            </div>
                        </div>
                    </Link>

                    <div className="hidden items-center gap-6 lg:flex">
                        {navigation.map((item) => (
                            <Link
                                key={item.label}
                                href={item.href}
                                className="text-sm font-semibold text-slate-600 transition hover:text-sky-500"
                            >
                                {item.label}
                            </Link>
                        ))}
                    </div>

                    <div className="hidden items-center gap-3 md:flex">
                        <a
                            href={discordInvite}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-xl bg-sky-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-sky-200 transition hover:-translate-y-0.5 hover:bg-sky-600"
                        >
                            Join Discord ↗
                        </a>

                        {auth?.user ? (
                            <div className="flex items-center gap-3 rounded-xl border border-sky-100 bg-white/70 px-3 py-2">
                                {auth.user.discord_avatar ? (
                                    <img
                                        src={auth.user.discord_avatar}
                                        alt={auth.user.name}
                                        className="h-9 w-9 rounded-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-100 font-bold text-sky-700">
                                        {auth.user.name.charAt(0).toUpperCase()}
                                    </div>
                                )}

                                <span className="max-w-32 truncate text-sm font-semibold text-sky-900">
                                    {auth.user.discord_global_name ||
                                        auth.user.discord_username ||
                                        auth.user.name}
                                </span>

                                <Link
                                    href="/logout"
                                    method="post"
                                    as="button"
                                    className="rounded-lg px-3 py-2 text-xs font-bold text-rose-500 transition hover:bg-rose-50"
                                >
                                    Logout
                                </Link>
                            </div>
                        ) : (
                            <a
                                href="/auth/discord/redirect"
                                className="inline-flex items-center gap-2 rounded-xl bg-[#5865F2] px-5 py-3 text-sm font-semibold text-white shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#4752C4] hover:shadow-xl"
                            >
                                <DiscordMark />
                                Login dengan Discord
                            </a>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={() => setMenuOpen(!menuOpen)}
                        className="rounded-xl border border-sky-100 bg-white/70 px-4 py-2 text-xl text-sky-700 md:hidden"
                        aria-label="Toggle navigation"
                        aria-expanded={menuOpen}
                    >
                        {menuOpen ? '✕' : '☰'}
                    </button>
                </nav>

                {menuOpen && (
                    <div className="mx-auto mt-2 max-w-7xl rounded-2xl border border-white/70 bg-white/90 p-5 shadow-xl backdrop-blur-xl md:hidden">
                        {navigation.map((item) => (
                            <Link
                                key={item.label}
                                href={item.href}
                                onClick={() => setMenuOpen(false)}
                                className="block rounded-xl px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-sky-50 hover:text-sky-600"
                            >
                                {item.label}
                            </Link>
                        ))}

                        <a
                            href={discordInvite}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-3 block rounded-xl bg-sky-500 px-4 py-3 text-center text-sm font-bold text-white"
                        >
                            Join Discord ↗
                        </a>

                        {auth?.user ? (
                            <div className="mt-3 flex items-center justify-between rounded-xl border border-sky-100 bg-white/70 p-3">
                                <div className="flex min-w-0 items-center gap-3">
                                    {auth.user.discord_avatar ? (
                                        <img
                                            src={auth.user.discord_avatar}
                                            alt={auth.user.name}
                                            className="h-9 w-9 rounded-full object-cover"
                                        />
                                    ) : (
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-100 font-bold text-sky-700">
                                            {auth.user.name.charAt(0).toUpperCase()}
                                        </div>
                                    )}

                                    <span className="truncate text-sm font-semibold text-sky-900">
                                        {auth.user.discord_global_name ||
                                            auth.user.discord_username ||
                                            auth.user.name}
                                    </span>
                                </div>

                                <Link
                                    href="/logout"
                                    method="post"
                                    as="button"
                                    className="ml-3 rounded-lg px-3 py-2 text-xs font-bold text-rose-500 hover:bg-rose-50"
                                >
                                    Logout
                                </Link>
                            </div>
                        ) : (
                            <a
                                href="/auth/discord/redirect"
                                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#5865F2] px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-[#4752C4]"
                            >
                                <DiscordMark />
                                Login dengan Discord
                            </a>
                        )}
                    </div>
                )}
            </header>

            {/* PAGE CONTENT */}
            <div className="min-h-screen">
                {children}
            </div>

            {/* FOOTER */}
            <footer className="border-t border-sky-100 bg-white/50 px-6 py-12 backdrop-blur-xl">
                <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-7 md:flex-row">
                    <div className="text-center md:text-left">
                        <h3 className="text-xl font-extrabold text-sky-700">
                            Murphy Community
                        </h3>
                        <p className="mt-2 text-xs text-slate-500">
                            Your place, your people.
                        </p>
                    </div>

                    <div className="flex flex-wrap justify-center gap-6 text-xs font-semibold text-slate-500">
                        {navigation.map((item) => (
                            <Link
                                key={item.label}
                                href={item.href}
                                className="hover:text-sky-500"
                            >
                                {item.label}
                            </Link>
                        ))}
                    </div>

                    <a
                        href={discordInvite}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm font-bold text-sky-600 hover:text-sky-800"
                    >
                        Discord ↗
                    </a>
                </div>

                <div className="mx-auto mt-10 max-w-6xl border-t border-sky-100 pt-6 text-center text-xs text-slate-400">
                    © {new Date().getFullYear()} Murphy Community. All rights reserved.
                </div>
            </footer>
        </div>
    );
}
