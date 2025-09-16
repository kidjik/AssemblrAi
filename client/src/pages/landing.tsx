import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { QrCode, Camera, Zap, Star, Users, Play, Smartphone, Brain, Mail, ArrowRight } from "lucide-react";
import { RegisterForm } from "@/components/auth/register-form";
import { LoginForm } from "@/components/auth/login-form";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { useLocation } from "wouter";
import assemblrLogoPath from "@assets/generated_images/Purple_blue_gradient_AI_logo_8d7862ff.png";
import Bill96Banner from "@/components/bill96-banner";
import LanguageSelector from "@/components/language-selector";
import { useLanguage } from "@/hooks/useLanguage";


export default function Landing() {
  const { t } = useLanguage();
  const [authMode, setAuthMode] = useState<"login" | "register" | "forgot-password">("login");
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 overflow-x-hidden">
      <Bill96Banner />
      <div className="container mx-auto px-3 py-4 max-w-sm">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="flex justify-end mb-2">
            <LanguageSelector variant="compact" />
          </div>
          <div className="w-24 h-24 mx-auto mb-4 flex items-center justify-center">
            <img src={assemblrLogoPath} alt="AssemblrAi Logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-3">
            {t('app.name')}
          </h1>
          <div className="mb-4">
            <p className="text-lg font-bold text-gray-800 leading-tight">
              <span className="text-purple-600">{t('app.tagline').split('.')[0]}</span>
              <span className="text-gray-400 mx-1">.</span>
              <span className="text-blue-600">{t('app.tagline').split('.')[1].trim()}</span>
              <span className="text-gray-400 mx-1">.</span>
              <span className="text-green-600">{t('app.tagline').split('.')[2].trim()}</span>
              <span className="text-gray-400 mx-1">.</span>
            </p>
            <p className="text-sm text-gray-600 font-medium mt-1">
              {t('landing.withAssemblrAI')}
            </p>
          </div>
          
          {/* App Introduction */}
          <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-4 mb-4 text-left">
            <h2 className="text-base md:text-lg font-bold text-gray-800 mb-3 text-center">{t('landing.aboutTitle')}</h2>
            <div className="text-sm text-gray-700 leading-relaxed mb-3">
              <p className="mb-2">{t('landing.aboutDescription1')}</p>
              
              <p>{t('landing.aboutDescription2')}</p>
            </div>
            
            <h3 className="text-sm font-bold text-gray-800 mb-2">{t('landing.perfectFor')}</h3>
            <div className="space-y-2 text-sm text-gray-700">
              <div className="flex items-start space-x-2">
                <span className="text-purple-600 font-bold">🏠</span>
                <p><strong>{t('landing.homeBuilders.title')}</strong> {t('landing.homeBuilders.description')}</p>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-blue-600 font-bold">💡</span>
                <p><strong>{t('landing.productDiscovery.title')}</strong> {t('landing.productDiscovery.description')}</p>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-green-600 font-bold">🔧</span>
                <p><strong>{t('landing.designers.title')}</strong> {t('landing.designers.description')}</p>
              </div>
              <div className="flex items-start space-x-2">
                <span className="text-orange-600 font-bold">📱</span>
                <p><strong>{t('landing.diyEnthusiasts.title')}</strong> {t('landing.diyEnthusiasts.description')}</p>
              </div>
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div className="space-y-3 mb-6">
          <h3 className="text-center font-bold text-gray-800 text-base md:text-lg mb-3">{t('landing.howItWorks')}</h3>
          
          <Card className="border-0 shadow-md bg-gradient-to-r from-purple-500 to-purple-600 text-white">
            <CardContent className="p-3 flex items-center space-x-3">
              <div className="w-8 h-8 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                <Camera className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-sm">{t('landing.scan.title')}</h4>
                <p className="text-sm opacity-90">{t('landing.scan.description')}</p>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-md bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <CardContent className="p-3 flex items-center space-x-3">
              <div className="w-8 h-8 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                <Smartphone className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-sm">{t('landing.shop.title')}</h4>
                <p className="text-sm opacity-90">{t('landing.shop.description')}</p>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-md bg-gradient-to-r from-green-500 to-green-600 text-white">
            <CardContent className="p-3 flex items-center space-x-3">
              <div className="w-8 h-8 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                <Play className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-sm">{t('landing.build.title')}</h4>
                <p className="text-sm opacity-90">{t('landing.build.description')}</p>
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
              <h3 className="font-bold text-gray-900 text-base md:text-lg">{t('landing.aiPoweredDiscovery')}</h3>
            </div>
            
            <div className="space-y-2 text-sm text-gray-700">
              <div className="bg-purple-50 rounded-lg p-2.5">
                <p className="font-medium text-purple-800 mb-1">💜 {t('landing.scenario1.title')}</p>
                <p className="text-purple-700">{t('landing.scenario1.description')}</p>
              </div>
              
              <div className="bg-blue-50 rounded-lg p-2.5">
                <p className="font-medium text-blue-800 mb-1">🏡 {t('landing.scenario2.title')}</p>
                <p className="text-blue-700">{t('landing.scenario2.description')}</p>
              </div>
              
              <div className="bg-green-50 rounded-lg p-2.5">
                <p className="font-medium text-green-800 mb-1">🛠️ {t('landing.scenario3.title')}</p>
                <p className="text-green-700">{t('landing.scenario3.description')}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Login Section */}
        <Card className="border-0 shadow-lg bg-white">
          <CardHeader className="text-center pb-3">
            <CardTitle className="text-lg">{t('landing.getStarted')}</CardTitle>
            <CardDescription className="text-gray-600 text-sm">
              {t('landing.chooseMethod')}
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
                  {t('landing.signInEmail')}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto p-0">
                <div className="p-6">
                  {authMode === "login" ? (
                    <LoginForm 
                      onSuccess={handleAuthSuccess}
                      onSwitchToRegister={() => setAuthMode("register")}
                      onForgotPassword={() => setAuthMode("forgot-password")}
                    />
                  ) : authMode === "register" ? (
                    <RegisterForm 
                      onSuccess={handleAuthSuccess}
                      onSwitchToLogin={() => setAuthMode("login")}
                    />
                  ) : (
                    <ForgotPasswordForm
                      onBackToLogin={() => setAuthMode("login")}
                    />
                  )}
                </div>
              </DialogContent>
            </Dialog>
            
            <Button 
              onClick={() => window.location.href = "/api/login"}
              variant="outline"
              className="w-full border-blue-200 hover:bg-blue-50 text-blue-700 py-2.5 text-sm"
              size="sm"
            >
              {t('landing.signInReplit')}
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
              {t('landing.continueGuest')}
            </Button>
            
            <div className="bg-gray-50 rounded-lg p-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="font-medium text-gray-700 mb-1">{t('landing.guest')}</p>
                  <ul className="text-gray-600 space-y-0.5">
                    <li>• {t('landing.browseVideos')}</li>
                    <li>• {t('landing.qrScanner')}</li>
                    <li>• {t('landing.viewReviews')}</li>
                  </ul>
                </div>
                <div>
                  <p className="font-medium text-gray-700 mb-1">{t('landing.account')}</p>
                  <ul className="text-gray-600 space-y-0.5">
                    <li>• {t('landing.aiProductScanner')}</li>
                    <li>• {t('landing.uploadShare')}</li>
                    <li>• {t('landing.writeReviews')}</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>



        {/* Legal Footer */}
        <div className="mt-8 text-center text-sm text-gray-500 space-y-2 border-t border-gray-100 pt-4">
          {/* Beta Disclaimer */}
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 mb-3">
            <p className="text-orange-800 font-medium text-sm">
              🚧 {t('footer.betaPhase')}
            </p>
            <p className="text-orange-700 text-sm mt-1">
              {t('footer.betaMessage')}
            </p>
          </div>
          
          {/* Social Media Links */}
          <div className="flex justify-center items-center space-x-6 mb-4">
            <a 
              href="https://www.facebook.com/profile.php?id=61578889063697"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-blue-600 transition-colors duration-200"
              title="Follow AssemblrAI on Facebook"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </a>
            <a 
              href="https://www.instagram.com/assemblr_ai?igsh=aml0dW1hY2FtOW5z"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-pink-500 transition-colors duration-200"
              title="Follow AssemblrAI on Instagram"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
            </a>
            <a 
              href="https://www.tiktok.com/@assemblrai?_t=ZS-8yyvgzirkzR&_r=1"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-black transition-colors duration-200"
              title="Follow AssemblrAI on TikTok"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>
              </svg>
            </a>
          </div>
          
          <div className="flex justify-center space-x-4">
            <a href="/terms-of-service" className="hover:text-blue-600 hover:underline">{t('footer.termsOfService')}</a>
            <a href="/privacy-policy" className="hover:text-blue-600 hover:underline">{t('footer.privacyPolicy')}</a>
            <a href="/copyright-policy" className="hover:text-blue-600 hover:underline">{t('footer.copyrightPolicy')}</a>
          </div>

        </div>
      </div>
      

    </div>
  );
}