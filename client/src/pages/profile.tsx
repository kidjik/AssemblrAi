import { ArrowLeft, User, Settings, HelpCircle, LogOut, Mail, MessageCircle, ArrowRight, BarChart3, Crown, Building2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { RegisterForm } from "@/components/auth/register-form";
import { LoginForm } from "@/components/auth/login-form";

import { useState } from "react";

export default function Profile() {
  const { user, isLoading } = useAuth();
  const [showSettings, setShowSettings] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [, setLocation] = useLocation();

  const isAuthenticated = !!user;

  const handleAuthSuccess = (data: { user: any; token: string }) => {
    // Store token in localStorage
    localStorage.setItem("authToken", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    
    // Close dialog and redirect
    setAuthDialogOpen(false);
    setLocation("/");
  };

  const handleLogout = () => {
    // Clear local storage for password auth
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    
    // If using Replit auth, redirect to logout
    if (user?.authProvider === "replit" || !user?.authProvider) {
      window.location.href = '/api/logout';
    } else {
      // For local auth, just reload the page
      window.location.reload();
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
                <Dialog open={authDialogOpen} onOpenChange={setAuthDialogOpen}>
                  <Button 
                    onClick={() => {
                      setAuthMode("login");
                      setAuthDialogOpen(true);
                    }}
                    className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
                    size="lg"
                  >
                    <Mail className="w-4 h-4 mr-2" />
                    Sign In with Email
                  </Button>
                  <DialogContent className="sm:max-w-md">
                    {authMode === "login" ? (
                      <LoginForm 
                        onSuccess={handleAuthSuccess}
                        onSwitchToRegister={() => setAuthMode("register")}
                      />
                    ) : (
                      <RegisterForm 
                        onSuccess={handleAuthSuccess}
                        onSwitchToLogin={() => setAuthMode("login")}
                      />
                    )}
                  </DialogContent>
                </Dialog>
                
                <Button 
                  onClick={() => window.location.href = "/api/login"}
                  variant="outline"
                  className="w-full border-blue-200 hover:bg-blue-50 text-blue-700"
                  size="lg"
                >
                  Sign In with Replit
                </Button>
                

                
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-gray-200" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-white px-2 text-gray-500">or</span>
                  </div>
                </div>
                
                <Button 
                  onClick={() => {
                    // For deployment, navigate to /home to trigger guest mode
                    window.location.href = '/home';
                  }}
                  variant="ghost"
                  className="w-full text-gray-600 hover:text-gray-800"
                  size="lg"
                >
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Continue as Guest
                </Button>
              </div>
              
              <p className="text-xs text-gray-500 mt-4">
                Create account • Browse as guest • Access all features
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
              {/* Super Admin Portal */}
              {user?.role === 'super-admin' && (
                <Link href="/super-admin">
                  <button className="w-full p-4 flex items-center space-x-3 hover:bg-purple-50 transition-colors">
                    <Crown className="w-5 h-5 text-purple-600" />
                    <span className="text-purple-600 font-medium">Super Admin Portal</span>
                  </button>
                </Link>
              )}
              
              {/* Admin Analytics (for admin and super-admin) */}
              {(user?.role === 'admin' || user?.role === 'super-admin') && (
                <Link href="/admin/scan-analytics">
                  <button className="w-full p-4 flex items-center space-x-3 hover:bg-gray-50 transition-colors">
                    <BarChart3 className="w-5 h-5 text-app-medium" />
                    <span className="text-app-dark font-medium">AI Scan Analytics</span>
                  </button>
                </Link>
              )}
              
              {/* Manufacturer Portal */}
              {(user?.role === 'manufacturer' || user?.role === 'admin' || user?.role === 'super-admin') && (
                <Link href="/manufacturer">
                  <button className="w-full p-4 flex items-center space-x-3 hover:bg-blue-50 transition-colors">
                    <Building2 className="w-5 h-5 text-blue-600" />
                    <span className="text-blue-600 font-medium">Manufacturer Portal</span>
                  </button>
                </Link>
              )}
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
        <div className="text-center mt-8 text-sm">
          <p className="text-app-medium">IBuildIt v1.0.0</p>
          <div className="mt-2">
            <p className="font-medium text-gray-700">
              <span className="text-purple-600">scan</span>
              <span className="text-gray-400 mx-1">•</span>
              <span className="text-blue-600">buy</span>
              <span className="text-gray-400 mx-1">•</span>
              <span className="text-green-600">build</span>
            </p>
          </div>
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
                    <p className="text-app-medium text-sm">hello@assemblrai.ca</p>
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
