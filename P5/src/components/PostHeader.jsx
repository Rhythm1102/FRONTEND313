import { Link } from 'react-router-dom';

function PostHeader() {
    return (
        <nav className="post-header">

            <div className="post-logo">
                DEV@Deakin
            </div>

            <input
                type="search"
                placeholder="Search..."
                className="post-search"
            />

            <Link to="/post">Post</Link>

            <Link to="/login">Login</Link>

        </nav>
    );
}



export default PostHeader;