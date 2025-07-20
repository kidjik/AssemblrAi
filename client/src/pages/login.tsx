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
    <div 
      className="bg-gradient-to-br from-blue-50 via-white to-blue-50 overflow-y-auto"
      style={{ 
        WebkitOverflowScrolling: 'touch',
        overscrollBehavior: 'contain',
        height: '100dvh',
        minHeight: '100vh'
      }}
    >
      <div className="flex items-start justify-center p-2 py-6" style={{ minHeight: '100dvh' }}>
        <div className="w-full max-w-xs mx-auto space-y-2">
        
        {/* Compact Header */}
        <div className="text-center mb-4">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Building2 className="w-5 h-5 text-blue-600" />
            <h1 className="text-lg font-bold text-gray-900">Partnership Login</h1>
          </div>
          <p className="text-xs text-gray-500">
            Sign in to access the dashboard
          </p>
        </div>

        {/* Login Form */}
        <LoginForm 
          onSuccess={handleLoginSuccess}
          onRegisterClick={handleRegisterClick}
        />
        
        {/* Compact Demo Accounts */}
        <Card className="bg-gray-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs text-center">Demo Accounts</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="text-center">
                <Badge variant="secondary" className="text-xs mb-1">Admin</Badge>
                <p className="font-mono">admin@example.com</p>
                <p className="font-mono text-gray-500">admin123!</p>
              </div>
              <div className="text-center">
                <Badge variant="outline" className="text-xs mb-1">Manufacturer</Badge>
                <p className="font-mono">manufacturer@ikea.com</p>
                <p className="font-mono text-gray-500">ikea123!</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs mt-2">
              <div className="text-center">
                <Badge className="bg-purple-100 text-purple-800 text-xs mb-1">Sponsor</Badge>
                <p className="font-mono">sponsor@wayfair.com</p>
                <p className="font-mono text-gray-500">wayfair123!</p>
              </div>
              <div className="text-center">
                <Badge variant="outline" className="text-xs mb-1">User</Badge>
                <p className="font-mono">user@example.com</p>
                <p className="font-mono text-gray-500">user123!</p>
              </div>
            </div>
          </CardContent>
        </Card>
        </div>
      </div>
    </div>
  );
}