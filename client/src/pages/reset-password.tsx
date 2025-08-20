import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ResetPasswordForm } from "@/components/ResetPasswordForm";
import { AlertCircle, CheckCircle, ArrowLeft } from "lucide-react";

export default function ResetPasswordPage() {
  const [, setLocation] = useLocation();
  const [token, setToken] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    // Get token from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const tokenFromUrl = urlParams.get("token");
    
    if (tokenFromUrl) {
      setToken(tokenFromUrl);
    }
  }, []);

  const handleSuccess = () => {
    setSuccess(true);
    // Redirect to login page after 3 seconds
    setTimeout(() => {
      setLocation("/login");
    }, 3000);
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex flex-col justify-center py-8 px-4">
        <div className="max-w-md mx-auto w-full space-y-4">
          <Card className="border-green-200 bg-green-50 dark:bg-green-900/20 dark:border-green-800">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2 text-green-700 dark:text-green-300">
                <CheckCircle className="w-6 h-6" />
                Password Updated Successfully!
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p className="text-green-600 dark:text-green-400">
                Your password has been reset successfully. You can now sign in with your new password.
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                You'll be redirected to the sign in page in a few seconds...
              </p>
              <Button
                onClick={() => setLocation("/login")}
                className="w-full bg-green-600 hover:bg-green-700 text-white"
              >
                Sign In Now
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex flex-col justify-center py-8 px-4">
        <div className="max-w-md mx-auto w-full space-y-4">
          <Card className="border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2 text-red-700 dark:text-red-300">
                <AlertCircle className="w-6 h-6" />
                Invalid Reset Link
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <p className="text-red-600 dark:text-red-400">
                This password reset link is invalid or has expired. Please request a new one.
              </p>
              <div className="space-y-2">
                <Button
                  onClick={() => setLocation("/login")}
                  className="w-full"
                  variant="outline"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Sign In
                </Button>
                <Button
                  onClick={() => {
                    setLocation("/login");
                    // Note: This would ideally directly trigger the forgot password flow
                  }}
                  className="w-full"
                >
                  Request New Reset Link
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex flex-col justify-center py-8 px-4">
      <div className="max-w-md mx-auto w-full space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            AssemblrAI
          </h1>
          <p className="text-gray-600 dark:text-gray-300 text-sm">
            Scan. Shop. Build.
          </p>
        </div>

        {/* Reset Password Form */}
        <ResetPasswordForm token={token} onSuccess={handleSuccess} />

        {/* Back to Sign In */}
        <div className="text-center">
          <Button
            variant="link"
            onClick={() => setLocation("/login")}
            className="text-sm"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to Sign In
          </Button>
        </div>
      </div>
    </div>
  );
}