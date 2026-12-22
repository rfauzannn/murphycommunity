<?php

return [
    'discord' => [
        'api_token' => env('DISCORD_API_TOKEN'),
        'announcement_channel_id' => env('DISCORD_ANNOUNCEMENT_CHANNEL_ID'),

        // Discord OAuth
        'client_id' => env('DISCORD_CLIENT_ID'),
        'client_secret' => env('DISCORD_CLIENT_SECRET'),
        'redirect' => env('DISCORD_REDIRECT_URI'),

        // Discord Guild
        'guild_id' => env('DISCORD_GUILD_ID'),
        'bot_token' => env('DISCORD_BOT_TOKEN'),
        'official_staff_role_id' => env('DISCORD_OFFICIAL_STAFF_ROLE_ID'),
        'seasonal_staff_role_id' => env('DISCORD_SEASONAL_STAFF_ROLE_ID'),

        // Statistics and Members
        'statistics_url' => env('DISCORD_STATISTICS_URL'),
        'members_api_url' => env('DISCORD_MEMBERS_API_URL'),
        'members_api_secret' => env('DISCORD_MEMBERS_API_SECRET'),

        // Event Notifications
        'event_notification' => [
            'url' => env('EVENT_NOTIFICATION_API_URL'),
            'token' => env('EVENT_NOTIFICATION_TOKEN'),
        ],

        // Staff Integration
        'staff' => [
            'url' => env('DISCORD_STAFF_API_URL', 'http://127.0.0.1:3001'),
            'token' => env('DISCORD_STAFF_API_TOKEN'),
        ],

        // Staff Applications
        'application' => [
            'channel_id' => env('DISCORD_STAFF_APPLICATION_CHANNEL_ID'),
            'register_role_id' => env('DISCORD_STAFF_REGISTER_ROLE_ID'),
        ],
    ],
];