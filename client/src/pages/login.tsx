import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import LoginForm from "@/components/auth/login-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, Shield, Users, Package } from "lucide-react";

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const { login, isAuthenticated } = useAuth();

  // If already authenticated, redirect to home
  if (isAuthenticated) {
    setLocation("/");
    return null;
  }

  const handleLoginSuccess = (user: any, token: string) => {
    login(user, token);
    // Redirect to home page or back to where they came from
    setLocation("/");
  };

  const handleRegisterClick = () => {
    // For now, just show the demo accounts
    // In a real app, this would redirect to a registration page
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-2 sm:p-4">
      <div className="w-full max-w-5xl mx-auto">
        
        {/* Mobile-first compact layout */}
        <div className="space-y-4 lg:space-y-6">
          
          {/* Header */}
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Building2 className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600" />
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Assembly Video Platform</h1>
            </div>
            <p className="text-sm sm:text-base text-gray-600 mb-2">
              Home furniture building made easy
            </p>
            <p className="text-xs sm:text-sm text-gray-500 max-w-2xl mx-auto">
              Sign in to access the Partnership Dashboard
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
            
            {/* Login Form - Priority on mobile */}
            <div className="lg:order-2">
              <LoginForm 
                onSuccess={handleLoginSuccess}
                onRegisterClick={handleRegisterClick}
              />
            </div>
            
            {/* Demo Accounts - Compact version */}
            <div className="lg:order-1">
              <Card className="bg-gray-50 h-fit">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    Demo Accounts
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <div className="space-y-2">
                    <div className="text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">admin@example.com</span>
                        <Badge variant="secondary" className="text-xs">Admin</Badge>
                      </div>
                      <span className="text-gray-500">admin123!</span>
                    </div>
                    <div className="text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">manufacturer@ikea.com</span>
                        <Badge variant="outline" className="text-xs">Manufacturer</Badge>
                      </div>
                      <span className="text-gray-500">ikea123!</span>
                    </div>
                    <div className="text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">sponsor@wayfair.com</span>
                        <Badge className="bg-purple-100 text-purple-800 text-xs">Sponsor</Badge>
                      </div>
                      <span className="text-gray-500">wayfair123!</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Features - Compact version */}
            <div className="lg:order-3">
              <Card className="h-fit">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    Features
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-2">
                    <Shield className="w-4 h-4 text-blue-600 mt-1" />
                    <div>
                      <h3 className="font-medium text-sm">Secure Access</h3>
                      <p className="text-xs text-gray-600">Role-based authentication</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Users className="w-4 h-4 text-green-600 mt-1" />
                    <div>
                      <h3 className="font-medium text-sm">Multi-Retailer</h3>
                      <p className="text-xs text-gray-600">IKEA, Wayfair, Home Depot</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Package className="w-4 h-4 text-purple-600 mt-1" />
                    <div>
                      <h3 className="font-medium text-sm">Documentation</h3>
                      <p className="text-xs text-gray-600">Business verification</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}