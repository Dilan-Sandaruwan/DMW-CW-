<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Models\Member;
use App\Models\BookLending;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class BookLendingController extends Controller
{
    private function getMembershipRules($type) {
        switch($type) {
            case 'Silver': return ['limit' => 3, 'days' => 14];
            case 'Gold': return ['limit' => 5, 'days' => 30];
            case 'Platinum': return ['limit' => 10, 'days' => 60];
            default: return ['limit' => 1, 'days' => 7]; // Regular
        }
    }

    public function store(Request $request) {
        $data = $request->validate([
            'member_id' => 'required|exists:members,id',
            'book_ids' => 'required|array',
            'book_ids.*' => 'exists:books,id',
            'issue_date' => 'required|date',
        ]);

        DB::beginTransaction();

        try {
            $member = Member::findOrFail($data['member_id']);
            $bookIds = array_unique($data['book_ids']); // Remove duplicates if any
            $booksToIssueCount = count($bookIds);

            // 1. Check Membership Rules
            $rules = $this->getMembershipRules($member->membership_type);
            
            // 2. Check Active Loans Limit
            $activeLoans = BookLending::where('member_id', $member->id)
                                      ->where('status', 'Issued')
                                      ->count();
            
            if (($activeLoans + $booksToIssueCount) > $rules['limit']) {
                return response()->json([
                    'message' => "Member limit reached. Max: {$rules['limit']}. Currently has: $activeLoans. Trying to issue: $booksToIssueCount."
                ], 400);
            }

            $issuedBooks = [];
            $issueDate = \Carbon\Carbon::parse($data['issue_date']);
            $dueDate = $issueDate->copy()->addDays($rules['days']);

            foreach ($bookIds as $bookId) {
                $book = Book::lockForUpdate()->find($bookId); // Lock for concurrency safety

                if ($book->quantity < 1) {
                    throw new \Exception("Book '{$book->book_name}' [{$book->book_code}] is out of stock.");
                }

                // Create Lending Record
                $lending = BookLending::create([
                    'member_id' => $data['member_id'],
                    'book_id' => $bookId,
                    'issue_date' => $data['issue_date'],
                    'due_date' => $dueDate,
                    'status' => 'Issued'
                ]);

                // Decrement Quantity
                $book->decrement('quantity');
                
                $issuedBooks[] = $lending;
            }

            DB::commit();

            return response()->json([
                'message' => 'Books issued successfully',
                'count' => count($issuedBooks),
                'due_date' => $dueDate->toDateString()
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Failed to issue books: ' . $e->getMessage()], 500);
        }
    }

    public function returnBook(Request $request, $id) {
        $data = $request->validate([
            'return_date' => 'required|date',
        ]);

        DB::beginTransaction();

        try {
            $lending = BookLending::findOrFail($id);
            
            if ($lending->status === 'Returned') {
                return response()->json(['message' => 'Book already returned'], 400);
            }

            $dueDate = \Carbon\Carbon::parse($lending->due_date);
            $returnDate = \Carbon\Carbon::parse($data['return_date']);
            
            // Calculate Fine
            $fine = 0;
            if ($returnDate->gt($dueDate)) {
                $overdueDays = $returnDate->diffInDays($dueDate);
                $fine = $overdueDays * 10; // Rs. 10 per day
            }

            $lending->update([
                'return_date' => $data['return_date'],
                'status' => 'Returned',
                'fine_amount' => $fine
            ]);

            // Increment Book Quantity
            $book = Book::find($lending->book_id);
            $book->increment('quantity');

            DB::commit();

            return response()->json([
                'message' => 'Book returned successfully',
                'fine' => $fine,
                'lending' => $lending
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Failed to return book: ' . $e->getMessage()], 500);
        }
    }
}
