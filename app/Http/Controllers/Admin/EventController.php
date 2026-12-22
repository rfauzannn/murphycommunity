<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\EventQuestion;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class EventController extends Controller
{
    public function index(Request $request)
    {
        $events = Event::query()
            ->with(['creator:id,name', 'questions'])
            ->withCount('registrations')
            ->when($request->search, function ($query, $search) {
                $query->where('title', 'like', "%{$search}%");
            })
            ->when($request->status, function ($query, $status) {
                $query->where('status', $status);
            })
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('admin/events/index', [
            'events' => $events,
            'filters' => $request->only('search', 'status'),
            'statistics' => [
                'total' => Event::count(),
                'published' => Event::where('status', 'published')->count(),
                'draft' => Event::where('status', 'draft')->count(),
                'completed' => Event::where('status', 'completed')->count(),
            ],
        ]);
    }

    private function validationRules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'banner' => ['nullable', 'image', 'max:2048'],
            'location' => ['nullable', 'string', 'max:255'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'registration_opens_at' => ['nullable', 'date'],
            'registration_closes_at' => [
                'nullable',
                'date',
                'after_or_equal:registration_opens_at',
            ],
            'capacity' => ['nullable', 'integer', 'min:1'],
            'status' => ['required', Rule::in([
                'draft', 'published', 'cancelled', 'completed',
            ])],
            'registration_open' => ['required', 'boolean'],
            'requires_registration' => ['required', 'boolean'],

            'questions' => [
                'nullable',
                'array',
                'required_if:requires_registration,1',
            ],
            'questions.*.question' => [
                'required',
                'string',
                'max:500',
            ],
            'questions.*.type' => [
                'required',
                Rule::in([
                    'text',
                    'textarea',
                    'number',
                    'select',
                    'radio',
                    'checkbox',
                ]),
            ],
            'questions.*.options' => ['nullable', 'array'],
            'questions.*.options.*' => ['required', 'string', 'max:255'],
            'questions.*.is_required' => ['required', 'boolean'],
            'questions.*.order' => ['required', 'integer', 'min:0'],
        ];
    }

    private function syncQuestions(Event $event, array $questions): void
    {
        $submittedIds = [];

        foreach ($questions as $questionData) {
            $questionId = $questionData['id'] ?? null;

            unset($questionData['id']);

            $questionData['options'] = in_array(
                $questionData['type'],
                ['select', 'radio', 'checkbox'],
                true
            ) ? ($questionData['options'] ?? []) : null;

            if ($questionId) {
                $question = $event->questions()
                    ->whereKey($questionId)
                    ->first();

                if (!$question) {
                    throw ValidationException::withMessages([
                        'questions' => 'Pertanyaan tidak valid untuk event ini.',
                    ]);
                }

                $question->update($questionData);
                $submittedIds[] = $question->id;
            } else {
                $question = $event->questions()->create($questionData);
                $submittedIds[] = $question->id;
            }
        }

        // Hapus pertanyaan yang dihapus admin dari Form Builder.
        $event->questions()
            ->whereNotIn('id', $submittedIds)
            ->delete();
    }

    public function store(Request $request)
    {
        $validated = $request->validate($this->validationRules());

        $bannerPath = null;

        if ($request->hasFile('banner')) {
            $bannerPath = $request->file('banner')
                ->store('events', 'public');
        }

        try {
            DB::transaction(function () use (
                $validated,
                $bannerPath
            ) {
                $slug = Str::slug($validated['title']);

                if (Event::where('slug', $slug)->exists()) {
                    $slug .= '-' . Str::lower(Str::random(5));
                }

                $event = Event::create([
                    'created_by' => Auth::id(),
                    'title' => $validated['title'],
                    'slug' => $slug,
                    'description' => $validated['description'] ?? null,
                    'banner' => $bannerPath,
                    'location' => $validated['location'] ?? null,
                    'starts_at' => $validated['starts_at'],
                    'ends_at' => $validated['ends_at'] ?? null,
                    'registration_opens_at' => $validated['registration_opens_at'] ?? null,
                    'registration_closes_at' => $validated['registration_closes_at'] ?? null,
                    'capacity' => $validated['capacity'] ?? null,
                    'status' => $validated['status'],
                    'registration_open' => $validated['registration_open'],
                    'requires_registration' => $validated['requires_registration'],
                ]);

                if ($event->requires_registration) {
                    $this->syncQuestions(
                        $event,
                        $validated['questions'] ?? []
                    );
                }
            });
        } catch (\Throwable $e) {
            if ($bannerPath) {
                Storage::disk('public')->delete($bannerPath);
            }

            throw $e;
        }

        return back()->with('success', 'Event berhasil dibuat.');
    }

    public function update(Request $request, Event $event)
    {
        $validated = $request->validate($this->validationRules());

        $bannerPath = $event->banner;

        if ($request->hasFile('banner')) {
            $bannerPath = $request->file('banner')
                ->store('events', 'public');
        }

        try {
            DB::transaction(function () use (
                $validated,
                $event,
                $bannerPath
            ) {
                $slug = $event->slug;

                if ($event->title !== $validated['title']) {
                    $slug = Str::slug($validated['title']);

                    if (
                        Event::where('slug', $slug)
                            ->where('id', '!=', $event->id)
                            ->exists()
                    ) {
                        $slug .= '-' . Str::lower(Str::random(5));
                    }
                }

                $event->update([
                    'title' => $validated['title'],
                    'slug' => $slug,
                    'description' => $validated['description'] ?? null,
                    'banner' => $bannerPath,
                    'location' => $validated['location'] ?? null,
                    'starts_at' => $validated['starts_at'],
                    'ends_at' => $validated['ends_at'] ?? null,
                    'registration_opens_at' => $validated['registration_opens_at'] ?? null,
                    'registration_closes_at' => $validated['registration_closes_at'] ?? null,
                    'capacity' => $validated['capacity'] ?? null,
                    'status' => $validated['status'],
                    'registration_open' => $validated['registration_open'],
                    'requires_registration' => $validated['requires_registration'],
                ]);

                if ($event->requires_registration) {
                    $this->syncQuestions(
                        $event,
                        $validated['questions'] ?? []
                    );
                } else {
                    // Event terbuka tidak membutuhkan pertanyaan.
                    // Hanya hapus jika belum ada pendaftar yang menyimpan jawaban.
                    if (!$event->registrations()->exists()) {
                        $event->questions()->delete();
                    }
                }
            });
        } catch (\Throwable $e) {
            if ($request->hasFile('banner') && $bannerPath) {
                Storage::disk('public')->delete($bannerPath);
            }

            throw $e;
        }

        if ($request->hasFile('banner') && $event->getOriginal('banner')) {
            Storage::disk('public')->delete($event->getOriginal('banner'));
        }

        return back()->with('success', 'Event berhasil diperbarui.');
    }

    public function destroy(Event $event)
    {
        if ($event->banner) {
            Storage::disk('public')->delete($event->banner);
        }

        $event->delete();

        return back()->with('success', 'Event berhasil dihapus.');
    }
}