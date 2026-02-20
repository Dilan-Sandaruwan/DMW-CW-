import { useState, useEffect } from "react";
import { Plus, Search, Edit, Trash2, X, Save } from "lucide-react";
import api from "../api/axios";

const Users = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    // Fetch users from backend
    const fetchUsers = async () => {
        try {
            const response = await api.get('/users');
            setUsers(response.data);
        } catch (error) {
            console.error("Error fetching users:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        fullName: "",
        nic: "",
        gender: "Male",
        address: "",
        city: "",
        postalCode: "",
        phoneNumber: "",
        dateOfBirth: "",
        age: ""
    });

    // Auto-calculate age whenever dateOfBirth changes
    useEffect(() => {
        if (formData.dateOfBirth) {
            const dob = new Date(formData.dateOfBirth);
            const today = new Date();
            let age = today.getFullYear() - dob.getFullYear();
            const monthDiff = today.getMonth() - dob.getMonth();
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
                age--;
            }
            // Ensure age is not negative
            setFormData(prev => ({ ...prev, age: age >= 0 ? age : 0 }));
        } else {
            setFormData(prev => ({ ...prev, age: "" }));
        }
    }, [formData.dateOfBirth]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const [editingId, setEditingId] = useState(null);

    const handleOpenModal = () => {
        setEditingId(null);
        setFormData({
            fullName: "",
            nic: "",
            gender: "Male",
            address: "",
            city: "",
            postalCode: "",
            phoneNumber: "",
            dateOfBirth: "",
            age: ""
        });
        setIsModalOpen(true);
    };

    const handleEdit = (user) => {
        setEditingId(user.id);
        setFormData({
            fullName: user.full_name,
            nic: user.nic,
            gender: user.gender,
            address: user.address || "",
            city: user.city,
            postalCode: user.postal_code,
            phoneNumber: user.phone_number,
            dateOfBirth: user.date_of_birth,
            age: "" // will auto-calc
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this member?')) {
            try {
                await api.delete(`/users/${id}`);
                // Refresh list
                fetchUsers();
                alert("Member deleted successfully!");
            } catch (error) {
                console.error("Error deleting member:", error);
                alert("Failed to delete member.");
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingId) {
                await api.put(`/users/${editingId}`, formData);
                alert("Member updated successfully!");
            } else {
                await api.post('/users', formData);
                alert("Member registered successfully!");
            }

            setIsModalOpen(false);
            // Reset Form (handled by handleOpenModal usually, but good to reset here too)
            setFormData({
                fullName: "",
                nic: "",
                gender: "Male",
                address: "",
                city: "",
                postalCode: "",
                phoneNumber: "",
                dateOfBirth: "",
                age: ""
            });
            setEditingId(null);
            // Refresh list
            fetchUsers();
        } catch (error) {
            console.error("Error saving member:", error);
            alert("Failed to save member. Please check your inputs.");
        }
    };

    // Books History Modal State
    const [isBooksModalOpen, setIsBooksModalOpen] = useState(false);
    const [selectedUserForBooks, setSelectedUserForBooks] = useState(null);

    const handleViewBooks = (user) => {
        setSelectedUserForBooks(user);
        setIsBooksModalOpen(true);
    };

    return (
        <div>
            {/* Header and Add Button */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Member Management</h1>
                    <p className="text-gray-500 text-sm">Manage member accounts.</p>
                </div>
                <button
                    onClick={handleOpenModal}
                    className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Register New Member
                </button>
            </div>

            {/* List of Users */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <div className="relative w-full max-w-md">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Search members by name, NIC or city..."
                            className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 text-gray-600 font-medium text-sm uppercase tracking-wider border-b border-gray-100">
                            <tr>
                                <th className="p-4">Full Name</th>
                                <th className="p-4">NIC</th>
                                <th className="p-4">Phone</th>
                                <th className="p-4">City</th>
                                <th className="p-4">Expiry</th>
                                <th className="p-4">Books</th>
                                <th className="p-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="p-8 text-center text-gray-500">Loading members...</td>
                                </tr>
                            ) : users.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="p-8 text-center text-gray-500">
                                        No members found. Click "Register New Member" to add one.
                                    </td>
                                </tr>
                            ) : (
                                users.map(user => (
                                    <tr key={user.id} className="hover:bg-gray-50 transition-colors duration-150">
                                        <td className="p-4 font-medium text-gray-900">{user.full_name}</td>
                                        <td className="p-4 text-gray-600">{user.nic}</td>
                                        <td className="p-4 text-gray-600">{user.phone_number}</td>
                                        <td className="p-4 text-gray-600">{user.city}</td>
                                        <td className="p-4 text-gray-600">
                                            {user.membership_expiry_date ? (
                                                <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${new Date(user.membership_expiry_date) < new Date() ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                                                    {user.membership_expiry_date}
                                                </span>
                                            ) : <span className="text-gray-400">N/A</span>}
                                        </td>
                                        <td className="p-4">
                                            <button
                                                className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                                                onClick={() => handleViewBooks(user)}
                                            >
                                                View ({user.book_lendings ? user.book_lendings.length : 0})
                                            </button>
                                        </td>
                                        <td className="p-4 flex space-x-2 justify-end">
                                            <button
                                                className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                                title="Edit"
                                                onClick={() => handleEdit(user)}
                                            >
                                                <Edit className="w-4 h-4" />
                                            </button>
                                            <button
                                                className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                title="Delete"
                                                onClick={() => handleDelete(user.id)}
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
                    Showing {users.length} members
                </div>
            </div>

            {/* Registration Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-gray-900 bg-opacity-50 transition-opacity backdrop-blur-sm"
                        onClick={() => setIsModalOpen(false)}
                    ></div>

                    {/* Modal Content */}
                    <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto transform transition-all scale-100">
                        <div className="sticky top-0 z-10 p-6 border-b border-gray-100 flex justify-between items-center bg-white rounded-t-xl">
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">{editingId ? "Edit Member Details" : "Register New Member"}</h2>
                                <p className="text-sm text-gray-500 mt-1">{editingId ? "Update the member's information below." : "Enter member details to create a new account."}</p>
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
                                {/* Personal Information Section */}
                                <div className="col-span-2">
                                    <h3 className="text-sm font-semibold text-indigo-600 uppercase tracking-wider mb-4 border-b pb-2">Personal Information</h3>
                                </div>

                                {/* Full Name */}
                                <div className="col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        name="fullName"
                                        required
                                        placeholder="e.g. John Doe"
                                        value={formData.fullName}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow outline-none"
                                    />
                                </div>

                                {/* NIC */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">NIC Number <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        name="nic"
                                        required
                                        placeholder="e.g. 199012345678"
                                        value={formData.nic}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow outline-none"
                                    />
                                </div>

                                {/* Gender */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Gender <span className="text-red-500">*</span></label>
                                    <select
                                        name="gender"
                                        value={formData.gender}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow outline-none bg-white"
                                    >
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                {/* Date of Birth */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth <span className="text-red-500">*</span></label>
                                    <input
                                        type="date"
                                        name="dateOfBirth"
                                        required
                                        value={formData.dateOfBirth}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow outline-none"
                                    />
                                </div>

                                {/* Age (Auto-calculated) */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Age (Auto-calculated)</label>
                                    <input
                                        type="text"
                                        name="age"
                                        disabled
                                        value={formData.age}
                                        className="w-full px-3 py-2 border border-gray-200 bg-gray-100 rounded-lg text-gray-500 cursor-not-allowed outline-none"
                                    />
                                </div>

                                {/* Contact Information Section */}
                                <div className="col-span-2 mt-2">
                                    <h3 className="text-sm font-semibold text-indigo-600 uppercase tracking-wider mb-4 border-b pb-2">Contact Information</h3>
                                </div>

                                {/* Phone Number */}
                                <div className="col-span-2 md:col-span-1">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number <span className="text-red-500">*</span></label>
                                    <input
                                        type="tel"
                                        name="phoneNumber"
                                        required
                                        placeholder="e.g. 077 123 4567"
                                        value={formData.phoneNumber}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow outline-none"
                                    />
                                </div>

                                {/* Empty placeholder to align grid if needed, or remove */}
                                <div className="hidden md:block"></div>

                                <div className="col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Street Address</label>
                                    <input
                                        type="text"
                                        name="address"
                                        placeholder="e.g. No. 123, Main Street"
                                        value={formData.address}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">City <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        name="city"
                                        required
                                        placeholder="e.g. Colombo"
                                        value={formData.city}
                                        onChange={handleInputChange}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Postal Code <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        name="postalCode"
                                        required
                                        placeholder="e.g. 10100"
                                        value={formData.postalCode}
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
                                    {editingId ? "Save Changes" : "Register Member"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Books History Modal */}
            {isBooksModalOpen && selectedUserForBooks && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
                    <div
                        className="absolute inset-0 bg-gray-900 bg-opacity-50 transition-opacity backdrop-blur-sm"
                        onClick={() => setIsBooksModalOpen(false)}
                    ></div>

                    <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto transform transition-all scale-100">
                        <div className="sticky top-0 z-10 p-6 border-b border-gray-100 flex justify-between items-center bg-white rounded-t-xl">
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">Borrowing History</h2>
                                <p className="text-sm text-gray-500 mt-1">Book history for <span className="font-semibold text-gray-800">{selectedUserForBooks.full_name}</span></p>
                            </div>
                            <button
                                onClick={() => setIsBooksModalOpen(false)}
                                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="p-6">
                            {(selectedUserForBooks.book_lendings && selectedUserForBooks.book_lendings.length > 0) ? (
                                <div className="space-y-4">
                                    {selectedUserForBooks.book_lendings.map((lending, idx) => (
                                        <div key={idx} className="bg-gray-50 p-4 rounded-lg border border-gray-100 flex justify-between items-start">
                                            <div>
                                                <h4 className="font-bold text-gray-800">{lending.book?.book_name || "Unknown Book"}</h4>
                                                <p className="text-xs text-gray-500 mb-1">{lending.book?.book_code}</p>
                                                <div className="flex gap-4 text-sm mt-2">
                                                    <p className="text-gray-600"><span className="font-medium">Issued:</span> {lending.issue_date}</p>
                                                    <p className={`${lending.status === 'Returned' ? 'text-green-600' : new Date(lending.due_date) < new Date() ? 'text-red-600' : 'text-orange-600'}`}>
                                                        <span className="font-medium">Due:</span> {lending.due_date}
                                                    </p>
                                                </div>
                                            </div>
                                            <div>
                                                <span className={`px-2 py-1 rounded text-xs font-semibold ${lending.status === 'Returned' ? 'bg-green-100 text-green-700' :
                                                    lending.status === 'Issued' ? 'bg-orange-100 text-orange-700' :
                                                        'bg-gray-100 text-gray-700'
                                                    }`}>
                                                    {lending.status}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8 text-gray-500">
                                    No borrowing history found for this user.
                                </div>
                            )}
                        </div>

                        <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end">
                            <button
                                onClick={() => setIsBooksModalOpen(false)}
                                className="px-5 py-2.5 bg-white border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 focus:outline-none transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Users;
