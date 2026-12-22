<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Http\Client\PendingRequest;
use RuntimeException;

class DiscordStaffService
{
    private function client(): PendingRequest
    {
        return Http::acceptJson()
            ->withHeaders([
                'x-staff-api-token' => config('services.discord.staff.token'),
            ])
            ->baseUrl(rtrim(
                config('services.discord.staff.url'),
                '/'
            ))
            ->timeout(20);
    }

    private function request(
        string $method,
        string $endpoint,
        array $data = []
    ): array {
        $response = $this->client()->{$method}($endpoint, $data);

        if ($response->failed()) {
            throw new RuntimeException(
                $response->json('message')
                    ?? 'Discord API request failed. HTTP ' . $response->status()
            );
        }

        return $response->json() ?? [];
    }

    public function getRoles(): array
    {
        return $this->request('get', '/api/discord/roles');
    }

    public function searchMembers(string $query): array
    {
        return $this->request(
            'get',
            '/api/discord/members/search',
            ['q' => $query]
        );
    }

    public function getStaff(array $roleIds): array
    {
        return $this->client()->get('/api/discord/staff', [
            'role_ids' => implode(',', $roleIds),
        ])->throw()->json() ?? [];
    }

    public function assignRole(string $memberId, string $roleId): array
    {
        return $this->request(
            'post',
            "/api/discord/members/{$memberId}/roles",
            ['roleId' => $roleId]
        );
    }

    public function removeRole(string $memberId, string $roleId): array
    {
        return $this->request(
            'delete',
            "/api/discord/members/{$memberId}/roles/{$roleId}"
        );
    }

    public function sendStaffApplication(array $data): array
    {
        return $this->request(
            'post',
            '/api/discord/staff-application',
            $data
        );
    }
}
