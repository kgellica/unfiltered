import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      if (token) {
        try {
          const response = await api.get('/user');
          setUser(response.data.user);
        } catch (error) {
          console.error('Session expired or invalid token', error);
          localStorage.removeItem('token');
          sessionStorage.removeItem('token');
          setUser(null);
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  // rememberMe = true (default): token persists in localStorage across
  // browser restarts. rememberMe = false: token lives only in
  // sessionStorage, so it's gone once the tab/browser closes.
  const login = async (email, password, rememberMe = true) => {
    const response = await api.post('/login', { email, password });
    const { access_token, user: userData } = response.data;
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');
    if (rememberMe) {
      localStorage.setItem('token', access_token);
    } else {
      sessionStorage.setItem('token', access_token);
    }
    setUser(userData);
    return response.data;
  };

    // Step 1: creates an unverified account and emails an OTP. No token yet.
  const register = async (name, email, password, password_confirmation, pin) => {
    const response = await api.post('/register', {
      name,
      email,
      password,
      password_confirmation,
      pin,
    });
    return response.data;
  };

  // Step 2: confirm the OTP. Backend returns token + user on success.
  const verifyEmail = async (email, otp, rememberMe = true) => {
    const response = await api.post('/otp/verify', { email, otp });
    const { access_token, user: userData } = response.data;
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');
    if (rememberMe) {
      localStorage.setItem('token', access_token);
    } else {
      sessionStorage.setItem('token', access_token);
    }
    setUser(userData);
    return response.data;
  };

  const resendOtp = async (email) => {
    const response = await api.post('/otp/resend', { email });
    return response.data;
  };

  const logout = async () => {
    try {
      await api.post('/logout');
    } catch (error) {
      console.error('Logout error', error);
    } finally {
      localStorage.removeItem('token');
      sessionStorage.removeItem('token');
      setUser(null);
    }
  };

  const updateUser = (partial) => {
    setUser((prev) => (prev ? { ...prev, ...partial } : prev));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, verifyEmail, resendOtp, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);