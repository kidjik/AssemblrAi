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

  // Check localStorage for password auth and handle OAuth redirect tokens
  useEffect(() => {
    // Check URL params for OAuth redirect tokens first
    const urlParams = new URLSearchParams(window.location.search);
    const oauthToken = urlParams.get('token');
    const provider = urlParams.get('provider');
    const error = urlParams.get('error');

    if (error) {
      console.error('OAuth authentication error:', error);
      return;
    }

    if (oauthToken && provider) {
      // Store the token from OAuth redirect
      localStorage.setItem('authToken', oauthToken);
      setLocalToken(oauthToken);
      
      // Fetch user data with the OAuth token
      fetch('/api/auth/local-user', {
        headers: {
          'Authorization': `Bearer ${oauthToken}`
        }
      })
      .then(res => res.json())
      .then(userData => {
        localStorage.setItem('user', JSON.stringify(userData));
        setLocalUser(userData);
      })
      .catch(console.error);

      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
      return;
    }

    // Check for existing stored token and user data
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

  // Query for Replit Auth user
  const { data: replitUser, isLoading: replitLoading } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    retry: false,
    enabled: true, // Always try to get user data
  });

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

  console.log('useAuth state:', { 
    localUser: !!localUser, 
    replitUser: !!replitUser, 
    isAuthenticated, 
    isLoading,
    localToken: !!localToken
  });

  return {
    user,
    isLoading,
    isAuthenticated,
    authProvider: user?.authProvider || (replitUser ? "replit" : localUser ? "local" : null),
    token: localToken,
    logout,
  };
}