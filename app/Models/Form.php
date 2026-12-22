<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Form extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'title',
        'type',
        'division',
        'divisions',
        'slug',
        'category',
        'description',
        'cover_image',
        'is_published',
        'requires_login',
        'published_at',
        'closed_at',
        'sort_order',
        'discord_integration_enabled',
        'discord_channel_id',
    ];

    protected function casts(): array
    {
        return [
            'is_published' => 'boolean',
            'requires_login' => 'boolean',
            'published_at' => 'datetime',
            'closed_at' => 'datetime',
            'discord_integration_enabled' => 'boolean',
            'type' => 'string',
            'division' => 'string',
            'divisions' => 'array',
        ];
    }

    public function fields(): HasMany
    {
        return $this->hasMany(FormField::class)
            ->orderBy('sort_order');
    }

    public function submissions(): HasMany
    {
        return $this->hasMany(FormSubmission::class);
    }

    public function isOpen(): bool
    {
        return $this->is_published
            && ($this->published_at === null || $this->published_at->isPast())
            && ($this->closed_at === null || $this->closed_at->isFuture());
    }
}