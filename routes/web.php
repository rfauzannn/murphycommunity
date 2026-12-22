<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\AnnouncementController;
use App\Http\Controllers\Auth\DiscordAuthController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\MemberController;
use App\Http\Controllers\Admin\EventController;
use App\Http\Controllers\Admin\EventQuestionController;
use App\Http\Controllers\Admin\StaffController;
use App\Http\Controllers\Admin\FormController;
use App\Http\Controllers\Admin\FormBuilderController;
use App\Http\Controllers\Admin\AdminFormSubmissionController;
use App\Http\Controllers\EventRegistrationController;
use App\Http\Controllers\EventMemberController;
use App\Http\Controllers\FormCenterController;
use App\Http\Controllers\FormSubmissionController;


// Public Website
Route::get('/', [HomeController::class, 'index'])
    ->name('home');

Route::get('/announcements', [AnnouncementController::class, 'index'])
    ->name('announcements.index');

Route::get('/announcements/{slug}', [AnnouncementController::class, 'show'])
    ->name('announcements.show');

Route::get('/events/{slug}', [EventMemberController::class, 'show'])
    ->name('events.show');

Route::get('/forms', [FormCenterController::class, 'index'])
    ->name('forms.index');

Route::get('/forms/{slug}', [FormSubmissionController::class, 'show'])
    ->name('forms.show');

Route::post('/forms/{slug}', [FormSubmissionController::class, 'store'])
    ->name('forms.store');

// Discord OAuth2
Route::get('/auth/discord/redirect', [
    DiscordAuthController::class,
    'redirect',
])->name('auth.discord.redirect');

Route::get('/auth/discord/callback', [
    DiscordAuthController::class,
    'callback',
])->name('auth.discord.callback');

// Logout
Route::post('/logout', [
    DiscordAuthController::class,
    'logout',
])->middleware('auth')->name('logout');

// Admin Panel
Route::middleware(['auth', 'admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {

        Route::get('/dashboard', [DashboardController::class, 'index'])
            ->name('dashboard');
        Route::get('/members', [MemberController::class, 'index'])
            ->name('members.index');

        // Event Management
        Route::resource('events', EventController::class)
            ->only(['index', 'store', 'update', 'destroy']);
        Route::resource('events.questions', EventQuestionController::class)
            ->only(['index', 'store', 'update', 'destroy']);

        // Form Management
        Route::get('/forms/create', [FormController::class, 'create'])
            ->name('forms.create');

        Route::get('/forms/{form}/edit', [FormController::class, 'edit'])
            ->name('forms.edit');

        Route::resource('forms', FormController::class)
            ->only(['index', 'store', 'update', 'destroy']);
        
        // Form Submissions
        Route::get('/form-submissions', [AdminFormSubmissionController::class,'index'])
            ->name('form-submissions.index');
        Route::get('/form-submissions/{submission}', [AdminFormSubmissionController::class,'show'])
            ->name('form-submissions.show');

        // Form Builder
        Route::get('/forms/{form}/builder', [FormBuilderController::class,'show'])
            ->name('forms.builder');
        Route::post('/forms/{form}/fields', [FormBuilderController::class,'store'])
            ->name('forms.fields.store');
        Route::put('/forms/{form}/fields/{field}', [FormBuilderController::class,'update'])
            ->name('forms.fields.update');
        Route::delete('/forms/{form}/fields/{field}', [FormBuilderController::class,'destroy'])
            ->name('forms.fields.destroy');

        // Staff Management
        Route::prefix('staff')
            ->name('staff.')
            ->controller(StaffController::class)
            ->group(function () {

                Route::get('/', 'index')->name('index');
                Route::get('/discord-roles', 'discordRoles')->name('discord-roles');
                Route::get('/search-members', 'searchMembers')->name('search-members');

                Route::post('/', 'store')->name('store');
                Route::post('/sync-members', 'syncMembers')->name('sync-members');
                Route::put('/{staffRole}', 'update')->name('update');
                Route::delete('/{staffRole}', 'destroy')->name('destroy');

                Route::post('/{staffRole}/members', 'assignMember')
                    ->name('members.assign');

                Route::delete('/{staffRole}/members/{discordUserId}', 'removeMember')
                    ->name('members.remove');
                
            });
    });

// Member Area
Route::middleware(['auth'])->group(function () {
    Route::inertia('/dashboard', 'dashboard')
        ->name('dashboard');
    
    Route::post('/events/{event}/registrations', [
        EventRegistrationController::class,
        'store',
    ])->name('events.registrations.store');
});


require __DIR__.'/settings.php';
