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

  // Query for Replit Auth user - only if no local user
  const { data: replitUser, isLoading: replitLoading } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    retry: false,
    enabled: !localUser, // Only query if no local user found
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    refetchInterval: false,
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
        return null; // Return null for unauthorized instead of throwing
      }

      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      
      return await res.json();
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