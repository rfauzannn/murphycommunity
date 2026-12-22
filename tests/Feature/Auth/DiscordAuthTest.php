<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use App\Services\DiscordGuildService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Socialite\Contracts\Provider;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as DiscordUser;
use Mockery;
use Tests\TestCase;

class DiscordAuthTest extends TestCase
{
    use RefreshDatabase;

    private function mockDiscordUser(): DiscordUser
    {
        return (new DiscordUser())->map([
            'id' => '123456789012345678',
            'name' => 'Murphy Member',
            'nickname' => 'murphy_member',
            'email' => null,
            'avatar' => 'https://cdn.discordapp.com/avatar.png',
        ]);
    }

    public function test_users_can_redirect_to_discord_oauth(): void
    {
        $provider = Mockery::mock(Provider::class);

        $provider->shouldReceive('redirect')
            ->once()
            ->andReturn(
                redirect()->away(
                    'https://discord.com/oauth2/authorize'
                )
            );

        Socialite::shouldReceive('driver')
            ->with('discord')
            ->once()
            ->andReturn($provider);

        $response = $this->get(
            route('auth.discord.redirect')
        );

        $response->assertRedirect(
            'https://discord.com/oauth2/authorize'
        );
    }

    public function test_discord_member_can_login_with_website_role(): void
    {
        $provider = Mockery::mock(Provider::class);

        $provider->shouldReceive('user')
            ->once()
            ->andReturn($this->mockDiscordUser());

        Socialite::shouldReceive('driver')
            ->with('discord')
            ->once()
            ->andReturn($provider);

        $this->mock(DiscordGuildService::class, function ($mock) {
            $mock->shouldReceive('getWebsiteRole')
                ->once()
                ->with('123456789012345678')
                ->andReturn('member');
        });

        $response = $this->get(
            route('auth.discord.callback')
        );

        $response->assertRedirect(route('home'));

        $this->assertAuthenticated();

        $this->assertDatabaseHas('users', [
            'discord_id' => '123456789012345678',
            'name' => 'Murphy Member',
            'discord_username' => 'murphy_member',
            'role' => 'member',
            'email' => null,
        ]);
    }

    public function test_non_member_cannot_login(): void
    {
        $provider = Mockery::mock(Provider::class);

        $provider->shouldReceive('user')
            ->once()
            ->andReturn($this->mockDiscordUser());

        Socialite::shouldReceive('driver')
            ->with('discord')
            ->once()
            ->andReturn($provider);

        $this->mock(DiscordGuildService::class, function ($mock) {
            $mock->shouldReceive('getWebsiteRole')
                ->once()
                ->with('123456789012345678')
                ->andReturn(null);
        });

        $response = $this->get(
            route('auth.discord.callback')
        );

        $response->assertRedirect(route('home'));

        $response->assertSessionHas(
            'error',
            'Kamu harus bergabung dengan server Murphy terlebih dahulu.'
        );

        $this->assertGuest();

        $this->assertDatabaseMissing('users', [
            'discord_id' => '123456789012345678',
        ]);
    }
}