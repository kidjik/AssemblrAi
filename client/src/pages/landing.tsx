import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { QrCode, Camera, Zap, Star, Users, Play, Smartphone, Brain, Mail, ArrowRight } from "lucide-react";
import { RegisterForm } from "@/components/auth/register-form";
import { LoginForm } from "@/components/auth/login-form";
import { useLocation } from "wouter";


export default function Landing() {
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [, setLocation] = useLocation();

  const handleAuthSuccess = (data: { user: any; token: string }) => {
    // Store token in localStorage
    localStorage.setItem("authToken", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    
    // Close dialog and redirect
    setAuthDialogOpen(false);
    setLocation("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 overflow-x-hidden">
      <div className="container mx-auto px-3 py-4 max-w-sm">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl flex items-center justify-center mx-auto mb-3">
            <Play className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-3">
            IBuildIt
          </h1>
          <div className="mb-3">
            <p className="text-lg font-bold text-gray-800 leading-tight">
              <span className="text-purple-600">scan it</span>
              <span className="text-gray-400 mx-1">•</span>
              <span className="text-blue-600">buy it</span>
              <span className="text-gray-400 mx-1">•</span>
              <span className="text-green-600">build it</span>
            </p>
            <p className="text-sm text-gray-600 font-medium mt-1">
              with IBuildIt
            </p>
          </div>
          <p className="text-gray-600 text-xs">
            Your AI-powered furniture assembly companion
          </p>
        </div>

        {/* Key Features Grid */}
        <div className="grid grid-cols-2 gap-2 mb-6">
          <Card className="border-0 shadow-md bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <CardContent className="p-3 text-center">
              <QrCode className="w-6 h-6 mx-auto mb-1" />
              <h3 className="font-semibold text-xs">QR Scanner</h3>
              <p className="text-xs opacity-80">Instant lookup</p>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-md bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <CardContent className="p-3 text-center">
              <Brain className="w-6 h-6 mx-auto mb-1" />
              <h3 className="font-semibold text-xs">AI Scanner</h3>
              <p className="text-xs opacity-80">Photo ID</p>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-md bg-gradient-to-br from-green-500 to-green-600 text-white">
            <CardContent className="p-3 text-center">
              <Play className="w-6 h-6 mx-auto mb-1" />
              <h3 className="font-semibold text-xs">Video Guides</h3>
              <p className="text-xs opacity-80">Tutorials</p>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-md bg-gradient-to-br from-orange-500 to-orange-600 text-white">
            <CardContent className="p-3 text-center">
              <Users className="w-6 h-6 mx-auto mb-1" />
              <h3 className="font-semibold text-xs">Community</h3>
              <p className="text-xs opacity-80">Reviews</p>
            </CardContent>
          </Card>
        </div>

        {/* Hero Feature */}
        <Card className="mb-6 border-0 shadow-lg bg-white">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-100 to-blue-100 rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-sm">Smart Recognition</h3>
                <p className="text-xs text-gray-600">AI-powered identification</p>
              </div>
            </div>
            <p className="text-xs text-gray-700 leading-relaxed">
              Take a photo and our AI instantly identifies the brand, model, and provides videos, purchase links, and reviews.
            </p>
          </CardContent>
        </Card>

        {/* Login Section */}
        <Card className="border-0 shadow-lg bg-white">
          <CardHeader className="text-center pb-3">
            <CardTitle className="text-lg">Get Started</CardTitle>
            <CardDescription className="text-gray-600 text-sm">
              Choose your preferred access method
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Dialog open={authDialogOpen} onOpenChange={setAuthDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  onClick={() => {
                    setAuthMode("login");
                    setAuthDialogOpen(true);
                  }}
                  className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white py-2.5 shadow-lg"
                  size="sm"
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Sign In with Email
                </Button>
              </DialogTrigger>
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
              className="w-full border-blue-200 hover:bg-blue-50 text-blue-700 py-2.5 text-sm"
              size="sm"
            >
              Sign In with Replit
            </Button>
            
            <Button 
              onClick={() => {
                // For deployment, navigate to /home to trigger guest mode
                window.location.href = '/home';
              }}
              variant="ghost"
              className="w-full text-gray-600 hover:text-gray-800 py-2.5 text-sm"
              size="sm"
            >
              <ArrowRight className="w-4 h-4 mr-2" />
              Continue as Guest
            </Button>
            
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="font-medium text-gray-700 mb-1">Guest:</p>
                  <ul className="text-gray-600 space-y-0.5">
                    <li>• Browse videos</li>
                    <li>• Use scanners</li>
                    <li>• View reviews</li>
                  </ul>
                </div>
                <div>
                  <p className="font-medium text-gray-700 mb-1">Account:</p>
                  <ul className="text-gray-600 space-y-0.5">
                    <li>• Leave reviews</li>
                    <li>• Save favorites</li>
                    <li>• Track projects</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bottom Feature Highlights */}
        <div className="mt-6 text-center">
          <div className="flex items-center justify-center space-x-4 text-xs text-gray-600">
            <div className="flex items-center space-x-1">
              <Star className="w-3 h-3 text-yellow-500" />
              <span>4.8/5</span>
            </div>
            <div className="flex items-center space-x-1">
              <Users className="w-3 h-3 text-blue-500" />
              <span>1000+ Videos</span>
            </div>
            <div className="flex items-center space-x-1">
              <Zap className="w-3 h-3 text-purple-500" />
              <span>AI Powered</span>
            </div>
          </div>
        </div>
      </div>
      

    </div>
  );
}