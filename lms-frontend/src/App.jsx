import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import DashboardLayout from './Components/DashboardLayout';
import Overview from './pages/Overview';
import Users from './pages/Users';
import Books from './pages/Books';
import Lending from './pages/Lending';
import Returning from './pages/Returning';
import Membership from './pages/Membership';

// Protected Route Component: Prevents users from seeing the dashboard if they aren't logged in
const ProtectedRoute = ({ children }) => {
    const token = localStorage.getItem('token');
    return token ? children : <Navigate to="/" />;
};

function App() {
    return (
        <Router>
            <Routes>
                {/* Public Route: Login */}
                <Route path="/" element={<Login />} />

                {/* Protected Route: Dashboard Layout */}
                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <DashboardLayout />
                        </ProtectedRoute>
                    }
                >
                    <Route index element={<Overview />} />
                    <Route path="users" element={<Users />} />
                    <Route path="books" element={<Books />} />
                    <Route path="lending" element={<Lending />} />
                    <Route path="returning" element={<Returning />} />
                    <Route path="membership" element={<Membership />} />
                </Route>

                {/* Fallback: Send any unknown URL back to Login */}
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </Router>
    );
}

export default App;