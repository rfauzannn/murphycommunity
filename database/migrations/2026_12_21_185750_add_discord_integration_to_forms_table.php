<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
        public function up(): void
    {
        Schema::table('forms', function (Blueprint $table) {
            $table->boolean('discord_integration_enabled')
                ->default(false)
                ->after('requires_login');

            $table->string('discord_channel_id', 30)
                ->nullable()
                ->after('discord_integration_enabled');
        });
    }

    public function down(): void
    {
        Schema::table('forms', function (Blueprint $table) {
            $table->dropColumn([
                'discord_integration_enabled',
                'discord_channel_id',
            ]);
        });
    }
};
