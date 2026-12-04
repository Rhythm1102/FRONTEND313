import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function Signup() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleSignup = async (e) => {
        e.preventDefault();

        if (loading) return;

        try {
            setLoading(true);

            const response = await fetch(`${API_URL}/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: name.trim(),
                    email: email.trim(),
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Registration failed.');
            }

            alert('Account created successfully!');
            navigate('/login');

        } catch (error) {
            console.error('Signup error:', error);
            alert(error.message);

        } finally {
            setLoading(false);
        }
    };

    return (
        <form className="auth-container" onSubmit={handleSignup}>
            <h2>Create Account</h2>

            <input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
            />

            <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
            />

            <input
                type="password"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
            />

            <button type="submit" disabled={loading}>
                {loading ? 'Creating Account...' : 'Sign Up'}
            </button>

            <p>
                Already have an account? <Link to="/login">Login</Link>
            </p>
        </form>
    );
}

export default Signup;