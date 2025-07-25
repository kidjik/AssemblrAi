import { ArrowLeft, User, Settings, HelpCircle, LogOut, Mail, MessageCircle } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";

export default function Profile() {
  const { user, logout, isAuthenticated } = useAuth();
  const [showSettings, setShowSettings] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
      // Fallback: force redirect to home
      window.location.href = '/';
    }
  };

  if (!isAuthenticated) {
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

        {/* Guest Sign-In Prompt */}
        <div className="max-w-md mx-auto px-4 py-8">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-10 h-10 text-gray-400" />
              </div>
              <h2 className="text-xl font-semibold text-app-dark mb-2">
                Sign In Required
              </h2>
              <p className="text-app-medium mb-6">
                Sign in to save your reviews, track your projects, and access personalized features
              </p>
              <div className="space-y-3">
                <Button 
                  onClick={() => window.location.href = "/api/login"}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  size="lg"
                >
                  Sign In with Replit
                </Button>
                
                <Button 
                  onClick={() => window.location.href = "/api/auth/google"}
                  className="w-full bg-red-600 hover:bg-red-700 text-white"
                  size="lg"
                >
                  Sign In with Google
                </Button>
              </div>
              
              <p className="text-xs text-gray-500 mt-4">
                Browse as guest • Sign in to unlock all features
              </p>
            </CardContent>
          </Card>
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
              {user?.profileImageUrl ? (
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
              {user?.firstName || user?.email || 'User'}
            </h2>
            <p className="text-app-medium">{user?.email}</p>
            {user?.role && (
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
                onClick={() => setShowSettings(true)}
                className="w-full p-4 flex items-center space-x-3 hover:bg-gray-50 transition-colors"
              >
                <Settings className="w-5 h-5 text-app-medium" />
                <span className="text-app-dark font-medium">Settings</span>
              </button>
              <button 
                onClick={() => setShowHelp(true)}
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

      {/* Settings Modal */}
      {showSettings && (
        <Dialog open={true} onOpenChange={() => setShowSettings(false)}>
          <DialogContent className="max-w-md mx-auto">
            <DialogHeader>
              <DialogTitle className="text-app-dark">Settings</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="text-center py-8">
                <Settings className="w-16 h-16 text-app-medium mx-auto mb-4" />
                <h3 className="text-lg font-medium text-app-dark mb-2">Settings Coming Soon</h3>
                <p className="text-app-medium text-sm">
                  We're working on user preferences, notifications, and customization options. 
                  Check back in future updates!
                </p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Help & Support Modal */}
      {showHelp && (
        <Dialog open={true} onOpenChange={() => setShowHelp(false)}>
          <DialogContent className="max-w-md mx-auto">
            <DialogHeader>
              <DialogTitle className="text-app-dark">Help & Support</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-start space-x-3 p-3 bg-app-light rounded-lg">
                  <Mail className="w-5 h-5 text-app-primary mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-medium text-app-dark text-sm">Email Support</h4>
                    <p className="text-app-medium text-sm">support@furnitureassemblyguide.com</p>
                    <p className="text-xs text-app-medium mt-1">Response within 24 hours</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3 p-3 bg-app-light rounded-lg">
                  <MessageCircle className="w-5 h-5 text-app-primary mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-medium text-app-dark text-sm">Live Chat</h4>
                    <p className="text-app-medium text-sm">Available Mon-Fri, 9AM-5PM EST</p>
                    <p className="text-xs text-app-medium mt-1">For technical assistance</p>
                  </div>
                </div>

                <div className="pt-2">
                  <h4 className="font-medium text-app-dark text-sm mb-2">Common Questions</h4>
                  <ul className="text-sm text-app-medium space-y-1">
                    <li>• How to upload assembly videos</li>
                    <li>• Troubleshooting video playback</li>
                    <li>• Managing product reviews</li>
                    <li>• Partnership applications</li>
                  </ul>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
