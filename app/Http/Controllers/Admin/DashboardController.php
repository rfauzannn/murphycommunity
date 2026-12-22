<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Support\Facades\Http;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class DashboardController extends Controller
{
    public function index(): Response
    {
        $statistics = [
            'bots' => 0,
            'totalMembers' => 0,
            'humans' => 0,
            'online' => 0,
            'inVoice' => 0,
        ];

        try {
            $response = Http::timeout(5)->get(
                config('services.discord.statistics_url')
            );

            if ($response->successful()) {
                $data = $response->json();

                $statistics = [
                    'bots' => (int) ($data['bots'] ?? 0),
                    'totalMembers' => (int) ($data['totalMembers'] ?? 0),
                    'humans' => (int) ($data['humans'] ?? 0),
                    'online' => (int) ($data['online'] ?? 0),
                    'inVoice' => (int) ($data['inVoice'] ?? 0),
                ];
            }
        } catch (Throwable $e) {
            report($e);
        }

        return Inertia::render('admin/dashboard', [
            'statistics' => $statistics,
        ]);
    }
}