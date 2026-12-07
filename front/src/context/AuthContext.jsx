import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as authApi from "../api/auth";
import { getMe } from "../api/users";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback((redirect = true) => {
    localStorage.removeItem("nevk_token");
    setUser(null);
    if (redirect) navigate("/login", { replace: true });
  }, [navigate]);

  const refreshUser = useCallback(async () => {
    const response = await getMe();
    setUser(response.data);
    return response.data;
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      localStorage.removeItem("nevk_token");
      setUser(null);
    };
    window.addEventListener("nevk:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("nevk:unauthorized", handleUnauthorized);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("nevk_token");
    if (!token) {
      setLoading(false);
      return;
    }
    refreshUser()
      .catch(() => {
        localStorage.removeItem("nevk_token");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, [refreshUser]);

  const signIn = useCallback(async (credentials) => {
    const response = await authApi.login(credentials);
    localStorage.setItem("nevk_token", response.data.token);
    const currentUser = await refreshUser();
    setUser(currentUser);
    return currentUser;
  }, [refreshUser]);

  const signUp = useCallback(async (details) => {
    await authApi.register(details);
    return signIn({ email: details.email, password: details.password });
  }, [signIn]);

  const value = useMemo(() => ({
    user,
    loading,
    signIn,
    signUp,
    logout,
    refreshUser,
    setUser,
  }), [user, loading, signIn, signUp, logout, refreshUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
