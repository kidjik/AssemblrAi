import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";

interface User {
  id: string;
  email: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  profileImageUrl?: string;
  role?: string;
  authProvider?: string;
  isActive: boolean;
  // Business information fields (populated for business users)
  companyName?: string;
  businessType?: string;
  industryType?: string;
  employeeCount?: string;
  phoneNumber?: string;
  addressStreet?: string;
  addressCity?: string;
  addressState?: string;
  addressZipCode?: string;
  addressCountry?: string;
}

export function useAuth() {
  const [localUser, setLocalUser] = useState<User | null>(null);
  const [localToken, setLocalToken] = useState<string | null>(null);
  const queryClient = useQueryClient();

  // Check localStorage for password auth
  useEffect(() => {
    const token = localStorage.getItem("authToken");
    const userData = localStorage.getItem("user");
    
    if (token && userData) {
      try {
        const user = JSON.parse(userData);
        setLocalUser(user);
        setLocalToken(token);
      } catch (error) {
        console.error("Error parsing stored user data:", error);
        localStorage.removeItem("authToken");
        localStorage.removeItem("user");
      }
    }
  }, []);

  // Query for user authentication - with automatic token refresh
  const { data: replitUser, isLoading: replitLoading } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    retry: false,
    enabled: !localUser, // Only query if no local user found
    staleTime: 30 * 60 * 1000, // 30 minutes
    refetchOnWindowFocus: true, // Refresh when window gains focus
    refetchInterval: 5 * 60 * 1000, // Check every 5 minutes
    queryFn: async () => {
      const headers: Record<string, string> = {};
      const token = localStorage.getItem("authToken");
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
      
      const res = await fetch("/api/auth/user", {
        headers,
        credentials: "include",
      });

      if (res.status === 401) {
        // Token expired or invalid, clear local storage
        localStorage.removeItem("authToken");
        localStorage.removeItem("user");
        setLocalUser(null);
        setLocalToken(null);
        return null;
      }

      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      
      const userData = await res.json();
      
      // If we have a valid response and local storage, update local storage
      if (userData && token) {
        localStorage.setItem("user", JSON.stringify(userData));
        setLocalUser(userData);
      }
      
      return userData;
    },
  });

  const login = (userData: User, token: string) => {
    localStorage.setItem("authToken", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setLocalUser(userData);
    setLocalToken(token);
    queryClient.clear();
  };

  const logout = () => {
    // Clear local storage
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    setLocalUser(null);
    setLocalToken(null);
    
    // Clear query cache
    queryClient.clear();
    
    // If was using Replit auth, redirect to logout
    if (replitUser && !localUser) {
      window.location.href = "/api/logout";
    }
  };

  const user = localUser || replitUser;
  const isLoading = !localUser && replitLoading;
  const isAuthenticated = !!user;

  // Only log authentication state changes, not on every render
  useEffect(() => {
    if (user?.email) {
      console.log('Authentication successful:', user.email);
    }
  }, [user?.id]);

  return {
    user,
    isLoading,
    isAuthenticated,
    authProvider: user?.authProvider || (replitUser ? "replit" : localUser ? "local" : null),
    token: localToken,
    login,
    logout,
  };
}