import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";
import { API_ENDPOINTS } from "../utils/constants";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if user is authenticated on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get(API_ENDPOINTS.AUTH.ME);
        setUser(response.data?.data?.user);
      } catch (error) {
        localStorage.removeItem("token");
        setUser(null);
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Register API
  const register = async (name, email, password) => {
    try {
      setError(null);
      setLoading(true);

      const response = await api.post(API_ENDPOINTS.AUTH.REGISTER, {
        name,
        email,
        password,
      });

      const { user, token } = response.data.data;

      // Save token
      localStorage.setItem("token", token);

      // Update user state
      setUser(user);

      return {
        success: true,
        user,
      };
    } catch (error) {
      const errorMessage =
        error.response?.data?.error || "Registration failed";

      setError(errorMessage);

      return {
        success: false,
        error: errorMessage,
      };
    } finally {
      setLoading(false);
    }
  };

  // Login API
  const login = async (email, password) => {
    try {
      setError(null);
      setLoading(true);

      const response = await api.post(API_ENDPOINTS.AUTH.LOGIN, {
        email,
        password,
      });

      const { user, token } = response.data.data;

      // Save token
      localStorage.setItem("token", token);

      // Update user state
      setUser(user);

      return {
        success: true,
        user,
      };
    } catch (error) {
      const errorMessage = error.response?.data?.error || "Login failed";

      setError(errorMessage);

      return {
        success: false,
        error: errorMessage,
      };
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setError(null);
  };

  const value = {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    register,
    login,
    logout,
    setError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};

export default AuthContext;