import { useState } from 'react';
import api from '../api/axios'; // This is the file you created manually!

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const response = await api.post('/login', { email, password });
            
            // Save the token so you stay logged in
            localStorage.setItem('token', response.data.access_token);
            alert("Login Successful!");
            window.location.href = "/dashboard"; 
        } catch (error) {
            alert("Login Failed: Check your email/password");
        }
    };

    return (
        <div style={{ maxWidth: '400px', margin: '100px auto', padding: '20px', border: '1px solid #ccc' }}>
            <h2>LMS Login</h2>
            <form onSubmit={handleLogin}>
                <input 
                    type="email" 
                    placeholder="Email" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    style={{ width: '100%', marginBottom: '10px' }}
                />
                <input 
                    type="password" 
                    placeholder="Password" 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    style={{ width: '100%', marginBottom: '10px' }}
                />
                <button type="submit" style={{ width: '100%' }}>Login</button>
            </form>
        </div>
    );
}

export default Login;