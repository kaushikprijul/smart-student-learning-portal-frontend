import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);

    const logout = () => {
        localStorage.removeItem("accessToken");
        setUser(null);
        setIsAuthenticated(false);
    };

    const fetchCurrentUser = async () => {
        try {
            const response = await api.get("/accounts/profile/");

            setUser(response.data);
            setIsAuthenticated(true);

            return response.data;
        } catch (error) {
            logout();
            throw error;
        }
    };

    useEffect(() => {
        const validateSession = async () => {
            const token = localStorage.getItem("accessToken");

            if (!token) {
                setLoading(false);
                return;
            }

            try {
                await fetchCurrentUser();
            } catch (error) {
                console.error("Session validation failed.");
            } finally {
                setLoading(false);
            }
        };

        validateSession();
    }, []);

    const login = async (username, password) => {
        setLoading(true);

        try {
            const response = await api.post("/accounts/login/", {
                username,
                password,
            });

            const token = response.data.token;

            if (!token) {
                throw new Error("Authentication token was not returned.");
            }

            localStorage.setItem("accessToken", token);

            await fetchCurrentUser();

            return response.data;

        } finally {
            setLoading(false);
        }
    };

    // Register a new student account
    const register = async (registrationData) => {
        const response = await api.post(
            "/accounts/register/",
            registrationData
        );

        return response.data;
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                setUser,
                isAuthenticated,
                loading,
                login,
                register,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);