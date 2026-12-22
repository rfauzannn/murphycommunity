<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Form;
use App\Models\FormField;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Illuminate\Validation\Rule;

class FormBuilderController extends Controller
{
    private const FIELD_TYPES = [
        'text',
        'textarea',
        'email',
        'number',
        'date',
        'select',
        'radio',
        'checkbox',
    ];

    public function show(Form $form)
    {
        return Inertia::render('admin/forms/builder', [
            'form' => $form->load('fields'),
            'fieldTypes' => self::FIELD_TYPES,
        ]);
    }

    public function store(Request $request, Form $form)
    {
        $validated = $request->validate([
            'label' => ['required', 'string', 'max:255'],
            'name' => [
                'nullable',
                'string',
                'max:255',
                'regex:/^[a-zA-Z0-9_-]+$/',
                Rule::unique('form_fields', 'name')
                    ->where('form_id', $form->id),
            ],
            'description' => ['nullable', 'string'],
            'type' => ['required', Rule::in(self::FIELD_TYPES)],
            'options' => ['nullable', 'array'],
            'options.*' => ['required', 'string', 'max:255'],
            'is_required' => ['required', 'boolean'],
            'sort_order' => ['required', 'integer', 'min:0'],
        ]);

        $validated['name'] = $validated['name']
            ?: Str::slug($validated['label'], '_');

        $validated['options'] = in_array(
            $validated['type'],
            ['select', 'radio', 'checkbox']
        ) ? ($validated['options'] ?? []) : null;

        if (
            $form->fields()
                ->where('name', $validated['name'])
                ->exists()
        ) {
            return back()->withErrors([
                'name' => 'Identitas pertanyaan sudah digunakan.',
            ]);
        }

        $form->fields()->create($validated);

        return back()->with('success', 'Pertanyaan berhasil ditambahkan.');
    }

    public function update(
        Request $request,
        Form $form,
        FormField $field
    ) {
        abort_unless($field->form_id === $form->id, 404);

        $validated = $request->validate([
            'label' => ['required', 'string', 'max:255'],
            'name' => [
                'required',
                'string',
                'max:255',
                'regex:/^[a-zA-Z0-9_-]+$/',
                Rule::unique('form_fields', 'name')
                    ->where('form_id', $form->id)
                    ->ignore($field->id),
            ],
            'description' => ['nullable', 'string'],
            'type' => ['required', Rule::in(self::FIELD_TYPES)],
            'options' => ['nullable', 'array'],
            'options.*' => ['required', 'string', 'max:255'],
            'is_required' => ['required', 'boolean'],
            'sort_order' => ['required', 'integer', 'min:0'],
        ]);

        $validated['options'] = in_array(
            $validated['type'],
            ['select', 'radio', 'checkbox']
        ) ? ($validated['options'] ?? []) : null;

        $field->update($validated);

        return back()->with('success', 'Pertanyaan berhasil diperbarui.');
    }

    public function destroy(Form $form, FormField $field)
    {
        abort_unless($field->form_id === $form->id, 404);

        $field->delete();

        return back()->with('success', 'Pertanyaan berhasil dihapus.');
    }
}