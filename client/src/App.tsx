import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Landing from "@/pages/landing";
import Categories from "@/pages/categories";
import Reviews from "@/pages/reviews";
import Profile from "@/pages/profile";
import CopyrightPolicy from "@/pages/copyright-policy";
import AllCategories from "@/pages/all-categories";
import BottomNav from "@/components/bottom-nav";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <div className="min-h-screen bg-app-light">
      <Switch>
        {/* Always show landing page at /landing route */}
        <Route path="/landing" component={Landing} />
        
        {/* Show loading state only while checking auth */}
        {isLoading ? (
          <Route path="/">
            {() => (
              <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading...</p>
                </div>
              </div>
            )}
          </Route>
        ) : (
          <>
            {/* Main app routes - accessible by both guests and authenticated users */}
            <Route path="/" component={Home} />
            <Route path="/categories" component={Categories} />
            <Route path="/reviews" component={Reviews} />
            <Route path="/profile" component={Profile} />
            <Route path="/copyright-policy" component={CopyrightPolicy} />
            <Route path="/all-categories">
              {() => <AllCategories onBack={() => window.history.back()} onCategorySelect={(cat) => window.location.href = `/categories?category=${cat}`} />}
            </Route>
          </>
        )}
        <Route component={NotFound} />
      </Switch>
      <BottomNav />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
