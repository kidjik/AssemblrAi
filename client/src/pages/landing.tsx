import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { QrCode, Camera, Zap, Star, Users, Play, Smartphone, Brain, Mail, ArrowRight } from "lucide-react";
import { RegisterForm } from "@/components/auth/register-form";
import { LoginForm } from "@/components/auth/login-form";
import { useLocation } from "wouter";
import assemblrLogoPath from "@assets/generated_images/Purple_blue_gradient_AI_logo_8d7862ff.png";
import workshopBgPath from "@assets/generated_images/Furniture_assembly_workshop_background_d94be455.png";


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
    
    // Force a page reload to ensure auth state is properly updated
    setTimeout(() => {
      window.location.reload();
    }, 100);
  };

  // Debug logging
  console.log('Workshop background path:', workshopBgPath);
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 overflow-x-hidden">
      <div className="container mx-auto px-3 py-4 max-w-sm">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-24 h-24 mx-auto mb-4 flex items-center justify-center">
            <img src={assemblrLogoPath} alt="AssemblrAi Logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-3">
            AssemblrAi
          </h1>
          <div className="mb-4">
            <p className="text-lg font-bold text-gray-800 leading-tight">
              <span className="text-purple-600">Scan</span>
              <span className="text-gray-400 mx-1">.</span>
              <span className="text-blue-600">Shop</span>
              <span className="text-gray-400 mx-1">.</span>
              <span className="text-green-600">Build</span>
              <span className="text-gray-400 mx-1">.</span>
            </p>
            <p className="text-sm text-gray-600 font-medium mt-1">
              with AssemblrAi
            </p>
          </div>
          
          {/* App Introduction */}
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-4 mb-4 text-left">
            <h2 className="text-sm font-bold text-gray-800 mb-3 text-center">About AssemblrAi</h2>
            <div className="text-xs text-gray-700 leading-relaxed mb-3">
              <p className="mb-2">AssemblrAi is an innovative mobile app that uses advanced AI scanning through your phone's camera to identify household goods. Whether it's furniture, appliances, or fixtures, the app can recognize the item, provide links to where you can purchase it, and most importantly, provide step-by-step video instructions for assembly or installation.</p>
              
              <p>It's designed for anyone looking to simplify home decorating, renovations, or just needs a hand building new furniture, embodying the slogan: "Scan. Shop. Build."</p>
            </div>
            
            <h3 className="text-xs font-bold text-gray-800 mb-2">Perfect For:</h3>
            <div className="space-y-2 text-xs text-gray-700">
              <div className="flex items-start space-x-2">
                <span className="text-purple-600 font-bold">🏠</span>
                <p><strong>Home Builders & Renovators:</strong> Scan furniture at showrooms, get purchase links and assembly videos</p>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-blue-600 font-bold">💡</span>
                <p><strong>Product Discovery:</strong> Love something at a friend's house? Scan it, buy the same piece, build it yourself</p>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-green-600 font-bold">🔧</span>
                <p><strong>Designers & House Flippers:</strong> Instantly identify and source any furniture, appliance, or even fixtures</p>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-orange-600 font-bold">📱</span>
                <p><strong>DIY Enthusiasts:</strong> Skip confusing paper instructions with clear video tutorials</p>
              </div>
            </div>
          </div>
        </div>

        {/* Workshop Background Hero */}
        <div className="relative mb-6 rounded-xl overflow-hidden min-h-[200px] border border-gray-200">
          <img 
            src={workshopBgPath} 
            alt="Workshop Background" 
            className="absolute inset-0 w-full h-full object-cover opacity-30"
            onError={(e) => console.log('Image failed to load:', e)}
            onLoad={() => console.log('Image loaded successfully')}
          />
          <div className="relative bg-gradient-to-r from-purple-600/80 to-blue-600/80 p-6 text-white text-center z-10">
            <Brain className="w-8 h-8 mx-auto mb-3" />
            <h2 className="text-lg font-bold mb-2">AI-Powered Assembly Guide</h2>
            <p className="text-sm opacity-90">Scan furniture, get instant purchase links, and watch step-by-step assembly videos</p>
          </div>
        </div>

        {/* How It Works */}
        <div className="space-y-3 mb-6">
          <h3 className="text-center font-bold text-gray-800 text-sm mb-3">How It Works</h3>
          
          <Card className="border-0 shadow-md bg-gradient-to-r from-purple-500 to-purple-600 text-white">
            <CardContent className="p-3 flex items-center space-x-3">
              <div className="w-8 h-8 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                <Camera className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-xs">1. Scan </h4>
                <p className="text-xs opacity-90">Take a photo of any furniture or home product</p>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-md bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <CardContent className="p-3 flex items-center space-x-3">
              <div className="w-8 h-8 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                <Smartphone className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-xs">2. Shop </h4>
                <p className="text-xs opacity-90">Get purchase links from major retailers</p>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-md bg-gradient-to-r from-green-500 to-green-600 text-white">
            <CardContent className="p-3 flex items-center space-x-3">
              <div className="w-8 h-8 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                <Play className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-xs">3. Build </h4>
                <p className="text-xs opacity-90">Skip confusing paper instructions - watch assembly videos</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Perfect Scenarios */}
        <Card className="mb-6 border-0 shadow-lg bg-white">
          <CardContent className="p-4">
            <div className="text-center mb-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-100 to-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                <Zap className="w-5 h-5 text-purple-600" />
              </div>
              <h3 className="font-bold text-gray-900 text-sm">AI-Powered Product Discovery</h3>
            </div>
            
            <div className="space-y-2 text-xs text-gray-700">
              <div className="bg-purple-50 rounded-lg p-2.5">
                <p className="font-medium text-purple-800 mb-1">💜 "I love that coffee table!"</p>
                <p className="text-purple-700">Scan it → Find where to buy → Get assembly videos → Build it at home</p>
              </div>
              
              <div className="bg-blue-50 rounded-lg p-2.5">
                <p className="font-medium text-blue-800 mb-1">🏡 House flipping made easy</p>
                <p className="text-blue-700">Scan furniture at staged homes → Source identical pieces → DIY assembly to save costs</p>
              </div>
              
              <div className="bg-green-50 rounded-lg p-2.5">
                <p className="font-medium text-green-800 mb-1">🛠️ "These paper instructions are impossible!"</p>
                <p className="text-green-700">Scan any product → Skip confusing diagrams → Watch clear video instructions instead</p>
              </div>
            </div>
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
                    <li>• Browse Videos</li>
                    <li>• Use Scanners</li>
                    <li>• View Reviews</li>
                  </ul>
                </div>
                <div>
                  <p className="font-medium text-gray-700 mb-1">Account:</p>
                  <ul className="text-gray-600 space-y-0.5">
                    <li>• Upload Videos</li>
                    <li>• Scan Lists</li>
                    <li>• Write Reviews</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>



        {/* Legal Footer */}
        <div className="mt-8 text-center text-xs text-gray-500 space-y-2 border-t border-gray-100 pt-4">
          {/* Beta Disclaimer */}
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-3">
            <p className="text-orange-800 font-medium text-xs">
              🚧 AssemblrAi is currently in <strong>Beta Phase</strong>
            </p>
            <p className="text-orange-700 text-xs mt-1">
              We're actively improving features and functionality. Thank you for your patience!
            </p>
          </div>
          
          <div className="flex justify-center space-x-4">
            <a href="/terms-of-service" className="hover:text-blue-600 hover:underline">Terms of Service</a>
            <a href="/privacy-policy" className="hover:text-blue-600 hover:underline">Privacy Policy</a>
            <a href="/copyright-policy" className="hover:text-blue-600 hover:underline">Copyright Policy</a>
          </div>
          <p className="text-gray-400">
            AssemblrAi is completely free • We earn revenue through affiliate commissions and sponsorship
          </p>
        </div>
      </div>
      

    </div>
  );
}