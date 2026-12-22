<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Form;
use App\Models\FormSubmission;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminFormSubmissionController extends Controller
{
    public function index(Request $request)
    {
        $search = $request->input('search');
        $status = $request->input('status');
        $formId = $request->input('form_id');

        $submissions = FormSubmission::query()
            ->with(['form', 'user', 'reviewer'])
            ->when($search, function ($query) use ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('submitter_name', 'like', "%{$search}%")
                        ->orWhere('submitter_email', 'like', "%{$search}%")
                        ->orWhereHas('form', function ($formQuery) use ($search) {
                            $formQuery->where('title', 'like', "%{$search}%");
                        });
                });
            })
            ->when($status, function ($query) use ($status) {
                $query->where('status', $status);
            })
            ->when($formId, function ($query) use ($formId) {
                $query->where('form_id', $formId);
            })
            ->latest()
            ->paginate(15)
            ->withQueryString();

        $forms = Form::query()
            ->orderBy('title')
            ->get(['id', 'title']);

        return Inertia::render('admin/forms/submissions/index', [
            'submissions' => $submissions,
            'forms' => $forms,
            'filters' => [
                'search' => $search,
                'status' => $status,
                'form_id' => $formId,
            ],
        ]);
    }
        public function show(FormSubmission $submission)
    {
        $submission->load([
            'form.fields',
            'user',
            'reviewer',
        ]);

        return Inertia::render('admin/forms/submissions/show', [
            'submission' => $submission,
        ]);
    }
}