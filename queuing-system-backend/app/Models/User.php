<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens;

    protected $table = 'users';
    protected $primaryKey = 'user_id';
    public $timestamps = false;

    protected $fillable = [
        'username',
        'password',
        'full_name',
        'role',
        'position',
        'status',
        'security_code'
    ];

    protected $hidden = [
        'password',
        'security_code',
    ];

    // Relationships
    public function serviceTransactions()
    {
        return $this->hasMany(ServiceTransaction::class, 'staff_id', 'user_id');
    }

    public function kpiMonitoring()
    {
        return $this->hasMany(KpiMonitoring::class, 'staff_id', 'user_id');
    }

    public function serviceLogs()
    {
        return $this->hasMany(ServiceLog::class, 'user_id', 'user_id');
    }
}