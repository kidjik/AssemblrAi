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
  
  const { data: user, isLoading } = useQuery<User>({
    queryKey: ["/api/auth/user"],
    retry: false,
    refetchInterval: false,
    refetchOnWindowFocus: false,
    refetchOnMount: false, // Disable automatic mounting to prevent loops
    staleTime: Infinity, // Never automatically refetch
    enabled: false, // Disable automatic execution
  });

  const logout = async () => {
    try {
      // Clear the user data from cache first
      queryClient.setQueryData(["/api/auth/user"], null);
      
      // Clear all queries to reset app state
      queryClient.clear();
      
      // Add a small delay to ensure state is cleared
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // For guest mode or if already logged out, just redirect to home
      if (!user) {
        window.location.href = '/';
        return;
      }
      
      // Redirect to logout endpoint (GET request)
      window.location.href = '/api/logout';
    } catch (error) {
      console.error('Logout error:', error);
      // Fallback: force redirect to home page
      window.location.href = '/';
    }
  };

  // Force guest mode for now to stop the auth loop
  return {
    user: null,
    isLoading: false,
    isAuthenticated: false,
    logout,
  };
}