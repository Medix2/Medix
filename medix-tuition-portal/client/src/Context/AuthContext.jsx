import { useState, createContext } from "react";
import axios from "axios";

const AuthContext = createContext();

// Load auth from localStorage synchronously to prevent race conditions
const getInitialAuth = () => {
    try {
        const data = localStorage.getItem("auth");
        if (data) return JSON.parse(data);
    } catch (e) { /* ignore */ }
    return { user: null, token: "" };
};

const AuthState = ({ children }) => {
    const [auth, setAuth] = useState(getInitialAuth);

    // Set default axios headers
    axios.defaults.baseURL = "http://localhost:8081";
    axios.defaults.headers.common["Authorization"] = auth?.token;

    return (
        <AuthContext.Provider value={[auth, setAuth]}>
            {children}
        </AuthContext.Provider>
    );
};

export { AuthContext, AuthState };
