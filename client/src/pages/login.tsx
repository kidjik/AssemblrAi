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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        
        {/* Left side - Branding and Demo Info */}
        <div className="space-y-6">
          <div className="text-center lg:text-left">
            <div className="flex items-center justify-center lg:justify-start gap-2 mb-4">
              <Building2 className="w-8 h-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Assembly Video Platform</h1>
            </div>
            <p className="text-lg text-gray-600 mb-6">
              Home furniture building made easy
            </p>
            <p className="text-gray-600">
              Sign in to access the Partnership Dashboard and manage manufacturer partnerships, applications, and documents.
            </p>
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 gap-4">
            <Card className="border-l-4 border-l-blue-500">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Shield className="w-6 h-6 text-blue-600" />
                  <div>
                    <h3 className="font-semibold">Secure Partnership Management</h3>
                    <p className="text-sm text-gray-600">Role-based access control for administrators, manufacturers, and sponsors</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-green-500">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Users className="w-6 h-6 text-green-600" />
                  <div>
                    <h3 className="font-semibold">Multi-Retailer Integration</h3>
                    <p className="text-sm text-gray-600">Connect with IKEA, Wayfair, Home Depot, Amazon, and Target</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-purple-500">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Package className="w-6 h-6 text-purple-600" />
                  <div>
                    <h3 className="font-semibold">Document Verification</h3>
                    <p className="text-sm text-gray-600">Business license, insurance, and product catalog management</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Demo Accounts */}
          <Card className="bg-gray-50">
            <CardHeader>
              <CardTitle className="text-sm">Demo Accounts Available</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">admin@example.com</p>
                  <p className="text-xs text-gray-600">admin123!</p>
                </div>
                <Badge variant="secondary">Admin</Badge>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">manufacturer@ikea.com</p>
                  <p className="text-xs text-gray-600">ikea123!</p>
                </div>
                <Badge variant="outline">Manufacturer</Badge>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">sponsor@wayfair.com</p>
                  <p className="text-xs text-gray-600">wayfair123!</p>
                </div>
                <Badge className="bg-purple-100 text-purple-800">Sponsor</Badge>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">user@example.com</p>
                  <p className="text-xs text-gray-600">user123!</p>
                </div>
                <Badge variant="outline">User</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right side - Login Form */}
        <div>
          <LoginForm 
            onSuccess={handleLoginSuccess}
            onRegisterClick={handleRegisterClick}
          />
        </div>
      </div>
    </div>
  );
}