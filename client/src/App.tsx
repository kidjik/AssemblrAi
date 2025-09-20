/*
 * AssemblrAI - AI Powered Consumer & Business Platform
 * Copyright (c) 2025 Mitchell Cayer Chabot, Founder and Owner
 * All rights reserved. Unauthorized copying or distribution is prohibited.
 * Contact: hello@assemblrai.ca
 */

import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Categories from "@/pages/categories";
import Reviews from "@/pages/reviews";
import Profile from "@/pages/profile";
import CopyrightPolicy from "@/pages/copyright-policy";
import TermsOfService from "@/pages/terms-of-service";
import PrivacyPolicy from "@/pages/privacy-policy";
import ConditionsUtilisation from "@/pages/conditions-utilisation";
import PolitiqueConfidentialite from "@/pages/politique-confidentialite";
import AllCategories from "@/pages/all-categories";
import AdminScanAnalytics from "@/pages/admin-scan-analytics";
import { AdminLogin } from "@/pages/admin-login";
import ScanHistory from "@/pages/scan-history";
import Community from "@/pages/community";
import AITraining from "@/pages/ai-training";
import CommunityTraining from "@/pages/community-training";
import ManufacturerPortal from "@/pages/manufacturer-portal";
import SuperAdminPortal from "@/pages/super-admin-portal";
import SubscriptionPlans from "@/pages/subscription-plans";
import ResetPassword from "@/pages/reset-password";
import VilsDashboard from "@/pages/vils-dashboard";

import BottomNav from "@/components/bottom-nav";
import { ThemeProvider } from "@/hooks/useTheme";
import { LanguageProvider } from "@/hooks/useLanguage";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <Switch>
        <Route path="/landing" component={Landing} />
        <Route path="/login" component={Login} />
        <Route path="/">
          {() => {
            if (isLoading) {
              return (
                <div className="min-h-screen flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                    <p className="text-gray-600">Loading...</p>
                  </div>
                </div>
              );
            }
            
            // Show landing page for unauthenticated users
            if (!isAuthenticated) {
              return <Landing />;
            }
            
            // Show home page for authenticated users
            return <Home />;
          }}
        </Route>
        <Route path="/home" component={Home} />
        <Route path="/categories" component={Categories} />
        <Route path="/reviews" component={Reviews} />
        <Route path="/profile" component={Profile} />
        <Route path="/copyright-policy" component={CopyrightPolicy} />
        <Route path="/terms-of-service" component={TermsOfService} />
        <Route path="/privacy-policy" component={PrivacyPolicy} />
        <Route path="/conditions-utilisation" component={ConditionsUtilisation} />
        <Route path="/politique-confidentialite" component={PolitiqueConfidentialite} />
        <Route path="/all-categories">
          {() => <AllCategories onBack={() => window.history.back()} onCategorySelect={(cat) => window.location.href = `/categories?category=${cat}`} />}
        </Route>
        <Route path="/scan-history" component={ScanHistory} />
        <Route path="/community" component={Community} />
        <Route path="/community-training" component={CommunityTraining} />
        <Route path="/ai-training" component={AITraining} />
        <Route path="/admin/login" component={AdminLogin} />
        <Route path="/admin/scan-analytics" component={AdminScanAnalytics} />
        <Route path="/admin-scan-analytics" component={AdminScanAnalytics} />
        <Route path="/manufacturer" component={ManufacturerPortal} />
        <Route path="/vils" component={VilsDashboard} />
        <Route path="/vils-dashboard" component={VilsDashboard} />
        <Route path="/super-admin" component={SuperAdminPortal} />
        <Route path="/subscription" component={SubscriptionPlans} />
        <Route path="/reset-password" component={ResetPassword} />

        <Route component={NotFound} />
      </Switch>
      {isAuthenticated && <BottomNav />}
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <ThemeProvider defaultTheme="system" storageKey="assemblr-ui-theme">
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </ThemeProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
