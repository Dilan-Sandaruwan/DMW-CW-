import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';

// A simple Dashboard component (you can move this to its own file later)
const Dashboard = () => {
    const handleLogout = () => {
        localStorage.removeItem('token');
        window.location.href = "/";
    };

    return (
        <div style={{ padding: '20px' }}>
            <h1>Welcome to LMS Dashboard</h1>
            <p>You are successfully logged in.</p>
            <button onClick={handleLogout} style={{ backgroundColor: 'red', color: 'white' }}>
                Logout
            </button>
        </div>
    );
};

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

                {/* Protected Route: Dashboard */}
                <Route 
                    path="/dashboard" 
                    element={
                        <ProtectedRoute>
                            <Dashboard />
                        </ProtectedRoute>
                    } 
                />

                {/* Fallback: Send any unknown URL back to Login */}
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </Router>
    );
}

export default App;