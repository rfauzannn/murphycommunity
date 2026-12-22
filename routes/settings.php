<?php

use Illuminate\Support\Facades\Route;

Route::middleware(['auth'])->group(function () {
    Route::inertia('settings/appearance', 'settings/appearance')
        ->name('appearance.edit');
});