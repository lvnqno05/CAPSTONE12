<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class QueueTicket extends Model
{
    protected $table = 'queue_tickets';
    protected $primaryKey = 'ticket_id';
    public $timestamps = false;

    protected $fillable = [
        'ticket_number',
        'service_type',
        'priority_type',
        'status',
        'window',
        'created_at'
    ];

    protected $casts = [
        'created_at' => 'datetime',
    ];

    // Relationship
    public function serviceTransaction()
    {
        return $this->hasOne(ServiceTransaction::class, 'ticket_id', 'ticket_id');
    }
}