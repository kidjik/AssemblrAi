import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LogIn, Building2 } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

type LoginMode = 'simple' | 'email-password' | 'forgot-password';

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const [loginMode, setLoginMode] = useState<LoginMode>('simple');
  
  console.log("Login page - current mode:", loginMode);
  const { isAuthenticated } = useAuth();

  // If already authenticated, redirect to home
  if (isAuthenticated) {
    setLocation("/");
    return null;
  }

  const handleReplitLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8 max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Building2 className="w-6 h-6 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              AssemblrAI
            </h1>
          </div>
          <div className="text-center">
            <p className="text-lg font-bold text-gray-800 leading-tight">
              <span className="text-purple-600">Scan</span>
              <span className="text-gray-400 mx-2">.</span>
              <span className="text-blue-600">Shop</span>
              <span className="text-gray-400 mx-2">.</span>
              <span className="text-green-600">Build</span>
              <span className="text-gray-400 mx-2">.</span>
            </p>
            <p className="text-sm text-gray-600 font-medium mt-1">
              with AssemblrAI
            </p>
          </div>
        </div>

        {/* Dynamic Login Content */}
        {loginMode === 'simple' && (
          <Card className="mb-6">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <LogIn className="w-5 h-5" />
                Welcome Back
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center text-gray-600 dark:text-gray-300 text-sm">
                Sign in to access assembly videos, leave reviews, and manage your furniture projects
              </div>
              
              <Button 
                onClick={handleReplitLogin}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3"
                size="lg"
              >
                <LogIn className="w-4 h-4 mr-2" />
                Sign In with Replit
              </Button>
              
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">or</span>
                </div>
              </div>

              <Button 
                onClick={() => setLoginMode('email-password')}
                variant="outline"
                className="w-full py-3"
                size="lg"
              >
                Sign In with Email
              </Button>
              
              <Button 
                onClick={() => setLocation("/")}
                variant="ghost"
                className="w-full py-2"
                size="sm"
              >
                Continue as Guest
              </Button>
              
              <p className="text-xs text-gray-500 text-center">
                Guest mode: Browse and scan • Sign in to leave reviews
              </p>
            </CardContent>
          </Card>
        )}

        {loginMode === 'email-password' && (
          <div className="mb-6">
            <LoginForm
              onForgotPassword={() => {
                console.log("Setting login mode to forgot-password");
                setLoginMode('forgot-password');
              }}
              onSwitchToRegister={() => setLoginMode('simple')}
            />
          </div>
        )}

        {loginMode === 'forgot-password' && (
          <div className="mb-6">
            <ForgotPasswordForm
              onBackToLogin={() => setLoginMode('email-password')}
            />
          </div>
        )}

        {/* Features Preview */}
        <Card className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
          <CardContent className="pt-4 pb-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="text-center">
                <div className="text-2xl mb-1">📱</div>
                <div>QR Scanning</div>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-1">🤖</div>
                <div>AI Recognition</div>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-1">🎥</div>
                <div>Video Guides</div>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-1">⭐</div>
                <div>Reviews</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}