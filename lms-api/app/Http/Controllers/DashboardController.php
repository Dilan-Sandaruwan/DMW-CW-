<?php

namespace App\Http\Controllers;

use App\Models\Member;
use App\Models\Book;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function getStats()
    {
        // Total stats
        $totalMembers = Member::count();
        $totalBooks = Book::count();

        // Membership breakdown
        $membershipCounts = Member::selectRaw('membership_type, count(*) as count')
            ->groupBy('membership_type')
            ->get();

        $membershipStats = [
            'Regular' => 0,
            'Silver' => 0,
            'Gold' => 0,
            'Platinum' => 0,
        ];

        foreach ($membershipCounts as $stat) {
            $type = $stat->membership_type ?: 'Regular';
            if (array_key_exists($type, $membershipStats)) {
                $membershipStats[$type] = $stat->count;
            }
        }

        // Recent items
        $recentMembers = Member::orderBy('created_at', 'desc')->take(5)->get(['id', 'full_name', 'nic', 'membership_type', 'created_at']);
        $recentBooks = Book::orderBy('created_at', 'desc')->take(5)->get(['id', 'book_name', 'author', 'category', 'created_at']);

        return response()->json([
            'total_members' => $totalMembers,
            'total_books' => $totalBooks,
            'membership_stats' => $membershipStats,
            'recent_members' => $recentMembers,
            'recent_books' => $recentBooks,
        ]);
    }
}
