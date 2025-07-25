import { useState, useEffect } from "react";
import { Search, QrCode, User, Bolt, Upload, TrendingUp, Building2, LogOut, Camera } from "lucide-react";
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

import { SponsorDashboard } from "@/components/sponsor-dashboard";
import { PartnershipDashboard } from "@/components/partnership-dashboard-simple";
import CopyrightNotice from "@/components/copyright-notice";
import { AIFurnitureScanner } from "@/components/ai-furniture-scanner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
  const [currentView, setCurrentView] = useState<"home" | "category" | "all" | "all-categories">("home");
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
    setShowVideoPlayer(false);
    setShowReviewForm(true);
  };

  const handleCategorySelect = (category: string) => {
    // Reset modal states when navigating to category view
    setShowVideoPlayer(false);
    setShowReviewForm(false);
    setSelectedProduct(null);
    setSelectedCategory(category);
    setCurrentView("category");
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

  const handleLogout = () => {
    window.location.href = "/api/logout";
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
    return <CategoryProducts category={selectedCategory} onBack={handleBackToHome} onProductSelect={handleProductSelect} />;
  }

  if (currentView === "all") {
    return <AllProducts onBack={handleBackToHome} onProductSelect={handleProductSelect} initialSearchQuery={searchQuery} />;
  }

  if (currentView === "all-categories") {
    return <AllCategories onBack={handleBackToHome} onCategorySelect={handleCategorySelect} />;
  }

  return (
    <div className="pb-nav bg-app-surface-subtle mobile-container">
      {/* Header */}
      <header className="bg-app-surface shadow-sm sticky top-0 z-40 border-b border-gray-200/60">
        <div className="container-safe py-2 px-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 gradient-primary rounded-xl flex items-center justify-center shadow-sm">
                <Bolt className="text-white w-4 h-4" />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-bold text-app-dark tracking-tight">I BUILD IT</h1>
                <div className="text-xs text-app-medium font-medium hidden sm:block">Furniture Assembly Platform</div>
              </div>
            </div>
            <div className="flex items-center space-x-1 overflow-x-auto">
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-app-medium hover:text-app-dark hover:bg-app-light/50 rounded-lg p-2.5 min-w-[40px] touch-target"
                onClick={handleSearchToggle}
                title="Search Products"
              >
                <Search className="w-4 h-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-app-medium hover:text-app-dark hover:bg-app-light/50 rounded-lg p-2.5 min-w-[40px] touch-target hidden sm:flex"
                onClick={() => {
                  setManufacturerInitialTab("upload");
                  setShowManufacturerPanel(true);
                }}
                title="User Portal"
              >
                <User className="w-4 h-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-app-medium hover:text-app-dark hover:bg-app-light/50 rounded-lg p-2.5 min-w-[40px] touch-target hidden md:flex"
                onClick={() => setShowSponsorDashboard(true)}
                title="Sponsor Dashboard"
              >
                <TrendingUp className="w-4 h-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-app-medium hover:text-app-dark hover:bg-app-light/50 rounded-lg p-2.5 min-w-[40px] touch-target hidden md:flex"
                onClick={() => setShowPartnershipDashboard(true)}
                title="Partnership Dashboard"
              >
                <Building2 className="w-4 h-4" />
              </Button>
              {user && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-app-medium hover:text-app-dark hover:bg-app-light/50 rounded-lg p-2.5 min-w-[40px] touch-target"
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
            <div className="mt-3 flex space-x-2">
              <Input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSearchSubmit()}
                className="flex-1 text-sm h-9 focus:ring-app-primary focus:border-app-primary"
                autoFocus
              />
              <Button
                onClick={handleSearchSubmit}
                size="sm"
                disabled={!searchQuery.trim()}
                className="bg-app-primary text-white hover:bg-blue-600 px-3 h-9"
              >
                <Search className="w-4 h-4" />
              </Button>
            </div>
          )}
          
          <div className="text-center">
            <p className="text-app-primary text-base font-bold tracking-wide bg-gradient-to-r from-app-primary to-blue-600 bg-clip-text text-transparent">
              HOME FURNITURE BUILDING MADE EASY
            </p>
          </div>
        </div>
      </header>

      {/* Quick Actions */}
      <section className="container-safe py-4 px-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* QR Scanner */}
          <div className="gradient-primary rounded-xl p-4 text-white shadow-sm animate-fade-in-up mobile-friendly">
            <QrCode className="w-7 h-7 mb-3" />
            <h3 className="font-bold text-sm mb-2">Scan QR Code</h3>
            <p className="text-blue-100 text-xs mb-3 leading-relaxed">
              Find assembly videos instantly
            </p>
            <Button 
              onClick={() => setShowQRScanner(true)}
              size="sm"
              className="bg-white text-app-primary hover:bg-gray-50 text-sm font-semibold w-full py-2.5 rounded-lg shadow-sm touch-target mobile-friendly"
            >
              <QrCode className="w-4 h-4 mr-2" />
              Start Scanning
            </Button>
          </div>

          {/* AI Scanner */}
          <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl p-4 text-white shadow-sm animate-fade-in-up mobile-friendly" style={{animationDelay: '0.05s'}}>
            <Camera className="w-7 h-7 mb-3" />
            <h3 className="font-bold text-sm mb-2">AI Furniture Scanner</h3>
            <p className="text-purple-100 text-xs mb-3 leading-relaxed">
              Take photo to identify furniture
            </p>
            <Button 
              onClick={() => {
                console.log('AI Scanner button clicked');
                setShowAIScanner(true);
              }}
              size="sm"
              className="bg-white text-purple-600 hover:bg-gray-50 text-sm font-semibold w-full py-2.5 rounded-lg shadow-sm touch-target mobile-friendly"
            >
              <Camera className="w-4 h-4 mr-2" />
              Take Photo
            </Button>
          </div>

          {/* Video Upload */}
          <div className="gradient-secondary rounded-xl p-4 text-white shadow-sm animate-fade-in-up mobile-friendly" style={{animationDelay: '0.1s'}}>
            <Upload className="w-7 h-7 mb-3" />
            <h3 className="font-bold text-sm mb-2">Share Videos</h3>
            <p className="text-green-100 text-xs mb-3 leading-relaxed">
              Upload assembly tutorials
            </p>
            <Button 
              onClick={() => {
                setManufacturerInitialTab("upload");
                setShowManufacturerPanel(true);
              }}
              size="sm"
              className="bg-white text-app-secondary hover:bg-gray-50 text-sm font-semibold w-full py-2.5 rounded-lg shadow-sm touch-target mobile-friendly"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload Video
            </Button>
          </div>
        </div>

        {/* Retailer Integration Feature */}
        <div className="card-elevated mt-4 p-4 animate-fade-in-up" style={{animationDelay: '0.2s'}}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-base text-app-dark">🆕 Shop Major Retailers</h3>
            <div className="flex space-x-1 text-lg">
              <span>🛋️</span>
              <span>🏠</span>
              <span>🔨</span>
            </div>
          </div>
          <p className="text-xs text-app-medium mb-4 leading-relaxed">
            Browse and import assembly videos from IKEA, Wayfair, and Home Depot catalogs
          </p>
          <Button
            onClick={() => {
              setManufacturerInitialTab("browse");
              setShowManufacturerPanel(true);
            }}
            variant="outline"
            size="sm"
            className="w-full border-2 border-app-primary text-app-primary hover:bg-app-primary hover:text-white font-semibold py-2 rounded-lg transition-all duration-200 text-xs"
          >
            Browse Retailers
          </Button>
        </div>
      </section>

      {/* Search Bar */}
      <section className="container-safe pb-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-app-medium w-4 h-4" />
          <Input
            type="text"
            placeholder="Search furniture or brand..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 pr-4 py-3 bg-white border-gray-200/60 focus:ring-2 focus:ring-app-primary focus:border-app-primary rounded-xl text-sm shadow-sm"
          />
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

      <AIFurnitureScanner
        isOpen={showAIScanner}
        onClose={() => setShowAIScanner(false)}
        onProductSelect={handleProductSelect}
      />

      {/* Copyright Footer */}  
      <footer className="container-safe pb-24">
        <CopyrightNotice context="footer" />
      </footer>
    </div>
  );
}
