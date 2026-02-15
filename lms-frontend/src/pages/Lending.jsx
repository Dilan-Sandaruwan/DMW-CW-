import { useState } from "react";
import { Search, User, Book, CheckCircle, XCircle, FileText } from "lucide-react";

const Lending = () => {
    // Mock Database
    const mockUsers = [
        { id: 1, fullName: "Alice Johnson", nic: "987654321V", memberId: "MEM001", status: "Active" },
        { id: 2, fullName: "Bob Smith", nic: "123456789V", memberId: "MEM002", status: "Active" }
    ];

    const mockBooks = [
        { id: 1, bookName: "Harry Potter and the Philosopher's Stone", bookCode: "HP001", author: "J.K. Rowling", status: "Available", category: "Fantasy" },
        { id: 2, bookName: "Madol Doova", bookCode: "MD005", author: "Martin Wickramasinghe", status: "Borrowed", category: "Novel" }
    ];

    // Search States
    const [nicSearch, setNicSearch] = useState("");
    const [bookSearch, setBookSearch] = useState("");

    // Result States
    const [selectedUser, setSelectedUser] = useState(null);
    const [selectedBook, setSelectedBook] = useState(null);
    const [userError, setUserError] = useState("");
    const [bookError, setBookError] = useState("");

    const handleUserSearch = (e) => {
        e.preventDefault();
        setUserError("");
        setSelectedUser(null);

        if (!nicSearch.trim()) return;

        const user = mockUsers.find(u => u.nic.toLowerCase() === nicSearch.toLowerCase());

        if (user) {
            setSelectedUser(user);
        } else {
            setUserError("User not found with this NIC.");
        }
    };

    const handleBookSearch = (e) => {
        e.preventDefault();
        setBookError("");
        setSelectedBook(null);

        if (!bookSearch.trim()) return;

        const book = mockBooks.find(b =>
            b.bookCode.toLowerCase() === bookSearch.toLowerCase() ||
            b.bookName.toLowerCase().includes(bookSearch.toLowerCase())
        );

        if (book) {
            setSelectedBook(book);
        } else {
            setBookError("Book not found with this Name or Code.");
        }
    };

    const handleIssueBook = () => {
        if (!selectedUser || !selectedBook) return;

        if (selectedBook.status === "Borrowed") {
            alert("This book is already borrowed!");
            return;
        }

        alert(`Book issued successfully!\n\nUser: ${selectedUser.fullName}\nBook: ${selectedBook.bookName}`);
        // Reset Logic would go here
    };

    return (
        <div className="max-w-6xl mx-auto">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Issue Books</h1>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* User Search Section */}
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-full">
                        <div className="flex items-center mb-4 text-indigo-600">
                            <User className="w-6 h-6 mr-2" />
                            <h2 className="text-lg font-semibold">Find User</h2>
                        </div>

                        <form onSubmit={handleUserSearch} className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 mb-1">User NIC</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Enter NIC number..."
                                    value={nicSearch}
                                    onChange={(e) => setNicSearch(e.target.value)}
                                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                                />
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                                >
                                    <Search className="w-5 h-5" />
                                </button>
                            </div>
                            {userError && <p className="text-red-500 text-sm mt-2">{userError}</p>}
                        </form>

                        {selectedUser && (
                            <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-4 animate-fadeIn">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <h3 className="font-bold text-gray-800 text-lg">{selectedUser.fullName}</h3>
                                        <div className="mt-2 space-y-1 text-sm text-gray-600">
                                            <p><span className="font-medium">NIC:</span> {selectedUser.nic}</p>
                                            <p><span className="font-medium">Member ID:</span> {selectedUser.memberId}</p>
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
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-full">
                        <div className="flex items-center mb-4 text-emerald-600">
                            <Book className="w-6 h-6 mr-2" />
                            <h2 className="text-lg font-semibold">Find Book</h2>
                        </div>

                        <form onSubmit={handleBookSearch} className="mb-6">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Book Name or ID</label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Enter Book Name or Code..."
                                    value={bookSearch}
                                    onChange={(e) => setBookSearch(e.target.value)}
                                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
                                />
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                                >
                                    <Search className="w-5 h-5" />
                                </button>
                            </div>
                            {bookError && <p className="text-red-500 text-sm mt-2">{bookError}</p>}
                        </form>

                        {selectedBook && (
                            <div className={`border rounded-lg p-4 animate-fadeIn ${selectedBook.status === 'Available' ? 'bg-emerald-50 border-emerald-100' : 'bg-orange-50 border-orange-100'}`}>
                                <div className="flex items-start justify-between">
                                    <div>
                                        <h3 className="font-bold text-gray-800 text-lg">{selectedBook.bookName}</h3>
                                        <div className="mt-2 space-y-1 text-sm text-gray-600">
                                            <p><span className="font-medium">Author:</span> {selectedBook.author}</p>
                                            <p><span className="font-medium">Code:</span> {selectedBook.bookCode}</p>
                                            <p><span className="font-medium">Category:</span> {selectedBook.category}</p>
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

            {/* Issue Section */}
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
                                disabled={selectedBook.status !== 'Available'}
                                className={`flex-1 md:flex-none px-6 py-3 rounded-lg font-medium text-white shadow-md transition-all flex items-center justify-center gap-2 ${selectedBook.status === 'Available'
                                        ? 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg'
                                        : 'bg-gray-400 cursor-not-allowed'
                                    }`}
                            >
                                {selectedBook.status === 'Available' ? (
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
