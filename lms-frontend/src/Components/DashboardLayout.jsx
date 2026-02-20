import { useState, useEffect } from "react";
import { BookOpen, Home, Users, Menu, LogOut, Search, ArrowLeftRight, CheckSquare, Crown, Library } from "lucide-react";
import { useNavigate, useLocation, Link, Outlet } from "react-router-dom";

const Sidebar = ({ sidebarOpen, setSidebarOpen }) => {
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/");
    };

    const navItems = [
        { name: "Overview", icon: Home, path: "/dashboard" },
        { name: "Users", icon: Users, path: "/dashboard/users" },
        { name: "Books", icon: BookOpen, path: "/dashboard/books" },
        { name: "Lending", icon: ArrowLeftRight, path: "/dashboard/lending" },
        { name: "Returning", icon: CheckSquare, path: "/dashboard/returning" },
        { name: "Membership", icon: Crown, path: "/dashboard/membership" },
    ];

    const SidebarContent = () => (
        <>
            <div className="flex items-center justify-center h-20 border-b border-slate-800">
                <div className="flex items-center gap-3">
                    <div className="bg-indigo-500 p-2 rounded-xl shadow-lg shadow-indigo-500/30">
                        <Library className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xl font-bold tracking-wide text-white">LMS System</span>
                </div>
            </div>

            <nav className="flex-1 overflow-y-auto py-6 px-4">
                <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-widest mb-4">Main Menu</p>
                <ul className="space-y-2">
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <li key={item.name}>
                                <Link
                                    to={item.path}
                                    onClick={() => setSidebarOpen(false)}
                                    className={`flex items-center px-4 py-3.5 rounded-xl transition-all duration-300 group ${isActive
                                            ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 font-medium"
                                            : "text-slate-400 hover:bg-slate-800 hover:text-white"
                                        }`}
                                >
                                    <item.icon className={`w-5 h-5 mr-3 transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
                                    <span>{item.name}</span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>

            <div className="p-4 border-t border-slate-800">
                <button
                    onClick={handleLogout}
                    className="flex items-center w-full px-4 py-3.5 text-sm text-red-400 rounded-xl hover:bg-red-500/10 hover:text-red-300 transition-colors group"
                >
                    <LogOut className="w-5 h-5 mr-3 transition-transform group-hover:-translate-x-1" />
                    <span className="font-medium">Sign Out</span>
                </button>
            </div>
        </>
    );

    return (
        <>
            {/* Sidebar - Desktop */}
            <aside className="hidden md:flex flex-col w-72 bg-slate-900 border-r border-slate-800 text-slate-300 relative z-20">
                <SidebarContent />
            </aside>

            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm md:hidden transition-opacity"
                    onClick={() => setSidebarOpen(false)}
                ></div>
            )}

            {/* Sidebar - Mobile */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 w-72 bg-slate-900 text-slate-300 shadow-2xl transform transition-transform duration-300 ease-in-out md:hidden ${sidebarOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <div className="absolute top-6 right-4 md:hidden">
                    <button onClick={() => setSidebarOpen(false)} className="p-2 text-slate-400 hover:text-white bg-slate-800 rounded-full">
                        <Menu className="w-5 h-5" />
                    </button>
                </div>
                <SidebarContent />
            </aside>
        </>
    );
};

const DashboardLayout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            const mainContent = document.getElementById('main-content');
            if (mainContent && mainContent.scrollTop > 10) {
                setScrolled(true);
            } else {
                setScrolled(false);
            }
        };
        const mainContent = document.getElementById('main-content');
        if (mainContent) mainContent.addEventListener('scroll', handleScroll);
        return () => {
            if (mainContent) mainContent.removeEventListener('scroll', handleScroll);
        };
    }, []);

    return (
        <div className="flex h-screen bg-slate-50 font-sans selection:bg-indigo-100 selection:text-indigo-900">
            <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
                {/* Header */}
                <header className={`sticky top-0 z-30 flex items-center justify-between h-20 px-4 md:px-8 transition-all duration-300 ${scrolled ? 'bg-white/80 backdrop-blur-md shadow-sm border-b border-gray-200/50' : 'bg-transparent border-b border-transparent'
                    }`}>
                    <div className="flex items-center w-full max-w-2xl">
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="p-2.5 mr-4 text-slate-600 bg-white shadow-sm rounded-xl md:hidden hover:bg-slate-50 transition-colors border border-slate-200"
                        >
                            <Menu className="w-5 h-5" />
                        </button>
                        <div className="relative w-full hidden sm:block group">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-4">
                                <Search className="w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                            </span>
                            <input
                                type="text"
                                className="w-full sm:w-80 md:w-96 py-2.5 pl-11 pr-4 text-sm text-slate-700 bg-white border border-slate-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400"
                                placeholder="Search anything in the LMS..."
                            />
                        </div>
                    </div>
                </header>

                {/* Dashboard Viewport */}
                <main id="main-content" className="flex-1 overflow-x-hidden overflow-y-auto p-4 md:p-8 pt-4">
                    <div className="animate-fadeIn">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
