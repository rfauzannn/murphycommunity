<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\EventQuestion;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;

class EventQuestionController extends Controller
{
    public function index(Event $event): Response
    {
        $event->load('questions');

        return Inertia::render('admin/events/questions', [
            'event' => $event,
            'questions' => $event->questions,
        ]);
    }

    public function store(Request $request, Event $event): RedirectResponse
    {
        $validated = $request->validate([
            'question' => ['required', 'string', 'max:1000'],
            'type' => [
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
            'options' => ['nullable', 'array'],
            'options.*' => ['required', 'string', 'max:255'],
            'is_required' => ['required', 'boolean'],
            'order' => ['nullable', 'integer', 'min:0'],
        ]);

        if (!in_array($validated['type'], ['select', 'radio', 'checkbox'])) {
            $validated['options'] = null;
        }

        $validated['order'] ??= (
            $event->questions()->max('order') ?? -1
        ) + 1;

        $event->questions()->create($validated);

        return back()->with('success', 'Pertanyaan berhasil ditambahkan.');
    }

    public function update(
        Request $request,
        Event $event,
        EventQuestion $question
    ): RedirectResponse {
        $question = $event->questions()->findOrFail($question->id);

        $validated = $request->validate([
            'question' => ['required', 'string', 'max:1000'],
            'type' => [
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
            'options' => ['nullable', 'array'],
            'options.*' => ['required', 'string', 'max:255'],
            'is_required' => ['required', 'boolean'],
            'order' => ['required', 'integer', 'min:0'],
        ]);

        if (!in_array($validated['type'], ['select', 'radio', 'checkbox'])) {
            $validated['options'] = null;
        }

        $question->update($validated);

        return back()->with('success', 'Pertanyaan berhasil diperbarui.');
    }

    public function destroy(
        Event $event,
        EventQuestion $question
    ): RedirectResponse {
        $question = $event->questions()->findOrFail($question->id);

        $question->delete();

        return back()->with('success', 'Pertanyaan berhasil dihapus.');
    }
}