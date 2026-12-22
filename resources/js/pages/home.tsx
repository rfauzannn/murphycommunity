import { useState, useEffect, type ReactNode } from "react";
import { Head, Link } from "@inertiajs/react";

const discordInvite = "https://discord.gg/mU33xUbyf7";

const heroTexts = [
    "A place to connect, share, and create memories.",

    "Welcome to Murphy Community. Sebuah tempat untuk bertemu teman baru, berbagi cerita, bermain bersama, dan menciptakan kenangan yang tidak terlupakan.",

    "Meet new people, make new friends. Temukan teman baru dan bangun koneksi bersama komunitas yang positif.",

    "Good people, good vibes, great memories. Nikmati berbagai aktivitas seru dan pengalaman bersama Murphy Community.",

    "Everyone has a place here. Jadilah bagian dari komunitas kami dan ciptakan cerita seru bersama.",
];

function AnimatedNumber({ value, duration = 2500 }: { value: number | string; duration?: number }) {
    const [count, setCount] = useState(0);

    useEffect(() => {
        const target = Number(value) || 0;

        if (target === 0) {
            setCount(0);
            return;
        }

        let startTime: number | undefined;
        let animationFrame: number;

        const animate = (timestamp: number) => {
            if (!startTime) startTime = timestamp;

            const progress = Math.min((timestamp - startTime) / duration, 1);

            const easeOut = 1 - Math.pow(1 - progress, 3);

            setCount(Math.floor(target * easeOut));

            if (progress < 1) {
                animationFrame = requestAnimationFrame(animate);
            }
        };

        animationFrame = requestAnimationFrame(animate);

        return () => cancelAnimationFrame(animationFrame);
    }, [value, duration]);

    return <>{count.toLocaleString("id-ID")}</>;
}

const navigation = [{ label: "Form Center", href: "/forms" }];

const features = [
    {
        icon: "☁",
        title: "Friendly Community",
        description: "Temukan teman baru dan bangun koneksi dalam lingkungan yang ramah.",
    },
    {
        icon: "🎮",
        title: "Gaming Together",
        description: "Mainkan game favorit, buat party, dan nikmati keseruan bersama.",
    },
    {
        icon: "✦",
        title: "Fun Events",
        description: "Ikuti berbagai event menarik, kompetisi, dan aktivitas komunitas.",
    },
];

function GlassCard({ children, className = "" }: { children: ReactNode; className?: string }) {
    return (
        <div
            className={`rounded-3xl border border-white/70 bg-white/45 shadow-[0_12px_40px_rgba(75,153,205,0.09)] backdrop-blur-xl ${className}`}
        >
            {children}
        </div>
    );
}

interface AnnouncementPreview {
    id: number;
    title: string;
    slug: string;
    excerpt: string;
    thumbnail: string | null;
    category: string;
    published_at: string;
    author: string;
}

interface EventItem {
    id: number;
    title: string;
    slug: string;
    description: string;
    banner: string | null;
    location: string | null;
    starts_at: string | null;
    ends_at: string | null;
}

interface AuthUser {
    id: number;
    name: string;
    discord_username?: string | null;
    discord_global_name?: string | null;
    discord_avatar?: string | null;
}

type StaffMember = {
    id: string;
    username: string;
    displayName: string;
    avatar: string;
    role: string;
    roleId: string;
};

type StaffGroup = {
    name: string;
    roleId: string;
    order: number;
    members: StaffMember[];
};

interface Props {
    announcements: AnnouncementPreview[];
    events: EventItem[];
    staff: StaffGroup[];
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

export default function Home({ announcements, auth, events, staff = [] }: Props) {
    const BOT_URL = "http://43.128.232.65:3001/api/discord/statistics";
    const [menuOpen, setMenuOpen] = useState(false);
    const [currentText, setCurrentText] = useState(0);
    const [statistics, setStatistics] = useState([
        { number: 0, label: "Bot", icon: "🤖" },
        { number: 0, label: "Total Anggota", icon: "♧" },
        { number: 0, label: "Manusia", icon: "👤" },
        { number: 0, label: "Online", icon: "✦" },
        { number: 0, label: "Di Voice", icon: "♫" },
    ]);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentText((prev) => (prev + 1) % heroTexts.length);
        }, 4000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const fetchStatistics = async () => {
            try {
                const response = await fetch(BOT_URL);

                if (!response.ok) {
                    throw new Error("Gagal mengambil statistik Discord");
                }

                const data = await response.json();

                setStatistics([
                    { number: Number(data.bots) || 0, label: "Bot", icon: "🤖" },
                    { number: Number(data.totalMembers) || 0, label: "Total Anggota", icon: "♧" },
                    { number: Number(data.humans) || 0, label: "Manusia", icon: "👤" },
                    { number: Number(data.online) || 0, label: "Online", icon: "✦" },
                    { number: Number(data.inVoice) || 0, label: "Di Voice", icon: "♫" },
                ]);
            } catch (error) {
                console.error("Gagal mengambil statistik Discord:", error);
            }
        };

        fetchStatistics();

        const interval = setInterval(fetchStatistics, 30000);

        return () => clearInterval(interval);
    }, []);

    const renderStaffRole = (roleName: string) => {
        const group = staff.find((item) => item.name === roleName);

        if (!group || group.members.length === 0) {
            return null;
        }

        return (
            <div className="flex flex-wrap justify-center gap-5">
                {group.members.map((member) => (
                    <GlassCard
                        key={`${member.id}-${member.roleId}`}
                        className="w-[calc(50%-10px)] max-w-[210px] p-5 transition duration-300 hover:-translate-y-2 sm:w-[190px] lg:w-[210px]"
                    >
                        <img
                            src={member.avatar}
                            alt={member.displayName}
                            className="mx-auto h-20 w-20 rounded-full border-4 border-white object-cover shadow-lg shadow-sky-200"
                        />

                        <h3 className="mt-4 break-words text-base font-bold text-sky-950">
                            {member.displayName}
                        </h3>

                        <p className="mt-1 truncate text-xs text-slate-400">@{member.username}</p>

                        <span className="mt-2 inline-block rounded-full bg-sky-100 px-4 py-1 text-xs font-bold text-sky-700">
                            {group.name}
                        </span>
                    </GlassCard>
                ))}
            </div>
        );
    };
    return (
        <>
            <main className="min-h-screen overflow-hidden bg-[#F1F9FF] text-[#244B68]">
                {/* HERO */}
                <section
                    id="home"
                    className="relative isolate flex min-h-[780px] items-center justify-center overflow-hidden px-6 pb-24 pt-40 text-center"
                >
                    {/* Background Video */}
                    <video
                        autoPlay
                        muted
                        loop
                        playsInline
                        className="absolute inset-0 -z-20 h-full w-full object-cover"
                    >
                        <source src="/image/bg.mp4" type="video/mp4" />
                    </video>

                    {/* Dark Overlay */}
                    <div className="absolute inset-0 -z-10 bg-sky-950/20" />
                    {/* Content */}
                    <div className="relative z-10 mx-auto w-full max-w-7xl translate-y-60">
                        <div className="text-center"></div>
                    </div>
                    {/* Bottom Transition */}
                    <div className="pointer-events-none absolute bottom-0 left-0 z-10 h-40 w-full bg-gradient-to-b from-transparent to-[#F1F9FF]" />
                </section>

                {/* STATISTICS */}
                <section className="relative z-10 mx-auto -mt-[-50px] max-w-6xl px-6">
                    <div className="grid grid-cols-2 gap-5 md:grid-cols-5">
                        {/* Statistics Heading */}
                        <div className="col-span-full mb-4 text-center">
                            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/60 px-4 py-1.5 text-xs font-semibold tracking-[0.2em] text-sky-600 backdrop-blur-md">
                                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                                COMMUNITY OVERVIEW
                            </span>

                            <h2 className="text-3xl font-extrabold tracking-tight text-slate-800 md:text-4xl">
                                Server{" "}
                                <span className="bg-gradient-to-r from-sky-500 to-cyan-400 bg-clip-text text-transparent">
                                    Statistics
                                </span>
                            </h2>

                            <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-slate-500 md:text-base">
                                Take a look at our growing community and discover what makes our
                                server special.
                            </p>

                            <div className="mx-auto mt-5 h-1 w-16 rounded-full bg-gradient-to-r from-sky-400 to-cyan-300" />
                        </div>

                        {/* Statistics Cards */}
                        {statistics.map((item) => (
                            <GlassCard
                                key={item.label}
                                className="p-6 text-center transition duration-300 hover:-translate-y-2"
                            >
                                <div className="text-3xl text-sky-500">{item.icon}</div>
                                <h3 className="mt-4 text-4xl font-extrabold text-sky-600">
                                    <AnimatedNumber value={item.number} duration={2500} />
                                </h3>
                                <p className="mt-2 text-sm font-medium text-slate-500">
                                    {item.label}
                                </p>
                            </GlassCard>
                        ))}

                        {/* Description & Button */}
                        <div className="col-span-full flex flex-col items-center text-center">
                            {/* Description */}
                            <div className="mx-auto mt-10 flex min-h-[100px] max-w-xl items-center justify-center">
                                <p
                                    key={currentText}
                                    className="animate-text-fade text-sm leading-8 text-slate-700 md:text-base"
                                >
                                    {heroTexts[currentText]}
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ANNOUNCEMENTS */}
                <section id="announcements" className="relative px-6 py-24">
                    <div className="mx-auto w-full max-w-7xl">
                        {/* Heading */}
                        <div className="mb-12 text-center">
                            <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/60 px-4 py-1.5 text-xs font-semibold tracking-[0.2em] text-sky-600 backdrop-blur-md">
                                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                                LATEST UPDATES
                            </span>

                            <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-800 md:text-4xl">
                                Community{" "}
                                <span className="bg-gradient-to-r from-sky-500 to-cyan-400 bg-clip-text text-transparent">
                                    Announcements
                                </span>
                            </h2>

                            <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-slate-500 md:text-base">
                                Stay informed with the latest news, updates, and announcements from
                                Murphy.
                            </p>

                            <div className="mx-auto mt-5 h-1 w-16 rounded-full bg-gradient-to-r from-sky-400 to-cyan-300" />
                        </div>

                        {/* Announcement Cards */}
                        {announcements.length > 0 ? (
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {announcements.map((item) => (
                                    <Link
                                        key={item.id}
                                        href={`/announcements/${item.slug}`}
                                        className="group flex h-full min-w-0 flex-col overflow-hidden rounded-3xl border border-white/80 bg-white/60 shadow-lg shadow-sky-100/50 backdrop-blur-xl transition duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-sky-200/50"
                                    >
                                        {/* Thumbnail */}
                                        <div className="relative h-52 w-full shrink-0 overflow-hidden">
                                            {item.thumbnail ? (
                                                <img
                                                    src={
                                                        item.thumbnail.startsWith("http")
                                                            ? item.thumbnail
                                                            : `/storage/${item.thumbnail}`
                                                    }
                                                    alt={item.title}
                                                    loading="lazy"
                                                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                                />
                                            ) : (
                                                <div className="flex h-full items-center justify-center bg-gradient-to-br from-sky-100 via-blue-50 to-cyan-100">
                                                    <span className="text-5xl">☁️</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Content */}
                                        <div className="flex flex-1 flex-col p-6">
                                            <span className="inline-flex w-fit rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-sky-600">
                                                {item.category}
                                            </span>

                                            <h3 className="mt-4 line-clamp-2 text-xl font-bold text-slate-800 transition group-hover:text-sky-600">
                                                {item.title}
                                            </h3>

                                            <p className="mt-3 line-clamp-3 text-sm leading-7 text-slate-500">
                                                {item.excerpt}
                                            </p>

                                            <div className="mt-auto flex items-center justify-between border-t border-sky-100 pt-4 mt-6">
                                                <div>
                                                    <p className="text-xs font-semibold text-slate-600">
                                                        {item.author}
                                                    </p>

                                                    <p className="mt-1 text-[11px] text-slate-400">
                                                        {new Date(
                                                            item.published_at,
                                                        ).toLocaleDateString("id-ID")}
                                                    </p>
                                                </div>

                                                <span className="text-sm font-bold text-sky-500 transition group-hover:translate-x-1">
                                                    Read More →
                                                </span>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-3xl border border-sky-100 bg-white/60 p-12 text-center backdrop-blur-xl">
                                <div className="text-5xl">☁️</div>
                                <h3 className="mt-5 text-xl font-bold text-slate-700">
                                    No Announcements Yet
                                </h3>
                                <p className="mt-2 text-sm text-slate-500">
                                    Stay tuned for the latest updates from Murphy!
                                </p>
                            </div>
                        )}

                        {/* View All */}
                        {announcements.length > 0 && (
                            <div className="mt-12 text-center">
                                <Link
                                    href="/announcements"
                                    className="inline-flex items-center gap-2 rounded-xl border border-sky-200 bg-white/70 px-7 py-3 text-sm font-bold text-sky-600 shadow-sm transition hover:-translate-y-1 hover:bg-sky-50 hover:shadow-md"
                                >
                                    View All Announcements
                                    <span>→</span>
                                </Link>
                            </div>
                        )}
                    </div>
                </section>
                {/* ABOUT */}
                <section
                    id="about"
                    className="relative overflow-hidden bg-gradient-to-b from-[#F1F9FF] via-[#F5FAFF] to-white px-6 py-28"
                >
                    <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-sky-200/30 blur-[110px]" />
                    <div className="pointer-events-none absolute -right-40 top-40 h-96 w-96 rounded-full bg-blue-200/30 blur-[110px]" />
                    <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-cyan-100/30 blur-[100px]" />
                    <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2">
                        <div>
                            <span className="text-xs font-bold tracking-[0.25em] text-sky-500">
                                ABOUT MURPHY
                            </span>

                            <h2 className="mt-5 text-4xl leading-tight font-extrabold text-sky-950 md:text-5xl">
                                More Than Just
                                <span className="block text-sky-500">A Community.</span>
                            </h2>

                            <p className="mt-6 text-sm leading-8 text-slate-500">
                                Murphy Community adalah tempat bagi siapa saja yang ingin menemukan
                                lingkungan pertemanan, berbagi cerita, bermain game, dan menjadi
                                bagian dari komunitas yang positif.
                            </p>

                            <p className="mt-4 text-sm leading-8 text-slate-500">
                                Kami percaya bahwa setiap orang memiliki cerita dan setiap pertemuan
                                dapat menciptakan kenangan baru.
                            </p>

                            <a
                                href={discordInvite}
                                target="_blank"
                                rel="noreferrer"
                                className="mt-8 inline-flex rounded-xl bg-sky-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-sky-200 transition hover:-translate-y-1 hover:bg-sky-600"
                            >
                                Become a Member →
                            </a>
                        </div>

                        {/* Glass Card */}
                        <GlassCard className="relative flex min-h-[330px] items-center justify-center overflow-hidden rounded-3xl border border-white/70 bg-sky-100/20 p-10 shadow-2xl shadow-sky-300/20 backdrop-blur-2xl">
                            <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-sky-300/40 blur-3xl" />
                            <div className="absolute -bottom-10 -left-10 h-48 w-48 rounded-full bg-blue-300/40 blur-3xl" />
                            <div className="relative z-10 flex flex-col items-center text-center">
                                <div className="flex h-25 w-25 items-center justify-center overflow-hidden rounded-full border border-white/80 bg-white/30 shadow-xl shadow-sky-200/40 backdrop-blur-xl">
                                    <img
                                        src="/image/logo.jpg"
                                        alt="Murphy Cloud"
                                        className="h-22 w-22 rounded-full object-cover object-center"
                                    />
                                </div>

                                <h3 className="mt-6 text-3xl font-extrabold text-sky-800">
                                    Murphy Community
                                </h3>

                                <p className="mt-3 text-sm text-sky-600">
                                    Your place, your people.
                                </p>
                            </div>
                        </GlassCard>
                    </div>
                </section>
                {/* FEATURES */}
                <section
                    id="features"
                    className="bg-gradient-to-b from-sky-100/50 to-transparent px-6 py-24"
                >
                    <div className="mx-auto max-w-6xl">
                        <div className="text-center">
                            <span className="text-xs font-bold tracking-[0.25em] text-sky-500">
                                WHY MURPHY?
                            </span>
                            <h2 className="mt-4 text-3xl font-extrabold text-sky-950 md:text-4xl">
                                What Makes Us Special?
                            </h2>
                            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-500">
                                Lebih dari sekadar server Discord, kami menyediakan tempat untuk
                                tumbuh dan bersenang-senang bersama.
                            </p>
                        </div>

                        <div className="mt-14 grid gap-6 md:grid-cols-3">
                            {features.map((item) => (
                                <GlassCard
                                    key={item.title}
                                    className="p-8 transition duration-300 hover:-translate-y-2 hover:bg-white/75"
                                >
                                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-3xl text-sky-600">
                                        {item.icon}
                                    </div>
                                    <h3 className="mt-7 text-xl font-bold text-sky-950">
                                        {item.title}
                                    </h3>
                                    <p className="mt-3 text-sm leading-7 text-slate-500">
                                        {item.description}
                                    </p>
                                </GlassCard>
                            ))}
                        </div>
                    </div>
                </section>

                {/* EVENTS */}
                <section id="events" className="px-6 py-28">
                    <div className="mx-auto max-w-6xl">
                        <div className="flex flex-wrap items-end justify-between gap-5">
                            <div>
                                <span className="text-xs font-bold tracking-[0.25em] text-sky-500">
                                    COMMUNITY ACTIVITIES
                                </span>
                                <h2 className="mt-4 text-3xl font-extrabold text-sky-950 md:text-4xl">
                                    Events & Activities
                                </h2>
                                <p className="mt-3 text-sm text-slate-500">
                                    Momen seru yang akan kita ciptakan bersama.
                                </p>
                            </div>

                            <span className="rounded-xl border border-sky-100 bg-white/60 px-4 py-2 text-xs font-bold text-sky-600 backdrop-blur-xl">
                                OUR EVENTS
                            </span>
                        </div>

                        <div className="mt-12 grid gap-6 md:grid-cols-3">
                            {events.length > 0 ? (
                                events.map((event) => (
                                    <Link
                                        key={event.id}
                                        href={`/events/${event.slug}`}
                                        className="block"
                                    >
                                        <GlassCard className="h-full overflow-hidden transition duration-300 hover:-translate-y-2">
                                            <div className="flex h-44 items-center justify-center overflow-hidden bg-gradient-to-br from-sky-200/80 to-blue-100/80">
                                                {event.banner ? (
                                                    <img
                                                        src={event.banner}
                                                        alt={event.title}
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <span className="text-7xl">☁</span>
                                                )}
                                            </div>

                                            <div className="p-7">
                                                <span className="text-[10px] font-extrabold tracking-[0.2em] text-sky-500">
                                                    COMMUNITY EVENT
                                                </span>

                                                <h3 className="mt-3 text-xl font-bold text-sky-950">
                                                    {event.title}
                                                </h3>

                                                <p className="mt-3 text-sm leading-7 text-slate-500">
                                                    {event.description}
                                                </p>

                                                <div className="mt-6 border-t border-sky-100 pt-5 text-xs font-bold text-sky-600">
                                                    ✦{" "}
                                                    {event.starts_at
                                                        ? new Date(
                                                              event.starts_at,
                                                          ).toLocaleDateString("id-ID", {
                                                              day: "numeric",
                                                              month: "long",
                                                              year: "numeric",
                                                          })
                                                        : "Coming Soon"}
                                                </div>
                                            </div>
                                        </GlassCard>
                                    </Link>
                                ))
                            ) : (
                                <div className="col-span-full rounded-2xl border border-sky-100 bg-white/50 px-6 py-12 text-center backdrop-blur-xl">
                                    <span className="text-5xl">☁</span>
                                    <h3 className="mt-4 font-bold text-sky-950">
                                        No Upcoming Events
                                    </h3>
                                    <p className="mt-2 text-sm text-slate-500">
                                        Nantikan aktivitas menarik berikutnya dari Murphy Community.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* STAFF */}
                <section
                    id="staff"
                    className="bg-gradient-to-b from-sky-100/40 to-transparent px-6 py-24"
                >
                    <div className="mx-auto max-w-6xl text-center">
                        <span className="text-xs font-bold tracking-[0.25em] text-sky-500">
                            THE PEOPLE BEHIND MURPHY
                        </span>

                        <h2 className="mt-4 text-3xl font-extrabold text-sky-950 md:text-4xl">
                            Meet Our Team
                        </h2>

                        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-500">
                            Orang-orang yang membantu menjaga Murphy Community tetap nyaman dan
                            menyenangkan.
                        </p>

                        {staff.length > 0 ? (
                            <div className="mt-14 space-y-8">
                                {/* COMMUNITY LEADERSHIP */}
                                {staff.some(
                                    (item) => item.name === "Owner" && item.members.length > 0,
                                ) && (
                                    <div>
                                        <p className="mb-5 text-xs font-bold tracking-widest text-sky-500">
                                            COMMUNITY LEADERSHIP
                                        </p>
                                        {renderStaffRole("Owner")}
                                    </div>
                                )}

                                {staff.some(
                                    (item) => item.name === "Owner" && item.members.length > 0,
                                ) &&
                                    staff.some(
                                        (item) =>
                                            item.name === "Admin / Developer" &&
                                            item.members.length > 0,
                                    ) && <div className="mx-auto h-10 w-px bg-sky-200" />}

                                {/* ADMIN */}
                                {staff.some(
                                    (item) =>
                                        item.name === "Admin / Developer" &&
                                        item.members.length > 0,
                                ) && renderStaffRole("Admin / Developer")}

                                {/* STAFF DIVISIONS */}
                                {(() => {
                                    const divisions = staff.filter(
                                        (item) =>
                                            item.name !== "Owner" &&
                                            item.name !== "Admin / Developer" &&
                                            item.members.length > 0,
                                    );

                                    if (divisions.length === 0) return null;

                                    return (
                                        <>
                                            <div className="mx-auto h-10 w-px bg-sky-200" />

                                            <div>
                                                <p className="mb-6 text-xs font-bold tracking-widest text-sky-500">
                                                    STAFF DIVISIONS
                                                </p>

                                                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                                    {divisions.map((group) => (
                                                        <div
                                                            key={group.roleId}
                                                            className="rounded-2xl border border-sky-100 bg-white/60 p-6 shadow-sm backdrop-blur-md"
                                                        >
                                                            <h3 className="mb-5 text-sm font-extrabold tracking-wide text-sky-800">
                                                                {group.name.toUpperCase()}
                                                            </h3>

                                                            {renderStaffRole(group.name)}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </>
                                    );
                                })()}
                            </div>
                        ) : (
                            <p className="mt-12 text-sm text-slate-400">
                                Data staff belum tersedia.
                            </p>
                        )}
                    </div>
                </section>
                {/* CALL TO ACTION */}
                <section className="px-6 py-24">
                    <div className="mx-auto max-w-6xl">
                        <div className="relative overflow-hidden rounded-[2rem] border border-white/70 bg-gradient-to-br from-sky-300 via-sky-200 to-blue-100 px-8 py-20 text-center shadow-xl shadow-sky-100/70 backdrop-blur-xl md:px-16">
                            <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-white/40 blur-3xl" />
                            <div className="absolute -right-20 -bottom-20 h-64 w-64 rounded-full bg-white/50 blur-3xl" />

                            <div className="relative z-10">
                                <div className="mx-auto h-16 w-16 overflow-hidden rounded-full border-2 border-sky-300 shadow-md">
                                    <video
                                        src="/image/icon2.mp4"
                                        autoPlay
                                        muted
                                        loop
                                        playsInline
                                        className="h-full w-full rounded-full object-cover"
                                    />
                                </div>
                                <h2 className="mt-6 text-3xl font-extrabold text-sky-950 md:text-5xl">
                                    Your Next Chapter
                                    <span className="block text-sky-600">Starts Here.</span>
                                </h2>

                                <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-sky-900/70">
                                    Jangan hanya menjadi pengunjung. Jadilah bagian dari cerita
                                    Murphy Community!
                                </p>

                                <a
                                    href={discordInvite}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="mt-9 inline-flex rounded-2xl bg-sky-600 px-8 py-4 text-sm font-bold text-white shadow-xl shadow-sky-400/30 transition hover:-translate-y-1 hover:bg-sky-700"
                                >
                                    Join Murphy Community ↗
                                </a>
                            </div>
                        </div>
                    </div>
                </section>
            </main>
        </>
    );
}
