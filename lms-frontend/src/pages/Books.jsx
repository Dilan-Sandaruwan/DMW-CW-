import { useState } from "react";
import { Plus, Search, Edit, Trash2, X, Save, Book } from "lucide-react";

const Books = () => {
    // Mock books data
    const [books, setBooks] = useState([
        {
            id: 1,
            bookName: "Harry Potter and the Philosopher's Stone",
            bookCode: "HP001",
            author: "J.K. Rowling",
            publisher: "Bloomsbury",
            price: "2500",
            category: "Fantasy",
            language: "English"
        },
        {
            id: 2,
            bookName: "Madol Doova",
            bookCode: "MD005",
            author: "Martin Wickramasinghe",
            publisher: "Sarasa",
            price: "850",
            category: "Novel",
            language: "Sinhala"
        }
    ]);

    const [isModalOpen, setIsModalOpen] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        bookName: "",
        bookCode: "",
        author: "",
        publisher: "",
        price: "",
        category: "Novel",
        language: "Sinhala"
    });

    // Dropdown options
    const categories = [
        "Fantasy", "Horror", "Speech", "Short Story", "Novel",
        "Drama", "Crime", "Classic", "Magical Realism",
        "Science Fiction", "Historical Fiction", "Biography", "Realistic Fiction"
    ];

    const languages = ["Sinhala", "English", "Tamil"];

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log("Registering Book:", formData);

        // Add new book to the list
        const newBook = {
            id: Date.now(),
            ...formData
        };

        setBooks([...books, newBook]);

        // Reset form and close modal
        setIsModalOpen(false);
        setFormData({
            bookName: "",
            bookCode: "",
            author: "",
            publisher: "",
            price: "",
            category: "Novel",
            language: "Sinhala"
        });

        alert("Book registered successfully!");
    };

    return (
        <div>
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Books Management</h1>
                    <p className="text-gray-500 text-sm">Manage library inventory and book details.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Register New Book
                </button>
            </div>

            {/* Books Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <div className="relative w-full max-w-md">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Search books by name, code or author..."
                            className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-gray-600 font-medium text-sm uppercase tracking-wider border-b border-gray-100">
                            <tr>
                                <th className="p-4 w-12">#</th>
                                <th className="p-4">Book Name</th>
                                <th className="p-4">Code</th>
                                <th className="p-4">Author</th>
                                <th className="p-4">Publisher</th>
                                <th className="p-4">Category</th>
                                <th className="p-4">Language</th>
                                <th className="p-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {books.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="p-8 text-center text-gray-500">
                                        No books found. Click "Register New Book" to add one.
                                    </td>
                                </tr>
                            ) : (
                                books.map((book, index) => (
                                    <tr key={book.id} className="hover:bg-gray-50 transition-colors duration-150">
                                        <td className="p-4 text-gray-400 text-sm">{index + 1}</td>
                                        <td className="p-4 font-medium text-gray-900">{book.bookName}</td>
                                        <td className="p-4 text-indigo-600 font-medium text-sm">{book.bookCode}</td>
                                        <td className="p-4 text-gray-600">{book.author}</td>
                                        <td className="p-4 text-gray-600 text-sm">{book.publisher}</td>
                                        <td className="p-4 text-gray-600">
                                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                                                {book.category}
                                            </span>
                                        </td>
                                        <td className="p-4 text-gray-600">{book.language}</td>
                                        <td className="p-4 flex space-x-2 justify-end">
                                            <button className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Edit">
                                                <Edit className="w-4 h-4" />
                                            </button>
                                            <button
                                                className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                title="Delete"
                                                onClick={() => {
                                                    if (window.confirm('Are you sure you want to delete this book?')) {
                                                        setBooks(books.filter(b => b.id !== book.id));
                                                    }
                                                }}
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="p-4 border-t border-gray-100 text-sm text-gray-500 bg-gray-50/50">
                    Showing {books.length} books
                </div>
            </div>

            {/* Registration Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
                    <div
                        className="absolute inset-0 bg-gray-900 bg-opacity-50 transition-opacity backdrop-blur-sm"
                        onClick={() => setIsModalOpen(false)}
                    ></div>

                    <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto transform transition-all scale-100">
                        <div className="sticky top-0 z-10 p-6 border-b border-gray-100 flex justify-between items-center bg-white rounded-t-xl">
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">Register New Book</h2>
                                <p className="text-sm text-gray-500 mt-1">Add book details to the system.</p>
                            </div>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Book Detail Fields */}
                                <div className="col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Book Name <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        name="bookName"
                                        required
                                        placeholder="e.g. The Great Gatsby"
                                        value={formData.bookName}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Book Code <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        name="bookCode"
                                        required
                                        placeholder="e.g. BK-001"
                                        value={formData.bookCode}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Author <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        name="author"
                                        required
                                        placeholder="e.g. F. Scott Fitzgerald"
                                        value={formData.author}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Publisher</label>
                                    <input
                                        type="text"
                                        name="publisher"
                                        placeholder="e.g. Penguin Books"
                                        value={formData.publisher}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Price (LKR) <span className="text-red-500">*</span></label>
                                    <input
                                        type="number"
                                        name="price"
                                        required
                                        min="0"
                                        placeholder="e.g. 1500"
                                        value={formData.price}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Category <span className="text-red-500">*</span></label>
                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow outline-none bg-white"
                                    >
                                        {categories.map(cat => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Language <span className="text-red-500">*</span></label>
                                    <select
                                        name="language"
                                        value={formData.language}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow outline-none bg-white"
                                    >
                                        {languages.map(lang => (
                                            <option key={lang} value={lang}>{lang}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="flex justify-end space-x-3 pt-6 border-t border-gray-100">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-5 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex items-center px-5 py-2.5 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 shadow-md hover:shadow-lg transition-all"
                                >
                                    <Save className="w-5 h-5 mr-2" />
                                    Register Book
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Books;
