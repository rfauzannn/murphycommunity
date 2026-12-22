<?php

return [
    'default' => env('MAIL_MAILER', 'log'),

    'mailers' => [
        'smtp' => [
            'transport' => 'smtp',
            'scheme' => env('MAIL_SCHEME'),
            'url' => env('MAIL_URL'),
            'host' => env('MAIL_HOST', '127.0.0.1'),
            'port' => env('MAIL_PORT', 2525),
            'username' => env('MAIL_USERNAME'),
            'password' => env('MAIL_PASSWORD'),
            'timeout' => null,
            'local_domain' => env(
                'MAIL_EHLO_DOMAIN',
                parse_url((string) env('APP_URL', 'http://localhost'), PHP_URL_HOST)
            ),
        ],

        'log' => [
            'transport' => 'log',
            'channel' => env('MAIL_LOG_CHANNEL'),
        ],

        'array' => [
            'transport' => 'array',
        ],
    ],

    'from' => [
        'address' => env('MAIL_FROM_ADDRESS', 'hello@example.com'),
        'name' => env('MAIL_FROM_NAME', env('APP_NAME', 'Murphy Community')),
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
