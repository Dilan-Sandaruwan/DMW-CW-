import { useState, useCallback } from "react";
import { Search, User, BookOpen, Calendar, CheckSquare, Clock, ArrowRight, Loader2 } from "lucide-react";
import api from "../api/axios";

const Returning = () => {
    const [nicSearch, setNicSearch] = useState("");
    const [userSuggestions, setUserSuggestions] = useState([]);
    const [userSelected, setUserSelected] = useState(false);

    const [userData, setUserData] = useState(null);
    const [selectedBook, setSelectedBook] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [returningLoading, setReturningLoading] = useState(false);

    const today = new Date().toISOString().split("T")[0];
    const [returnDate, setReturnDate] = useState(today);

    // Debounce Utility
    const debounce = (func, delay) => {
        let timeoutId;
        return (...args) => {
            if (timeoutId) clearTimeout(timeoutId);
            timeoutId = setTimeout(() => {
                func(...args);
            }, delay);
        };
    };

    const searchUsers = async (query) => {
        if (!query) {
            setUserSuggestions([]);
            return;
        }

        setLoading(true);
        setError("");

        try {
            const response = await api.get(`/users/search/${query}`);
            setUserSuggestions(Array.isArray(response.data) ? response.data : [response.data]);
        } catch (err) {
            setError(err.response?.data?.message || "Error searching user.");
            setUserSuggestions([]);
        } finally {
            setLoading(false);
        }
    };

    const debouncedUserSearch = useCallback(debounce((q) => searchUsers(q), 500), []);

    const handleNicChange = (e) => {
        const query = e.target.value;
        setNicSearch(query);
        setUserData(null);
        setSelectedBook(null);
        setUserSelected(false);

        if (query.length > 1) {
            debouncedUserSearch(query);
        } else {
            setUserSuggestions([]);
        }
    };

    const selectUser = (user) => {
        setNicSearch(user.nic);
        setUserSuggestions([]);
        setUserSelected(true);
        setError("");

        const activeLendings = (user.book_lendings || [])
            .filter(loan => loan.status === 'Issued')
            .map(loan => {
                const isOverdue = new Date(loan.due_date) < new Date(today);
                return {
                    id: loan.id,
                    bookName: loan.book?.book_name || "Unknown",
                    bookCode: loan.book?.book_code || "Unknown",
                    borrowedDate: loan.issue_date,
                    dueDate: loan.due_date,
                    status: isOverdue ? "Overdue" : "Issued"
                };
            });

        setUserData({
            id: user.id,
            fullName: user.full_name,
            nic: user.nic,
            borrowedBooks: activeLendings
        });
    };

    const handleReturnBook = async () => {
        if (!selectedBook) return;

        setReturningLoading(true);
        try {
            const response = await api.put(`/lending/return/${selectedBook.id}`, {
                return_date: returnDate
            });

            const fine = response.data.fine || 0;
            const fineMessage = fine > 0 ? `\nFine Amount: Rs. ${fine}` : `\nNo fine applicable.`;
            alert(`Book Returned Successfully!\n\nBook: ${selectedBook.bookName}\nMember: ${userData.fullName}${fineMessage}`);

            // Update local state to remove returned book
            const updatedBooks = userData.borrowedBooks.filter(b => b.id !== selectedBook.id);
            setUserData({ ...userData, borrowedBooks: updatedBooks });
            setSelectedBook(null);

            // Reset return date to today
            setReturnDate(today);
        } catch (err) {
            alert(err.response?.data?.message || "Failed to return book.");
        } finally {
            setReturningLoading(false);
        }
    };

    return (
        <div className="max-w-5xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Return Books</h1>

            {/* Search Section */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8 relative">
                <div className="flex items-center mb-4 text-indigo-600">
                    <User className="w-6 h-6 mr-2" />
                    <h2 className="text-lg font-semibold">Find Member Borrowings</h2>
                </div>

                <div className="flex gap-4">
                    <div className="flex-1 relative">
                        <input
                            type="text"
                            placeholder="Enter Member Name or NIC..."
                            value={nicSearch}
                            onChange={handleNicChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                        />

                        {/* User Suggestions Dropdown */}
                        {userSuggestions.length > 0 && !userSelected && (
                            <ul className="absolute z-10 w-full bg-white border border-gray-200 mt-1 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                {userSuggestions.map((user) => (
                                    <li
                                        key={user.id}
                                        onClick={() => selectUser(user)}
                                        className="px-4 py-3 hover:bg-indigo-50 cursor-pointer border-b border-gray-100 last:border-0"
                                    >
                                        <p className="font-semibold text-gray-800">{user.full_name}</p>
                                        <p className="text-sm text-gray-500">NIC: {user.nic} | Phone: {user.phone_number}</p>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <div className="px-6 py-2 bg-indigo-600 text-white font-medium rounded-lg flex items-center justify-center opacity-80 cursor-default">
                        {loading ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Search className="w-5 h-5 mr-2" />}
                        Search Member
                    </div>
                </div>
                {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
            </div>

            {/* Results Section */}
            {userData && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* User Profile & Borrowed List */}
                    <div className="col-span-1 space-y-6">
                        {/* User Card */}
                        <div className="bg-gradient-to-br from-indigo-500 to-indigo-700 text-white p-6 rounded-xl shadow-lg">
                            <div className="flex items-center space-x-4 mb-4">
                                <div className="bg-white bg-opacity-20 p-3 rounded-full">
                                    <User className="w-8 h-8" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold">{userData.fullName}</h3>
                                    <p className="text-indigo-100 text-sm">NIC: {userData.nic}</p>
                                </div>
                            </div>
                            <div className="bg-black bg-opacity-10 p-3 rounded-lg">
                                <p className="text-sm font-medium">Currently Borrowing</p>
                                <p className="text-2xl font-bold">{userData.borrowedBooks.length} Books</p>
                            </div>
                        </div>

                        {/* Borrowed Books List */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="p-4 bg-gray-50 border-b border-gray-100 font-semibold text-gray-700">
                                Borrowed Books
                            </div>
                            <div className="divide-y divide-gray-100 max-h-[400px] overflow-y-auto">
                                {userData.borrowedBooks.length === 0 ? (
                                    <div className="p-8 text-center text-gray-500">
                                        No active borrowings.
                                    </div>
                                ) : (
                                    userData.borrowedBooks.map(book => (
                                        <div
                                            key={book.id}
                                            onClick={() => setSelectedBook(book)}
                                            className={`p-4 cursor-pointer transition-colors hover:bg-indigo-50 ${selectedBook?.id === book.id ? 'bg-indigo-50 border-l-4 border-indigo-600' : ''}`}
                                        >
                                            <h4 className="font-medium text-gray-800 line-clamp-1">{book.bookName}</h4>
                                            <p className="text-sm text-gray-500 mt-1">{book.bookCode}</p>
                                            <div className="flex items-center mt-2 text-xs">
                                                <span className={`px-2 py-0.5 rounded ${book.status === 'Overdue' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                                                    }`}>
                                                    {book.status}
                                                </span>
                                                <span className="ml-auto text-gray-400">Due: {book.dueDate}</span>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Transaction Detail Area */}
                    <div className="lg:col-span-2">
                        {selectedBook ? (
                            <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 h-full flex flex-col animate-fadeIn">
                                <div className="flex items-start justify-between mb-8">
                                    <div>
                                        <h2 className="text-2xl font-bold text-gray-800 mb-2">{selectedBook.bookName}</h2>
                                        <p className="text-gray-500">Book Code: <span className="font-mono text-indigo-600 bg-indigo-50 px-2 py-1 rounded">{selectedBook.bookCode}</span></p>
                                    </div>
                                    <div className="bg-indigo-100 p-3 rounded-full text-indigo-600">
                                        <BookOpen className="w-8 h-8" />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                                        <div className="flex items-center text-gray-500 mb-1">
                                            <Calendar className="w-4 h-4 mr-2" />
                                            <span className="text-sm">Borrowed Date</span>
                                        </div>
                                        <p className="text-lg font-semibold text-gray-800">{selectedBook.borrowedDate}</p>
                                    </div>
                                    <div className={`p-4 rounded-lg border ${selectedBook.status === 'Overdue' ? 'bg-red-50 border-red-100' : 'bg-green-50 border-green-100'}`}>
                                        <div className={`flex items-center mb-1 ${selectedBook.status === 'Overdue' ? 'text-red-500' : 'text-green-600'}`}>
                                            <Clock className="w-4 h-4 mr-2" />
                                            <span className="text-sm">Due Date</span>
                                        </div>
                                        <p className={`text-lg font-semibold ${selectedBook.status === 'Overdue' ? 'text-red-700' : 'text-green-700'}`}>
                                            {selectedBook.dueDate}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-auto space-y-4">
                                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 mb-6">
                                        <h4 className="text-sm font-semibold text-blue-800 mb-2">Member Details</h4>
                                        <div className="flex items-center text-blue-900">
                                            <span className="font-medium mr-4">{userData.fullName}</span>
                                            <span className="opacity-75 text-sm">{userData.nic}</span>
                                        </div>
                                    </div>

                                    <div className="bg-white p-4 rounded-lg border border-gray-200 mb-4 shadow-sm">
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Select Return Date</label>
                                        <input
                                            type="date"
                                            value={returnDate}
                                            max={today}
                                            onChange={(e) => setReturnDate(e.target.value)}
                                            className="w-full md:w-1/2 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                                        />
                                        <p className="text-xs text-gray-500 mt-2">The return date must not exceed today's date.</p>
                                    </div>

                                    <div className="flex gap-4">
                                        <button
                                            onClick={handleReturnBook}
                                            disabled={returningLoading}
                                            className="w-full py-3 px-4 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 shadow-md hover:shadow-lg transition-all flex items-center justify-center disabled:bg-indigo-400"
                                        >
                                            {returningLoading ? (
                                                <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Processing Return...</>
                                            ) : (
                                                <><CheckSquare className="w-5 h-5 mr-2" /> Confirm Return</>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl h-full flex flex-col items-center justify-center text-gray-400 p-8 min-h-[400px]">
                                <ArrowRight className="w-12 h-12 mb-4 opacity-50" />
                                <p className="text-lg font-medium">Select a book from the list to view details</p>
                                <p className="text-sm mt-2">Book details, dates, and actions will appear here</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Returning;
