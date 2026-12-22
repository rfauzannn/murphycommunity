<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Announcement;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\DB;

class DiscordAnnouncementController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        // Authentication
        $token = config('services.discord.api_token');
        $providedToken = $request->header('X-Discord-Token');

        if (!$token || !$providedToken ||
            !hash_equals($token, $providedToken)) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized',
            ], 401);
        }

        // Validate incoming Discord message
        $validated = $request->validate([
            'message_id' => ['required', 'string', 'max:30'],
            'channel_id' => ['required', 'string', 'max:30'],
            'title' => ['required', 'string', 'max:255'],
            'content' => ['nullable', 'string'],
            'excerpt' => ['nullable', 'string'],
            'thumbnail' => ['nullable', 'url', 'max:2048'],
            'published_at' => ['required', 'date'],
        ]);

        // Only accept messages from configured channel
        if (
            $validated['channel_id'] !==
            (string) config('services.discord.announcement_channel_id')
        ) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid announcement channel',
            ], 403);
        }

        return DB::transaction(function () use ($validated) {

            $announcement = Announcement::withTrashed()
                ->where(
                    'discord_message_id',
                    $validated['message_id']
                )
                ->first();

            $isNew = !$announcement;

            if (!$announcement) {
                $announcement = new Announcement();
            } elseif ($announcement->trashed()) {
                $announcement->restore();
            }

            $title = $validated['title'];

            $announcement->fill([
                'user_id' => null,
                'title' => $title,
                'slug' => Str::slug($title)
                    . '-' . substr($validated['message_id'], -8),
                'content' => $validated['content'] ?? '',
                'excerpt' => $validated['excerpt']
                    ?? Str::limit(
                        strip_tags($validated['content'] ?? ''),
                        150
                    ),
                'thumbnail' => $validated['thumbnail'] ?? null,
                'category' => 'general',
                'status' => 'published',
                'published_at' => $validated['published_at'],
                'source' => 'discord',
                'discord_message_id' => $validated['message_id'],
                'discord_channel_id' => $validated['channel_id'],
                'sync_status' => 'synced',
            ]);

            $announcement->save();

            return response()->json([
                'success' => true,
                'message' => $isNew
                    ? 'Announcement created'
                    : 'Announcement updated',
                'data' => [
                    'id' => $announcement->id,
                    'title' => $announcement->title,
                    'slug' => $announcement->slug,
                    'discord_message_id' =>
                        $announcement->discord_message_id,
                ],
            ], $isNew ? 201 : 200);
        });
    }
}
