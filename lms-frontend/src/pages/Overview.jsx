import { useState, useEffect } from "react";
import { BookOpen, Users, Crown, Loader2, User, Book } from "lucide-react";
import api from "../api/axios";

const Overview = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await api.get('/dashboard/stats');
                setStats(response.data);
            } catch (err) {
                setError("Failed to load dashboard statistics.");
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-full min-h-[400px]">
                <Loader2 className="w-12 h-12 text-indigo-500 animate-spin" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-200">
                <p>{error}</p>
            </div>
        );
    }

    const membershipDistribution = [
        { title: "Regular", value: stats.membership_stats.Regular || 0, color: "bg-blue-500", bgLight: "bg-blue-50", text: "text-blue-600" },
        { title: "Silver", value: stats.membership_stats.Silver || 0, color: "bg-slate-500", bgLight: "bg-slate-50", text: "text-slate-600" },
        { title: "Gold", value: stats.membership_stats.Gold || 0, color: "bg-yellow-500", bgLight: "bg-yellow-50", text: "text-yellow-600" },
        { title: "Platinum", value: stats.membership_stats.Platinum || 0, color: "bg-purple-500", bgLight: "bg-purple-50", text: "text-purple-600" },
    ];

    return (
        <div className="max-w-7xl mx-auto pb-10">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800">Dashboard Overview</h1>
                <p className="text-gray-500 mt-2 text-lg">Welcome back. Here is the current state of your LMS.</p>
            </div>

            {/* Total Counters */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-gradient-to-br from-indigo-500 to-indigo-700 text-white rounded-2xl shadow-lg p-6 flex items-center justify-between">
                    <div>
                        <p className="text-indigo-100 font-medium mb-1">Total Registered Members</p>
                        <h2 className="text-4xl font-bold">{stats.total_members}</h2>
                    </div>
                    <div className="bg-white bg-opacity-20 p-4 rounded-xl">
                        <Users className="w-10 h-10" />
                    </div>
                </div>

                <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 text-white rounded-2xl shadow-lg p-6 flex items-center justify-between">
                    <div>
                        <p className="text-emerald-100 font-medium mb-1">Total Registered Books</p>
                        <h2 className="text-4xl font-bold">{stats.total_books}</h2>
                    </div>
                    <div className="bg-white bg-opacity-20 p-4 rounded-xl">
                        <BookOpen className="w-10 h-10" />
                    </div>
                </div>
            </div>

            {/* Membership Details */}
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                <Crown className="w-6 h-6 mr-2 text-indigo-600" />
                Membership Breakdown
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                {membershipDistribution.map((item, idx) => (
                    <div key={idx} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center transform transition-transform hover:-translate-y-1 hover:shadow-md">
                        <div className={`w-12 h-12 rounded-full ${item.bgLight} ${item.text} flex items-center justify-center mr-4`}>
                            <Crown className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="text-gray-500 font-medium text-sm">{item.title}</p>
                            <p className="text-2xl font-bold text-gray-800">{item.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Recent Registrations */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Recent Members */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
                    <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                        <h3 className="text-lg font-bold text-gray-800 flex items-center">
                            <User className="w-5 h-5 mr-2 text-indigo-600" />
                            Recently Registered Members
                        </h3>
                    </div>
                    <div className="p-0 flex-1">
                        <div className="divide-y divide-gray-100">
                            {stats.recent_members.length === 0 ? (
                                <p className="p-8 text-center text-gray-500">No members registered yet.</p>
                            ) : (
                                stats.recent_members.map(member => (
                                    <div key={member.id} className="p-5 flex items-center justify-between hover:bg-gray-50 transition-colors">
                                        <div>
                                            <p className="font-semibold text-gray-800">{member.full_name}</p>
                                            <p className="text-sm text-gray-500 mt-1">NIC: {member.nic}</p>
                                        </div>
                                        <div className="text-right">
                                            <span className="inline-block px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-full mb-1">
                                                {member.membership_type || "Regular"}
                                            </span>
                                            <p className="text-xs text-gray-400">
                                                {new Date(member.created_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Recent Books */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
                    <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50">
                        <h3 className="text-lg font-bold text-gray-800 flex items-center">
                            <Book className="w-5 h-5 mr-2 text-emerald-600" />
                            Recently Registered Books
                        </h3>
                    </div>
                    <div className="p-0 flex-1">
                        <div className="divide-y divide-gray-100">
                            {stats.recent_books.length === 0 ? (
                                <p className="p-8 text-center text-gray-500">No books registered yet.</p>
                            ) : (
                                stats.recent_books.map(book => (
                                    <div key={book.id} className="p-5 flex items-center justify-between hover:bg-gray-50 transition-colors">
                                        <div>
                                            <p className="font-semibold text-gray-800 line-clamp-1">{book.book_name}</p>
                                            <p className="text-sm text-gray-500 mt-1">By {book.author}</p>
                                        </div>
                                        <div className="text-right">
                                            <span className="inline-block px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-full mb-1">
                                                {book.category}
                                            </span>
                                            <p className="text-xs text-gray-400">
                                                {new Date(book.created_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Overview;
