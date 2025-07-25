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
  
  // Simple guest-mode approach - don't automatically fetch auth
  const logout = async () => {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
      queryClient.clear();
      window.location.href = '/';
    } catch (error) {
      console.error('Logout error:', error);
      window.location.href = '/';
    }
  };

  // For now, return guest mode to stop auth loops
  // Authentication will work via SimpleLogin modal when needed
  return {
    user: null,
    isLoading: false,
    isAuthenticated: false,
    logout,
  };
}