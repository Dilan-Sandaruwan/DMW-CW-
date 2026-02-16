<?php

namespace App\Http\Controllers;

use App\Models\Book;
use Illuminate\Http\Request;

class BookController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return Book::all();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'book_name' => 'required|string|max:255',
            'book_code' => 'required|string|unique:books,book_code|max:255',
            'author' => 'required|string|max:255',
            'price' => 'required|numeric|min:0',
            'category' => ['required', 'string', \Illuminate\Validation\Rule::in(['Fantasy', 'Horror', 'Speech', 'Short Story', 'Novel'])],
            'quantity' => 'integer|min:1',
        ]);

        $book = Book::create($validated);

        return response()->json([
            'message' => 'Book registered successfully',
            'book' => $book
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        return Book::findOrFail($id);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, $id)
    {
        $book = Book::findOrFail($id);

        $validated = $request->validate([
            'book_name' => 'required|string|max:255',
            'book_code' => 'required|string|max:255|unique:books,book_code,' . $book->id,
            'author' => 'required|string|max:255',
            'price' => 'required|numeric|min:0',
            'category' => ['required', 'string', \Illuminate\Validation\Rule::in(['Fantasy', 'Horror', 'Speech', 'Short Story', 'Novel'])],
            'quantity' => 'integer|min:0',
        ]);

        $book->update($validated);

        return response()->json([
            'message' => 'Book updated successfully',
            'book' => $book
        ]);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $book = Book::findOrFail($id);
        $book->delete();

        return response()->json([
            'message' => 'Book deleted successfully'
        ]);
    }

    /**
     * Search for a book by name or code.
     */
    public function search(Request $request)
    {
        $query = $request->query('query');
        
        if (!$query) {
            return response()->json([], 200); // Return empty array if no query
        }

        $books = Book::where('book_name', 'LIKE', "%{$query}%")
                    ->orWhere('book_code', 'LIKE', "%{$query}%")
                    ->limit(10)
                    ->get();

        return response()->json($books);
    }
}

