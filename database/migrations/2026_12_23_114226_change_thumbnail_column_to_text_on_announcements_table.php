<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE announcements MODIFY thumbnail TEXT NULL');
    }

    public function down(): void
    {
        // Tidak diperkecil kembali ke VARCHAR(255)
        // agar URL thumbnail yang sudah tersimpan tidak terpotong.
    }
};