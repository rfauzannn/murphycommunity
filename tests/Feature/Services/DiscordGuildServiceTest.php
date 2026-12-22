<?php

namespace Tests\Feature\Services;

use App\Services\DiscordGuildService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use RuntimeException;
use Tests\TestCase;

class DiscordGuildServiceTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        config([
            'services.discord.guild_id' => '123456789',
            'services.discord.bot_token' => 'test-bot-token',
            'services.discord.official_staff_role_id' => 'official-role',
            'services.discord.seasonal_staff_role_id' => 'seasonal-role',
        ]);
    }

    public function test_official_staff_role_has_highest_priority(): void
    {
        Http::fake([
            'discord.com/api/v10/guilds/*/members/*' => Http::response([
                'roles' => [
                    'official-role',
                    'seasonal-role',
                ],
            ], 200),
        ]);

        $role = app(DiscordGuildService::class)
            ->getWebsiteRole('123456789012345678');

        $this->assertSame('murphy_official_staff', $role);
    }

    public function test_seasonal_staff_role_is_recognized(): void
    {
        Http::fake([
            'discord.com/api/v10/guilds/*/members/*' => Http::response([
                'roles' => ['seasonal-role'],
            ], 200),
        ]);

        $role = app(DiscordGuildService::class)
            ->getWebsiteRole('123456789012345678');

        $this->assertSame('official_seasonal_staff', $role);
    }

    public function test_regular_member_receives_member_role(): void
    {
        Http::fake([
            'discord.com/api/v10/guilds/*/members/*' => Http::response([
                'roles' => ['some-other-role'],
            ], 200),
        ]);

        $role = app(DiscordGuildService::class)
            ->getWebsiteRole('123456789012345678');

        $this->assertSame('member', $role);
    }

    public function test_non_member_receives_null_role(): void
    {
        Http::fake([
            'discord.com/api/v10/guilds/*/members/*' => Http::response([], 404),
        ]);

        $role = app(DiscordGuildService::class)
            ->getWebsiteRole('123456789012345678');

        $this->assertNull($role);
    }

    public function test_discord_api_failure_throws_exception(): void
    {
        Http::fake([
            'discord.com/api/v10/guilds/*/members/*' => Http::response([
                'message' => 'Internal Server Error',
            ], 500),
        ]);

        $this->expectException(RuntimeException::class);

        app(DiscordGuildService::class)
            ->getWebsiteRole('123456789012345678');
    }
}