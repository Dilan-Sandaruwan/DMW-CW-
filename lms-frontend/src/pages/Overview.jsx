import { BookOpen, Users, Bell } from "lucide-react";

const Overview = () => {
    return (
        <div>
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
                <p className="text-gray-500">Welcome back, here's what's happening today.</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 gap-6 mb-6 md:grid-cols-2 xl:grid-cols-4">
                {[
                    { title: "Total Students", value: "2,543", icon: Users, color: "bg-blue-500" },
                    { title: "Active Courses", value: "45", icon: BookOpen, color: "bg-green-500" },
                    { title: "New Enrollments", value: "128", icon: Users, color: "bg-purple-500" },
                    { title: "Pending Reviews", value: "12", icon: Bell, color: "bg-yellow-500" },
                ].map((stat, i) => (
                    <div key={i} className="flex items-center p-4 bg-white rounded-xl shadow-sm border border-gray-100">
                        <div className={`p-3 mr-4 text-white rounded-full ${stat.color}`}>
                            <stat.icon className="w-6 h-6" />
                        </div>
                        <div>
                            <p className="mb-1 text-sm font-medium text-gray-500">{stat.title}</p>
                            <p className="text-xl font-semibold text-gray-800">{stat.value}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Recent Activity Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Enrollments</h3>
                    <div className="space-y-4">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="flex items-center justify-between border-b border-gray-50 pb-4 last:border-0 last:pb-0">
                                <div className="flex items-center">
                                    <div className="w-10 h-10 rounded-full bg-gray-200 mr-3"></div>
                                    <div>
                                        <p className="font-medium text-gray-800">Student Name {i}</p>
                                        <p className="text-sm text-gray-500">Enrolled in Web Development</p>
                                    </div>
                                </div>
                                <span className="text-sm text-gray-400">2h ago</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Popular Courses</h3>
                    <div className="space-y-4">
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="flex items-center justify-between">
                                <div className="flex items-center">
                                    <div className="w-12 h-12 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 mr-4">
                                        <BookOpen className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-800">Advanced React Patterns</p>
                                        <p className="text-sm text-gray-500">1.2k Students</p>
                                    </div>
                                </div>
                                <span className="px-3 py-1 text-xs font-semibold text-green-600 bg-green-100 rounded-full">Active</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Overview;
