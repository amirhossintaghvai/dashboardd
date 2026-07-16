import type { ReactNode } from "react";
import React, { createContext, useContext, useState, useEffect } from "react";
import apiClient from "../api/apiClient";

// [FIX] Added 'role' to the interface
interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  username: string;
  avatarUrl: string;
  companyName?: string;
  subscriptionType?: string;
  subscriptionStatus: 'active' | 'inactive';
  personType: 'real' | 'legal';
  role: 'user' | 'admin'; // <--- این خط حیاتیه
}

interface UserContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
  setUser: React.Dispatch<React.SetStateAction<User | null>>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchUser = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get("/setting/user-info");
      setUser(response.data);
    } catch (err: any) {
      if (err.response && err.response.status === 401) {
        // کاربر لاگین نیست یا توکن منقضی شده
        localStorage.removeItem("authToken");
        setUser(null);
      } else {
        setError("Failed to fetch user.");
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (localStorage.getItem("authToken")) {
      fetchUser();
    } else {
      setLoading(false);
    }
  }, []);

  const refetch = () => {
    fetchUser();
  };

  const value = { user, loading, error, refetch, setUser };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};