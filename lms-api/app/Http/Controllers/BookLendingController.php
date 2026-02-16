<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\Member;
use App\Models\BookLending;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BookLendingController extends Controller
{
    public function store(Request $request) {
        $data = $request->validate([
            'member_id' => 'required|exists:members,id',
            'book_id' => 'required|exists:books,id',
            'issue_date' => 'required|date',
            'return_date' => 'nullable|date',
        ]);

        DB::beginTransaction();

        try {
            $book = Book::find($data['book_id']);

            if ($book->quantity < 1) {
                return response()->json(['message' => 'Book is out of stock'], 400);
            }

            // Create Lending Record
            $lending = BookLending::create([
                'member_id' => $data['member_id'],
                'book_id' => $data['book_id'],
                'issue_date' => $data['issue_date'],
                'return_date' => $data['return_date'] ?? null,
                'status' => 'Issued'
            ]);

            // Decrement Quantity
            $book->decrement('quantity');

            DB::commit();

            return response()->json([
                'message' => 'Book issued successfully',
                'lending' => $lending
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Failed to issue book: ' . $e->getMessage()], 500);
        }
    }
}
