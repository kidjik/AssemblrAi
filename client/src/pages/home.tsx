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
    <div className="pb-nav">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-md mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-app-primary to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                <Bolt className="text-white w-5 h-5" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-app-dark tracking-tight">I BUILD IT</h1>
                <div className="text-xs text-app-medium font-medium">Assembly Platform</div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" className="text-app-medium hover:text-app-dark">
                <Search className="w-5 h-5" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-app-medium hover:text-app-dark"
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
                className="text-app-medium hover:text-app-dark"
                onClick={() => setShowSponsorDashboard(true)}
                title="Sponsor Dashboard"
              >
                <TrendingUp className="w-5 h-5" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-app-medium hover:text-app-dark"
                onClick={() => setShowPartnershipDashboard(true)}
                title="Partnership Dashboard"
              >
                <Building2 className="w-5 h-5" />
              </Button>
            </div>
          </div>
          <p className="text-center text-app-primary text-lg font-bold tracking-wide">
            HOME FURNITURE BUILDING MADE EASY
          </p>
        </div>
      </header>

      {/* Quick Actions */}
      <section className="max-w-md mx-auto px-4 py-6">
        <div className="grid grid-cols-2 gap-3">
          {/* QR Scanner */}
          <div className="bg-gradient-to-r from-app-primary to-blue-600 rounded-xl p-4 text-white">
            <QrCode className="w-8 h-8 mb-2" />
            <h3 className="font-semibold text-sm mb-1">Scan QR Code</h3>
            <p className="text-blue-100 text-xs mb-3">
              Quick access to instructions
            </p>
            <Button 
              onClick={() => setShowQRScanner(true)}
              size="sm"
              className="bg-white text-app-primary hover:bg-gray-50 text-xs font-medium w-full"
            >
              <QrCode className="w-3 h-3 mr-1" />
              Scan
            </Button>
          </div>

          {/* Video Upload */}
          <div className="bg-gradient-to-r from-app-secondary to-green-600 rounded-xl p-4 text-white">
            <Upload className="w-8 h-8 mb-2" />
            <h3 className="font-semibold text-sm mb-1">Upload Video</h3>
            <p className="text-green-100 text-xs mb-3">
              Share your instructions
            </p>
            <Button 
              onClick={() => {
                setManufacturerInitialTab("upload");
                setShowManufacturerPanel(true);
              }}
              size="sm"
              className="bg-white text-app-secondary hover:bg-gray-50 text-xs font-medium w-full"
            >
              <Upload className="w-3 h-3 mr-1" />
              Upload
            </Button>
          </div>
        </div>

        {/* Retailer Integration Feature */}
        <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-xl p-4 border border-blue-200 mt-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-app-dark">🆕 Shop Major Retailers</h3>
            <div className="flex space-x-1 text-lg">
              <span>🛋️</span>
              <span>🏠</span>
              <span>🔨</span>
            </div>
          </div>
          <p className="text-sm text-app-medium mb-3">
            Browse and import assembly videos from IKEA, Wayfair, and Home Depot catalogs
          </p>
          <Button
            onClick={() => {
              setManufacturerInitialTab("browse");
              setShowManufacturerPanel(true);
            }}
            variant="outline"
            size="sm"
            className="w-full border-app-primary text-app-primary hover:bg-app-primary hover:text-white"
          >
            Browse Retailers
          </Button>
        </div>
      </section>

      {/* Search Bar */}
      <section className="max-w-md mx-auto px-4 pb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-app-medium w-4 h-4" />
          <Input
            type="text"
            placeholder="Search furniture or brand..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 bg-white border-gray-200 focus:ring-app-primary focus:border-app-primary"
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
      <footer className="max-w-md mx-auto px-4 pb-20">
        <CopyrightNotice context="footer" />
      </footer>
    </div>
  );
}
