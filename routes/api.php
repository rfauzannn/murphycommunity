<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\DiscordAnnouncementController;

Route::post('/discord/announcements', [DiscordAnnouncementController::class, 'store'])
    ->name('api.discord.announcements.store');

Route::get('/discord/health', function () {
    return response()->json([
        'success' => true,
        'message' => 'Murphy Community API is running',
    ]);

});
