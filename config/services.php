<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    // Discord Integration
    'discord' => [
        'api_token' => env('DISCORD_API_TOKEN'),

        'announcement_channel_id' => env(
            'DISCORD_ANNOUNCEMENT_CHANNEL_ID'),

        'client_id' => env('DISCORD_CLIENT_ID'),
        'client_secret' => env('DISCORD_CLIENT_SECRET'),
        'redirect' => env('DISCORD_REDIRECT_URI'),
        'guild_id' => env('DISCORD_GUILD_ID'),
        'bot_token' => env('DISCORD_BOT_TOKEN'),
        'official_staff_role_id' => env('DISCORD_OFFICIAL_STAFF_ROLE_ID'),
        'seasonal_staff_role_id' => env('DISCORD_SEASONAL_STAFF_ROLE_ID'),
        'statistics_url' => env('DISCORD_STATISTICS_URL'),
        'members_api_url' => env('DISCORD_MEMBERS_API_URL'),
        'members_api_secret' => env('DISCORD_MEMBERS_API_SECRET'),
        'event_notification' => [
            'url' => env('EVENT_NOTIFICATION_API_URL'),
            'token' => env('EVENT_NOTIFICATION_TOKEN'),
        ],
        'staff' => [
            'url' => env('DISCORD_STAFF_API_URL', 'http://127.0.0.1:3001'),
            'token' => env('DISCORD_STAFF_API_TOKEN'),
        ],
        'application' => [
            'channel_id' => env('DISCORD_STAFF_APPLICATION_CHANNEL_ID'),
            'register_role_id' => env('DISCORD_STAFF_REGISTER_ROLE_ID'),
        ],
    ],

];
