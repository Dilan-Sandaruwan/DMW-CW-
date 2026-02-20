<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Member extends Model
{
    protected $fillable = [
        'full_name',
        'email',
        'nic',
        'gender',
        'address',
        'city',
        'postal_code',
        'phone_number',
        'date_of_birth',
        'membership_type',
        'membership_expiry_date',
    ];

    public function bookLendings()
    {
        return $this->hasMany(BookLending::class, 'member_id');
    }
}
