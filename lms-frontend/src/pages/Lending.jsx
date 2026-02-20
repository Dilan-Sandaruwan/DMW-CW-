import { useState, useCallback } from "react";
import api from "../api/axios";
import { Search, User, Book, CheckCircle, XCircle, FileText, Loader2, Plus, Trash2, AlertCircle } from "lucide-react";

const Lending = () => {
    // Search States
    const [nicSearch, setNicSearch] = useState("");
    const [bookSearch, setBookSearch] = useState("");

    // Loading States
    const [userLoading, setUserLoading] = useState(false);
    const [bookLoading, setBookLoading] = useState(false);
    const [issueLoading, setIssueLoading] = useState(false);

    // Suggestions States
    const [userSuggestions, setUserSuggestions] = useState([]);
    const [bookSuggestions, setBookSuggestions] = useState([]);

    // Result States
    const [selectedUser, setSelectedUser] = useState(null);
    const [selectedBooks, setSelectedBooks] = useState([]);
    const [userError, setUserError] = useState("");
    const [bookError, setBookError] = useState("");

    // Membership Limits
    const membershipLimits = {
        Regular: 1,
        Silver: 3,
        Gold: 5,
        Platinum: 10
    };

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

    // User Search Logic
    const searchUsers = async (query) => {
        if (!query) {
            setUserSuggestions([]);
            return;
        }

        setUserLoading(true);
        setUserError("");

        try {
            const response = await api.get(`/users/search/${query}`);
            setUserSuggestions(Array.isArray(response.data) ? response.data : [response.data]);
        } catch (err) {
            setUserError(err.response?.data?.message || "Error searching user.");
            setUserSuggestions([]);
        } finally {
            setUserLoading(false);
        }
    };

    // Book Search Logic
    const searchBooks = async (query) => {
        if (!query) {
            setBookSuggestions([]);
            return;
        }

        setBookLoading(true);
        setBookError("");

        try {
            const response = await api.get(`/books/search?query=${query}`);
            setBookSuggestions(Array.isArray(response.data) ? response.data : [response.data]);
        } catch (err) {
            setBookError(err.response?.data?.message || "Error searching book.");
            setBookSuggestions([]);
        } finally {
            setBookLoading(false);
        }
    };

    // Debounced Handlers
    const debouncedUserSearch = useCallback(debounce((q) => searchUsers(q), 500), []);
    const debouncedBookSearch = useCallback(debounce((q) => searchBooks(q), 500), []);

    const handleNicChange = (e) => {
        const query = e.target.value;
        setNicSearch(query);
        setSelectedUser(null);
        if (query.length > 1) {
            debouncedUserSearch(query);
        } else {
            setUserSuggestions([]);
        }
    };

    const handleBookChange = (e) => {
        const query = e.target.value;
        setBookSearch(query);
        if (query.length > 1) {
            debouncedBookSearch(query);
        } else {
            setBookSuggestions([]);
        }
    };

    const selectUser = (user) => {
        setSelectedUser({
            id: user.id,
            fullName: user.full_name,
            nic: user.nic,
            memberId: `MEM${String(user.id).padStart(3, '0')}`,
            phoneNumber: user.phone_number,
            address: user.address,
            city: user.city,
            status: "Active",
            membershipType: user.membership_type || "Regular",
            membershipExpiry: user.membership_expiry_date || null,
            activeLoans: user.active_loans_count || 0,
            recentActivity: user.book_lendings || []
        });
        setNicSearch(user.nic);
        setUserSuggestions([]);
    };

    const addBookToList = (book) => {
        if (selectedBooks.find(b => b.id === book.id)) {
            alert("Book already added to list.");
            return;
        }

        if (book.quantity < 1) {
            alert("This book is out of stock.");
            return;
        }

        // Check user limit
        // (Assuming we have user selected, otherwise just add)
        if (selectedUser) {
            const limit = membershipLimits[selectedUser.membershipType] || 1;
            const currentTotal = selectedUser.activeLoans + selectedBooks.length + 1;
            if (currentTotal > limit) {
                alert(`Cannot add more books. User limit reached (${limit}).`);
                return;
            }
        }

        setSelectedBooks([...selectedBooks, {
            id: book.id,
            bookName: book.book_name,
            bookCode: book.book_code,
            author: book.author,
            category: book.category,
            price: book.price,
            quantity: book.quantity // Available Count
        }]);
        setBookSearch("");
        setBookSuggestions([]);
    };

    const removeBookFromList = (bookId) => {
        setSelectedBooks(selectedBooks.filter(b => b.id !== bookId));
    };

    const handleIssueBooks = async () => {
        if (!selectedUser || selectedBooks.length === 0) return;

        setIssueLoading(true);

        try {
            const response = await api.post('/lending', {
                member_id: selectedUser.id,
                book_ids: selectedBooks.map(b => b.id), // Send array of IDs
                issue_date: new Date().toISOString().split('T')[0]
            });

            const dueDate = response.data.due_date;
            const count = response.data.count;
            alert(`Successfully issued ${count} books!\n\nUser: ${selectedUser.fullName}\nDue Date: ${dueDate}`);

            // Reset Logic
            setSelectedUser(null);
            setSelectedBooks([]);
            setNicSearch("");
            setBookSearch("");
        } catch (err) {
            alert(err.response?.data?.message || "Failed to issue books.");
        } finally {
            setIssueLoading(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Issue Books</h1>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* User Search Section */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-full relative">
                        <div className="flex items-center mb-4 text-indigo-600">
                            <User className="w-6 h-6 mr-2" />
                            <h2 className="text-lg font-semibold">Find User</h2>
                        </div>

                        <div className="mb-6 relative">
                            <label className="block text-sm font-medium text-gray-700 mb-1">User NIC</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Start typing NIC..."
                                    value={nicSearch}
                                    onChange={handleNicChange}
                                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                />
                                <div className="px-4 py-2 bg-gray-100 text-gray-500 rounded-lg flex items-center justify-center">
                                    {userLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                                </div>
                            </div>

                            {/* User Suggestions Dropdown */}
                            {userSuggestions.length > 0 && !selectedUser && (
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
                            {userError && <p className="text-red-500 text-sm mt-2">{userError}</p>}
                        </div>

                        {selectedUser && (
                            <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-4 animate-fadeIn">
                                <div className="flex items-start justify-between">
                                    <div className="w-full">
                                        <h3 className="font-bold text-gray-800 text-lg">{selectedUser.fullName}</h3>
                                        <div className="mt-2 space-y-1 text-sm text-gray-600">
                                            <p><span className="font-medium">NIC:</span> {selectedUser.nic}</p>
                                            <p><span className="font-medium">Type:</span> <span className="font-bold text-indigo-600">{selectedUser.membershipType}</span></p>
                                            <p className="flex items-center">
                                                <span className="font-medium mr-2">Expiry:</span>
                                                {selectedUser.membershipExpiry ? (
                                                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${new Date(selectedUser.membershipExpiry) < new Date() ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                                                        {selectedUser.membershipExpiry}
                                                        {new Date(selectedUser.membershipExpiry) < new Date() && <AlertCircle className="w-3 h-3 ml-1" />}
                                                    </span>
                                                ) : <span className="text-gray-400">N/A</span>}
                                            </p>
                                            <div className="pt-2">
                                                <p><span className="font-medium">Books Borrowed:</span>
                                                    <span className={`ml-1 font-bold ${selectedUser.activeLoans >= (membershipLimits[selectedUser.membershipType] || 1) ? 'text-red-600' : 'text-green-600'}`}>
                                                        {selectedUser.activeLoans} / {membershipLimits[selectedUser.membershipType] || 1}
                                                    </span>
                                                </p>
                                            </div>

                                            {/* Recent Activity Mini-List */}
                                            {selectedUser.recentActivity && selectedUser.recentActivity.length > 0 && (
                                                <div className="mt-4 pt-3 border-t border-indigo-100">
                                                    <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Recent Borrowings</p>
                                                    <div className="space-y-2 max-h-40 overflow-y-auto">
                                                        {selectedUser.recentActivity.map((loan, idx) => (
                                                            <div key={idx} className="bg-white p-2 rounded border border-indigo-100 text-xs">
                                                                <p className="font-medium text-gray-800 truncate">{loan.book?.book_name || 'Unknown Book'}</p>
                                                                <div className="flex justify-between text-gray-500 mt-1">
                                                                    <span>Issued: {loan.issue_date}</span>
                                                                    <span className={loan.status === 'Overdue' ? 'text-red-600' : ''}>Due: {loan.due_date}</span>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div className="bg-white p-2 rounded-full shadow-sm ml-4">
                                        <User className="w-8 h-8 text-indigo-400" />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Book Search Section */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-full relative">
                        <div className="flex items-center mb-4 text-emerald-600">
                            <Book className="w-6 h-6 mr-2" />
                            <h2 className="text-lg font-semibold">Find Books</h2>
                        </div>

                        <div className="mb-6 relative">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Book Name or ID</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Start typing Book Name or Code..."
                                    value={bookSearch}
                                    onChange={handleBookChange}
                                    disabled={!selectedUser} // Disable until user selected to ensure limits
                                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                                />
                                <div className="px-4 py-2 bg-gray-100 text-gray-500 rounded-lg flex items-center justify-center">
                                    {bookLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                                </div>
                            </div>
                            {!selectedUser && <p className="text-xs text-orange-500 mt-1">Please select a user first.</p>}

                            {/* Book Suggestions Dropdown */}
                            {bookSuggestions.length > 0 && (
                                <ul className="absolute z-10 w-full bg-white border border-gray-200 mt-1 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                    {bookSuggestions.map((book) => (
                                        <li
                                            key={book.id}
                                            onClick={() => addBookToList(book)}
                                            className="px-4 py-3 hover:bg-emerald-50 cursor-pointer border-b border-gray-100 last:border-0 flex justify-between items-center"
                                        >
                                            <div>
                                                <p className="font-semibold text-gray-800">{book.book_name}</p>
                                                <p className="text-sm text-gray-500">{book.book_code} | Avail: {book.quantity}</p>
                                            </div>
                                            <div className="bg-emerald-100 p-1 rounded-full text-emerald-600">
                                                <Plus className="w-4 h-4" />
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            {bookError && <p className="text-red-500 text-sm mt-2">{bookError}</p>}
                        </div>

                        {/* Selected Books List */}
                        <div className="space-y-3">
                            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Books to Issue ({selectedBooks.length})</h3>
                            {selectedBooks.length === 0 ? (
                                <div className="text-center py-6 border-2 border-dashed border-gray-200 rounded-lg">
                                    <p className="text-gray-400 text-sm">No books selected yet.</p>
                                </div>
                            ) : (
                                selectedBooks.map((book) => (
                                    <div key={book.id} className="flex justify-between items-center p-3 bg-emerald-50 border border-emerald-100 rounded-lg animate-fadeIn">
                                        <div>
                                            <p className="font-semibold text-gray-800">{book.bookName}</p>
                                            <p className="text-sm text-gray-500">{book.bookCode}</p>
                                        </div>
                                        <button
                                            onClick={() => removeBookFromList(book.id)}
                                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                            title="Remove"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Issue Section Logic */}
            {(selectedUser && selectedBooks.length > 0) && (
                <div className="mt-8 bg-white p-6 rounded-xl shadow-lg border border-indigo-100 animate-slideUp">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-gray-100 rounded-full">
                                <FileText className="w-6 h-6 text-gray-600" />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-800">Confirm Transaction</h3>
                                <p className="text-sm text-gray-500">
                                    Issuing <span className="font-semibold text-gray-800">{selectedBooks.length} books</span> to <span className="font-semibold text-gray-800">{selectedUser.fullName}</span>
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-3 w-full md:w-auto">
                            <button
                                onClick={() => {
                                    setSelectedUser(null);
                                    setSelectedBooks([]);
                                    setNicSearch("");
                                    setBookSearch("");
                                }}
                                className="flex-1 md:flex-none px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleIssueBooks}
                                disabled={issueLoading}
                                className="flex-1 md:flex-none px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
                            >
                                {issueLoading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle className="w-5 h-5" />
                                        Issue Books
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Lending;
