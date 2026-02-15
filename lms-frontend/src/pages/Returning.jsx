import { useState } from "react";
import { Search, User, BookOpen, Calendar, CheckSquare, Clock, ArrowRight } from "lucide-react";

const Returning = () => {
    // Mock Database
    const mockUsers = [
        {
            id: 1,
            fullName: "Alice Johnson",
            nic: "987654321V",
            borrowedBooks: [
                { id: 101, bookName: "Harry Potter and the Philosopher's Stone", bookCode: "HP001", borrowedDate: "2023-10-15", dueDate: "2023-10-29", status: "Overdue" },
                { id: 102, bookName: "The Great Gatsby", bookCode: "TGG002", borrowedDate: "2023-10-20", dueDate: "2023-11-03", status: "Borrowed" }
            ]
        },
        {
            id: 2,
            fullName: "Bob Smith",
            nic: "123456789V",
            borrowedBooks: []
        }
    ];

    const [nicSearch, setNicSearch] = useState("");
    const [userData, setUserData] = useState(null);
    const [selectedBook, setSelectedBook] = useState(null);
    const [error, setError] = useState("");

    const handleSearch = (e) => {
        e.preventDefault();
        setError("");
        setUserData(null);
        setSelectedBook(null);

        if (!nicSearch.trim()) return;

        const user = mockUsers.find(u => u.nic.toLowerCase() === nicSearch.toLowerCase());

        if (user) {
            setUserData(user);
        } else {
            setError("User not found with this NIC.");
        }
    };

    const handleReturnBook = () => {
        if (!selectedBook) return;
        alert(`Book Returned Successfully!\n\nBook: ${selectedBook.bookName}\nMember: ${userData.fullName}`);

        // Update local state to remove returned book (simulation)
        const updatedBooks = userData.borrowedBooks.filter(b => b.id !== selectedBook.id);
        setUserData({ ...userData, borrowedBooks: updatedBooks });
        setSelectedBook(null);
    };

    const handleExtendDueDate = () => {
        if (!selectedBook) return;
        alert(`Due Date Extended for 7 Days!\n\nBook: ${selectedBook.bookName}`);

        // Update local state to extend date (simulation)
        const updatedBooks = userData.borrowedBooks.map(b => {
            if (b.id === selectedBook.id) {
                return { ...b, dueDate: "2023-11-10", status: "Extended" }; // Mock new date
            }
            return b;
        });
        setUserData({ ...userData, borrowedBooks: updatedBooks });
        // Re-select the updated book to reflect changes in UI
        setSelectedBook(updatedBooks.find(b => b.id === selectedBook.id));
    };

    return (
        <div className="max-w-5xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Return Books</h1>

            {/* Search Section */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8">
                <div className="flex items-center mb-4 text-indigo-600">
                    <User className="w-6 h-6 mr-2" />
                    <h2 className="text-lg font-semibold">Find Member Borrowings</h2>
                </div>

                <form onSubmit={handleSearch} className="flex gap-4">
                    <div className="flex-1">
                        <input
                            type="text"
                            placeholder="Enter Member NIC..."
                            value={nicSearch}
                            onChange={(e) => setNicSearch(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                        />
                    </div>
                    <button
                        type="submit"
                        className="px-6 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors flex items-center"
                    >
                        <Search className="w-5 h-5 mr-2" />
                        Search Member
                    </button>
                </form>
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

                                    <div className="flex gap-4">
                                        <button
                                            onClick={handleExtendDueDate}
                                            className="flex-1 py-3 px-4 border border-indigo-600 text-indigo-600 font-medium rounded-lg hover:bg-indigo-50 transition-colors flex items-center justify-center"
                                        >
                                            <Calendar className="w-5 h-5 mr-2" />
                                            Extend Due Date
                                        </button>
                                        <button
                                            onClick={handleReturnBook}
                                            className="flex-1 py-3 px-4 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 shadow-md hover:shadow-lg transition-all flex items-center justify-center"
                                        >
                                            <CheckSquare className="w-5 h-5 mr-2" />
                                            Confirm Return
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
