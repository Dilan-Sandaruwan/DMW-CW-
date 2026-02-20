<?php

namespace App\Http\Controllers;

use App\Models\Member;
use Illuminate\Http\Request;

class UserController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        // Return members with lending history
        return Member::with(['bookLendings' => function ($query) {
            $query->with('book:id,book_name,book_code')
                  ->orderBy('issue_date', 'desc');
        }])->get();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'fullName' => 'required|string|max:255',
            'nic' => 'required|string|unique:members,nic|max:20',
            'gender' => 'required|string|in:Male,Female,Other',
            'address' => 'nullable|string|max:255',
            'city' => 'required|string|max:100',
            'postalCode' => 'required|string|max:20',
            'phoneNumber' => 'required|string|max:20',
            'dateOfBirth' => 'required|date',
        ]);

        // Auto-generate email for member communication (optional, but good practice)
        $generatedEmail = strtolower(str_replace(' ', '.', $validated['fullName'])) . '.' . rand(1000, 9999) . '@lms.local';

        $member = Member::create([
            'full_name' => $validated['fullName'],
            'email' => $generatedEmail,
            'nic' => $validated['nic'],
            'gender' => $validated['gender'],
            'address' => $validated['address'],
            'city' => $validated['city'],
            'postal_code' => $validated['postalCode'],
            'phone_number' => $validated['phoneNumber'],
            'date_of_birth' => $validated['dateOfBirth'],
        ]);

        return response()->json([
            'message' => 'Member registered successfully',
            'user' => $member
        ], 201);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {
        $member = Member::findOrFail($id);

        $validated = $request->validate([
            'fullName' => 'required|string|max:255',
            'nic' => 'required|string|max:20|unique:members,nic,' . $member->id,
            'gender' => 'required|string|in:Male,Female,Other',
            'address' => 'nullable|string|max:255',
            'city' => 'required|string|max:100',
            'postalCode' => 'required|string|max:20',
            'phoneNumber' => 'required|string|max:20',
            'dateOfBirth' => 'required|date',
        ]);

        $member->update([
            'full_name' => $validated['fullName'],
            'nic' => $validated['nic'],
            'gender' => $validated['gender'],
            'address' => $validated['address'],
            'city' => $validated['city'],
            'postal_code' => $validated['postalCode'],
            'phone_number' => $validated['phoneNumber'],
            'date_of_birth' => $validated['dateOfBirth'],
        ]);

        return response()->json([
            'message' => 'Member updated successfully',
            'user' => $member
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $member = Member::findOrFail($id);
        $member->delete();

        return response()->json([
            'message' => 'Member deleted successfully'
        ]);
    }

    /**
     * Search for a member by NIC.
     */
    public function searchByNic($nic)
    {
        // Use LIKE for partial matching and limit results by NIC or Name
        $members = Member::where('nic', 'LIKE', "%{$nic}%")
            ->orWhere('full_name', 'LIKE', "%{$nic}%")
            ->withCount(['bookLendings as active_loans_count' => function ($query) {
                $query->where('status', 'Issued');
            }])
            ->with(['bookLendings' => function ($query) {
                $query->with('book:id,book_name,book_code')
                      ->orderBy('issue_date', 'desc');
            }])
            ->limit(10)
            ->get();
        
        return response()->json($members);
    }

    public function updateMembership(Request $request, $id)
    {
        $member = Member::findOrFail($id);
        
        $validated = $request->validate([
            'membership_type' => 'required|in:Regular,Silver,Gold,Platinum',
        ]);

        // Logic for payment can go here (e.g. log transaction)
        
        // Calculate Expiry Date: 1 Month from today
        $expiryDate = \Carbon\Carbon::now()->addMonth();

        $member->update([
            'membership_type' => $validated['membership_type'],
            'membership_expiry_date' => $expiryDate
        ]);

        return response()->json([
            'message' => 'Membership updated successfully',
            'user' => $member,
            'expiry_date' => $expiryDate->toDateString()
        ]);
    }
}

