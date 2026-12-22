<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\StaffRole;
use App\Services\DiscordStaffService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use RuntimeException;
use Throwable;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class StaffController extends Controller
{
    public function __construct(
        private DiscordStaffService $discord
    ) {}

    /**
     * Daftar posisi dan anggota staff.
     */
    public function index()
    {
        $positions = StaffRole::with('members')
            ->orderBy('sort_order')
            ->get();

        $activePositions = $positions
            ->where('is_active', true);

        $discordStaff = collect();

        if ($activePositions->isNotEmpty()) {
            $result = $this->discord->getStaff(
                $activePositions->pluck('discord_role_id')->all()
            );

            if (!($result['success'] ?? false)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Gagal mengambil data staff dari Discord.',
                ], 502);
            }

            $discordStaff = collect($result['staff'] ?? [])
                ->keyBy('roleId');
        }

        $positions = $positions->map(function ($position) use ($discordStaff) {
            $discordPosition = $discordStaff->get(
                $position->discord_role_id
            );

            $discordMembers = collect(
                $discordPosition['members'] ?? []
            )->keyBy('id');

            $position->setRelation(
                'members',
                $position->members->map(function ($member) use ($discordMembers) {
                    $discordMember = $discordMembers->get(
                        $member->discord_user_id
                    );

                    return [
                        'id' => $member->id,
                        'discord_user_id' => $member->discord_user_id,
                        'username' => $discordMember['username'] ?? null,
                        'display_name' => $discordMember['displayName'] ?? null,
                        'avatar' => $discordMember['avatar'] ?? null,
                    ];
                })
            );

            return $position;
        });

        return Inertia::render('admin/staff/index', [
            'positions' => $positions,
        ]);
    }
    /**
     * Mengambil daftar role dari Discord.
     */
    public function discordRoles()
    {
        try {
            $result = $this->discord->getRoles();

            return response()->json($result);
        } catch (Throwable $e) {
            Log::error('Discord roles error: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Gagal mengambil role Discord.',
            ], 502);
        }
    }

    /**
     * Mencari anggota Discord.
     */
    public function searchMembers(Request $request)
    {
        $validated = $request->validate([
            'q' => ['required', 'string', 'min:2', 'max:100'],
        ]);

        try {
            return response()->json(
                $this->discord->searchMembers($validated['q'])
            );
        } catch (Throwable $e) {
            Log::error('Discord member search error: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Gagal mencari anggota Discord.',
            ], 502);
        }
    }

    /**
     * Menambahkan konfigurasi posisi staff.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'discord_role_id' => [
                'required',
                'string',
                'regex:/^\d{17,20}$/',
                'unique:staff_roles,discord_role_id',
            ],
            'name' => ['nullable', 'string', 'max:100'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        try {
            $discordRoles = $this->discord->getRoles();

            $discordRole = collect($discordRoles['roles'] ?? [])
                ->firstWhere('id', $validated['discord_role_id']);

            if (!$discordRole) {
                return response()->json([
                    'success' => false,
                    'message' => 'Role Discord tidak ditemukan atau tidak tersedia.',
                ], 422);
            }

            $position = StaffRole::create([
                'name' => $validated['name'] ?? $discordRole['name'],
                'discord_role_id' => $discordRole['id'],
                'sort_order' => $validated['sort_order'] ?? 0,
                'is_active' => $validated['is_active'] ?? true,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Posisi staff berhasil ditambahkan.',
                'position' => $position,
            ], 201);

        } catch (Throwable $e) {
            Log::error('Create staff position error: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Gagal menambahkan posisi staff.',
            ], 502);
        }
    }

    /**
     * Mengubah nama, urutan, dan status posisi.
     */
    public function update(Request $request, StaffRole $staffRole)
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:100'],
            'sort_order' => ['sometimes', 'required', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'required', 'boolean'],
        ]);

        $staffRole->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Posisi staff berhasil diperbarui.',
            'position' => $staffRole->fresh(),
        ]);
    }

    /**
     * Menghapus konfigurasi posisi staff.
     */
    public function destroy(StaffRole $staffRole)
    {
        try {
            DB::transaction(function () use ($staffRole) {
                // Hapus seluruh anggota yang terhubung dengan posisi
                $staffRole->members()->delete();

                // Hapus posisi staff
                $staffRole->delete();
            });

            return response()->json([
                'success' => true,
                'message' => 'Posisi staff dan seluruh data anggotanya berhasil dihapus.',
            ]);
        } catch (Throwable $e) {
            Log::error('Delete staff position error: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Gagal menghapus posisi staff.',
            ], 500);
        }
    }

    /**
     * Menambahkan anggota ke posisi dan memberikan role Discord.
     */
    public function assignMember(Request $request, StaffRole $staffRole)
    {
        $validated = $request->validate([
            'discord_user_id' => [
                'required',
                'string',
                'regex:/^\d{17,20}$/',
            ],
        ]);

        try {
            if (!$staffRole->is_active) {
                return response()->json([
                    'success' => false,
                    'message' => 'Posisi staff sedang tidak aktif.',
                ], 422);
            }

            $result = $this->discord->assignRole(
                $validated['discord_user_id'],
                $staffRole->discord_role_id
            );

            if (!($result['success'] ?? false)) {
                throw new RuntimeException('Discord gagal memberikan role.');
            }

            $member = $staffRole->members()->firstOrCreate([
                'discord_user_id' => $validated['discord_user_id'],
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Anggota berhasil ditambahkan ke posisi staff.',
                'member' => $member,
            ], 201);

        } catch (Throwable $e) {
            Log::error('Assign staff member error: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Gagal menambahkan anggota. Periksa koneksi dan izin bot Discord.',
            ], 502);
        }
    }

    /**
     * Menghapus anggota dari posisi dan mencabut role Discord.
     */
    public function removeMember(
        StaffRole $staffRole,
        string $discordUserId
    ) {
        if (!preg_match('/^\d{17,20}$/', $discordUserId)) {
            return response()->json([
                'success' => false,
                'message' => 'Discord User ID tidak valid.',
            ], 422);
        }

        $member = $staffRole->members()
            ->where('discord_user_id', $discordUserId)
            ->first();

        if (!$member) {
            return response()->json([
                'success' => false,
                'message' => 'Anggota tidak ditemukan pada posisi ini.',
            ], 404);
        }

        try {
            $result = $this->discord->removeRole(
                $discordUserId,
                $staffRole->discord_role_id
            );

            if (!($result['success'] ?? false)) {
                throw new RuntimeException('Discord gagal mencabut role.');
            }

            $member->delete();

            return response()->json([
                'success' => true,
                'message' => 'Anggota berhasil dihapus dari posisi staff.',
            ]);

        } catch (Throwable $e) {
            Log::error('Remove staff member error: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Gagal menghapus anggota. Periksa koneksi dan izin bot Discord.',
            ], 502);
        }
    }

    public function syncMembers()
    {
        try {
            $positions = StaffRole::where('is_active', true)
                ->orderBy('sort_order')
                ->get();

            if ($positions->isEmpty()) {
                return response()->json([
                    'success' => true,
                    'message' => 'Belum ada posisi staff aktif untuk disinkronkan.',
                    'total_positions' => 0,
                    'total_members' => 0,
                ]);
            }

            // Ambil Role ID dari database Laravel.
            $roleIds = $positions
                ->pluck('discord_role_id')
                ->all();

            // Ambil data anggota berdasarkan role dari Discord.
            $result = $this->discord->getStaff($roleIds);

            if (!($result['success'] ?? false)) {
                throw new RuntimeException('Gagal mengambil data staff dari Discord.');
            }

            $discordStaff = collect($result['staff'] ?? [])
                ->keyBy('roleId');

            // Pastikan semua posisi berhasil dikembalikan oleh bot.
            foreach ($roleIds as $roleId) {
                if (!$discordStaff->has($roleId)) {
                    throw new RuntimeException(
                        "Data role {$roleId} tidak ditemukan pada respons Discord."
                    );
                }
            }

            $totalMembers = DB::transaction(function () use (
                $positions,
                $discordStaff
            ) {
                $memberCount = 0;

                foreach ($positions as $position) {
                    $discordPosition = $discordStaff->get(
                        $position->discord_role_id
                    );

                    $memberIds = collect($discordPosition['members'] ?? [])
                        ->pluck('id')
                        ->filter(fn ($id) =>
                            is_string($id) &&
                            preg_match('/^\d{17,20}$/', $id)
                        )
                        ->unique()
                        ->values()
                        ->all();

                    // Hapus anggota yang sudah tidak memiliki role di Discord.
                    if (empty($memberIds)) {
                        $position->members()->delete();
                        continue;
                    }

                    $position->members()
                        ->whereNotIn('discord_user_id', $memberIds)
                        ->delete();

                    // Tambahkan anggota baru yang memiliki role di Discord.
                    foreach ($memberIds as $memberId) {
                        $position->members()->firstOrCreate([
                            'discord_user_id' => $memberId,
                        ]);

                        $memberCount++;
                    }
                }

                return $memberCount;
            });

            return redirect()->back()->with(
                'success',
                "Sinkronisasi berhasil! {$totalMembers} anggota dari {$positions->count()} posisi telah diproses."
            );

            } catch (Throwable $e) {
                Log::error('Staff synchronization error: ' . $e->getMessage());

            return redirect()->back()->with(
                'error',
                'Gagal melakukan sinkronisasi anggota staff. Silakan coba lagi.'
            );
        }
    }
}
