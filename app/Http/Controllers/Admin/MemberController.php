<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Http;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class MemberController extends Controller
{
    public function index(): Response
    {
        $members = [];
        $available = false;
        $error = null;

        try {
            $response = Http::timeout(20)
                ->withHeaders([
                    'X-API-Secret' => config('services.discord.members_api_secret'),
                ])
                ->get(config('services.discord.members_api_url'));

            if ($response->successful() && $response->json('success')) {
                $members = $response->json('members', []);
                $available = true;
            } else {
                $error = 'Gagal mengambil data anggota Discord.';
            }
        } catch (Throwable $e) {
            report($e);
            $error = 'Members API tidak dapat dihubungi.';
        }

        return Inertia::render('admin/members/index', [
            'members' => $members,
            'available' => $available,
            'error' => $error,
        ]);
    }
}
