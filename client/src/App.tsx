import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import Categories from "@/pages/categories";
import Reviews from "@/pages/reviews";
import Profile from "@/pages/profile";
import CopyrightPolicy from "@/pages/copyright-policy";
import BottomNav from "@/components/bottom-nav";

function Router() {
  return (
    <div className="min-h-screen bg-app-light">
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/categories" component={Categories} />
        <Route path="/reviews" component={Reviews} />
        <Route path="/profile" component={Profile} />
        <Route path="/copyright-policy" component={CopyrightPolicy} />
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
