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
        Schema::create('staff_members', function (Blueprint $table) {
            $table->id();

            $table->foreignId('staff_role_id')
                ->constrained('staff_roles')
                ->cascadeOnDelete();

            $table->string('discord_user_id');

            $table->timestamps();

            $table->unique(
                ['staff_role_id', 'discord_user_id']
            );
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('staff_members');
    }
};
