import { useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  profileImageUrl?: string;
  role?: string;
  isActive: boolean;
}

export function useAuth() {
  const queryClient = useQueryClient();
  
  const { data: user, isLoading, error } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  const logout = async () => {
    try {
      // Clear the user data from cache first
      queryClient.setQueryData(["/api/auth/user"], null);
      // Redirect to logout endpoint (GET request)
      window.location.href = '/api/logout';
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  };

  // User is authenticated if we have user data
  const isAuthenticated = !!user;
  
  // We're loading only if the query is actively loading and we haven't gotten any response yet
  // Once we get any response (user data OR 401 error), we're done loading
  const isAuthLoading = isLoading && !user && !error;

  return {
    user,
    isLoading: isAuthLoading,
    isAuthenticated,
    logout,
  };
}