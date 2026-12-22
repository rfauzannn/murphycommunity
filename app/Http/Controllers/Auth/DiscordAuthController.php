<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\DiscordGuildService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;
use Throwable;

class DiscordAuthController extends Controller
{
    public function redirect(Request $request): RedirectResponse
    {
        $redirect = $request->query('redirect');

        if (
            is_string($redirect) &&
            str_starts_with($redirect, '/') &&
            !str_starts_with($redirect, '//')
        ) {
            $request->session()->put('discord_login_redirect', $redirect);
        }

        return Socialite::driver('discord')->redirect();
    }

    public function callback(
        Request $request,
        DiscordGuildService $guildService
    ): RedirectResponse {
        try {
            $discordUser = Socialite::driver('discord')->user();

            $discordId = $discordUser->getId();

            if (!$discordId) {
                return redirect()
                    ->route('home')
                    ->with('error', 'Identitas Discord tidak ditemukan.');
            }

            $role = $guildService->getWebsiteRole($discordId);
            
            if ($role === null) {
                return redirect()->route('home')
                    ->with('error', 'Kamu harus bergabung dengan server Murphy terlebih dahulu.');
            }

            $user = User::firstOrNew([
                'discord_id' => $discordId,
            ]);

            $user->name = $discordUser->getName()
                ?: $discordUser->getNickname()
                ?: 'Discord User';

            $user->discord_username = $discordUser->getNickname();
            $user->discord_global_name = $discordUser->getName();
            $user->discord_avatar = $discordUser->getAvatar();

            // Email tidak diperlukan untuk login Discord.
            $user->email = null;
            $user->role = $role;
            // Password acak hanya untuk memenuhi struktur akun Laravel.
            if (!$user->exists) {
                $user->password = Str::random(64);
            }

            // Role tidak pernah diambil dari data OAuth pengguna.
            // Default database adalah member.
            $user->save();
            Auth::login($user);
            $request->session()->regenerate();
            $redirect = $request->session()->pull('discord_login_redirect');

            if ($redirect) {
                return redirect()->to($redirect);
            }

            // Redirect berdasarkan role Discord.
            if (in_array($user->role, [
                'murphy_official_staff',
                'official_seasonal_staff',
            ], true)) {
                return redirect()->route('admin.dashboard');
            }

            return redirect()->route('home');

        } catch (Throwable $e) {
            report($e);

            return redirect()
                ->route('dashboard')
                ->with('error', 'Login Discord gagal atau verifikasi server sedang bermasalah. Silakan coba kembali.');
        }
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('home');
    }
}
