import React, { createContext, useState, useEffect, ReactNode } from "react";
import { AxiosError } from "axios";
import apiClient from "../utils/axios";
import { User, AuthResponse } from "../types";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; message?: string }>;
  signup: (
    name: string,
    age: number,
    email: string,
    password: string,
    role?: string
  ) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("token")
  );

  // Fetch user on mount if token exists
  useEffect(() => {
    if (token) {
      fetchUser();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUser = async (): Promise<void> => {
    try {
      const response = await apiClient.get<{
        data: { user: User };
        message?: string;
      }>("/auth/me");
      setUser(response.data.data.user);
    } catch (error) {
      console.error("Error fetching user:", error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; message?: string }> => {
    try {
      const response = await apiClient.post<{
        data: AuthResponse;
        message?: string;
      }>("/auth/login", {
        email,
        password,
      });
      console.log("response", response);
      const { token: newToken, user: userData } = response.data.data;
      localStorage.setItem("token", newToken);
      setToken(newToken);
      setUser(userData);
      return { success: true };
    } catch (error) {
      console.error("Error during login:", error);
      const axiosError = error as AxiosError<{ message: string }>;
      return {
        success: false,
        message: axiosError.response?.data?.message || "Login failed",
      };
    }
  };

  const signup = async (
    name: string,
    age: number,
    email: string,
    password: string,
    role?: string
  ): Promise<{ success: boolean; message?: string }> => {
    try {
      const response = await apiClient.post<{
        data: AuthResponse;
        message?: string;
      }>("/auth/signup", {
        name,
        age,
        email,
        password,
        role,
      });
      const { token: newToken, user: userData } = response.data.data;
      localStorage.setItem("token", newToken);
      setToken(newToken);
      setUser(userData);
      return { success: true };
    } catch (error) {
      const axiosError = error as AxiosError<{ message: string }>;
      return {
        success: false,
        message: axiosError.response?.data?.message || "Signup failed",
      };
    }
  };

  const logout = (): void => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
