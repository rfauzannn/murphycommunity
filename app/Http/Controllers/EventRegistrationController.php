<?php

namespace App\Http\Controllers;

use App\Models\Event;
use App\Models\EventRegistration;
use App\Models\EventRegistrationAnswer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class EventRegistrationController extends Controller
{
    public function store(Request $request, Event $event)
    {
        
        if (!$event->requires_registration) {
        throw ValidationException::withMessages([
            'event' => 'Event ini tidak menggunakan formulir pendaftaran.',
            ]);
        }

        // Pastikan event tersedia untuk pendaftaran.
        if ($event->status !== 'published' || !$event->registration_open) {
            throw ValidationException::withMessages([
                'event' => 'Pendaftaran event sedang ditutup.',
            ]);
        }

        $now = now();

        if (
            ($event->registration_opens_at &&
                $now->lt($event->registration_opens_at)) ||
            ($event->registration_closes_at &&
                $now->gt($event->registration_closes_at))
        ) {
            throw ValidationException::withMessages([
                'event' => 'Pendaftaran belum dibuka atau sudah ditutup.',
            ]);
        }

        // Cegah pendaftaran ganda.
        $alreadyRegistered = EventRegistration::where('event_id', $event->id)
            ->where('user_id', Auth::id())
            ->exists();

        if ($alreadyRegistered) {
            throw ValidationException::withMessages([
                'event' => 'Kamu sudah terdaftar pada event ini.',
            ]);
        }

        $questions = $event->questions()->get();

        $rules = [
            'answers' => ['nullable', 'array'],
        ];

        foreach ($questions as $question) {
            $field = 'answers.' . $question->id;
            $options = $question->options ?? [];

            $required = $question->is_required
                ? ['required']
                : ['sometimes', 'nullable'];

            switch ($question->type) {
                case 'text':
                case 'textarea':
                    $rules[$field] = array_merge($required, [
                        'string',
                        'max:5000',
                    ]);
                    break;

                case 'number':
                    $rules[$field] = array_merge($required, [
                        'numeric',
                    ]);
                    break;

                case 'select':
                case 'radio':
                    $rules[$field] = array_merge($required, [
                        'string',
                        Rule::in($options),
                    ]);
                    break;

                case 'checkbox':
                    $rules[$field] = array_merge($required, [
                        'array',
                    ]);

                    if ($question->is_required) {
                        $rules[$field][] = 'min:1';
                    }

                    $rules[$field . '.*'] = [
                        'string',
                        Rule::in($options),
                    ];
                    break;
            }
        }

        $validated = $request->validate($rules);

        $answers = $validated['answers'] ?? [];

        // Pastikan tidak ada jawaban untuk pertanyaan di luar event ini.
        $questionIds = $questions->pluck('id')
            ->map(fn ($id) => (string) $id)
            ->all();

        foreach (array_keys($answers) as $questionId) {
            if (!in_array((string) $questionId, $questionIds, true)) {
                throw ValidationException::withMessages([
                    'answers' => 'Terdapat jawaban yang tidak valid.',
                ]);
            }
        }

        $registration = DB::transaction(function () use (
            $event,
            $answers,
            $questions
        ) {
            // Kunci event untuk mencegah kapasitas terlampaui
            // akibat pendaftaran secara bersamaan.
            $lockedEvent = Event::whereKey($event->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (
                $lockedEvent->status !== 'published' ||
                !$lockedEvent->registration_open
            ) {
                throw ValidationException::withMessages([
                    'event' => 'Pendaftaran event sudah ditutup.',
                ]);
            }

            $now = now();

            if (
                ($lockedEvent->registration_opens_at &&
                    $now->lt($lockedEvent->registration_opens_at)) ||
                ($lockedEvent->registration_closes_at &&
                    $now->gt($lockedEvent->registration_closes_at))
            ) {
                throw ValidationException::withMessages([
                    'event' => 'Pendaftaran event sedang tidak tersedia.',
                ]);
            }

            $exists = EventRegistration::where(
                'event_id',
                $lockedEvent->id
            )->where('user_id', Auth::id())->exists();

            if ($exists) {
                throw ValidationException::withMessages([
                    'event' => 'Kamu sudah terdaftar pada event ini.',
                ]);
            }

            $registeredCount = EventRegistration::where(
                'event_id',
                $lockedEvent->id
            )->whereIn('status', ['pending', 'approved'])->count();

            if (
                $lockedEvent->capacity !== null &&
                $registeredCount >= $lockedEvent->capacity
            ) {
                throw ValidationException::withMessages([
                    'event' => 'Kuota pendaftaran event sudah penuh.',
                ]);
            }

            $registration = EventRegistration::create([
                'event_id' => $lockedEvent->id,
                'user_id' => Auth::id(),
                'status' => 'approved',
                'registered_at' => now(),
            ]);

            foreach ($questions as $question) {
                if (!array_key_exists($question->id, $answers)) {
                    continue;
                }

                EventRegistrationAnswer::create([
                    'registration_id' => $registration->id,
                    'question_id' => $question->id,
                    'answer' => $answers[$question->id],
                ]);
            }

            return $registration;
        });
        
        // Kirim notifikasi ke Discord setelah pendaftaran berhasil disimpan.
        try {
            $registration->load([
                'event',
                'user',
                'answers.question',
            ]);

            $user = $registration->user;

            $formattedAnswers = $registration->answers->map(function ($item) {
                $answer = $item->answer;

                if (is_array($answer)) {
                    $answer = implode(', ', array_map(
                        fn ($value) => is_scalar($value)
                            ? (string) $value
                            : json_encode($value),
                        $answer
                    ));
                }

                return [
                    'question' => $item->question?->question ?? 'Pertanyaan',
                    'answer' => (string) ($answer ?? '-'),
                ];
            })->values()->all();

            $response = Http::timeout(8)
                ->withHeaders([
                    'x-event-notification-token' => config(
                        'services.discord.event_notification.token'
                    ),
                ])
                ->post(
                    config('services.discord.event_notification.url'),
                    [
                        'event_title' => $registration->event->title,

                        'user_name' => $user->discord_global_name
                            ?? $user->discord_username
                            ?? $user->name,

                        'user_id' => $user->discord_id,

                        'registered_at' => $registration->registered_at
                            ? $registration->registered_at->toIso8601String()
                            : now()->toIso8601String(),

                        'answers' => $formattedAnswers,
                    ]
                );

            $response->throw();

            Log::info('Discord event notification sent.', [
                'registration_id' => $registration->id,
                'event_id' => $registration->event_id,
            ]);

        } catch (\Throwable $e) {
            Log::error('Discord event notification failed.', [
                'registration_id' => $registration->id,
                'event_id' => $registration->event_id,
                'error' => $e->getMessage(),
            ]);
        }
        return redirect()
            ->back()
            ->with('success', 'Pendaftaran event berhasil!');
    }
}