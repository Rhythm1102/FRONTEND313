
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';

function PostHeader() {
    const { user, logout } = useAuth();

    const handleLogout = async () => {
        try {
            await logout();
            alert('Logged out successfully!');
        } catch (error) {
            alert('Logout failed: ' + error.message);
        }
    };

    return (
        <nav className="post-header">

            <Link to="/" className="post-logo">
                DEV@Deakin
            </Link>

            <input
                type="search"
                placeholder="Search..."
                className="post-search"
            />

            <Link to="/post">Post</Link>

            <Link to="/browse">Browse Posts</Link>

            <Link to="/pricing">Pricing</Link>

            {user ? (
                <>
                    <span>
                        Hi, {user.name || user.email}
                    </span>

                    <button type="button" onClick={handleLogout}>
                        Logout
                    </button>
                </>
            ) : (
                <>
                    <Link to="/login">Login</Link>
                    <Link to="/signup">Sign Up</Link>
                </>
            )}

        </nav>
    );
}

export default PostHeader;
