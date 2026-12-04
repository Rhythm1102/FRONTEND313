
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

function Login() {

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const navigate = useNavigate();

    // Get setUser function from AuthContext
    const { setUser } = useAuth();

    const handleLogin = async (e) => {

        e.preventDefault();

        try {

            // Send login details to backend
            const response = await fetch('http://localhost:5000/login', {
                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    email: email.trim(),
                    password: password
                })
            });

            const data = await response.json();

            // Check whether login was successful
            if (!response.ok) {
                throw new Error(data.message || 'Login failed.');
            }

            // Save JWT token in localStorage
            localStorage.setItem('token', data.token);

            // Save user information in localStorage
            localStorage.setItem('user', JSON.stringify(data.user));

            // Update user state in AuthContext
            setUser(data.user);

            alert('Login successful!');

            // Navigate to homepage
            navigate('/');

        } catch (error) {

            alert(error.message);

        }
    };

    return (
        <form className="auth-container" onSubmit={handleLogin}>

            <h2>Login</h2>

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

            <button type="submit">
                Login
            </button>

            <p>
                Don't have an account? <Link to="/signup">Sign Up</Link>
            </p>

        </form>
    );
}

export default Login;
