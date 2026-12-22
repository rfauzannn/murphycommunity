<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('announcements', function (Blueprint $table) {
            $table->id();

            // Author
            $table->foreignId('user_id')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            // Announcement information
            $table->string('title');
            $table->string('slug')->unique();
            $table->longText('content');
            $table->text('excerpt')->nullable();
            $table->string('thumbnail')->nullable();
            $table->string('category')->default('general');

            // Publication status
            $table->string('status')->default('draft');
            $table->timestamp('published_at')->nullable();

            // Announcement origin
            $table->string('source')->default('website');

            // Discord synchronization
            $table->string('discord_message_id')
                ->nullable()
                ->unique();

            $table->string('discord_channel_id')->nullable();

            $table->string('sync_status')
                ->default('pending');

            // Timestamps and soft delete
            $table->timestamps();
            $table->softDeletes();

            // Query optimization
            $table->index(['status', 'published_at']);
            $table->index('source');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('announcements');
    }
};
