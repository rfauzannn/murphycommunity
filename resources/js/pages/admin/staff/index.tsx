import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import { toast } from 'sonner';
import {
    ShieldCheck,
    Users,
    RefreshCw,
    Plus,
    X,
    ChevronDown,
    Pencil,
    Trash2,
} from 'lucide-react';

interface StaffMember {
    id: number;
    discord_user_id: string;
    username: string | null;
    display_name: string | null;
    avatar: string | null;
}

interface StaffPosition {
    id: number;
    name: string;
    discord_role_id: string;
    sort_order: number;
    is_active: boolean;
    members: StaffMember[];
}

interface DiscordRole {
    id: string;
    name: string;
    position: number;
}

interface Props {
    positions: StaffPosition[];
}

export default function StaffIndex({ positions }: Props) {
    const totalMembers = positions.reduce(
        (total, position) => total + position.members.length,
        0
    );

    const [syncing, setSyncing] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [loadingRoles, setLoadingRoles] = useState(false);
    const [saving, setSaving] = useState(false);
    const [discordRoles, setDiscordRoles] = useState<DiscordRole[]>([]);
    const [selectedRole, setSelectedRole] = useState('');
    const [name, setName] = useState('');
    const [sortOrder, setSortOrder] = useState(positions.length);
    const [isActive, setIsActive] = useState(true);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [editingPosition, setEditingPosition] = useState<StaffPosition | null>(null);
    const [deletingPosition, setDeletingPosition] = useState<StaffPosition | null>(null);
    const [deleting, setDeleting] = useState(false);

    const registeredRoleIds = positions.map(
        position => position.discord_role_id
    );

    const availableRoles = discordRoles.filter(
        role => !registeredRoleIds.includes(role.id)
    );

    const handleSync = () => {
        setSyncing(true);

        router.post('/admin/staff/sync-members', {}, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('Sinkronisasi anggota staff berhasil!');
            },
            onError: () => {
                toast.error('Sinkronisasi gagal.');
            },
            onFinish: () => {
                setSyncing(false);
            },
        });
    };

    const openModal = async () => {
        setShowModal(true);
        setLoadingRoles(true);
        setErrors({});
        setSelectedRole('');
        setName('');
        setSortOrder(positions.length);
        setIsActive(true);

        try {
            const response = await fetch('/admin/staff/discord-roles', {
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
                credentials: 'same-origin',
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || 'Gagal mengambil role Discord.');
            }

            setDiscordRoles(result.roles || []);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Gagal mengambil role Discord.'
            );
        } finally {
            setLoadingRoles(false);
        }
    };

    const openEditModal = (position: StaffPosition) => {
        setEditingPosition(position);
        setName(position.name);
        setSortOrder(position.sort_order);
        setIsActive(position.is_active);
        setErrors({});
        setShowModal(true);
    };

    const handleDelete = async () => {
    if (!deletingPosition) return;

    setDeleting(true);

    try {
        const csrfToken = document
            .querySelector<HTMLMetaElement>('meta[name="csrf-token"]')
            ?.content;

        const response = await fetch(
            `/admin/staff/${deletingPosition.id}`,
            {
                method: 'DELETE',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
                },
                credentials: 'same-origin',
            }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
            throw new Error(
                result.message || 'Gagal menghapus posisi staff.'
            );
        }

        toast.success(result.message);

        setDeletingPosition(null);

        router.reload({
            only: ['positions'],
        });
    } catch (error) {
        toast.error(
            error instanceof Error
                ? error.message
                : 'Terjadi kesalahan saat menghapus posisi.'
        );
    } finally {
        setDeleting(false);
    }
};

    const closeModal = () => {
        if (saving) return;

        setShowModal(false);
        setEditingPosition(null);
        setErrors({});
    };

    const handleRoleChange = (roleId: string) => {
        setSelectedRole(roleId);

        const role = discordRoles.find(item => item.id === roleId);

        if (role) {
            setName(role.name);
        }
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!editingPosition && !selectedRole) {
            setErrors({ discord_role_id: 'Silakan pilih role Discord.' });
            return;
        }

        setSaving(true);
        setErrors({});

        try {
            const csrfToken = document
                .querySelector<HTMLMetaElement>('meta[name="csrf-token"]')
                ?.content;

            const isEditing = editingPosition !== null;

            const response = await fetch(
                isEditing
                    ? `/admin/staff/${editingPosition.id}`
                    : '/admin/staff',
                {
                    method: isEditing ? 'PUT' : 'POST',
                    headers: {
                        Accept: 'application/json',
                        'Content-Type': 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                        ...(csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {}),
                    },
                    credentials: 'same-origin',
                    body: JSON.stringify(
                        isEditing
                            ? {
                                name: name.trim(),
                                sort_order: Number(sortOrder),
                                is_active: isActive,
                            }
                            : {
                                discord_role_id: selectedRole,
                                name: name.trim() || null,
                                sort_order: Number(sortOrder),
                                is_active: isActive,
                            }
                    ),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                if (response.status === 422 && result.errors) {
                    const validationErrors: Record<string, string> = {};

                    Object.entries(result.errors).forEach(([key, value]) => {
                        validationErrors[key] = Array.isArray(value)
                            ? String(value[0])
                            : String(value);
                    });

                    setErrors(validationErrors);
                    return;
                }

                throw new Error(result.message || 'Gagal menyimpan posisi staff.');
            }

            toast.success(
                result.message ||
                    (isEditing
                        ? 'Posisi staff berhasil diperbarui!'
                        : 'Posisi staff berhasil ditambahkan!')
            );

            setShowModal(false);
            setEditingPosition(null);

            router.reload({
                only: ['positions'],
            });
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : 'Terjadi kesalahan saat menyimpan posisi.'
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <>
            <Head title="Staff Management" />

            <div className="space-y-6">
                {/* Heading */}
                <div>
                    <div className="flex items-center gap-2 text-sm text-slate-400">
                        <span>Workspace</span>
                        <span>/</span>
                        <span className="text-sky-600">Staff Management</span>
                    </div>

                    <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-bold text-slate-800">
                                Manajemen Staff
                            </h1>
                            <p className="mt-1 text-sm text-slate-500">
                                Kelola struktur kepengurusan Murphy Community.
                            </p>
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={handleSync}
                                disabled={syncing}
                                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <RefreshCw
                                    size={16}
                                    className={syncing ? 'animate-spin' : ''}
                                />
                                {syncing ? 'Menyinkronkan...' : 'Sinkronisasi'}
                            </button>

                            <button
                                onClick={openModal}
                                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-sky-200 transition hover:from-sky-600 hover:to-blue-600"
                            >
                                <Plus size={17} />
                                Tambah Posisi
                            </button>
                        </div>
                    </div>
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-slate-500">Total Posisi</p>
                            <ShieldCheck className="text-sky-500" size={21} />
                        </div>
                        <h2 className="mt-3 text-3xl font-bold text-slate-800">
                            {positions.length}
                        </h2>
                    </div>

                    <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-slate-500">Total Anggota Staff</p>
                            <Users className="text-sky-500" size={21} />
                        </div>
                        <h2 className="mt-3 text-3xl font-bold text-sky-600">
                            {totalMembers}
                        </h2>
                    </div>

                    <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-slate-500">Posisi Aktif</p>
                            <ShieldCheck className="text-emerald-500" size={21} />
                        </div>
                        <h2 className="mt-3 text-3xl font-bold text-emerald-600">
                            {positions.filter(position => position.is_active).length}
                        </h2>
                    </div>
                </div>

                {/* Staff Positions */}
                <div className="space-y-4">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-800">
                            Struktur Staff
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Daftar posisi dan anggota berdasarkan role Discord.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                        {positions.map(position => (
                            <div
                                key={position.id}
                                className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm"
                            >
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <h3 className="font-semibold text-slate-800">
                                        {position.name}
                                    </h3>
                                    <p className="mt-1 text-xs text-slate-400">
                                        {position.members.length} anggota
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                            position.is_active
                                                ? 'bg-emerald-50 text-emerald-600'
                                                : 'bg-slate-100 text-slate-500'
                                        }`}
                                    >
                                        {position.is_active ? 'Aktif' : 'Nonaktif'}
                                    </span>

                                    <button
                                        type="button"
                                        onClick={() => openEditModal(position)}
                                        className="rounded-lg border border-sky-100 p-2 text-sky-600 transition hover:bg-sky-50"
                                        title="Edit posisi"
                                    >
                                        <Pencil size={16} />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setDeletingPosition(position)}
                                        className="rounded-lg border border-red-100 p-2 text-red-500 transition hover:bg-red-50"
                                        title="Hapus posisi"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>

                                <div className="my-4 border-t border-slate-100" />

                                {position.members.length > 0 ? (
                                    <div className="space-y-3">
                                        {position.members.map(member => (
                                            <div
                                                key={member.id}
                                                className="flex items-center gap-3"
                                            >
                                                <img
                                                    src={member.avatar || '/image/default-avatar.png'}
                                                    alt={member.display_name || 'Discord member'}
                                                    className="h-11 w-11 rounded-full border border-sky-100 bg-slate-100 object-cover"
                                                />

                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold text-slate-800">
                                                        {member.display_name || member.username || member.discord_user_id}
                                                    </p>
                                                    <p className="truncate text-xs text-slate-400">
                                                        @{member.username || 'unknown'}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="py-5 text-center text-sm text-slate-400">
                                        Belum ada anggota pada posisi ini.
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Add Position Modal */}
            {showModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-sm"
                    onMouseDown={event => {
                        if (event.target === event.currentTarget) closeModal();
                    }}
                >
                    <div className="w-full max-w-lg rounded-3xl border border-sky-100 bg-white p-6 shadow-2xl">
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-bold text-slate-800">
                                    {editingPosition ? 'Edit Posisi Staff' : 'Tambah Posisi Staff'}
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    {editingPosition
                                        ? 'Perbarui informasi posisi staff.'
                                        : 'Hubungkan posisi dengan role Discord.'}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={saving}
                                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                        
                        {/* Discord Role */}
                        {!editingPosition && (
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Role Discord <span className="text-red-500">*</span>
                                </label>

                                {loadingRoles ? (
                                    <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-400">
                                        <RefreshCw size={16} className="animate-spin" />
                                        Mengambil daftar role Discord...
                                    </div>
                                ) : (
                                    <div className="relative">
                                        <select
                                            value={selectedRole}
                                            onChange={event => handleRoleChange(event.target.value)}
                                            className="w-full appearance-none rounded-xl border border-slate-200 bg-white px-4 py-3 pr-10 text-sm text-slate-700 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                                        >
                                            <option value="">Pilih role Discord</option>

                                            {availableRoles.map(role => (
                                                <option key={role.id} value={role.id}>
                                                    {role.name}
                                                </option>
                                            ))}
                                        </select>

                                        <ChevronDown
                                            size={17}
                                            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                                        />
                                    </div>
                                )}

                                {errors.discord_role_id && (
                                    <p className="mt-1.5 text-xs text-red-500">
                                        {errors.discord_role_id}
                                    </p>
                                )}

                                {!loadingRoles && availableRoles.length === 0 && (
                                    <p className="mt-2 text-xs text-slate-400">
                                        Semua role Discord sudah terdaftar atau tidak tersedia.
                                    </p>
                                )}
                            </div>
                        )}
                            {/* Position Name */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Nama Posisi
                                </label>

                                <input
                                    type="text"
                                    value={name}
                                    onChange={event => setName(event.target.value)}
                                    maxLength={100}
                                    placeholder="Contoh: Administrator"
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                                />

                                {errors.name && (
                                    <p className="mt-1.5 text-xs text-red-500">
                                        {errors.name}
                                    </p>
                                )}

                                <p className="mt-1.5 text-xs text-slate-400">
                                    Nama otomatis mengikuti role Discord, tetapi bisa diubah.
                                </p>
                            </div>

                            {/* Sort Order */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Urutan Posisi
                                </label>

                                <input
                                    type="number"
                                    min="0"
                                    value={sortOrder}
                                    onChange={event => setSortOrder(Number(event.target.value))}
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                                />

                                {errors.sort_order && (
                                    <p className="mt-1.5 text-xs text-red-500">
                                        {errors.sort_order}
                                    </p>
                                )}
                            </div>

                            {/* Active Status */}
                            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-100 bg-sky-50/50 p-4">
                                <div>
                                    <p className="text-sm font-semibold text-slate-700">
                                        Aktifkan Posisi
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500">
                                        Posisi aktif akan ikut proses sinkronisasi.
                                    </p>
                                </div>

                                <input
                                    type="checkbox"
                                    checked={isActive}
                                    onChange={event => setIsActive(event.target.checked)}
                                    className="h-5 w-5 accent-sky-500"
                                />
                            </label>

                            {/* Actions */}
                            <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={saving}
                                    className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                                >
                                    Batal
                                </button>

                                <button
                                    type="submit"
                                    disabled={
                                        saving ||
                                        (!editingPosition && (loadingRoles || !selectedRole))
                                    }
                                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-sky-200 transition hover:from-sky-600 hover:to-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {saving && (
                                        <RefreshCw size={15} className="animate-spin" />
                                    )}
                                    {saving
                                        ? 'Menyimpan...'
                                        : editingPosition
                                            ? 'Simpan Perubahan'
                                            : 'Simpan Posisi'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {/* Delete Confirmation Modal */}
            {deletingPosition && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-3xl border border-red-100 bg-white p-6 shadow-2xl">
                        <div className="mb-5 flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-500">
                                <Trash2 size={22} />
                            </div>

                            <div>
                                <h2 className="text-lg font-bold text-slate-800">
                                    Hapus Posisi Staff?
                                </h2>
                                <p className="text-sm text-slate-500">
                                    Konfirmasi penghapusan posisi.
                                </p>
                            </div>
                        </div>

                        <p className="text-sm leading-relaxed text-slate-600">
                            Apakah kamu yakin ingin menghapus posisi{' '}
                            <span className="font-semibold text-slate-800">
                                {deletingPosition.name}
                            </span>
                            ? Tindakan ini tidak dapat dibatalkan.
                        </p>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setDeletingPosition(null)}
                                disabled={deleting}
                                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                            >
                                Batal
                            </button>

                            <button
                                type="button"
                                onClick={handleDelete}
                                disabled={deleting}
                                className="flex items-center gap-2 rounded-xl bg-red-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {deleting && (
                                    <RefreshCw size={15} className="animate-spin" />
                                )}
                                {deleting ? 'Menghapus...' : 'Ya, Hapus'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}