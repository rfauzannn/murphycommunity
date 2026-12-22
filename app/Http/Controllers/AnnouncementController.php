<?php

namespace App\Http\Controllers;

use App\Models\Announcement;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AnnouncementController extends Controller
{
    /**
     * Display all published announcements.
     */
    public function index(): Response
    {
        $announcements = Announcement::published()
            ->with('user:id,name')
            ->latest('published_at')
            ->paginate(9)
            ->through(fn ($announcement) => [
                'id' => $announcement->id,
                'title' => $announcement->title,
                'slug' => $announcement->slug,
                'excerpt' => $announcement->excerpt
                    ?? Str::limit(strip_tags($announcement->content), 150),
                'thumbnail' => $announcement->thumbnail,
                'category' => $announcement->category,
                'published_at' => $announcement->published_at,
                'author' => $announcement->user?->name ?? 'Murphy Staff',
            ]);

        return Inertia::render('announcements/index', [
            'announcements' => $announcements,
        ]);
    }

    /**
     * Display announcement detail.
     */
    public function show(string $slug): Response
    {
        $announcement = Announcement::published()
            ->with('user:id,name')
            ->where('slug', $slug)
            ->firstOrFail();

        return Inertia::render('announcements/show', [
            'announcement' => [
                'id' => $announcement->id,
                'title' => $announcement->title,
                'slug' => $announcement->slug,
                'content' => $announcement->content,
                'excerpt' => $announcement->excerpt,
                'thumbnail' => $announcement->thumbnail,
                'category' => $announcement->category,
                'published_at' => $announcement->published_at,
                'author' => $announcement->user?->name ?? 'Murphy Staff',
            ],
        ]);
    }
}
