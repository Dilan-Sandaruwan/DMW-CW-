import { useState, useEffect } from "react";
import { Search, Crown, Check, X } from "lucide-react";
import api from "../api/axios";

const Membership = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    // Membership details
    const membershipDetails = {
        Regular: { price: "Free", limit: 1, days: 7, color: "bg-blue-50 text-blue-700 border-blue-100" },
        Silver: { price: "Rs. 500.00", limit: 3, days: 14, color: "bg-slate-100 text-slate-700 border-slate-200" },
        Gold: { price: "Rs. 750.00", limit: 5, days: 30, color: "bg-yellow-50 text-yellow-700 border-yellow-100" },
        Platinum: { price: "Rs. 1000.00", limit: 10, days: 60, color: "bg-purple-50 text-purple-700 border-purple-100" }
    };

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
    const [selectedUser, setSelectedUser] = useState(null);
    const [selectedMembership, setSelectedMembership] = useState("Regular");

    const handleOpenModal = (user) => {
        setSelectedUser(user);
        setSelectedMembership(user.membership_type || "Regular");
        setIsModalOpen(true);
    };

    const handleSave = async () => {
        try {
            await api.put(`/users/${selectedUser.id}/membership`, {
                membership_type: selectedMembership
            });
            alert("Membership updated successfully!");
            setIsModalOpen(false);
            fetchUsers();
        } catch (error) {
            console.error("Error updating membership:", error);
            const detail = error.response?.data?.message || error.message || "Unknown error";
            alert(`Failed to update membership.\nError Details: ${detail}`);
        }
    };

    // Filter users
    const filteredUsers = users.filter(user =>
        user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.nic.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Membership Management</h1>
                <p className="text-gray-500 text-sm">Manage member subscriptions and privileges.</p>
            </div>

            {/* List of Users */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <div className="relative w-full max-w-md">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Search members by name or NIC..."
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
                                <th className="p-4">Member Name</th>
                                <th className="p-4">NIC</th>
                                <th className="p-4">Current Plan</th>
                                <th className="p-4">Allowed Books</th>
                                <th className="p-4">Duration</th>
                                <th className="p-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-gray-500">Loading members...</td>
                                </tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="p-8 text-center text-gray-500">
                                        No members found.
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map(user => {
                                    const plan = membershipDetails[user.membership_type || "Regular"];

                                    return (
                                        <tr key={user.id} className="hover:bg-gray-50 transition-colors duration-150">
                                            <td className="p-4 font-medium text-gray-900">{user.full_name}</td>
                                            <td className="p-4 text-gray-600">{user.nic}</td>
                                            <td className="p-4">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${plan.color}`}>
                                                    <Crown className="w-3 h-3 mr-1" />
                                                    {user.membership_type || "Regular"}
                                                </span>
                                            </td>
                                            <td className="p-4 text-gray-600">{plan.limit} Books</td>
                                            <td className="p-4 text-gray-600">{plan.days} Days</td>
                                            <td className="p-4 text-right">
                                                <button
                                                    onClick={() => handleOpenModal(user)}
                                                    className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
                                                >
                                                    Upgrade / Change
                                                </button>
                                            </td>
                                        </tr>
                                    )
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Upgrade Modal */}
            {isModalOpen && selectedUser && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
                    <div
                        className="absolute inset-0 bg-gray-900 bg-opacity-50 transition-opacity backdrop-blur-sm"
                        onClick={() => setIsModalOpen(false)}
                    ></div>

                    <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg transform transition-all scale-100 overflow-hidden">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <div>
                                <h2 className="text-xl font-bold text-gray-800">Update Membership</h2>
                                <p className="text-sm text-gray-500 mt-1">Select a plan for <span className="font-semibold text-gray-700">{selectedUser.full_name}</span></p>
                            </div>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            {Object.keys(membershipDetails).map((type) => {
                                const details = membershipDetails[type];
                                const isSelected = selectedMembership === type;

                                return (
                                    <div
                                        key={type}
                                        className={`relative border-2 rounded-xl p-4 cursor-pointer transition-all duration-200 ${isSelected ? 'border-indigo-600 bg-indigo-50' : 'border-gray-100 hover:border-indigo-200 hover:bg-gray-50'}`}
                                        onClick={() => setSelectedMembership(type)}
                                    >
                                        <div className="flex justify-between items-center">
                                            <div className="flex items-center space-x-3">
                                                <div className={`p-2 rounded-lg ${details.color.replace('text-', 'bg-opacity-20 ')}`}>
                                                    <Crown className={`w-5 h-5 ${details.color.split(' ')[1]}`} />
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-gray-800">{type} Membership</h3>
                                                    <p className="text-sm text-gray-500">Limit: {details.limit} Books • Return: {details.days} Days</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <span className="block font-bold text-gray-900">{details.price}</span>
                                                {isSelected && <Check className="w-5 h-5 text-indigo-600 ml-auto mt-1" />}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end space-x-3">
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="px-5 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-white focus:outline-none transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 focus:outline-none shadow-md hover:shadow-lg transition-all"
                            >
                                Confirm Membership
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Membership;
