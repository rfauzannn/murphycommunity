<?php

namespace App\Http\Controllers;

use App\Models\Event;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EventMemberController extends Controller
{
    public function show(Request $request, string $slug): Response
    {
        $event = Event::query()
            ->where('slug', $slug)
            ->where('status', 'published')
            ->with([
                'questions' => function ($query) {
                    $query->orderBy('order');
                },
            ])
            ->withCount([
                'registrations' => function ($query) {
                    $query->whereIn('status', ['pending', 'approved']);
                },
            ])
            ->firstOrFail();

        $now = now();

        $registrationAvailable =
            $event->requires_registration &&
            $event->registration_open &&
            (!$event->registration_opens_at ||
                $now->greaterThanOrEqualTo($event->registration_opens_at)) &&
            (!$event->registration_closes_at ||
                $now->lessThan($event->registration_closes_at)) &&
            ($event->capacity === null ||
                $event->registrations_count < $event->capacity);

        $userRegistration = null;

        if ($request->user()) {
            $userRegistration = $event->registrations()
                ->where('user_id', $request->user()->id)
                ->first();
        }

        return Inertia::render('events/show', [
            'event' => [
                'id' => $event->id,
                'title' => $event->title,
                'slug' => $event->slug,
                'description' => $event->description,
                'banner' => $event->banner
                    ? asset('storage/' . $event->banner)
                    : null,
                'location' => $event->location,
                'starts_at' => $event->starts_at,
                'ends_at' => $event->ends_at,
                'registration_opens_at' => $event->registration_opens_at,
                'registration_closes_at' => $event->registration_closes_at,
                'capacity' => $event->capacity,
                'registered_count' => $event->registrations_count,
                'remaining_capacity' => $event->capacity !== null
                    ? max(0, $event->capacity - $event->registrations_count)
                    : null,
                'registration_available' => $registrationAvailable,
                'questions' => $event->questions->map(fn ($question) => [
                    'id' => $question->id,
                    'question' => $question->question,
                    'type' => $question->type,
                    'options' => $question->options ?? [],
                    'is_required' => $question->is_required,
                ])->values(),
            ],
            'isAuthenticated' => $request->user() !== null,
            'userRegistration' => $userRegistration ? [
                'id' => $userRegistration->id,
                'status' => $userRegistration->status,
            ] : null,
        ]);
    }
}