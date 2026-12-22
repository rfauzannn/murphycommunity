<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class StaffMember extends Model
{
    protected $fillable = [
        'staff_role_id',
        'discord_user_id',
    ];

    public function staffRole(): BelongsTo
    {
        return $this->belongsTo(StaffRole::class);
    }
}