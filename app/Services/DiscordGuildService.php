<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class DiscordGuildService
{
    /**
     * Memeriksa apakah pengguna merupakan anggota server Murphy.
     */
    public function isMember(string $discordId): bool
    {
        $guildId = config('services.discord.guild_id');
        $botToken = config('services.discord.bot_token');

        if (!$guildId || !$botToken) {
            throw new RuntimeException(
                'Discord guild configuration is incomplete.'
            );
        }

        $response = Http::withHeaders([
            'Authorization' => 'Bot ' . $botToken,
            'Accept' => 'application/json',
        ])
            ->timeout(10)
            ->get(
                "https://discord.com/api/v10/guilds/{$guildId}/members/{$discordId}"
            );

        if ($response->status() === 404) {
            return false;
        }

        if (!$response->successful()) {
            Log::error('Discord membership verification failed', [
                'status' => $response->status(),
            ]);

            throw new RuntimeException(
                'Unable to verify Discord server membership.'
            );
        }

        return true;
    }

    /**
     * Mengambil role website berdasarkan role Discord pengguna.
     */
    public function getWebsiteRole(string $discordId): ?string
    {
        $guildId = config('services.discord.guild_id');
        $botToken = config('services.discord.bot_token');

        if (!$guildId || !$botToken) {
            throw new RuntimeException(
                'Discord guild configuration is incomplete.'
            );
        }

        $response = Http::withHeaders([
            'Authorization' => 'Bot ' . $botToken,
            'Accept' => 'application/json',
        ])
            ->timeout(10)
            ->get(
                "https://discord.com/api/v10/guilds/{$guildId}/members/{$discordId}"
            );

        // Bukan anggota server Murphy.
        if ($response->status() === 404) {
            return null;
        }

        if (!$response->successful()) {
            Log::error('Discord role verification failed', [
                'status' => $response->status(),
            ]);

            throw new RuntimeException(
                'Unable to verify Discord member roles.'
            );
        }

        $roles = $response->json('roles', []);

        $officialRoleId = config(
            'services.discord.official_staff_role_id'
        );

        $seasonalRoleId = config(
            'services.discord.seasonal_staff_role_id'
        );

        // Murphy Official Staff.
        if (
            $officialRoleId &&
            in_array($officialRoleId, $roles, true)
        ) {
            return 'murphy_official_staff';
        }

        // Official Seasonal Staff.
        if (
            $seasonalRoleId &&
            in_array($seasonalRoleId, $roles, true)
        ) {
            return 'official_seasonal_staff';
        }

        // Anggota biasa.
        return 'member';
    }
}