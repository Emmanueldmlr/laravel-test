<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Transaction extends Model
{
    use HasFactory;

    protected $fillable = [
        'sender_id',
        'receiver_id',
        'amount',
        'commission_fee',
        'total_debited',
        'status',
        'description',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'commission_fee' => 'decimal:2',
            'total_debited' => 'decimal:2',
        ];
    }

    /**
     * Get the sender of the transaction.
     */
    public function sender(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sender_id');
    }

    /**
     * Get the receiver of the transaction.
     */
    public function receiver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'receiver_id');
    }

    /**
     * Calculate commission fee (1.5% of the amount).
     */
    public static function calculateCommission(float $amount): float
    {
        return round($amount * 0.015, 2);
    }

    /**
     * Calculate total amount to be debited (amount + commission).
     */
    public static function calculateTotalDebited(float $amount): float
    {
        return $amount + self::calculateCommission($amount);
    }

    /**
     * Scope to get transactions for a specific user.
     */
    public function scopeForUser($query, int $userId)
    {
        return $query->where('sender_id', $userId)
                    ->orWhere('receiver_id', $userId);
    }

    /**
     * Scope to get sent transactions for a user.
     */
    public function scopeSentBy($query, int $userId)
    {
        return $query->where('sender_id', $userId);
    }

    /**
     * Scope to get received transactions for a user.
     */
    public function scopeReceivedBy($query, int $userId)
    {
        return $query->where('receiver_id', $userId);
    }
}
