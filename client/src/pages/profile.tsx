import { ArrowLeft, User, Settings, HelpCircle, LogOut } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

import { useAuth } from "@/hooks/useAuth";

export default function Profile() {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (!user) {
    return (
      <div className="pb-nav">
        <div className="max-w-md mx-auto px-4 py-6 text-center">
          <p className="text-app-medium">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-nav">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-xl font-bold text-app-dark">Profile</h1>
          <div></div>
        </div>
      </header>

      {/* Profile Content */}
      <div className="max-w-md mx-auto px-4 py-6">
        {/* Profile Info */}
        <Card className="mb-6">
          <CardContent className="p-6 text-center">
            <div className="w-20 h-20 bg-app-primary rounded-full flex items-center justify-center mx-auto mb-4">
              {user.profileImageUrl ? (
                <img 
                  src={user.profileImageUrl} 
                  alt="Profile" 
                  className="w-20 h-20 rounded-full object-cover"
                />
              ) : (
                <User className="w-10 h-10 text-white" />
              )}
            </div>
            <h2 className="text-xl font-semibold text-app-dark mb-1">
              {user.firstName || user.email || 'User'}
            </h2>
            <p className="text-app-medium">{user.email}</p>
            {user.role && (
              <span className="inline-block px-2 py-1 rounded-full text-xs bg-app-primary text-white mt-2">
                {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
              </span>
            )}
          </CardContent>
        </Card>

        {/* Menu Items */}
        <Card>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-100">
              <button 
                onClick={() => alert('Settings feature coming soon!')}
                className="w-full p-4 flex items-center space-x-3 hover:bg-gray-50 transition-colors"
              >
                <Settings className="w-5 h-5 text-app-medium" />
                <span className="text-app-dark font-medium">Settings</span>
              </button>
              <button 
                onClick={() => alert('Need help? Contact support at support@furnitureassemblyguide.com')}
                className="w-full p-4 flex items-center space-x-3 hover:bg-gray-50 transition-colors"
              >
                <HelpCircle className="w-5 h-5 text-app-medium" />
                <span className="text-app-dark font-medium">Help & Support</span>
              </button>
              <Separator />
              <button 
                onClick={handleLogout}
                className="w-full p-4 flex items-center space-x-3 hover:bg-red-50 transition-colors text-red-600"
              >
                <LogOut className="w-5 h-5" />
                <span className="font-medium">Sign Out</span>
              </button>
            </div>
          </CardContent>
        </Card>

        {/* App Info */}
        <div className="text-center mt-8 text-app-medium text-sm">
          <p>Furniture Assembly Guide v1.0.0</p>
          <p className="mt-1">HOME FURNITURE BUILDING MADE EASY</p>
        </div>
      </div>
    </div>
  );
}
