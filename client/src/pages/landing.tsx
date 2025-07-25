import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8 max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            I BUILD IT
          </h1>
          <p className="text-lg text-blue-600 font-semibold">
            HOME FURNITURE BUILDING MADE EASY
          </p>
        </div>

        {/* Hero Section */}
        <Card className="mb-8">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl mb-2">Welcome!</CardTitle>
            <CardDescription className="text-base">
              Get step-by-step video instructions for assembling your furniture
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="font-semibold text-blue-700 dark:text-blue-300">📱</div>
                <div className="mt-1">QR Code Scanning</div>
              </div>
              <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="font-semibold text-green-700 dark:text-green-300">🎥</div>
                <div className="mt-1">Video Tutorials</div>
              </div>
              <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <div className="font-semibold text-purple-700 dark:text-purple-300">⭐</div>
                <div className="mt-1">User Reviews</div>
              </div>
              <div className="text-center p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                <div className="font-semibold text-orange-700 dark:text-orange-300">🏠</div>
                <div className="mt-1">Room Categories</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Login Section */}
        <Card>
          <CardHeader className="text-center">
            <CardTitle>Get Started</CardTitle>
            <CardDescription>
              Sign in to access assembly videos and leave reviews
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button 
              onClick={handleLogin}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3"
              size="lg"
            >
              Sign In with Replit
            </Button>
            
            <Button 
              onClick={() => window.location.href = "/api/auth/google"}
              className="w-full bg-red-600 hover:bg-red-700 text-white py-3"
              size="lg"
            >
              Sign In with Google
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
              onClick={() => window.location.href = "/"}
              variant="outline"
              className="w-full py-3"
              size="lg"
            >
              Continue as Guest
            </Button>
            
            <p className="text-xs text-gray-500 text-center">
              Guest mode: Browse videos • Sign in to leave reviews
            </p>
          </CardContent>
        </Card>

        {/* Features Preview */}
        <div className="mt-8 text-center">
          <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
            Why Choose Furniture Assembly Guide?
          </h3>
          <div className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
            <div className="flex items-center justify-center space-x-2">
              <span>✓</span>
              <span>Instant QR code product lookup</span>
            </div>
            <div className="flex items-center justify-center space-x-2">
              <span>✓</span>
              <span>Professional assembly videos</span>
            </div>
            <div className="flex items-center justify-center space-x-2">
              <span>✓</span>
              <span>Community reviews and tips</span>
            </div>
            <div className="flex items-center justify-center space-x-2">
              <span>✓</span>
              <span>Organized by room categories</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}