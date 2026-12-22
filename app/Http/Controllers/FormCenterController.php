<?php

namespace App\Http\Controllers;

use App\Models\Form;
use Illuminate\Http\Request;
use Inertia\Inertia;

class FormCenterController extends Controller
{
    public function index()
    {
        $forms = Form::query()
            ->where('is_published', true)
            ->where(function ($query) {
                $query->whereNull('published_at')
                    ->orWhere('published_at', '<=', now());
            })
            ->where(function ($query) {
                $query->whereNull('closed_at')
                    ->orWhere('closed_at', '>', now());
            })
            ->withCount('fields')
            ->orderBy('sort_order')
            ->latest()
            ->get();

        return Inertia::render('forms/index', [
            'forms' => $forms,
        ]);
    }
}
