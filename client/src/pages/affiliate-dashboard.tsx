import { AffiliateDashboard } from '@/components/affiliate-dashboard';
import { useAuth } from '@/hooks/useAuth';
import { useLocation } from 'wouter';
import { Card, CardContent } from '@/components/ui/card';
import { Shield } from 'lucide-react';

export default function AffiliateDashboardPage() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-app-primary"></div>
      </div>
    );
  }

  // Redirect if not authenticated or not admin
  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto px-4 py-8">
        <Card>
          <CardContent className="p-6 text-center">
            <Shield className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Admin Access Required
            </h2>
            <p className="text-gray-600 mb-4">
              This page requires administrator privileges to access.
            </p>
            <button 
              onClick={() => setLocation('/profile')}
              className="bg-app-primary text-white px-4 py-2 rounded hover:bg-app-primary/90"
            >
              Return to Profile
            </button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <AffiliateDashboard />;
}