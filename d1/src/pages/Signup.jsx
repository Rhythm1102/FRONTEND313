import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Signup() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleSignup = async (e) => {
        e.preventDefault();

        try {

            // Send registration details to backend
            const response = await fetch('http://localhost:5000/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: name.trim(),
                    email: email.trim(),
                    password: password
                })
            });

            // Convert backend response into JavaScript object
            const data = await response.json();

            // Check registration result
            if (!response.ok) {
                throw new Error(data.message || 'Registration failed.');
            }

            alert(data.message);

            // Navigate to login page
            navigate('/login');

        } catch (error) {

            alert(error.message);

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

            <button type="submit">Sign Up</button>

            <p>
                Already have an account? <Link to="/login">Login</Link>
            </p>
        </form>
    );
}

export default Signup;