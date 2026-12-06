import { useEffect, useState } from "react";

import api from "../api/axios";
import AuthContext from "./AuthContext";

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Restore existing session.
    useEffect(() => {

        const restoreSession = async () => {

            const token = localStorage.getItem("access_token");

            if (!token) {
                setLoading(false);
                return;
            }

            try {

                const response = await api.get("/auth/me");

                setUser(response.data.user);

            } catch {

                localStorage.removeItem("access_token");
                setUser(null);

            } finally {

                setLoading(false);

            }
        };

        restoreSession();

    }, []);

    // Login.
    const login = async (username, password) => {

        const response = await api.post("/auth/login", {
            username,
            password
        });

        const { access_token, user } = response.data;

        localStorage.setItem("access_token", access_token);

        setUser(user);

        return response.data;
    };

    // Register.
    const register = async (userData) => {

        const response = await api.post("/auth/register", userData);

        return response.data;
    };

    // Logout.
    const logout = () => {

        localStorage.removeItem("access_token");

        setUser(null);
    };

    const value = {
        user,
        loading,
        isAuthenticated: Boolean(user),
        role: user?.role || null,
        login,
        register,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};