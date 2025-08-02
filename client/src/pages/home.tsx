import { useState, useEffect } from "react";
import { Search, QrCode, User, Bolt, Upload, TrendingUp, Building2, LogOut, Camera, DollarSign } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import QRScanner from "@/components/qr-scanner";
import VideoPlayer from "@/components/video-player";
import ReviewForm from "@/components/review-form";
import ManufacturerPanel from "@/components/manufacturer-panel";
import RoomCategories from "@/components/room-categories";
import FeaturedVideos from "@/components/featured-videos";
import RecentReviews from "@/components/recent-reviews";
import CategoryProducts from "@/pages/category-products";
import AllProducts from "./all-products";
import AllCategories from "./all-categories";
import TrendingFurniture from "@/components/trending-furniture";
import homeVisionLogo from "@/assets/home-vision-logo.svg";

import { SponsorDashboard } from "@/components/sponsor-dashboard";
import { PartnershipDashboard } from "@/components/partnership-dashboard-simple";
import CopyrightNotice from "@/components/copyright-notice";
import { AIProductScanner } from "@/components/ai-furniture-scanner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Product } from "@shared/schema";

export default function Home() {
  const { user } = useAuth();
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [showManufacturerPanel, setShowManufacturerPanel] = useState(false);
  const [manufacturerInitialTab, setManufacturerInitialTab] = useState<"upload" | "browse">("upload");
  const [showSponsorDashboard, setShowSponsorDashboard] = useState(false);
  const [showPartnershipDashboard, setShowPartnershipDashboard] = useState(false);
  const [showAIScanner, setShowAIScanner] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [currentView, setCurrentView] = useState<"home" | "category" | "all" | "all-categories" | "whats-hot">("home");
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  // Reset view to home when component mounts (fixes bottom nav Home button)
  useEffect(() => {
    console.log('HOME - Component mounted, resetting to home view');
    setCurrentView("home");
    setSelectedCategory("");
  }, []);

  const handleProductSelect = (product: Product) => {
    console.log('Home - Product selected:', product.name);
    console.log('Current states - showVideoPlayer:', showVideoPlayer, 'selectedProduct:', selectedProduct?.name);
    
    // Reset all modal states first
    setShowVideoPlayer(false);
    setShowReviewForm(false);
    
    // Use functional state updates to ensure proper sequencing
    setSelectedProduct(product);
    
    // Use a small timeout to ensure the product state is set before opening modal
    requestAnimationFrame(() => {
      console.log('Opening modal for:', product.name);
      setShowVideoPlayer(true);
    });
  };

  const handleQRScanResult = (product: Product) => {
    setSelectedProduct(product);
    setShowQRScanner(false);
    setShowVideoPlayer(true);
  };

  const handleVideoClose = () => {
    console.log('Manually closing video player and clearing product');
    setShowVideoPlayer(false);
    setSelectedProduct(null);
  };

  const handleReviewOpen = () => {
    console.log('HOME - handleReviewOpen called! selectedProduct:', selectedProduct?.name);
    console.log('HOME - Setting showVideoPlayer to false, showReviewForm to true');
    setShowVideoPlayer(false);
    setShowReviewForm(true);
  };

  const handleCategorySelect = (category: string) => {
    // Reset modal states when navigating to category view
    setShowVideoPlayer(false);
    setShowReviewForm(false);
    setSelectedProduct(null);
    setSelectedCategory(category);
    
    if (category === "whats-hot") {
      setCurrentView("whats-hot");
    } else {
      setCurrentView("category");
    }
  };

  const handleViewAllProducts = () => {
    // Reset modal states when navigating to all products view
    setShowVideoPlayer(false);
    setShowReviewForm(false);
    setSelectedProduct(null);
    setCurrentView("all");
  };

  const handleViewAllCategories = () => {
    // Reset modal states when navigating to all categories view
    setShowVideoPlayer(false);
    setShowReviewForm(false);
    setSelectedProduct(null);
    setCurrentView("all-categories");
  };

  const handleBackToHome = () => {
    console.log('HOME - handleBackToHome called');
    console.log('HOME - Current view before change:', currentView);
    // Reset modal states when navigating back to home
    setShowVideoPlayer(false);
    setShowReviewForm(false);
    setSelectedProduct(null);
    setCurrentView("home");
    setSelectedCategory("");
    console.log('HOME - View changed to home');
  };

  const handleLogout = async () => {
    try {
      // Clear any local state first
      setShowVideoPlayer(false);
      setShowReviewForm(false);
      setSelectedProduct(null);
      setCurrentView("home");
      
      // Force a hard logout by clearing session and redirecting
      window.location.href = "/api/logout";
    } catch (error) {
      console.error('Logout failed:', error);
      // Fallback: redirect to home
      window.location.href = "/";
    }
  };

  const handleSearchToggle = () => {
    setShowSearch(!showSearch);
    if (showSearch) {
      setSearchQuery("");
    }
  };

  const handleSearchSubmit = () => {
    if (searchQuery.trim()) {
      // Navigate to all products view with search query
      setCurrentView("all");
      setShowSearch(false);
    }
  };

  // Render different views based on current view
  if (currentView === "category") {
    return <CategoryProducts 
      category={selectedCategory} 
      onBack={handleBackToHome} 
      onProductSelect={handleProductSelect}
      onReviewOpen={(product) => {
        setSelectedProduct(product);
        handleReviewOpen();
      }}
    />;
  }

  if (currentView === "all") {
    return <AllProducts onBack={handleBackToHome} onProductSelect={handleProductSelect} initialSearchQuery={searchQuery} />;
  }

  if (currentView === "all-categories") {
    return <AllCategories onBack={handleBackToHome} onCategorySelect={handleCategorySelect} />;
  }

  if (currentView === "whats-hot") {
    return (
      <div className="pb-nav bg-app-surface-subtle min-h-screen">
        <header className="bg-app-surface shadow-sm sticky top-0 z-40 border-b border-gray-200/60">
          <div className="container-safe py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleBackToHome}
                  className="text-app-primary border-app-primary hover:bg-app-primary hover:text-white transition-colors"
                >
                  ← Back
                </Button>
                <div>
                  <h1 className="text-lg font-bold text-app-dark">What's Hot 🔥</h1>
                  <p className="text-xs text-app-medium">2025 Trending Furniture</p>
                </div>
              </div>
            </div>
          </div>
        </header>
        
        <div className="container-safe py-6">
          <TrendingFurniture />
        </div>
      </div>
    );
  }

  return (
    <div className="pb-nav bg-app-surface-subtle min-h-screen">
      {/* Header */}
      <header className="bg-gradient-to-r from-purple-50 via-blue-50 to-indigo-100 shadow-sm sticky top-0 z-40 border-b border-purple-200/60">
        <div className="container-safe py-2">
          <div className="flex items-center justify-between">
            {/* Compact Logo and Title */}
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6">
                <img src={homeVisionLogo} alt="Home Vision AI Logo" className="w-full h-full" />
              </div>
              <div className="flex items-center space-x-1">
                <h1 className="text-sm font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  Home Vision AI
                </h1>
                <span className="hidden sm:flex text-xs text-gray-500 items-center space-x-1">
                  <span className="text-purple-600">See</span>
                  <span>•</span>
                  <span className="text-blue-600">Shop</span>
                  <span>•</span>
                  <span className="text-green-600">Own</span>
                </span>
              </div>
            </div>
            
            {/* Compact Action Buttons */}
            <div className="flex items-center space-x-1">
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-app-medium hover:text-app-dark hover:bg-app-light/50 rounded-md p-1 min-w-0"
                onClick={handleSearchToggle}
                title="Search Products"
              >
                <Search className="w-4 h-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-app-medium hover:text-app-dark hover:bg-app-light/50 rounded-md p-1 min-w-0"
                onClick={() => {
                  console.log('AI Scanner button clicked');
                  setShowAIScanner(true);
                }}
                title="AI Product Scanner"
              >
                <Bolt className="w-4 h-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-app-medium hover:text-app-dark hover:bg-app-light/50 rounded-md p-1 min-w-0"
                onClick={() => {
                  setManufacturerInitialTab("upload");
                  setShowManufacturerPanel(true);
                }}
                title="User Portal"
              >
                <User className="w-4 h-4" />
              </Button>
              {user && (user.role === 'admin' || user.role === 'sponsor') && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-app-medium hover:text-app-dark hover:bg-app-light/50 rounded-md p-1 min-w-0"
                  onClick={() => setShowSponsorDashboard(true)}
                  title="Sponsor Dashboard"
                >
                  <TrendingUp className="w-4 h-4" />
                </Button>
              )}
              {user && user.role === 'admin' && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-app-medium hover:text-app-dark hover:bg-app-light/50 rounded-md p-1 min-w-0"
                  onClick={() => window.location.href = '/affiliate-dashboard'}
                  title="Affiliate Revenue Dashboard"
                >
                  <DollarSign className="w-4 h-4" />
                </Button>
              )}
              {user && (user.role === 'admin' || user.role === 'manufacturer') && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-app-medium hover:text-app-dark hover:bg-app-light/50 rounded-md p-1 min-w-0"
                  onClick={() => setShowPartnershipDashboard(true)}
                  title="Partnership Dashboard"
                >
                  <Building2 className="w-4 h-4" />
                </Button>
              )}
              {user && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-app-medium hover:text-app-dark hover:bg-app-light/50 rounded-md p-1 min-w-0"
                  onClick={handleLogout}
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
          {/* Search Bar */}
          {showSearch && (
            <div className="mt-2 flex space-x-2">
              <Input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSearchSubmit()}
                className="flex-1 text-sm h-8 focus:ring-app-primary focus:border-app-primary"
                autoFocus
              />
              <Button
                onClick={handleSearchSubmit}
                size="sm"
                disabled={!searchQuery.trim()}
                className="bg-app-primary text-white hover:bg-blue-600 px-2 h-8"
              >
                <Search className="w-3 h-3" />
              </Button>
            </div>
          )}
        </div>
      </header>

      {/* Quick Actions */}
      <section className="container-safe py-4">
        <div className="grid grid-cols-3 gap-2">
          {/* QR Scanner */}
          <div className="gradient-primary rounded-xl p-3 text-white shadow-sm animate-fade-in-up">
            <QrCode className="w-6 h-6 mb-2" />
            <h3 className="font-bold text-xs mb-1">Scan QR</h3>
            <p className="text-blue-100 text-xs mb-2 leading-relaxed">
              Quick access
            </p>
            <Button 
              onClick={() => setShowQRScanner(true)}
              size="sm"
              className="bg-white text-app-primary hover:bg-gray-50 text-xs font-semibold w-full py-1 rounded-lg shadow-sm"
            >
              <QrCode className="w-3 h-3 mr-1" />
              Scan
            </Button>
          </div>

          {/* AI Scanner */}
          <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl p-3 text-white shadow-sm animate-fade-in-up" style={{animationDelay: '0.05s'}}>
            <Camera className="w-6 h-6 mb-2" />
            <h3 className="font-bold text-xs mb-1">AI Scan</h3>
            <p className="text-purple-100 text-xs mb-2 leading-relaxed">
              AI + QR scan
            </p>
            <Button 
              onClick={() => {
                console.log('AI Scanner button clicked');
                setShowAIScanner(true);
              }}
              size="sm"
              className="bg-white text-purple-600 hover:bg-gray-50 text-xs font-semibold w-full py-1 rounded-lg shadow-sm"
            >
              <Camera className="w-3 h-3 mr-1" />
              Scan
            </Button>
          </div>

          {/* Video Upload */}
          <div className="gradient-secondary rounded-xl p-3 text-white shadow-sm animate-fade-in-up" style={{animationDelay: '0.1s'}}>
            <Upload className="w-6 h-6 mb-2" />
            <h3 className="font-bold text-xs mb-1">Share</h3>
            <p className="text-green-100 text-xs mb-2 leading-relaxed">
              Upload video
            </p>
            <Button 
              onClick={() => {
                setManufacturerInitialTab("upload");
                setShowManufacturerPanel(true);
              }}
              size="sm"
              className="bg-white text-app-secondary hover:bg-gray-50 text-xs font-semibold w-full py-1 rounded-lg shadow-sm"
            >
              <Upload className="w-3 h-3 mr-1" />
              Share
            </Button>
          </div>
        </div>


      </section>



      {/* Room Categories */}
      <RoomCategories 
        onProductSelect={handleProductSelect} 
        onCategorySelect={handleCategorySelect}
        onViewAll={handleViewAllCategories}
      />

      {/* Featured Videos */}
      <FeaturedVideos onProductSelect={handleProductSelect} onViewAll={handleViewAllProducts} />

      {/* Recent Reviews */}
      <RecentReviews />

      {/* Modals */}
      {showQRScanner && (
        <QRScanner
          isOpen={showQRScanner}
          onClose={() => setShowQRScanner(false)}
          onScanResult={handleQRScanResult}
        />
      )}

      {/* VideoPlayer - always render but control visibility */}
      <VideoPlayer
        key={selectedProduct?.id || 'no-product'}
        isOpen={showVideoPlayer && selectedProduct !== null}
        onClose={handleVideoClose}
        product={selectedProduct || undefined}
        onReviewOpen={handleReviewOpen}
      />

      {showReviewForm && selectedProduct && (
        <ReviewForm
          isOpen={showReviewForm}
          onClose={() => setShowReviewForm(false)}
          product={selectedProduct}
        />
      )}

      {showManufacturerPanel && (
        <ManufacturerPanel
          isOpen={showManufacturerPanel}
          onClose={() => setShowManufacturerPanel(false)}
          initialTab={manufacturerInitialTab}
        />
      )}

      <SponsorDashboard 
        isOpen={showSponsorDashboard} 
        onClose={() => setShowSponsorDashboard(false)} 
      />
      
      <PartnershipDashboard 
        isOpen={showPartnershipDashboard} 
        onClose={() => setShowPartnershipDashboard(false)} 
      />

      <AIProductScanner
        isOpen={showAIScanner}
        onClose={() => setShowAIScanner(false)}
        onProductSelect={handleProductSelect}
      />

      {/* Copyright Footer */}  
      <footer className="container-safe pb-24">
        <CopyrightNotice context="footer" />
        <div className="text-center mt-4 text-xs text-gray-500 space-y-1">
          <div className="flex justify-center space-x-4">
            <Link href="/terms-of-service" className="hover:text-blue-600 hover:underline">Terms of Service</Link>
            <Link href="/privacy-policy" className="hover:text-blue-600 hover:underline">Privacy Policy</Link>
            <Link href="/copyright-policy" className="hover:text-blue-600 hover:underline">Copyright Policy</Link>
          </div>
          <p className="text-gray-400">
            Home Vision AI is free to use • We earn revenue through affiliate commissions and sponsorships
          </p>
        </div>
      </footer>
    </div>
  );
}
