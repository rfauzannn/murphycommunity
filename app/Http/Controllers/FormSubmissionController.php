<?php

namespace App\Http\Controllers;

use App\Models\Form;
use App\Models\FormSubmission;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use App\Services\DiscordStaffService;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;

class FormSubmissionController extends Controller
{
    public function show(
        string $slug,
        DiscordStaffService $discordStaffService
    ) {
        $form = Form::query()
            ->where('slug', $slug)
            ->where('is_published', true)
            ->with('fields')
            ->firstOrFail();

        if (! $form->isOpen()) {
            abort(404);
        }

        if (! Auth::check()) {
            return redirect('/auth/discord/redirect?redirect=' . urlencode('/forms/' . $slug))
                ->with('error', 'Silakan login dengan Discord untuk mengisi form ini.');
        }

        $hasSubmitted = false;

        if ($form->type === 'staff_recruitment' && Auth::check()) {
            $hasSubmitted = FormSubmission::where('form_id', $form->id)
                ->where('user_id', Auth::id())
                ->exists();
        }

        // Ambil nama role Discord berdasarkan ID yang dibuka Admin.
        $availableDivisions = [];

        if ($form->type === 'staff_recruitment') {
            try {
                $response = $discordStaffService->getRoles();

                $selectedIds = $form->divisions ?? [];

                $availableDivisions = collect($response['roles'] ?? [])
                    ->whereIn('id', $selectedIds)
                    ->map(fn ($role) => [
                        'id' => $role['id'],
                        'name' => $role['name'],
                    ])
                    ->values()
                    ->all();
            } catch (\Throwable $e) {
                Log::error('Failed to load Discord divisions', [
                    'form_id' => $form->id,
                    'message' => $e->getMessage(),
                ]);
            }
        }

        return Inertia::render('forms/show', [
            'form' => $form,
            'hasSubmitted' => $hasSubmitted,
            'availableDivisions' => $availableDivisions,
        ]);
    }

    public function store(
    Request $request,
    string $slug,
    DiscordStaffService $discordStaffService
)
    {
        $form = Form::query()
            ->where('slug', $slug)
            ->where('is_published', true)
            ->with('fields')
            ->firstOrFail();

        if (! $form->isOpen()) {
            abort(404);
        }

        if (! Auth::check()) {
            return redirect('/auth/discord/redirect?redirect=' . urlencode('/forms/' . $slug))
                ->with('error', 'Silakan login dengan Discord untuk mengisi form ini.');
        }

        if ($form->type === 'staff_recruitment' && ! $request->user()?->discord_id) {
            Auth::logout();

            return redirect('/auth/discord/redirect?redirect=' . urlencode('/forms/' . $slug))
                ->with('error', 'Silakan login kembali dengan Discord untuk mendaftar.');
        }
        $rules = [
            'answers' => ['required', 'array'],
        ];

        $answers = [];
        
        foreach ($form->fields as $field) {
            $key = 'answers.' . $field->name;

            $required = $field->is_required
                ? ['required']
                : ['nullable'];

            switch ($field->type) {
                case 'text':
                    $rules[$key] = [...$required, 'string', 'max:10000'];
                    break;

                case 'textarea':
                    $rules[$key] = [...$required, 'string', 'max:20000'];
                    break;

                case 'email':
                    $rules[$key] = [...$required, 'email', 'max:255'];
                    break;

                case 'number':
                    $rules[$key] = [...$required, 'numeric'];
                    break;

                case 'date':
                    $rules[$key] = [...$required, 'date'];
                    break;

                case 'select':
                case 'radio':
                    $rules[$key] = [
                        ...$required,
                        'string',
                        Rule::in($field->options ?? []),
                    ];
                    break;

                case 'checkbox':
                    $rules[$key] = $field->is_required
                        ? ['required', 'array', 'min:1']
                        : ['nullable', 'array'];

                    $rules[$key . '.*'] = [
                        'string',
                        Rule::in($field->options ?? []),
                    ];
                    break;
            }
        }

        if ($form->type === 'staff_recruitment') {
            $rules['division'] = [
                'required',
                'string',
                Rule::in($form->divisions ?? []),
            ];
        }

        $validated = $request->validate($rules);

        $user = $request->user();

        $submission = DB::transaction(function () use (
            $form,
            $validated,
            $user
        ) {
            // Mengunci baris form agar proses pendaftaran pada form
            // yang sama berjalan secara bergantian.
            $lockedForm = Form::whereKey($form->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (
                $lockedForm->type === 'staff_recruitment' &&
                FormSubmission::where('form_id', $lockedForm->id)
                    ->where('user_id', $user->id)
                    ->exists()
            ) {
                throw \Illuminate\Validation\ValidationException::withMessages([
                    'division' => 'Kamu sudah pernah mendaftar pada formulir Oprec ini.',
                ]);
            }

            return FormSubmission::create([
                'form_id' => $lockedForm->id,
                'user_id' => $user?->id,
                'submitter_name' => $user?->name,
                'submitter_email' => $user?->email,
                'discord_user_id' => $user?->discord_id,
                'division' => $lockedForm->type === 'staff_recruitment'
                    ? $validated['division']
                    : null,
                'answers' => $validated['answers'],
                'status' => 'pending',
            ]);
        });
    
        // Kirim submission ke Discord khusus formulir Oprec Staff
        if ($form->type === 'staff_recruitment') {
            try {
                $response = $discordStaffService->getRoles();
                $selectedRole = collect($response['roles'] ?? [])
                    ->firstWhere('id', $submission->division);
                $divisionName = $selectedRole['name'] ?? $submission->division;
                $answers = [];

                foreach ($form->fields as $field) {
                    $answer = $validated['answers'][$field->name] ?? '-';

                    $answers[] = [
                        'question' => $field->label,
                        'answer' => is_array($answer)
                            ? implode(', ', $answer)
                            : (string) $answer,
                    ];
                }

                $discordResponse = $discordStaffService->sendStaffApplication([
                    'user_id' => $user->discord_id,
                    'form_title' => $form->title,
                    'division' => $divisionName,
                    'submitted_at' => now()->format('d-m-Y H:i:s'),
                    'answers' => $answers,
                ]);

                Log::info('Discord staff application response', [
                    'submission_id' => $submission->id,
                    'division' => $divisionName,
                    'response' => $discordResponse,
                ]);

            } catch (\Throwable $e) {
                Log::error('Discord staff application failed', [
                    'submission_id' => $submission->id,
                    'message' => $e->getMessage(),
                ]);
            }
        }
        return redirect()
            ->route('forms.index')
            ->with('success', 'Form berhasil dikirim. Terima kasih telah berpartisipasi!');
    }
}