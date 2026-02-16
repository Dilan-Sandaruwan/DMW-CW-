import { useState, useCallback } from "react";
import api from "../api/axios";
import { Search, User, Book, CheckCircle, XCircle, FileText, Loader2 } from "lucide-react";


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
    const [selectedBook, setSelectedBook] = useState(null);
    const [userError, setUserError] = useState("");
    const [bookError, setBookError] = useState("");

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
    // Using useCallback to ensure debounce timer persists across renders
    const debouncedUserSearch = useCallback(debounce((q) => searchUsers(q), 500), []);
    const debouncedBookSearch = useCallback(debounce((q) => searchBooks(q), 500), []);

    const handleNicChange = (e) => {
        const query = e.target.value;
        setNicSearch(query);
        setSelectedUser(null);
        if (query.length > 1) { // Only search if length > 1
            debouncedUserSearch(query);
        } else {
            setUserSuggestions([]);
        }
    };

    const handleBookChange = (e) => {
        const query = e.target.value;
        setBookSearch(query);
        setSelectedBook(null);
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
            status: "Active"
        });
        setNicSearch(user.nic);
        setUserSuggestions([]);
    };

    const selectBook = (book) => {
        setSelectedBook({
            id: book.id,
            bookName: book.book_name,
            bookCode: book.book_code,
            author: book.author,
            category: book.category,
            price: book.price,
            status: book.quantity > 0 ? "Available" : "OutOfStock",
            quantity: book.quantity
        });
        setBookSearch(book.book_name); // Set to name for readability, could also use code
        setBookSuggestions([]);
    };

    const handleIssueBook = async () => {
        if (!selectedUser || !selectedBook) return;

        if (selectedBook.status === "OutOfStock") {
            alert("This book is out of stock!");
            return;
        }

        setIssueLoading(true);

        try {
            await api.post('/lending', {
                member_id: selectedUser.id,
                book_id: selectedBook.id,
                issue_date: new Date().toISOString().split('T')[0] // Today's date YYYY-MM-DD
            });

            alert(`Book issued successfully!\n\nUser: ${selectedUser.fullName}\nBook: ${selectedBook.bookName}`);

            // Reset Logic
            setSelectedUser(null);
            setSelectedBook(null);
            setNicSearch("");
            setBookSearch("");
            setBookSuggestions([]);
            setUserSuggestions([]);
        } catch (err) {
            alert(err.response?.data?.message || "Failed to issue book.");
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
                                {/* Details Logic Same as Before */}
                                <div className="flex items-start justify-between">
                                    <div>
                                        <h3 className="font-bold text-gray-800 text-lg">{selectedUser.fullName}</h3>
                                        <div className="mt-2 space-y-1 text-sm text-gray-600">
                                            <p><span className="font-medium">NIC:</span> {selectedUser.nic}</p>
                                            <p><span className="font-medium">Member ID:</span> {selectedUser.memberId}</p>
                                            <p><span className="font-medium">Phone:</span> {selectedUser.phoneNumber}</p>
                                            <p><span className="font-medium">Address:</span> {selectedUser.address}, {selectedUser.city}</p>
                                            <p><span className="font-medium">Status:</span>
                                                <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                                                    {selectedUser.status}
                                                </span>
                                            </p>
                                        </div>
                                    </div>
                                    <div className="bg-white p-2 rounded-full shadow-sm">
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
                            <h2 className="text-lg font-semibold">Find Book</h2>
                        </div>

                        <div className="mb-6 relative">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Book Name or ID</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Start typing Book Name or Code..."
                                    value={bookSearch}
                                    onChange={handleBookChange}
                                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                                />
                                <div className="px-4 py-2 bg-gray-100 text-gray-500 rounded-lg flex items-center justify-center">
                                    {bookLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
                                </div>
                            </div>

                            {/* Book Suggestions Dropdown */}
                            {bookSuggestions.length > 0 && !selectedBook && (
                                <ul className="absolute z-10 w-full bg-white border border-gray-200 mt-1 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                    {bookSuggestions.map((book) => (
                                        <li
                                            key={book.id}
                                            onClick={() => selectBook(book)}
                                            className="px-4 py-3 hover:bg-emerald-50 cursor-pointer border-b border-gray-100 last:border-0"
                                        >
                                            <p className="font-semibold text-gray-800">{book.book_name}</p>
                                            <p className="text-sm text-gray-500">Code: {book.book_code} | Author: {book.author}</p>
                                        </li>
                                    ))}
                                </ul>
                            )}

                            {bookError && <p className="text-red-500 text-sm mt-2">{bookError}</p>}
                        </div>

                        {/* Selected Book Display Logic (Same as before) -- only show if selectedBook is set */}
                        {selectedBook && (
                            <div className={`border rounded-lg p-4 animate-fadeIn ${selectedBook.status === 'Available' ? 'bg-emerald-50 border-emerald-100' : 'bg-orange-50 border-orange-100'}`}>
                                <div className="flex items-start justify-between">
                                    <div>
                                        <h3 className="font-bold text-gray-800 text-lg">{selectedBook.bookName}</h3>
                                        <div className="mt-2 space-y-1 text-sm text-gray-600">
                                            <p><span className="font-medium">Author:</span> {selectedBook.author}</p>
                                            <p><span className="font-medium">Code:</span> {selectedBook.bookCode}</p>
                                            <p><span className="font-medium">Category:</span> {selectedBook.category}</p>
                                            <p><span className="font-medium">Price:</span> LKR {selectedBook.price}</p>
                                            <p><span className="font-medium">Availability:</span>
                                                <span className={`ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${selectedBook.status === 'Available' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'
                                                    }`}>
                                                    {selectedBook.status}
                                                </span>
                                            </p>
                                        </div>
                                    </div>
                                    <div className="bg-white p-2 rounded-full shadow-sm">
                                        <Book className={`w-8 h-8 ${selectedBook.status === 'Available' ? 'text-emerald-400' : 'text-orange-400'}`} />
                                    </div>
                                </div>
                            </div>
                        )}

                    </div>
                </div>
            </div>

            {/* Issue Section Logic (remains same, just rendering if selectedUser & selectedBook) */}
            {(selectedUser && selectedBook) && (
                <div className="mt-8 bg-white p-6 rounded-xl shadow-lg border border-indigo-100 animate-slideUp">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-gray-100 rounded-full">
                                <FileText className="w-6 h-6 text-gray-600" />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-800">Ready to Issue</h3>
                                <p className="text-sm text-gray-500">
                                    Issuing <span className="font-semibold text-gray-800">{selectedBook.bookName}</span> to <span className="font-semibold text-gray-800">{selectedUser.fullName}</span>
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-3 w-full md:w-auto">
                            <button
                                onClick={() => {
                                    setSelectedUser(null);
                                    setSelectedBook(null);
                                    setNicSearch("");
                                    setBookSearch("");
                                }}
                                className="flex-1 md:flex-none px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleIssueBook}
                                disabled={selectedBook.status !== 'Available' || issueLoading}
                                className={`flex-1 md:flex-none px-6 py-3 rounded-lg font-medium text-white shadow-md transition-all flex items-center justify-center gap-2 ${selectedBook.status === 'Available'
                                    ? 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg'
                                    : 'bg-gray-400 cursor-not-allowed'
                                    }`}
                            >
                                {issueLoading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Issuing...
                                    </>
                                ) : selectedBook.status === 'Available' ? (
                                    <>
                                        <CheckCircle className="w-5 h-5" />
                                        Confirm Issue
                                    </>
                                ) : (
                                    <>
                                        <XCircle className="w-5 h-5" />
                                        Book Unavailable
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
