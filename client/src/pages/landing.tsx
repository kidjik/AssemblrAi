import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { QrCode, Camera, Zap, Star, Users, Play, Smartphone, Brain } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-6 max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Play className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2">
            I BUILD IT
          </h1>
          <p className="text-lg font-semibold text-gray-700 mb-4">
            HOME FURNITURE BUILDING MADE EASY
          </p>
          <p className="text-gray-600 text-sm">
            Your AI-powered furniture assembly companion
          </p>
        </div>

        {/* Key Features Grid */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <CardContent className="p-4 text-center">
              <QrCode className="w-8 h-8 mx-auto mb-2" />
              <h3 className="font-semibold text-sm">QR Scanner</h3>
              <p className="text-xs opacity-90">Instant product lookup</p>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <CardContent className="p-4 text-center">
              <Brain className="w-8 h-8 mx-auto mb-2" />
              <h3 className="font-semibold text-sm">AI Scanner</h3>
              <p className="text-xs opacity-90">Photo identification</p>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-lg bg-gradient-to-br from-green-500 to-green-600 text-white">
            <CardContent className="p-4 text-center">
              <Play className="w-8 h-8 mx-auto mb-2" />
              <h3 className="font-semibold text-sm">Video Guides</h3>
              <p className="text-xs opacity-90">Step-by-step tutorials</p>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-lg bg-gradient-to-br from-orange-500 to-orange-600 text-white">
            <CardContent className="p-4 text-center">
              <Users className="w-8 h-8 mx-auto mb-2" />
              <h3 className="font-semibold text-sm">Community</h3>
              <p className="text-xs opacity-90">Reviews & tips</p>
            </CardContent>
          </Card>
        </div>

        {/* Hero Feature */}
        <Card className="mb-8 border-0 shadow-xl bg-white">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-12 h-12 bg-gradient-to-r from-purple-100 to-blue-100 rounded-xl flex items-center justify-center">
                <Zap className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">Smart Recognition</h3>
                <p className="text-sm text-gray-600">AI-powered furniture identification</p>
              </div>
            </div>
            <p className="text-sm text-gray-700 leading-relaxed">
              Simply take a photo of your furniture piece and our AI will instantly identify the brand, model, and provide assembly videos, purchase links, and user reviews.
            </p>
          </CardContent>
        </Card>

        {/* Login Section */}
        <Card className="border-0 shadow-xl bg-white">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-xl">Get Started</CardTitle>
            <CardDescription className="text-gray-600">
              Choose your preferred way to access the app
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              onClick={() => window.location.href = "/"}
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white py-3 shadow-lg"
              size="lg"
            >
              <Smartphone className="w-5 h-5 mr-2" />
              Continue as Guest
            </Button>
            
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-gray-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-3 text-gray-500 font-medium">or sign in for more features</span>
              </div>
            </div>
            
            <div className="space-y-3">
              <Button 
                onClick={handleLogin}
                variant="outline"
                className="w-full border-blue-200 hover:bg-blue-50 text-blue-700 py-3"
                size="lg"
              >
                Sign In with Replit
              </Button>
              
              <Button 
                onClick={() => window.location.href = "/api/auth/google"}
                variant="outline"
                className="w-full border-red-200 hover:bg-red-50 text-red-700 py-3"
                size="lg"
              >
                Sign In with Google
              </Button>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-4 mt-4">
              <h4 className="font-semibold text-gray-900 text-sm mb-2">Guest vs. Account Benefits</h4>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="font-medium text-gray-700 mb-1">Guest Access:</p>
                  <ul className="text-gray-600 space-y-1">
                    <li>• Browse all videos</li>
                    <li>• Use QR & AI scanner</li>
                    <li>• View reviews</li>
                  </ul>
                </div>
                <div>
                  <p className="font-medium text-gray-700 mb-1">Account Benefits:</p>
                  <ul className="text-gray-600 space-y-1">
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
        <div className="mt-8 text-center">
          <div className="flex items-center justify-center space-x-6 text-sm text-gray-600">
            <div className="flex items-center space-x-1">
              <Star className="w-4 h-4 text-yellow-500" />
              <span>4.8/5 Rating</span>
            </div>
            <div className="flex items-center space-x-1">
              <Users className="w-4 h-4 text-blue-500" />
              <span>1000+ Videos</span>
            </div>
            <div className="flex items-center space-x-1">
              <Zap className="w-4 h-4 text-purple-500" />
              <span>AI Powered</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}