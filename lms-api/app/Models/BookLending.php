<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class BookLending extends Model
{
    use HasFactory;

    protected $table = 'book_lendings';

    protected $fillable = [
        'member_id',
        'book_id',
        'issue_date',
        'due_date',
        'return_date',
        'status',
        'fine_amount',
        // If user insists on "all details", I'd add snapshot fields, but standard is references.
        // Given earlier prompt "all details should be saved", I will rely on references unless explicitly told to duplicate.
        // It's cleaner.
    ];

    public function member()
    {
        return $this->belongsTo(Member::class, 'member_id');
    }

    public function book()
    {
        return $this->belongsTo(Book::class, 'book_id');
    }
}
