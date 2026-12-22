
import {
    Users,
    Bot,
    UserRound,
    Activity,
    Headphones,
    TrendingUp,
} from 'lucide-react';

interface Statistics {
    bots: number;
    totalMembers: number;
    humans: number;
    online: number;
    inVoice: number;
}

interface Props {
    statistics: Statistics;
}

export default function AdminDashboard({ statistics }: Props) {
    const stats = [
        {
            title: 'Total Members',
            value: statistics.totalMembers,
            description: 'Total server members',
            icon: Users,
        },
        {
            title: 'Human Members',
            value: statistics.humans,
            description: 'Members excluding bots',
            icon: UserRound,
        },
        {
            title: 'Online Members',
            value: statistics.online,
            description: 'Currently online',
            icon: Activity,
        },
        {
            title: 'Members in Voice',
            value: statistics.inVoice,
            description: 'Currently in voice channels',
            icon: Headphones,
        },
        {
            title: 'Discord Bots',
            value: statistics.bots,
            description: 'Bots in the server',
            icon: Bot,
        },
    ];

    return (
        <div className="space-y-8">
            <div>
                <p className="text-sm font-medium text-sky-500">
                    Overview
                </p>

                <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
                    Dashboard
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                    Welcome to Murphy Community administration panel.
                </p>
            </div>

            {/* Discord Statistics */}
            <div>
                <div className="mb-5 flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-bold text-slate-800">
                            Discord Statistics
                        </h2>
                        <p className="mt-1 text-xs text-slate-400">
                            Live community overview from Murphy Discord.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5">
                        <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                        <span className="text-xs font-semibold text-emerald-600">
                            API Connected
                        </span>
                    </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {stats.map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <div
                                key={stat.title}
                                className="rounded-2xl border border-sky-100 bg-white/80 p-5 shadow-sm shadow-sky-100/50 backdrop-blur-xl transition hover:-translate-y-1 hover:shadow-md"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="rounded-xl bg-sky-50 p-3 text-sky-500">
                                        <Icon size={22} />
                                    </div>

                                    <TrendingUp
                                        size={17}
                                        className="text-sky-400"
                                    />
                                </div>

                                <p className="mt-5 text-sm text-slate-500">
                                    {stat.title}
                                </p>

                                <h3 className="mt-1 text-3xl font-bold text-slate-800">
                                    {stat.value.toLocaleString('id-ID')}
                                </h3>

                                <p className="mt-2 text-xs text-slate-400">
                                    {stat.description}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Welcome panel */}
            <div className="overflow-hidden rounded-3xl border border-sky-100 bg-gradient-to-br from-white via-sky-50 to-blue-100 p-6 shadow-sm sm:p-8">
                <div className="max-w-2xl">
                    <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/70 px-3 py-1.5 text-xs font-semibold text-sky-600">
                        <span className="h-2 w-2 rounded-full bg-sky-400" />
                        Murphy Administration
                    </div>

                    <h2 className="mt-5 text-2xl font-bold text-slate-800">
                        Welcome to Murphy Workspace!
                    </h2>

                    <p className="mt-3 text-sm leading-7 text-slate-600">
                        Manage your community, announcements, staff,
                        events, and registrations through one centralized
                        administration panel.
                    </p>
                </div>
            </div>
        </div>
    );
}