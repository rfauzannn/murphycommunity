import { Head } from "@inertiajs/react";
import { useMemo, useState } from "react";
import { Search, Users, Bot, UserRound, SlidersHorizontal, RotateCcw } from "lucide-react";

interface DiscordRole {
    id: string;
    name: string;
}

interface Member {
    id: string;
    username: string;
    global_name: string | null;
    display_name: string;
    avatar: string;
    is_bot: boolean;
    joined_at: string | null;
    roles: DiscordRole[];
}

interface Props {
    members: Member[];
    available: boolean;
    error: string | null;
}

export default function MembersIndex({ members, available, error }: Props) {
    const [search, setSearch] = useState("");
    const [accountFilter, setAccountFilter] = useState("all");
    const [roleFilter, setRoleFilter] = useState("all");
    const [sortOrder, setSortOrder] = useState("newest");
    const [currentPage, setCurrentPage] = useState(1);

    const perPage = 20;

    const roles = useMemo(() => {
        const uniqueRoles = new Map<string, string>();

        members.forEach((member) => {
            member.roles.forEach((role) => {
                uniqueRoles.set(role.id, role.name);
            });
        });

        return Array.from(uniqueRoles, ([id, name]) => ({ id, name })).sort((a, b) =>
            a.name.localeCompare(b.name),
        );
    }, [members]);

    const filteredMembers = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        const result = members.filter((member) => {
            const matchesSearch =
                member.username.toLowerCase().includes(keyword) ||
                member.display_name.toLowerCase().includes(keyword) ||
                member.id.includes(keyword);

            const matchesAccount =
                accountFilter === "all" ||
                (accountFilter === "bot" && member.is_bot) ||
                (accountFilter === "human" && !member.is_bot);

            const matchesRole =
                roleFilter === "all" || member.roles.some((role) => role.id === roleFilter);

            return matchesSearch && matchesAccount && matchesRole;
        });

        result.sort((a, b) => {
            const dateA = a.joined_at ? new Date(a.joined_at).getTime() : 0;

            const dateB = b.joined_at ? new Date(b.joined_at).getTime() : 0;

            return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
        });

        return result;
    }, [members, search, accountFilter, roleFilter, sortOrder]);

    const totalPages = Math.ceil(filteredMembers.length / perPage);

    const paginatedMembers = filteredMembers.slice(
        (currentPage - 1) * perPage,
        currentPage * perPage,
    );

    const resetFilters = () => {
        setSearch("");
        setAccountFilter("all");
        setRoleFilter("all");
        setSortOrder("newest");
        setCurrentPage(1);
    };

    const formatDate = (date: string | null) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    const botCount = members.filter((member) => member.is_bot).length;
    const humanCount = members.length - botCount;

    return (
        <>
            <Head title="Manajemen Anggota" />

            <div className="space-y-6">
                {/* Page Heading */}
                <div>
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                        <span>Workspace</span>
                        <span>/</span>
                        <span className="text-sky-600">Members</span>
                    </div>

                    <div className="mt-2">
                        <h1 className="text-2xl font-bold text-slate-800">Manajemen Anggota</h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Kelola dan pantau anggota Discord Murphy Community.
                        </p>
                    </div>
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-slate-500">Total Anggota</p>
                            <div className="rounded-xl bg-slate-100 p-2.5 text-slate-600">
                                <Users size={20} />
                            </div>
                        </div>
                        <h2 className="mt-3 text-3xl font-bold text-slate-800">
                            {members.length.toLocaleString("id-ID")}
                        </h2>
                    </div>

                    <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-slate-500">Member</p>
                            <div className="rounded-xl bg-sky-50 p-2.5 text-sky-600">
                                <UserRound size={20} />
                            </div>
                        </div>
                        <h2 className="mt-3 text-3xl font-bold text-sky-600">
                            {humanCount.toLocaleString("id-ID")}
                        </h2>
                    </div>

                    <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-slate-500">Bot</p>
                            <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-500">
                                <Bot size={20} />
                            </div>
                        </div>
                        <h2 className="mt-3 text-3xl font-bold text-indigo-500">
                            {botCount.toLocaleString("id-ID")}
                        </h2>
                    </div>
                </div>

                {/* Members Table */}
                <div className="overflow-hidden rounded-2xl border border-sky-100 bg-white shadow-sm">
                    {/* Table Header */}
                    <div className="border-b border-slate-100 p-5 sm:p-6">
                        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                            <div>
                                <h2 className="text-lg font-semibold text-slate-800">
                                    Daftar Anggota
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    {filteredMembers.length.toLocaleString("id-ID")} anggota
                                    ditemukan
                                </p>
                            </div>

                            <div className="flex flex-col gap-3 sm:flex-row">
                                <div className="relative flex-1 lg:w-64">
                                    <Search
                                        size={18}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    />
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) => {
                                            setSearch(e.target.value);
                                            setCurrentPage(1);
                                        }}
                                        placeholder="Cari nama atau ID..."
                                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                                    />
                                </div>

                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:border-sky-200 hover:bg-sky-50 hover:text-sky-600"
                                >
                                    <RotateCcw size={16} />
                                    Reset
                                </button>
                            </div>
                        </div>

                        {/* Filters */}
                        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-500">
                                    Jenis Akun
                                </label>
                                <select
                                    value={accountFilter}
                                    onChange={(e) => {
                                        setAccountFilter(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                                >
                                    <option value="all">Semua Akun</option>
                                    <option value="human">Member</option>
                                    <option value="bot">Bot</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-500">
                                    Role Discord
                                </label>
                                <select
                                    value={roleFilter}
                                    onChange={(e) => {
                                        setRoleFilter(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                                >
                                    <option value="all">Semua Role</option>
                                    {roles.map((role) => (
                                        <option key={role.id} value={role.id}>
                                            {role.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-1.5 block text-xs font-semibold text-slate-500">
                                    Urutan Bergabung
                                </label>
                                <select
                                    value={sortOrder}
                                    onChange={(e) => {
                                        setSortOrder(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                                >
                                    <option value="newest">Terbaru Bergabung</option>
                                    <option value="oldest">Terlama Bergabung</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* API Status */}
                    {!available ? (
                        <div className="m-5 rounded-xl border border-red-100 bg-red-50 p-5 text-sm text-red-600">
                            {error ?? "Members API tidak tersedia."}
                        </div>
                    ) : filteredMembers.length === 0 ? (
                        <div className="py-16 text-center">
                            <SlidersHorizontal className="mx-auto mb-3 text-slate-300" size={32} />
                            <p className="font-medium text-slate-600">
                                Tidak ada anggota ditemukan
                            </p>
                            <p className="mt-1 text-sm text-slate-400">
                                Coba ubah kata kunci atau filter pencarian.
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Table */}
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[850px] text-left text-sm">
                                    <thead className="bg-slate-50/80">
                                        <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                            <th className="px-6 py-4">Anggota</th>
                                            <th className="px-6 py-4">Discord ID</th>
                                            <th className="px-6 py-4">Tipe</th>
                                            <th className="px-6 py-4">Role</th>
                                            <th className="px-6 py-4">Bergabung</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {paginatedMembers.map((member) => (
                                            <tr
                                                key={member.id}
                                                className="transition hover:bg-sky-50/50"
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <img
                                                            src={member.avatar}
                                                            alt={member.display_name}
                                                            className="h-10 w-10 rounded-full border border-slate-100 bg-slate-100 object-cover"
                                                        />

                                                        <div className="min-w-0">
                                                            <p className="truncate font-semibold text-slate-800">
                                                                {member.display_name}
                                                            </p>
                                                            <p className="text-xs text-slate-500">
                                                                @{member.username}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-6 py-4 font-mono text-xs text-slate-500">
                                                    {member.id}
                                                </td>

                                                <td className="px-6 py-4">
                                                    <span
                                                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                                            member.is_bot
                                                                ? "bg-indigo-50 text-indigo-600"
                                                                : "bg-sky-50 text-sky-600"
                                                        }`}
                                                    >
                                                        {member.is_bot ? "Bot" : "Member"}
                                                    </span>
                                                </td>

                                                <td className="max-w-xs px-6 py-4">
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {member.roles.length > 0 ? (
                                                            member.roles.map((role) => (
                                                                <span
                                                                    key={role.id}
                                                                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-600"
                                                                >
                                                                    {role.name}
                                                                </span>
                                                            ))
                                                        ) : (
                                                            <span className="text-xs text-slate-400">
                                                                -
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>

                                                <td className="whitespace-nowrap px-6 py-4 text-slate-500">
                                                    {formatDate(member.joined_at)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row">
                                <p className="text-xs text-slate-500">
                                    Menampilkan{" "}
                                    {((currentPage - 1) * perPage + 1).toLocaleString("id-ID")}
                                    {" - "}
                                    {Math.min(
                                        currentPage * perPage,
                                        filteredMembers.length,
                                    ).toLocaleString("id-ID")}
                                    {" dari "}
                                    {filteredMembers.length.toLocaleString("id-ID")} anggota
                                </p>

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        disabled={currentPage <= 1}
                                        onClick={() => setCurrentPage((page) => page - 1)}
                                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        Sebelumnya
                                    </button>

                                    <span className="px-2 text-xs text-slate-500">
                                        {currentPage} / {totalPages}
                                    </span>

                                    <button
                                        type="button"
                                        disabled={currentPage >= totalPages}
                                        onClick={() => setCurrentPage((page) => page + 1)}
                                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        Selanjutnya
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </>
    );
}
