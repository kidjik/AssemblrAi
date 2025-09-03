import { ArrowLeft, User, Settings, HelpCircle, LogOut, Mail, MessageCircle, ArrowRight, BarChart3, Crown, Building2, Moon, Sun, Monitor, Bell, Scan, Eye, Volume2, Languages, CreditCard, AlertTriangle } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { useLanguage } from "@/hooks/useLanguage";
import { RegisterForm } from "@/components/auth/register-form";
import { LoginForm } from "@/components/auth/login-form";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useState } from "react";

export default function Profile() {
  const { user, isLoading } = useAuth();
  const { theme, setTheme } = useTheme();
  const { t, language, setLanguage } = useLanguage();
  const [showSettings, setShowSettings] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [, setLocation] = useLocation();

  // Settings state
  const [notifications, setNotifications] = useState(true);
  const [soundEffects, setSoundEffects] = useState(true);
  const [autoScan, setAutoScan] = useState(false);
  const [highQualityImages, setHighQualityImages] = useState(true);
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isAuthenticated = !!user;

  const handleAuthSuccess = (data: { user: any; token: string }) => {
    // Store token in localStorage
    localStorage.setItem("authToken", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    
    // Close dialog and redirect
    setAuthDialogOpen(false);
    setLocation("/");
  };

  const cancelMutation = useMutation({
    mutationFn: () => apiRequest('/api/cancel-subscription', 'POST'),
    onSuccess: (data) => {
      toast({
        title: "Subscription Cancelled",
        description: "Your subscription will end at the end of the current billing period.",
      });
      // Refresh user data to show updated subscription status
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to cancel subscription",
        variant: "destructive",
      });
    },
  });

  const handleCancelSubscription = () => {
    cancelMutation.mutate();
  };

  const handleLogout = () => {
    // Clear local storage for password auth
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    
    // If using Replit auth, redirect to logout
    if (user?.authProvider === "replit" || !user?.authProvider) {
      window.location.href = '/api/logout';
    } else {
      // For local auth, just reload the page
      window.location.reload();
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="pb-nav">
        {/* Header */}
        <header className="bg-white shadow-sm sticky top-0 z-40">
          <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
            <Link href="/">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <h1 className="text-xl font-bold text-foreground">Profile</h1>
            <div></div>
          </div>
        </header>

        {/* Guest Sign-In Prompt */}
        <div className="max-w-md mx-auto px-4 py-8">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-10 h-10 text-gray-400" />
              </div>
              <h2 className="text-xl font-semibold text-app-dark mb-2">
                Sign In Required
              </h2>
              <p className="text-app-medium mb-6">
                Sign in to save your reviews, track your projects, and access personalized features
              </p>
              
              <div className="space-y-3">
                <Dialog open={authDialogOpen} onOpenChange={setAuthDialogOpen}>
                  <Button 
                    onClick={() => {
                      setAuthMode("login");
                      setAuthDialogOpen(true);
                    }}
                    className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
                    size="lg"
                  >
                    <Mail className="w-4 h-4 mr-2" />
                    Sign In with Email
                  </Button>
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
                  className="w-full border-blue-200 hover:bg-blue-50 text-blue-700"
                  size="lg"
                >
                  Sign In with Replit
                </Button>
                

                
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-gray-200" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-white px-2 text-gray-500">or</span>
                  </div>
                </div>
                
                <Button 
                  onClick={() => {
                    // For deployment, navigate to /home to trigger guest mode
                    window.location.href = '/home';
                  }}
                  variant="ghost"
                  className="w-full text-gray-600 hover:text-gray-800"
                  size="lg"
                >
                  <ArrowRight className="w-4 h-4 mr-2" />
                  Continue as Guest
                </Button>
              </div>
              
              <p className="text-xs text-gray-500 mt-4">
                Create account • Browse as guest • Access all features
              </p>
            </CardContent>
          </Card>

          {/* Guest Settings - Language and Theme */}
          <Card className="mt-6">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-app-dark mb-4 flex items-center">
                <Settings className="w-5 h-5 mr-2" />
                {t('profile.settings')}
              </h3>
              
              <div className="space-y-4">
                {/* Language Setting */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Languages className="w-5 h-5 text-app-medium" />
                    <span className="text-foreground font-medium">{t('profile.language')}</span>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant={language === 'en' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setLanguage('en')}
                      className="text-xs"
                    >
                      EN
                    </Button>
                    <Button
                      variant={language === 'fr' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setLanguage('fr')}
                      className="text-xs"
                    >
                      FR
                    </Button>
                  </div>
                </div>

                {/* Theme Setting */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {theme === 'light' && <Sun className="w-5 h-5 text-app-medium" />}
                    {theme === 'dark' && <Moon className="w-5 h-5 text-app-medium" />}
                    {theme === 'system' && <Monitor className="w-5 h-5 text-app-medium" />}
                    <span className="text-foreground font-medium">{t('profile.theme')}</span>
                  </div>
                  <div className="flex space-x-1">
                    <Button
                      variant={theme === 'light' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setTheme('light')}
                      className="p-1.5"
                    >
                      <Sun className="w-3 h-3" />
                    </Button>
                    <Button
                      variant={theme === 'dark' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setTheme('dark')}
                      className="p-1.5"
                    >
                      <Moon className="w-3 h-3" />
                    </Button>
                    <Button
                      variant={theme === 'system' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setTheme('system')}
                      className="p-1.5"
                    >
                      <Monitor className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        

      </div>
    );
  }

  return (
    <div className="pb-nav">
      {/* Header */}
      <header className="bg-card shadow-sm sticky top-0 z-40">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-xl font-bold text-foreground">Profile</h1>
          <div></div>
        </div>
      </header>

      {/* Profile Content */}
      <div className="max-w-md mx-auto px-4 py-6">
        {/* Profile Info */}
        <Card className="mb-6">
          <CardContent className="p-6 text-center">
            <div className="w-20 h-20 bg-app-primary rounded-full flex items-center justify-center mx-auto mb-4">
              {user?.profileImageUrl ? (
                <img 
                  src={user.profileImageUrl} 
                  alt="Profile" 
                  className="w-20 h-20 rounded-full object-cover"
                />
              ) : (
                <User className="w-10 h-10 text-white" />
              )}
            </div>
            <h2 className="text-xl font-semibold text-foreground mb-1">
              {user?.firstName || user?.email || 'User'}
            </h2>
            <p className="text-muted-foreground">{user?.email}</p>
            {user?.role && (
              <span className="inline-block px-2 py-1 rounded-full text-xs bg-app-primary text-white mt-2">
                {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
              </span>
            )}
          </CardContent>
        </Card>

        {/* Business Information - Only show for business users */}
        {user?.role === 'business' && (
          <Card className="mb-6">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
                <Building2 className="w-5 h-5 mr-2 text-app-primary" />
                Business Information
              </h3>
              
              <div className="space-y-3">
                {user?.companyName && (
                  <div className="flex justify-between items-center py-2">
                    <span className="text-muted-foreground">Company Name</span>
                    <span className="font-medium text-foreground">{user.companyName}</span>
                  </div>
                )}
                
                {user?.businessType && (
                  <div className="flex justify-between items-center py-2">
                    <span className="text-muted-foreground">Business Type</span>
                    <span className="font-medium text-foreground">{user.businessType}</span>
                  </div>
                )}
                
                {user?.industryType && (
                  <div className="flex justify-between items-center py-2">
                    <span className="text-muted-foreground">Industry</span>
                    <span className="font-medium text-foreground">{user.industryType}</span>
                  </div>
                )}
                
                {(user?.addressStreet || user?.addressCity || user?.addressState || user?.addressCountry) && (
                  <div className="py-2">
                    <span className="text-muted-foreground">Address</span>
                    <div className="mt-1 text-foreground font-medium">
                      {user?.addressStreet && <div>{user.addressStreet}</div>}
                      <div>
                        {[user?.addressCity, user?.addressState, user?.addressZipCode]
                          .filter(Boolean)
                          .join(', ')}
                      </div>
                      {user?.addressCountry && <div>{user.addressCountry}</div>}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Subscription Information */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center">
              <CreditCard className="w-5 h-5 mr-2 text-app-primary" />
              Subscription
            </h3>
            
            <div className="space-y-3">
              {(user as any)?.stripeSubscriptionId ? (
                <>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-muted-foreground">Status</span>
                    <span className={`font-medium px-2 py-1 rounded-full text-xs ${
                      (user as any)?.subscriptionStatus === 'cancelled' 
                        ? 'bg-yellow-100 text-yellow-800' 
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {(user as any)?.subscriptionStatus === 'cancelled' 
                        ? 'Cancelling at end of period' 
                        : 'Active'}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center py-2">
                    <span className="text-muted-foreground">Plan</span>
                    <span className="font-medium text-foreground">
                      {user?.role === 'business' ? 'Business Plan' : 'Premium Plan'}
                    </span>
                  </div>

                  {(user as any)?.subscriptionStatus !== 'cancelled' && (
                    <div className="pt-2">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="text-red-600 border-red-200 hover:bg-red-50"
                          >
                            <AlertTriangle className="w-4 h-4 mr-2" />
                            Cancel Subscription
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Cancel Subscription</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to cancel your subscription? You'll keep access to all premium features until the end of your current billing period.
                              <br /><br />
                              <strong>This action cannot be undone.</strong>
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Keep Subscription</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={handleCancelSubscription}
                              className="bg-red-600 hover:bg-red-700"
                              disabled={cancelMutation.isPending}
                            >
                              {cancelMutation.isPending ? 'Cancelling...' : 'Yes, Cancel'}
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-4">
                  <p className="text-muted-foreground mb-3">No active subscription</p>
                  <Link href="/subscription-plans">
                    <Button size="sm">
                      <CreditCard className="w-4 h-4 mr-2" />
                      View Plans
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Menu Items */}
        <Card>
          <CardContent className="p-0">
            <div className="divide-y divide-gray-100">
              {/* Super Admin Portal */}
              {user?.role === 'super-admin' && (
                <Link href="/super-admin">
                  <button className="w-full p-4 flex items-center space-x-3 hover:bg-purple-50 transition-colors">
                    <Crown className="w-5 h-5 text-purple-600" />
                    <span className="text-purple-600 font-medium">{t('profile.superAdminPortal')}</span>
                  </button>
                </Link>
              )}
              
              {/* Admin Analytics (for admin and super-admin) */}
              {(user?.role === 'admin' || user?.role === 'super-admin') && (
                <Link href="/admin/scan-analytics">
                  <button className="w-full p-4 flex items-center space-x-3 hover:bg-gray-50 transition-colors">
                    <BarChart3 className="w-5 h-5 text-app-medium" />
                    <span className="text-foreground font-medium">{t('profile.aiScanAnalytics')}</span>
                  </button>
                </Link>
              )}
              
              {/* Business Portal */}
              {(user?.role === 'business' || user?.role === 'admin' || user?.role === 'super-admin') && (
                <Link href="/manufacturer">
                  <button className="w-full p-4 flex items-center space-x-3 hover:bg-blue-50 transition-colors">
                    <Building2 className="w-5 h-5 text-blue-600" />
                    <span className="text-blue-600 font-medium">{t('profile.manufacturerPortal')}</span>
                  </button>
                </Link>
              )}
              <button 
                onClick={() => setShowSettings(true)}
                className="w-full p-4 flex items-center space-x-3 hover:bg-gray-50 transition-colors"
              >
                <Settings className="w-5 h-5 text-app-medium" />
                <span className="text-foreground font-medium">{t('profile.settings')}</span>
              </button>
              <button 
                onClick={() => setShowHelp(true)}
                className="w-full p-4 flex items-center space-x-3 hover:bg-gray-50 transition-colors"
              >
                <HelpCircle className="w-5 h-5 text-app-medium" />
                <span className="text-foreground font-medium">{t('profile.helpSupport')}</span>
              </button>
              

              <Separator />
              <button 
                onClick={handleLogout}
                className="w-full p-4 flex items-center space-x-3 hover:bg-red-50 transition-colors text-red-600"
              >
                <LogOut className="w-5 h-5" />
                <span className="font-medium">{t('profile.signOut')}</span>
              </button>
            </div>
          </CardContent>
        </Card>

        {/* App Info */}
        <div className="text-center mt-8 text-sm">
          <p className="text-app-medium">IBuildIt v1.0.0</p>
          <div className="mt-2">
            <p className="font-medium text-gray-700">
              <span className="text-purple-600">scan</span>
              <span className="text-gray-400 mx-1">•</span>
              <span className="text-blue-600">buy</span>
              <span className="text-gray-400 mx-1">•</span>
              <span className="text-green-600">build</span>
            </p>
          </div>
        </div>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <Dialog open={true} onOpenChange={() => setShowSettings(false)}>
          <DialogContent className="max-w-md mx-auto max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-foreground">{t('profile.settings')}</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-6">
              {/* Appearance Settings */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-foreground">{t('profile.appearance')}</h3>
                
                {/* Language Selection */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-foreground">{t('profile.language')}</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setLanguage('en')}
                      className={`flex items-center justify-center gap-2 p-3 rounded-lg border-2 transition-colors ${
                        language === 'en' 
                          ? 'border-primary bg-primary/10' 
                          : 'border-border hover:border-border/80'
                      }`}
                    >
                      <Languages className="w-4 h-4" />
                      <span className="text-sm font-medium">English</span>
                    </button>
                    <button
                      onClick={() => setLanguage('fr')}
                      className={`flex items-center justify-center gap-2 p-3 rounded-lg border-2 transition-colors ${
                        language === 'fr' 
                          ? 'border-primary bg-primary/10' 
                          : 'border-border hover:border-border/80'
                      }`}
                    >
                      <Languages className="w-4 h-4" />
                      <span className="text-sm font-medium">Français</span>
                    </button>
                  </div>
                </div>
                
                {/* Theme Selection */}
                <div className="space-y-3">
                  <Label className="text-sm font-medium text-foreground">{t('profile.theme')}</Label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => setTheme('light')}
                      className={`flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-colors ${
                        theme === 'light' 
                          ? 'border-primary bg-primary/10' 
                          : 'border-border hover:border-border/80'
                      }`}
                    >
                      <Sun className="w-5 h-5" />
                      <span className="text-xs font-medium">{t('profile.light')}</span>
                    </button>
                    <button
                      onClick={() => setTheme('dark')}
                      className={`flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-colors ${
                        theme === 'dark' 
                          ? 'border-primary bg-primary/10' 
                          : 'border-border hover:border-border/80'
                      }`}
                    >
                      <Moon className="w-5 h-5" />
                      <span className="text-xs font-medium">{t('profile.dark')}</span>
                    </button>
                    <button
                      onClick={() => setTheme('system')}
                      className={`flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-colors ${
                        theme === 'system' 
                          ? 'border-primary bg-primary/10' 
                          : 'border-border hover:border-border/80'
                      }`}
                    >
                      <Monitor className="w-5 h-5" />
                      <span className="text-xs font-medium">{t('profile.system')}</span>
                    </button>
                  </div>
                </div>
              </div>

              <Separator />

              {/* App Preferences */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-foreground">{t('profile.appPreferences')}</h3>
                
                <div className="space-y-4">
                  {/* Notifications */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Bell className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <Label className="text-sm font-medium text-foreground">{t('profile.notifications')}</Label>
                        <p className="text-xs text-muted-foreground">{t('profile.notificationDesc')}</p>
                      </div>
                    </div>
                    <Switch 
                      checked={notifications} 
                      onCheckedChange={setNotifications}
                    />
                  </div>

                  {/* Sound Effects */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Volume2 className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <Label className="text-sm font-medium text-foreground">{t('profile.soundEffects')}</Label>
                        <p className="text-xs text-muted-foreground">{t('profile.soundDesc')}</p>
                      </div>
                    </div>
                    <Switch 
                      checked={soundEffects} 
                      onCheckedChange={setSoundEffects}
                    />
                  </div>

                  {/* Auto Scan */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Scan className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <Label className="text-sm font-medium text-foreground">{t('profile.autoScan')}</Label>
                        <p className="text-xs text-muted-foreground">{t('profile.autoScanDesc')}</p>
                      </div>
                    </div>
                    <Switch 
                      checked={autoScan} 
                      onCheckedChange={setAutoScan}
                    />
                  </div>

                  {/* High Quality Images */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Eye className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <Label className="text-sm font-medium text-foreground">{t('profile.highQuality')}</Label>
                        <p className="text-xs text-muted-foreground">{t('profile.highQualityDesc')}</p>
                      </div>
                    </div>
                    <Switch 
                      checked={highQualityImages} 
                      onCheckedChange={setHighQualityImages}
                    />
                  </div>
                </div>
              </div>

              <Separator />

              {/* Account Information */}
              <div className="space-y-3">
                <h3 className="text-lg font-semibold text-foreground">{t('profile.account')}</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Email:</span>
                    <span className="text-foreground">
                      {user?.email || 'Not provided'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Role:</span>
                    <span className="text-foreground capitalize">
                      {user?.role || 'User'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Auth Provider:</span>
                    <span className="text-foreground capitalize">
                      {user?.authProvider || 'Local'}
                    </span>
                  </div>
                </div>
              </div>

              <Separator />

              {/* App Information */}
              <div className="space-y-2 text-sm">
                <h3 className="text-lg font-semibold text-foreground">{t('profile.about')}</h3>
                <div className="space-y-1 text-muted-foreground">
                  <p>AssemblrAI v1.0.0</p>
                  <p className="font-medium">
                    <span className="text-purple-600">Scan</span>
                    <span className="mx-1">•</span>
                    <span className="text-blue-600">Shop</span>
                    <span className="mx-1">•</span>
                    <span className="text-green-600">Build</span>
                  </p>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Help & Support Modal */}
      {showHelp && (
        <Dialog open={true} onOpenChange={() => setShowHelp(false)}>
          <DialogContent className="max-w-md mx-auto">
            <DialogHeader>
              <DialogTitle className="text-app-dark">Help & Support</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-start space-x-3 p-3 bg-app-light rounded-lg">
                  <Mail className="w-5 h-5 text-app-primary mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-medium text-app-dark text-sm">Email Support</h4>
                    <p className="text-app-medium text-sm">hello@assemblrai.ca</p>
                    <p className="text-xs text-app-medium mt-1">Response within 24 hours</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3 p-3 bg-app-light rounded-lg">
                  <MessageCircle className="w-5 h-5 text-app-primary mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-medium text-app-dark text-sm">Live Chat</h4>
                    <p className="text-app-medium text-sm">Available Mon-Fri, 9AM-5PM EST</p>
                    <p className="text-xs text-app-medium mt-1">For technical assistance</p>
                  </div>
                </div>

                <div className="pt-2">
                  <h4 className="font-medium text-app-dark text-sm mb-2">Common Questions</h4>
                  <ul className="text-sm text-app-medium space-y-1">
                    <li>• How to upload assembly videos</li>
                    <li>• Troubleshooting video playback</li>
                    <li>• Managing product reviews</li>
                    <li>• Partnership applications</li>
                  </ul>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
