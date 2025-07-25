import { useEffect } from "react";
import { Link } from "wouter";
import { CheckCircle, Home, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function LogoutSuccess() {
  useEffect(() => {
    // Clear any remaining cached data
    if (typeof window !== 'undefined') {
      // Clear local storage
      localStorage.clear();
      // Clear session storage
      sessionStorage.clear();
    }
  }, []);

  return (
    <div className="min-h-screen bg-app-surface-subtle flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          
          <h1 className="text-2xl font-bold text-app-dark mb-2">
            Successfully Signed Out
          </h1>
          
          <p className="text-app-medium mb-6">
            You have been logged out of your account. You can continue browsing as a guest or sign in again.
          </p>
          
          <div className="space-y-3">
            <Link href="/">
              <Button className="w-full bg-app-primary hover:bg-blue-600 text-white">
                <Home className="w-4 h-4 mr-2" />
                Continue as Guest
              </Button>
            </Link>
            
            <Link href="/landing">
              <Button variant="outline" className="w-full">
                <LogIn className="w-4 h-4 mr-2" />
                Sign In Again
              </Button>
            </Link>
          </div>
          
          <p className="text-xs text-app-medium mt-6">
            Thanks for using IBuildIt - scan it, buy it, build it with IBuildIt
          </p>
        </CardContent>
      </Card>
    </div>
  );
}