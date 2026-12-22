<?php

namespace App\Http\Controllers;

use App\Models\Announcement;
use App\Models\Event;
use App\Models\StaffRole;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;


class HomeController extends Controller
{
    public function index(): Response
    {
        $announcements = Announcement::published()
            ->with('user:id,name')
            ->latest('published_at')
            ->take(3)
            ->get()
            ->map(fn ($item) => [
                'id' => $item->id,
                'title' => $item->title,
                'slug' => $item->slug,
                'excerpt' => $item->excerpt
                    ?? Str::limit(strip_tags($item->content), 120),
                'thumbnail' => $item->thumbnail,
                'category' => $item->category,
                'published_at' => $item->published_at,
                'author' => $item->user?->name ?? 'Murphy Staff',
            ]);

        $events = Event::query()
            ->where('status', 'published')
            ->latest()
            ->take(3)
            ->get()
            ->map(fn ($event) => [
                'id' => $event->id,
                'title' => $event->title,
                'slug' => $event->slug,
                'description' => Str::limit(
                    strip_tags($event->description ?? ''),
                    120
                ),
                'banner' => $event->banner
                    ? asset('storage/' . $event->banner)
                    : null,
                'location' => $event->location,
                'starts_at' => $event->starts_at,
                'ends_at' => $event->ends_at,
            ]);
        
        
            $staff = [];

            try {
                // Ambil posisi staff aktif dari database.
                $positions = StaffRole::query()
                    ->where('is_active', true)
                    ->orderBy('sort_order')
                    ->get();

                if ($positions->isNotEmpty()) {
                    $roleIds = $positions
                        ->pluck('discord_role_id')
                        ->all();

                    // Ambil anggota terbaru dari Discord berdasarkan role database.
                    $apiUrl = rtrim(config('services.discord.staff.url'), '/')
                        . '/api/discord/staff';

                    $response = Http::timeout(15)
                        ->acceptJson()
                        ->withHeaders([
                            'x-staff-api-token' => config('services.discord.staff.token'),
                        ])
                        ->get($apiUrl, [
                            'role_ids' => implode(',', $roleIds),
                        ]);
                    
                    if ($response->successful() && $response->json('success')) {
                        $discordStaff = collect($response->json('staff', []))
                            ->keyBy('roleId');

                        // Gabungkan posisi database dengan anggota dari Discord.
                        $staff = $positions->map(function ($position) use ($discordStaff) {
                            $discordPosition = $discordStaff->get(
                                $position->discord_role_id
                            );

                            return [
                                'name' => $position->name,
                                'roleId' => $position->discord_role_id,
                                'order' => $position->sort_order,
                                'members' => $discordPosition['members'] ?? [],
                            ];
                        })->values()->all();
                    } else {
                        Log::warning('Failed to fetch Discord staff.', [
                            'status' => $response->status(),
                        ]);
                    }
                }
            } catch (\Throwable $e) {
                Log::error('Failed to fetch Discord staff.', [
                    'message' => $e->getMessage(),
                ]);
            }

        return Inertia::render('home', [
            'announcements' => $announcements,
            'events' => $events,
            'staff' => $staff,
        ]);
    }
}