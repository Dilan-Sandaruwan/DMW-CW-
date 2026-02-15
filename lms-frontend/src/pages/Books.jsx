import { useState, useEffect } from "react";
import { Plus, Search, Edit, Trash2, X, Save, Book } from "lucide-react";
import api from "../api/axios";

const Books = () => {
    // Mock books data
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch books from backend
    const fetchBooks = async () => {
        try {
            setLoading(true);
            // Assuming API endpoint is /books
            // Note: You need to create the /books endpoint in Laravel if not exists
            // Let's assume you will create it. If not, this will fail.
            // Wait, we just created BookController and routes.
            const response = await api.get('/books');
            setBooks(response.data);
            setError(null);
        } catch (err) {
            console.error("Error fetching books:", err);
            setError("Failed to load books.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBooks();
    }, []);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);

    // Form state - aligned with Book model (title, author, isbn, quantity)
    const [formData, setFormData] = useState({
        book_name: "",
        book_code: "",
        author: "",
        price: "",
        category: "Novel",
        quantity: 1
    });

    const categories = ["Fantasy", "Horror", "Speech", "Short Story", "Novel"];

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleOpenModal = () => {
        setEditingId(null);
        setFormData({
            book_name: "",
            book_code: "",
            author: "",
            price: "",
            category: "Novel",
            quantity: 1
        });
        setIsModalOpen(true);
    };

    const handleEdit = (book) => {
        setEditingId(book.id);
        setFormData({
            book_name: book.book_name,
            book_code: book.book_code,
            author: book.author,
            price: book.price,
            category: book.category,
            quantity: book.quantity
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this book?')) {
            try {
                await api.delete(`/books/${id}`);
                fetchBooks();
                alert("Book deleted successfully!");
            } catch (error) {
                console.error("Error deleting book:", error);
                alert("Failed to delete book.");
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingId) {
                await api.put(`/books/${editingId}`, formData);
                alert("Book updated successfully!");
            } else {
                await api.post('/books', formData);
                alert("Book registered successfully!");
            }

            setIsModalOpen(false);
            setEditingId(null);
            setFormData({
                book_name: "",
                book_code: "",
                author: "",
                price: "",
                category: "Novel",
                quantity: 1
            });
            fetchBooks();
        } catch (error) {
            console.error("Error saving book:", error);
            const serverMessage = error.response?.data?.message || "";
            const validationErrors = error.response?.data?.errors;

            let displayError = "Failed to save book.";

            if (validationErrors) {
                // Collect all validation errors into a string
                const errorDetails = Object.values(validationErrors).flat().join("\n");
                displayError += "\n\nDetails:\n" + errorDetails;
            } else if (serverMessage) {
                displayError += "\n\nServer says: " + serverMessage;
            } else {
                displayError += " Please check your connection and inputs.";
            }

            alert(displayError);
        }
    };

    const [searchTerm, setSearchTerm] = useState("");

    const filteredBooks = books.filter(book =>
        book.book_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.book_code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.category?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            {/* Header and Add Button */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Books Management</h1>
                    <p className="text-gray-500 text-sm">Manage library inventory and book details.</p>
                </div>
                <button
                    onClick={handleOpenModal}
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
                            placeholder="Search by name, author, code or category..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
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
                                <th className="p-4">Category</th>
                                <th className="p-4">Price</th>
                                <th className="p-4">Qty</th>
                                <th className="p-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="8" className="p-8 text-center text-gray-500">Loading books...</td>
                                </tr>
                            ) : filteredBooks.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="p-8 text-center text-gray-500">
                                        {searchTerm ? "No books match your search." : "No books found. Click \"Register New Book\" to add one."}
                                    </td>
                                </tr>
                            ) : (
                                filteredBooks.map((book, index) => (
                                    <tr key={book.id} className="hover:bg-gray-50 transition-colors duration-150">
                                        <td className="p-4 text-gray-400 text-sm">{index + 1}</td>
                                        <td className="p-4 font-medium text-gray-900">{book.book_name}</td>
                                        <td className="p-4 text-indigo-600 font-medium text-sm">{book.book_code}</td>
                                        <td className="p-4 text-gray-600">{book.author}</td>
                                        <td className="p-4">
                                            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-indigo-50 text-indigo-700">
                                                {book.category}
                                            </span>
                                        </td>
                                        <td className="p-4 text-gray-600">LKR {parseFloat(book.price).toLocaleString()}</td>
                                        <td className="p-4 text-gray-600">{book.quantity}</td>
                                        <td className="p-4 flex space-x-2 justify-end">
                                            <button
                                                className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                                title="Edit"
                                                onClick={() => handleEdit(book)}
                                            >
                                                <Edit className="w-4 h-4" />
                                            </button>
                                            <button
                                                className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                title="Delete"
                                                onClick={() => handleDelete(book.id)}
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
                    Showing {filteredBooks.length} books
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
                                <h2 className="text-xl font-bold text-gray-800">{editingId ? "Edit Book Details" : "Register New Book"}</h2>
                                <p className="text-sm text-gray-500 mt-1">{editingId ? "Update book information." : "Add book details to the system."}</p>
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
                                        name="book_name"
                                        required
                                        placeholder="e.g. The Great Gatsby"
                                        value={formData.book_name}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Book Code <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        name="book_code"
                                        required
                                        placeholder="e.g. BK-1234"
                                        value={formData.book_code}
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
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Price (LKR) <span className="text-red-500">*</span></label>
                                    <input
                                        type="number"
                                        name="price"
                                        required
                                        min="0"
                                        step="0.01"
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
                                        required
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
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Quantity <span className="text-red-500">*</span></label>
                                    <input
                                        type="number"
                                        name="quantity"
                                        required
                                        min="1"
                                        value={formData.quantity}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow outline-none"
                                    />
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
                                    {editingId ? "Save Changes" : "Register Book"}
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
