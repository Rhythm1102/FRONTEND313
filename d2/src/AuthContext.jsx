
import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext();

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Check whether a user is already logged in
    useEffect(() => {
        const checkLogin = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                setUser(null);
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(`${API_URL}/profile`, {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if (response.ok && data.success) {
                    setUser(data.user);
                } else {
                    // Remove invalid or expired token
                    if (response.status === 401 || response.status === 403) {
                        localStorage.removeItem("token");
                    }

                    setUser(null);
                }

            } catch (error) {
                console.error("Authentication error:", error);
                setUser(null);

            } finally {
                setLoading(false);
            }
        };

        checkLogin();
    }, []);

    // Logout user
    const logout = () => {
        localStorage.removeItem("token");
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, setUser, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
