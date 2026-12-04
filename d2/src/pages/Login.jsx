import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const { setUser } = useAuth();

    const handleLogin = async (e) => {
        e.preventDefault();

        if (loading) return;

        try {
            setLoading(true);

            // Send login details to backend
            const response = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Login failed.');
            }

            // Save JWT token
            localStorage.setItem('token', data.token);

            // Update logged-in user in React
            setUser(data.user);

            alert('Login successful!');

            navigate('/');

        } catch (error) {
            console.error('Login error:', error);
            alert(error.message);

        } finally {
            setLoading(false);
        }
    };

    return (
        <form className="auth-container" onSubmit={handleLogin}>
            <h2>Login</h2>

            <p>
                Don't have an account? <Link to="/signup">Sign up</Link>
            </p>

            <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
            />

            <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
            />

            <button type="submit" disabled={loading}>
                {loading ? 'Logging in...' : 'Login'}
            </button>
        </form>
    );
}

export default Login;