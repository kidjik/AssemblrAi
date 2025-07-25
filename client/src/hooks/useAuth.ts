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
  
  // We're loading if the query is loading AND we don't have an error yet
  // If we have a 401 error, that means user is not authenticated (guest mode)
  const isAuthLoading = isLoading && !error;

  return {
    user,
    isLoading: isAuthLoading,
    isAuthenticated,
    logout,
  };
}