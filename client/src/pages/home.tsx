import { useState } from "react";
import { Search, QrCode, User, Bolt, Upload, TrendingUp, Building2 } from "lucide-react";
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
import { PartnershipDashboard } from "@/components/partnership-dashboard";
import CopyrightNotice from "@/components/copyright-notice";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Product } from "@shared/schema";

export default function Home() {
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [showManufacturerPanel, setShowManufacturerPanel] = useState(false);
  const [manufacturerInitialTab, setManufacturerInitialTab] = useState<"upload" | "browse">("upload");
  const [showSponsorDashboard, setShowSponsorDashboard] = useState(false);
  const [showPartnershipDashboard, setShowPartnershipDashboard] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentView, setCurrentView] = useState<"home" | "category" | "all" | "all-categories">("home");
  const [selectedCategory, setSelectedCategory] = useState<string>("");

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
    console.log('Navigating back to home - resetting modal states');
    // Reset modal states when navigating back to home
    setShowVideoPlayer(false);
    setShowReviewForm(false);
    setSelectedProduct(null);
    setCurrentView("home");
    setSelectedCategory("");
  };

  // Render different views based on current view
  if (currentView === "category") {
    return <CategoryProducts category={selectedCategory} onBack={handleBackToHome} onProductSelect={handleProductSelect} />;
  }

  if (currentView === "all") {
    return <AllProducts onBack={handleBackToHome} onProductSelect={handleProductSelect} />;
  }

  if (currentView === "all-categories") {
    return <AllCategories onBack={handleBackToHome} onCategorySelect={handleCategorySelect} />;
  }

  return (
    <div className="pb-nav bg-app-surface-subtle min-h-screen">
      {/* Header */}
      <header className="bg-app-surface shadow-sm sticky top-0 z-40 border-b border-gray-200/60">
        <div className="container-safe py-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 gradient-primary rounded-2xl flex items-center justify-center shadow-lg">
                <Bolt className="text-white w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-app-dark tracking-tight">I BUILD IT</h1>
                <div className="text-sm text-app-medium font-medium">Assembly Platform</div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm" className="text-app-medium hover:text-app-dark hover:bg-app-light/50 rounded-xl">
                <Search className="w-5 h-5" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-app-medium hover:text-app-dark hover:bg-app-light/50 rounded-xl"
                onClick={() => {
                  setManufacturerInitialTab("upload");
                  setShowManufacturerPanel(true);
                }}
              >
                <User className="w-5 h-5" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-app-medium hover:text-app-dark hover:bg-app-light/50 rounded-xl"
                onClick={() => setShowSponsorDashboard(true)}
                title="Sponsor Dashboard"
              >
                <TrendingUp className="w-5 h-5" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-app-medium hover:text-app-dark hover:bg-app-light/50 rounded-xl"
                onClick={() => setShowPartnershipDashboard(true)}
                title="Partnership Dashboard"
              >
                <Building2 className="w-5 h-5" />
              </Button>
            </div>
          </div>
          <div className="text-center">
            <p className="text-app-primary text-xl font-bold tracking-wide bg-gradient-to-r from-app-primary to-blue-600 bg-clip-text text-transparent">
              HOME FURNITURE BUILDING MADE EASY
            </p>
          </div>
        </div>
      </header>

      {/* Quick Actions */}
      <section className="container-safe py-6">
        <div className="grid grid-cols-2 gap-4">
          {/* QR Scanner */}
          <div className="gradient-primary rounded-2xl p-5 text-white shadow-md animate-fade-in-up">
            <QrCode className="w-10 h-10 mb-3" />
            <h3 className="font-bold text-base mb-2">Scan QR Code</h3>
            <p className="text-blue-100 text-sm mb-4 leading-relaxed">
              Quick access to assembly instructions
            </p>
            <Button 
              onClick={() => setShowQRScanner(true)}
              size="sm"
              className="bg-white text-app-primary hover:bg-gray-50 text-sm font-semibold w-full py-2 rounded-xl shadow-sm"
            >
              <QrCode className="w-4 h-4 mr-2" />
              Scan Now
            </Button>
          </div>

          {/* Video Upload */}
          <div className="gradient-secondary rounded-2xl p-5 text-white shadow-md animate-fade-in-up" style={{animationDelay: '0.1s'}}>
            <Upload className="w-10 h-10 mb-3" />
            <h3 className="font-bold text-base mb-2">Upload Video</h3>
            <p className="text-green-100 text-sm mb-4 leading-relaxed">
              Share your assembly instructions
            </p>
            <Button 
              onClick={() => {
                setManufacturerInitialTab("upload");
                setShowManufacturerPanel(true);
              }}
              size="sm"
              className="bg-white text-app-secondary hover:bg-gray-50 text-sm font-semibold w-full py-2 rounded-xl shadow-sm"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload Now
            </Button>
          </div>
        </div>

        {/* Retailer Integration Feature */}
        <div className="card-elevated mt-6 p-6 animate-fade-in-up" style={{animationDelay: '0.2s'}}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg text-app-dark">🆕 Shop Major Retailers</h3>
            <div className="flex space-x-2 text-xl">
              <span>🛋️</span>
              <span>🏠</span>
              <span>🔨</span>
            </div>
          </div>
          <p className="text-sm text-app-medium mb-5 leading-relaxed">
            Browse and import assembly videos from IKEA, Wayfair, and Home Depot catalogs
          </p>
          <Button
            onClick={() => {
              setManufacturerInitialTab("browse");
              setShowManufacturerPanel(true);
            }}
            variant="outline"
            size="sm"
            className="w-full border-2 border-app-primary text-app-primary hover:bg-app-primary hover:text-white font-semibold py-3 rounded-xl transition-all duration-200"
          >
            Browse Retailers
          </Button>
        </div>
      </section>

      {/* Search Bar */}
      <section className="container-safe pb-6">
        <div className="relative">
          <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 text-app-medium w-5 h-5" />
          <Input
            type="text"
            placeholder="Search furniture or brand..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-14 pr-5 py-4 bg-white border-gray-200/60 focus:ring-2 focus:ring-app-primary focus:border-app-primary rounded-2xl text-base shadow-sm"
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

      {/* Copyright Footer */}  
      <footer className="container-safe pb-24">
        <CopyrightNotice context="footer" />
      </footer>
    </div>
  );
}
