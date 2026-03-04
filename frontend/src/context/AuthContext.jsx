import { createContext, useState, useEffect, useContext } from 'react';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        const storedToken = localStorage.getItem('token');
        if (storedUser && storedToken) {
            setUser(JSON.parse(storedUser));
            setToken(storedToken);
        }
        setLoading(false);
    }, []);

    /** Authenticated fetch — automatically adds JWT header */
    const authFetch = (url, options = {}) => {
        const t = token || localStorage.getItem('token');
        return fetch(url, {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...(t ? { Authorization: `Bearer ${t}` } : {}),
                ...(options.headers || {}),
            },
        });
    };

    const login = async (email, password) => {
        let response;
        try {
            response = await fetch('http://localhost:7090/api/students/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });
        } catch {
            throw new Error('Cannot connect to server. Make sure the backend is running.');
        }

        if (!response.ok) {
            let msg = 'Invalid email or password.';
            try {
                const body = await response.json();
                if (body?.error) msg = body.error;
            } catch { /* ignore */ }
            throw new Error(`${response.status}: ${msg}`);
        }

        const data = await response.json();
        setUser(data.student);
        setToken(data.token);
        localStorage.setItem('user', JSON.stringify(data.student));
        localStorage.setItem('token', data.token);
        return data;
    };

    const register = async (studentData) => {
        let response;
        try {
            response = await fetch('http://localhost:7090/api/students/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(studentData),
            });
        } catch {
            throw new Error('Cannot connect to server. Make sure the backend is running.');
        }

        if (!response.ok) {
            let msg = 'Registration failed. Please try again.';
            try {
                const body = await response.json();
                if (body?.error) msg = body.error;
            } catch { /* ignore */ }
            throw new Error(`${response.status}: ${msg}`);
        }

        return await response.json();
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem('user');
        localStorage.removeItem('token');
    };

    return (
        <AuthContext.Provider value={{ user, token, authFetch, login, register, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
