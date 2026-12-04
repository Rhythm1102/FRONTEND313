import { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

// Make backend user data compatible with existing components
function formatUser(user) {
    if (!user) return null;

    return {
        ...user,
        uid: user.id,
        displayName: user.name
    };
}

export function AuthProvider({ children }) {

    const [user, setUserState] = useState(() => {
        const savedUser = localStorage.getItem('user');

        return savedUser
            ? formatUser(JSON.parse(savedUser))
            : null;
    });

    // Update user information
    const setUser = (newUser) => {

        const formattedUser = formatUser(newUser);

        setUserState(formattedUser);

        if (formattedUser) {
            localStorage.setItem('user', JSON.stringify(formattedUser));
        }

    };

    // Logout function
    const logout = () => {

        localStorage.removeItem('token');

        localStorage.removeItem('user');

        setUserState(null);

    };

    return (
        <AuthContext.Provider value={{ user, setUser, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}