import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    LayoutDashboard,
    Users,
    Megaphone,
    ShieldCheck,
    CalendarDays,
    ClipboardList,
    Settings,
    Menu,
    X,
    LogOut,
    Cloud,
} from 'lucide-react';

type AuthUser = {
    name: string;
    discord_username?: string | null;
    discord_avatar?: string | null;
    role: string;
};

type PageProps = {
    auth: {
        user: AuthUser | null;
    };
};

const navigation = [
    {
        title: 'Overview',
        href: '/admin/dashboard',
        icon: LayoutDashboard,
    },
    {
        title: 'Members',
        href: '/admin/members',
        icon: Users,
    },
    {
        title: 'Announcements',
        href: '/admin/announcements',
        icon: Megaphone,
    },
    {
        title: 'Staff Management',
        href: '/admin/staff',
        icon: ShieldCheck,
    },
    {
        title: 'Events',
        href: '/admin/events',
        icon: CalendarDays,
    },
    {
        title: 'Form Center',
        href: '/admin/forms',
        icon: ClipboardList,
    },
    {
        title: 'Settings',
        href: '/admin/settings',
        icon: Settings,
    },
];

const roleLabels: Record<string, string> = {
    murphy_official_staff: '★ Murphy Official Staff',
    official_seasonal_staff: '◉ Official Seasonal Staff',
};

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { url, props } = usePage<PageProps>();
    const user = props.auth?.user;
    const [mobileOpen, setMobileOpen] = useState(false);

    const currentRole = user?.role
        ? roleLabels[user.role] ?? user.role
        : 'Staff';

    const isActive = (href: string) => {
        if (href === '/admin/dashboard') {
            return url === href;
        }

        return url.startsWith(href);
    };

    const handleLogout = () => {
        router.post('/logout');
    };

    return (
        <div className="min-h-screen bg-sky-50 text-slate-700">
            {/* Mobile overlay */}
            {mobileOpen && (
                <button
                    type="button"
                    aria-label="Close sidebar"
                    onClick={() => setMobileOpen(false)}
                    className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-sm lg:hidden"
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-sky-100 bg-white/90 shadow-xl shadow-sky-100/50 backdrop-blur-xl transition-transform duration-300 lg:translate-x-0 ${
                    mobileOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                {/* Brand */}
                <div className="flex h-20 items-center justify-between border-b border-sky-100 px-6">
                    <Link href="/admin/dashboard" className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-blue-500 text-white shadow-lg shadow-sky-200">
                            <Cloud size={24} />
                        </div>

                        <div>
                            <h1 className="font-bold tracking-tight text-slate-800">
                                Murphy
                            </h1>
                            <p className="text-xs text-sky-500">
                                Community Admin
                            </p>
                        </div>
                    </Link>

                    <button
                        type="button"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-sky-50 lg:hidden"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Navigation */}
                <div className="flex-1 overflow-y-auto px-4 py-6">
                    <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
                        Workspace
                    </p>

                    <nav className="space-y-1.5">
                        {navigation.map((item) => {
                            const Icon = item.icon;
                            const active = isActive(item.href);

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setMobileOpen(false)}
                                    className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all ${
                                        active
                                            ? 'bg-gradient-to-r from-sky-500 to-blue-500 text-white shadow-md shadow-sky-200'
                                            : 'text-slate-500 hover:bg-sky-50 hover:text-sky-600'
                                    }`}
                                >
                                    <Icon size={19} />
                                    <span>{item.title}</span>
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                {/* Sidebar footer */}
                <div className="border-t border-sky-100 p-4">
                    <div className="rounded-2xl bg-gradient-to-br from-sky-50 to-blue-50 p-4">
                        <p className="text-xs font-semibold text-sky-700">
                            Murphy Community
                        </p>
                        <p className="mt-1 text-[11px] text-slate-500">
                            Manage your community in one place.
                        </p>
                    </div>
                </div>
            </aside>

            {/* Main area */}
            <div className="min-h-screen lg:pl-72">
                {/* Topbar */}
                <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-sky-100 bg-white/80 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            className="rounded-xl p-2 text-slate-500 hover:bg-sky-50 lg:hidden"
                        >
                            <Menu size={22} />
                        </button>

                        <div>
                            <p className="text-sm font-semibold text-slate-800">
                                Murphy Admin Panel
                            </p>
                            <p className="hidden text-xs text-slate-400 sm:block">
                                Community management workspace
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="hidden text-right sm:block">
                            <p className="text-sm font-semibold text-slate-700">
                                {user?.discord_username || user?.name || 'Staff'}
                            </p>
                            <p className="text-[11px] text-sky-600">
                                {currentRole}
                            </p>
                        </div>

                        {user?.discord_avatar ? (
                            <img
                                src={user.discord_avatar}
                                alt="Discord avatar"
                                className="h-10 w-10 rounded-full border-2 border-sky-200 object-cover"
                            />
                        ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-100 font-bold text-sky-600">
                                {user?.name?.charAt(0) ?? 'M'}
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={handleLogout}
                            title="Logout"
                            className="rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-500"
                        >
                            <LogOut size={18} />
                        </button>
                    </div>
                </header>

                {/* Page content */}
                <main className="p-4 sm:p-6 lg:p-8">
                    <div className="mx-auto w-full max-w-7xl">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}