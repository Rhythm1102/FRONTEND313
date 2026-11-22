import { Link } from 'react-router-dom';
function Header() {
    return (
        <nav>
            <a href="#about">About</a>
            <a href="#work">Work</a>
            <a href="#">Contact</a>
            <Link to="/login">Login</Link>
        </nav>
    );
}

export default Header;