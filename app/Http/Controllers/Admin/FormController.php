<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Form;
use App\Models\FormField;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use App\Services\DiscordStaffService;
use Inertia\Inertia;

class FormController extends Controller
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

    public function index(Request $request)
    {
        $search = $request->input('search');

        $forms = Form::query()
            ->withCount(['fields', 'submissions'])
            ->when($search, function ($query, $search) {
                $query->where(function ($q) use ($search) {
                    $q->where('title', 'like', "%{$search}%")
                        ->orWhere('category', 'like', "%{$search}%");
                });
            })
            ->orderBy('sort_order')
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('admin/forms/index', [
            'forms' => $forms,
            'filters' => [
                'search' => $search,
            ],
        ]);
    }

    /**
     * Halaman pembuatan form dan pertanyaan.
     */
    public function create(DiscordStaffService $discordStaffService)
    {
        $discordRoles = [];

        try {
            $response = $discordStaffService->getRoles();
            $discordRoles = $response['roles'] ?? [];
        } catch (\Throwable $e) {
            report($e);
        }

        return Inertia::render('admin/forms/form', [
            'form' => null,
            'fieldTypes' => self::FIELD_TYPES,
            'discordRoles' => $discordRoles,
        ]);
    }

    /**
     * Halaman edit form dan pertanyaan.
     */
    public function edit(
        Form $form,
        DiscordStaffService $discordStaffService
    ) {
        $discordRoles = [];

        try {
            $response = $discordStaffService->getRoles();
            $discordRoles = $response['roles'] ?? [];
        } catch (\Throwable $e) {
            report($e);
        }

        return Inertia::render('admin/forms/form', [
            'form' => $form->load('fields'),
            'fieldTypes' => self::FIELD_TYPES,
            'discordRoles' => $discordRoles,
        ]);
    }

    /**
     * Membuat form beserta seluruh pertanyaannya.
     */
    public function store(Request $request)
    {
        $slug = Str::slug(
            $request->input('slug') ?: $request->input('title')
        );

        $request->merge(['slug' => $slug]);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:255', 'unique:forms,slug'],
            'category' => ['nullable', 'string', 'max:100'],
            'description' => ['nullable', 'string'],
            'cover_image' => ['nullable', 'string', 'max:2048'],
            'is_published' => ['required', 'boolean'],
            'requires_login' => ['required', 'boolean'],
            'type' => [
                'required',
                Rule::in(['general', 'staff_recruitment']),
            ],
            'divisions' => [
                'required_if:type,staff_recruitment',
                'array',
                'min:1',
            ],
            'divisions.*' => [
                'required',
                'string',
                'regex:/^\d{17,20}$/',
                'distinct',
            ],
            'published_at' => ['nullable', 'date'],
            'closed_at' => ['nullable', 'date', 'after:published_at'],
            'sort_order' => ['required', 'integer', 'min:0'],
            'fields' => ['nullable', 'array'],
            'fields.*.label' => ['required', 'string', 'max:255'],
            'fields.*.name' => [
                'nullable',
                'string',
                'max:255',
                'regex:/^[a-zA-Z0-9_-]+$/',
            ],
            'fields.*.description' => ['nullable', 'string'],
            'fields.*.type' => ['required', Rule::in(self::FIELD_TYPES)],
            'fields.*.options' => ['nullable', 'array'],
            'fields.*.options.*' => ['required', 'string', 'max:255'],
            'fields.*.is_required' => ['required', 'boolean'],
            'fields.*.sort_order' => ['required', 'integer', 'min:0'],
        ]);

        $validated['division'] = null;

        if ($validated['type'] === 'general') {
            $validated['divisions'] = null;
        }

        $validated['discord_integration_enabled'] =
            $validated['type'] === 'staff_recruitment';

        $validated['discord_channel_id'] =
            $validated['type'] === 'staff_recruitment'
                ? config('services.discord.application.channel_id')
                : null;

        if (
            $validated['type'] === 'staff_recruitment' &&
            ! $validated['discord_channel_id']
        ) {
            throw ValidationException::withMessages([
                'type' => 'Konfigurasi channel Discord Oprec Staff belum tersedia.',
            ]);
        }

        $fields = $this->prepareFields($validated['fields'] ?? []);

        DB::transaction(function () use ($validated, $fields) {
            $form = Form::create(
                collect($validated)->except('fields')->all()
            );

            foreach ($fields as $field) {
                $form->fields()->create($field);
            }
        });

        $form = Form::where('slug', $validated['slug'])->firstOrFail();

        return redirect()
            ->route('admin.forms.index', $form)
            ->with('success', 'Form dan pertanyaannya berhasil dibuat.');
    }

    /**
     * Memperbarui form beserta pertanyaannya.
     */
    public function update(Request $request, Form $form)
    {
        $slug = Str::slug(
            $request->input('slug') ?: $request->input('title')
        );

        $request->merge(['slug' => $slug]);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'slug' => [
                'required',
                'string',
                'max:255',
                Rule::unique('forms', 'slug')->ignore($form->id),
            ],
            'category' => ['nullable', 'string', 'max:100'],
            'description' => ['nullable', 'string'],
            'cover_image' => ['nullable', 'string', 'max:2048'],
            'is_published' => ['required', 'boolean'],
            'requires_login' => ['required', 'boolean'],
            'type' => [
                'required',
                Rule::in(['general', 'staff_recruitment']),
            ],
            'divisions' => [
                'required_if:type,staff_recruitment',
                'array',
                'min:1',
            ],

            'divisions.*' => [
                'required',
                'string',
                'regex:/^\d{17,20}$/',
                'distinct',
            ],
            'published_at' => ['nullable', 'date'],
            'closed_at' => ['nullable', 'date', 'after:published_at'],
            'sort_order' => ['required', 'integer', 'min:0'],
            'fields' => ['nullable', 'array'],
            'fields.*.id' => ['nullable', 'integer'],
            'fields.*.label' => ['required', 'string', 'max:255'],
            'fields.*.name' => [
                'nullable',
                'string',
                'max:255',
                'regex:/^[a-zA-Z0-9_-]+$/',
            ],
            'fields.*.description' => ['nullable', 'string'],
            'fields.*.type' => ['required', Rule::in(self::FIELD_TYPES)],
            'fields.*.options' => ['nullable', 'array'],
            'fields.*.options.*' => ['required', 'string', 'max:255'],
            'fields.*.is_required' => ['required', 'boolean'],
            'fields.*.sort_order' => ['required', 'integer', 'min:0'],
        ]);

        $validated['division'] = null;

        if ($validated['type'] === 'general') {
            $validated['divisions'] = null;
        }

        $validated['discord_integration_enabled'] =
            $validated['type'] === 'staff_recruitment';

        $validated['discord_channel_id'] =
            $validated['type'] === 'staff_recruitment'
                ? config('services.discord.application.channel_id')
                : null;

        if (
            $validated['type'] === 'staff_recruitment' &&
            ! $validated['discord_channel_id']
        ) {
            throw ValidationException::withMessages([
                'type' => 'Konfigurasi channel Discord Oprec Staff belum tersedia.',
            ]);
        }

        $fields = $this->prepareFields($validated['fields'] ?? []);

        DB::transaction(function () use ($form, $validated, $fields) {
            $form->update(
                collect($validated)->except('fields')->all()
            );

            $keptFieldIds = [];

            foreach ($fields as $fieldData) {
                $fieldId = $fieldData['id'] ?? null;
                unset($fieldData['id']);

                if ($fieldId) {
                    $field = $form->fields()->whereKey($fieldId)->first();

                    abort_unless($field, 404);

                    $field->update($fieldData);
                    $keptFieldIds[] = $field->id;
                } else {
                    $newField = $form->fields()->create($fieldData);
                    $keptFieldIds[] = $newField->id;
                }
            }

            // Hapus pertanyaan yang sudah dihilangkan dari halaman edit.
            $form->fields()
                ->whereNotIn('id', $keptFieldIds)
                ->delete();
        });

        return redirect()
            ->route('admin.forms.index', $form)
            ->with('success', 'Form dan pertanyaannya berhasil diperbarui.');
    }

    private function prepareFields(array $fields): array
    {
        $prepared = [];
        $usedNames = [];

        foreach ($fields as $field) {
            $name = $field['name'] ?: Str::slug($field['label'], '_');

            $baseName = $name;
            $counter = 1;

            while (in_array($name, $usedNames, true)) {
                $name = $baseName . '_' . $counter;
                $counter++;
            }

            $usedNames[] = $name;

            $type = $field['type'];

            $prepared[] = [
                ...collect($field)->only([
                    'id',
                    'label',
                    'description',
                    'is_required',
                    'sort_order',
                ])->all(),

                'name' => $name,
                'type' => $type,
                'options' => in_array($type, ['select', 'radio', 'checkbox'])
                    ? array_values(array_filter($field['options'] ?? [], fn ($option) => trim($option) !== ''))
                    : null,
            ];
        }

        return $prepared;
    }

    public function destroy(Form $form)
    {
        $form->delete();

        return redirect()
            ->route('admin.forms.index')
            ->with('success', 'Form berhasil dihapus.');
    }
   
}