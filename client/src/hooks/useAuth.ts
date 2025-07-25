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
  
  const { data: user, isLoading, error, isError } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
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
  
  // We're done loading if we have user data, an error, or the query has finished
  const isAuthLoading = isLoading && !user && !isError;

  console.log('Auth state:', { isLoading, isAuthLoading, user: !!user, isError, error });

  return {
    user,
    isLoading: isAuthLoading,
    isAuthenticated,
    logout,
  };
}