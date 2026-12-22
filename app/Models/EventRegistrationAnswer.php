<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EventRegistrationAnswer extends Model
{
    protected $fillable = [
        'registration_id',
        'question_id',
        'answer',
    ];

    protected function casts(): array
    {
        return [
            'answer' => 'json',
        ];
    }

    public function registration(): BelongsTo
    {
        return $this->belongsTo(
            EventRegistration::class,
            'registration_id'
        );
    }

    public function question(): BelongsTo
    {
        return $this->belongsTo(
            EventQuestion::class,
            'question_id'
        );
    }
}