import { useState, useEffect } from "react";
import {
  Search,
  QrCode,
  User,
  Bolt,
  Upload,
  TrendingUp,
  Building2,
  LogOut,
  Camera,
  X,
  Store,
  ShoppingCart,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import QRScanner from "@/components/qr-scanner";
import VideoPlayer from "@/components/video-player";
import ReviewForm from "@/components/review-form";
import RoomCategories from "@/components/room-categories";
import FeaturedVideos from "@/components/featured-videos";
import RecentReviews from "@/components/recent-reviews";
import CategoryProducts from "@/pages/category-products";
import AllProducts from "./all-products";
import AllCategories from "./all-categories";
import TrendingFurniture from "@/components/trending-furniture";
import assemblrLogoPath from "@assets/generated_images/Purple_blue_gradient_AI_logo_8d7862ff.png";

import { BusinessManagementDashboard } from "../components/business-management-dashboard";
import CopyrightNotice from "@/components/copyright-notice";
import { AIProductScanner } from "@/components/ai-furniture-scanner";
import VILSShowcase from "@/components/vils-showcase";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Product } from "@shared/schema";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { MedianCameraButton } from "@/components/MedianCameraButton";
import { MedianQRScanner } from "@/components/MedianQRScanner";
import { useMedianBridge } from "@/hooks/useMedianBridge";
import { useLanguage } from "@/hooks/useLanguage";
import { BusinessCheckoutCart } from "@/components/business-checkout-cart";

interface CartItem {
  id: string;
  name: string;
  brand: string;
  category: string;
  unitPrice: number;
  quantity: number;
  availableStock: number;
  imageUrl?: string;
}

export default function Home() {
  const { user } = useAuth();
  const { isMedianApp, deviceInfo, hasCamera, hasQRScanner } = useMedianBridge();
  const { t } = useLanguage();

  // Debug logging for user role and app environment
  console.log("Home component - user:", user, "role:", user?.role);
  console.log("Median app status:", { isMedianApp, deviceInfo, hasCamera, hasQRScanner });
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [showBusinessManagement, setShowBusinessManagement] = useState(false);
  const [showAIScanner, setShowAIScanner] = useState(false);
  const [showSignUpDialog, setShowSignUpDialog] = useState(false);
  const [showCheckoutCart, setShowCheckoutCart] = useState(false);
  const [isCheckoutMode, setIsCheckoutMode] = useState(false);
  const [checkoutItems, setCheckoutItems] = useState<CartItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [currentView, setCurrentView] = useState<
    "home" | "category" | "all" | "all-categories" | "whats-hot"
  >("home");
  const [selectedCategory, setSelectedCategory] = useState<string>("");

  // Reset view to home when component mounts (fixes bottom nav Home button)
  useEffect(() => {
    console.log("HOME - Component mounted, resetting to home view");
    setCurrentView("home");
    setSelectedCategory("");
  }, []);

  const handleProductSelect = (product: Product) => {
    console.log("Home - Product selected:", product.name);
    console.log(
      "Current states - showVideoPlayer:",
      showVideoPlayer,
      "selectedProduct:",
      selectedProduct?.name,
    );

    // Reset all modal states first
    setShowVideoPlayer(false);
    setShowReviewForm(false);

    // Use functional state updates to ensure proper sequencing
    setSelectedProduct(product);

    // Use a small timeout to ensure the product state is set before opening modal
    requestAnimationFrame(() => {
      console.log("Opening modal for:", product.name);
      setShowVideoPlayer(true);
    });
  };

  const handleQRScanResult = (product: Product) => {
    setSelectedProduct(product);
    setShowQRScanner(false);
    setShowVideoPlayer(true);
  };

  const handleVideoClose = () => {
    console.log("Manually closing video player and clearing product");
    setShowVideoPlayer(false);
    setSelectedProduct(null);
  };

  const handleReviewOpen = () => {
    console.log(
      "HOME - handleReviewOpen called! selectedProduct:",
      selectedProduct?.name,
    );
    console.log(
      "HOME - Setting showVideoPlayer to false, showReviewForm to true",
    );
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
    console.log("HOME - handleBackToHome called");
    console.log("HOME - Current view before change:", currentView);
    // Reset modal states when navigating back to home
    setShowVideoPlayer(false);
    setShowReviewForm(false);
    setSelectedProduct(null);
    setCurrentView("home");
    setSelectedCategory("");
    console.log("HOME - View changed to home");
  };

  const handleLogout = async () => {
    try {
      // Clear any local state first
      setShowVideoPlayer(false);
      setShowReviewForm(false);
      setSelectedProduct(null);
      setCurrentView("home");

      // Check authentication type and logout accordingly
      const authToken = localStorage.getItem("authToken");
      const userData = localStorage.getItem("user");
      
      if (authToken) {
        // JWT authentication - clear local storage
        console.log("Logging out JWT user");
        localStorage.removeItem("authToken");
        localStorage.removeItem("user");
        
        // Redirect to home to refresh the auth state
        window.location.href = "/";
      } else {
        // Replit auth or session auth - use logout endpoint
        console.log("Logging out Replit/session user");
        window.location.href = "/api/logout";
      }
    } catch (error) {
      console.error("Logout failed:", error);
      // Fallback: clear everything and redirect to home
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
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

  // Checkout cart handlers
  const handleAddToCart = async (aiResult: any) => {
    console.log("🛒 Adding AI result to checkout cart:", aiResult);
    
    let unitPrice = 25.00; // Default fallback
    let availableStock = 12; // Default fallback
    
    // For business users, check VILS inventory first
    if (user && (user.role === 'business' || user.role === 'employee')) {
      try {
        const token = localStorage.getItem('authToken');
        const headers: any = { 'Content-Type': 'application/json' };
        if (token) headers.Authorization = `Bearer ${token}`;
        
        const checkResponse = await fetch(
          `/api/vils/inventory/check-existing?businessId=${encodeURIComponent(user.id)}&productName=${encodeURIComponent(aiResult.identification?.name || 'Unknown')}&brand=${encodeURIComponent(aiResult.identification?.brand || 'Unknown')}&category=${encodeURIComponent(aiResult.identification?.category || 'miscellaneous')}&refresh=${Date.now()}`, 
          {
            method: 'GET',
            headers,
            credentials: 'include',
          }
        );
        
        if (checkResponse.ok) {
          const existingItem = await checkResponse.json();
          if (existingItem) {
            console.log('💰 Using VILS inventory data:', existingItem);
            unitPrice = existingItem.costPrice ? parseFloat(existingItem.costPrice) : unitPrice;
            availableStock = existingItem.quantityOnHand || availableStock;
          }
        }
      } catch (error) {
        console.error('Failed to check VILS inventory for cart:', error);
      }
    }
    
    // Convert AI result to cart item
    const cartItem: CartItem = {
      id: `ai_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: aiResult.identification?.name || 'Unknown Item',
      brand: aiResult.identification?.brand || 'Unknown',
      category: aiResult.identification?.category || 'miscellaneous',
      unitPrice: unitPrice,
      quantity: 1,
      availableStock: availableStock,
      imageUrl: undefined
    };
    
    setCheckoutItems(prev => [...prev, cartItem]);
    setShowCheckoutCart(true);
    setShowAIScanner(false);
  };

  const handleUpdateQuantity = (itemId: string, newQuantity: number) => {
    setCheckoutItems(prev => 
      prev.map(item => 
        item.id === itemId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const handleRemoveItem = (itemId: string) => {
    setCheckoutItems(prev => prev.filter(item => item.id !== itemId));
  };

  const handleScanMore = () => {
    console.log("📷 Scan More button clicked - reopening AI scanner in checkout mode");
    setShowCheckoutCart(false);
    setIsCheckoutMode(true);
    setShowAIScanner(true);
  };

  const handleCheckoutComplete = async (total: number, items: CartItem[]) => {
    console.log("💳 Processing checkout:", { total, items });
    // TODO: Implement actual checkout processing
    // Reset cart after successful checkout
    setCheckoutItems([]);
    setIsCheckoutMode(false);
  };

  // Render different views based on current view
  if (currentView === "category") {
    return (
      <CategoryProducts
        category={selectedCategory}
        onBack={handleBackToHome}
        onProductSelect={handleProductSelect}
        onReviewOpen={(product) => {
          setSelectedProduct(product);
          handleReviewOpen();
        }}
      />
    );
  }

  if (currentView === "all") {
    return (
      <AllProducts
        onBack={handleBackToHome}
        onProductSelect={handleProductSelect}
        initialSearchQuery={searchQuery}
      />
    );
  }

  if (currentView === "all-categories") {
    return (
      <AllCategories
        onBack={handleBackToHome}
        onCategorySelect={handleCategorySelect}
      />
    );
  }

  if (currentView === "whats-hot") {
    return (
      <div className="pb-nav bg-background min-h-screen">
        <header className="bg-card shadow-sm sticky top-0 z-40 border-b border-border/60">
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
                  <h1 className="text-lg font-bold text-foreground">
                    {t('home.whatsHot')} 🔥
                  </h1>
                  <p className="text-xs text-muted-foreground">
                    {t('home.trending')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="container-safe py-6">
          <TrendingFurniture 
            showPagination={true}
            itemsPerPage={8}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="pb-nav bg-background min-h-screen">
      {/* Header */}
      <header className="bg-gradient-to-r from-purple-50 via-blue-50 to-indigo-100 dark:from-purple-900/20 dark:via-blue-900/20 dark:to-indigo-900/20 shadow-sm sticky top-0 z-40 border-b border-purple-200/60 dark:border-purple-800/60">
        <div className="container-safe py-2">
          <div className="flex items-center justify-between">
            {/* Compact Logo and Title */}
            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-2">
                <img src={assemblrLogoPath} alt="AssemblrAi Logo" className="w-8 h-8 object-contain" />
                <div className="flex flex-col">
                  <h1 className="text-sm font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                    AssemblrAi
                  </h1>
                  <div className="flex text-xs text-muted-foreground items-center space-x-1 -mt-1">
                    <span className="text-purple-600 font-medium">{t('app.tagline').split('.')[0]}</span>
                    <span className="text-muted-foreground/50">•</span>
                    <span className="text-blue-600 font-medium">{t('app.tagline').split('.')[1].trim()}</span>
                    <span className="text-muted-foreground/50">•</span>
                    <span className="text-green-600 font-medium">{t('app.tagline').split('.')[2].trim()}</span>
                  </div>
                </div>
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
{/* AI Scanner - Different for business vs regular users */}
              {user && (user.role === "business" || user.role === "employee") ? (
                <Button
                  variant="ghost" 
                  size="sm"
                  className="text-app-medium hover:text-app-dark hover:bg-app-light/50 rounded-md px-2 py-1"
                  onClick={() => {
                    console.log("🔍 Business AI Scanner button clicked - User:", user.email, "Role:", user.role);
                    setShowAIScanner(true);
                  }}
                  title="AI Scan - Inventory & Sales"
                >
                  <Camera className="w-4 h-4 mr-1" />
                  <span className="text-xs font-medium">AI Scan</span>
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-app-medium hover:text-app-dark hover:bg-app-light/50 rounded-md p-1 min-w-0"
                  onClick={() => {
                    console.log("🔍 AI Scanner button clicked - User:", user, "isAuthenticated:", !!user);
                    if (!user) {
                      console.log("🚫 ACCESS DENIED - Guest user attempting to access AI scanner - showing sign-up dialog");
                      setShowSignUpDialog(true);
                      return;
                    }
                    console.log("✅ ACCESS GRANTED - Opening AI scanner for authenticated user");
                    setShowAIScanner(true);
                  }}
                  title="AI Product Scanner"
                >
                  <Bolt className="w-4 h-4" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="text-app-medium hover:text-app-dark hover:bg-app-light/50 rounded-md p-1 min-w-0"
                onClick={() => {
                  // Navigate to profile page for sign-in
                  window.location.href = "/profile";
                }}
                title="Sign In / Profile"
              >
                <User className="w-4 h-4" />
              </Button>
              {user && (user.role === "business" || user.role === "super-admin" || user.role === "admin") && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-app-medium hover:text-app-dark hover:bg-app-light/50 rounded-md p-1 min-w-0"
                  onClick={() => {
                    console.log("Manufacturer Portal button clicked - User:", user.email, "Role:", user.role);
                    window.location.href = "/manufacturer";
                  }}
                  title="Manufacturer Portal - Upload Videos, QR Codes & Unlimited AI Scanning"
                >
                  <Building2 className="w-4 h-4" />
                </Button>
              )}
              {user &&
                (user.role === "super-admin" || user.role === "admin") && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-app-medium hover:text-app-dark hover:bg-app-light/50 rounded-md p-1 min-w-0"
                    onClick={() => {
                      console.log(
                        "Business Management button clicked, user role:",
                        user.role,
                      );
                      setShowBusinessManagement(true);
                    }}
                    title="Business Management"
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
            <h3 className="font-bold text-xs mb-1 truncate">{t('home.scanQr')}</h3>
            <p className="text-blue-100 text-xs mb-2 leading-relaxed line-clamp-2">
              {t('home.quickAccess')}
            </p>
            <Button
              onClick={() => setShowQRScanner(true)}
              size="sm"
              className="bg-white text-app-primary hover:bg-gray-50 text-xs font-semibold w-full py-1 rounded-lg shadow-sm"
            >
              <QrCode className="w-3 h-3 mr-1" />
              {t('home.scan')}
            </Button>
          </div>

          {/* AI Scanner */}
          <div
            className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl p-3 text-white shadow-sm animate-fade-in-up"
            style={{ animationDelay: "0.05s" }}
          >
            <Camera className="w-6 h-6 mb-2" />
            <h3 className="font-bold text-xs mb-1 truncate">{t('home.aiScan')}</h3>
            <p className="text-purple-100 text-xs mb-2 leading-relaxed line-clamp-2">
              {t('home.smartScanning')}
            </p>
            <Button
              onClick={() => {
                console.log("🔍 Quick Actions AI Scanner clicked - User:", user, "isAuthenticated:", !!user);
                if (!user) {
                  console.log("🚫 ACCESS DENIED - Guest user attempting Quick Actions AI scanner - showing sign-up dialog");
                  setShowSignUpDialog(true);
                  return;
                }
                console.log("✅ ACCESS GRANTED - Opening AI scanner from Quick Actions for authenticated user");
                setShowAIScanner(true);
              }}
              size="sm"
              className="bg-white text-purple-600 hover:bg-gray-50 text-xs font-semibold w-full py-1 rounded-lg shadow-sm"
            >
              <Camera className="w-3 h-3 mr-1" />
              {t('home.scan')}
            </Button>
          </div>

          {/* Checkout for Business Users / Video Upload for Others */}
          {user && (user.role === "business" || user.role === "employee") ? (
            <div
              className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl p-3 text-white shadow-sm animate-fade-in-up"
              style={{ animationDelay: "0.1s" }}
            >
              <ShoppingCart className="w-6 h-6 mb-2" />
              <h3 className="font-bold text-xs mb-1 truncate">Checkout</h3>
              <p className="text-green-100 text-xs mb-2 leading-relaxed line-clamp-2">
                Scan items for quick sale
              </p>
              <Button
                onClick={() => {
                  console.log("🛒 Checkout button clicked - Opening camera directly for checkout");
                  setIsCheckoutMode(true);
                  setShowAIScanner(true);
                }}
                size="sm"
                className="bg-white text-green-600 hover:bg-gray-50 text-xs font-semibold w-full py-1 rounded-lg shadow-sm"
              >
                <ShoppingCart className="w-3 h-3 mr-1" />
                Checkout
              </Button>
            </div>
          ) : (
            <div
              className="gradient-secondary rounded-xl p-3 text-white shadow-sm animate-fade-in-up"
              style={{ animationDelay: "0.1s" }}
            >
              <Upload className="w-6 h-6 mb-2" />
              <h3 className="font-bold text-xs mb-1 truncate">{t('home.share')}</h3>
              <p className="text-green-100 text-xs mb-2 leading-relaxed line-clamp-2">
                {t('home.uploadVideo')}
              </p>
              <Button
                onClick={() => {
                  window.location.href = "/manufacturer";
                }}
                size="sm"
                className="bg-white text-app-secondary hover:bg-gray-50 text-xs font-semibold w-full py-1 rounded-lg shadow-sm"
              >
                <Upload className="w-3 h-3 mr-1" />
                {t('home.share')}
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* VILS Showcase - Future of AssemblrAI */}
      <section className="container-safe">
        <VILSShowcase />
      </section>

      {/* Room Categories */}
      <RoomCategories
        onProductSelect={handleProductSelect}
        onCategorySelect={handleCategorySelect}
        onViewAll={handleViewAllCategories}
      />

      {/* Featured Videos */}
      <FeaturedVideos
        onProductSelect={handleProductSelect}
        onViewAll={handleViewAllProducts}
      />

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
        key={selectedProduct?.id || "no-product"}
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


      <BusinessManagementDashboard
        isOpen={showBusinessManagement}
        onClose={() => setShowBusinessManagement(false)}
      />

      <AIProductScanner
        isOpen={showAIScanner}
        onClose={() => {
          setShowAIScanner(false);
          setIsCheckoutMode(false);
        }}
        onProductSelect={isCheckoutMode ? handleAddToCart : handleProductSelect}
        isCheckoutMode={isCheckoutMode}
        autoOpenCamera={isCheckoutMode}
      />

      {/* Business Checkout Cart */}
      <BusinessCheckoutCart
        isOpen={showCheckoutCart}
        onClose={() => setShowCheckoutCart(false)}
        items={checkoutItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onScanMore={handleScanMore}
        onCheckout={handleCheckoutComplete}
        isScanning={isCheckoutMode && showAIScanner}
      />

      {/* Sign Up Dialog for AI Scanner */}
      <Dialog open={showSignUpDialog} onOpenChange={setShowSignUpDialog}>
        <DialogContent className="w-[90vw] max-w-sm mx-auto">
          <DialogHeader className="text-center">
            <DialogTitle className="text-xl font-bold text-app-primary mb-2">
              🤖 AI Scanner Access
            </DialogTitle>
            <DialogDescription className="text-app-medium space-y-3">
              <p>Sign up or sign in to unlock our AI-powered furniture scanner!</p>
              <div className="bg-blue-50 p-3 rounded-lg text-left">
                <p className="font-medium text-blue-900 text-sm mb-1">With AI Scanner you can:</p>
                <ul className="text-xs text-blue-800 space-y-1">
                  <li>📸 Scan any furniture with your camera</li>
                  <li>🔍 Get instant AI identification</li>
                  <li>🛒 Find assembly videos & purchase links</li>
                  <li>📊 Help improve AI accuracy with feedback</li>
                </ul>
              </div>
              <div className="bg-purple-50 p-3 rounded-lg text-left">
                <p className="font-medium text-purple-900 text-sm mb-1">✨ New User Benefits:</p>
                <ul className="text-xs text-purple-800 space-y-1">
                  <li>🆓 5 free AI scans to get started</li>
                  <li>🏢 Manufacturers get unlimited scanning</li>
                  <li>📱 QR scanner always free for everyone</li>
                  <li>🎯 Smart scan deduction (add-ons used first)</li>
                </ul>
              </div>
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex flex-col gap-3 mt-4">
            <Button 
              onClick={() => {
                setShowSignUpDialog(false);
                window.location.href = "/profile";
              }}
              className="w-full bg-app-primary hover:bg-app-primary/90"
            >
              Sign Up / Sign In
            </Button>
            <Button 
              variant="outline" 
              onClick={() => setShowSignUpDialog(false)}
              className="w-full"
            >
              Maybe Later
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Copyright Footer */}
      <footer className="container-safe pb-24">
        <CopyrightNotice context="footer" />
        <div className="text-center mt-4 text-xs text-muted-foreground space-y-3">
          {/* Social Media Links */}
          <div className="flex justify-center items-center space-x-6 mb-2">
            <a 
              href="https://www.facebook.com/profile.php?id=61578889063697"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-blue-600 transition-colors duration-200"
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
            <Link
              href="/terms-of-service"
              className="hover:text-blue-600 hover:underline"
            >
              Terms of Service
            </Link>
            <Link
              href="/privacy-policy"
              className="hover:text-blue-600 hover:underline"
            >
              Privacy Policy
            </Link>
            <Link
              href="/copyright-policy"
              className="hover:text-blue-600 hover:underline"
            >
              Copyright Policy
            </Link>
          </div>
          <p className="text-gray-400">
            AI-powered furniture scanning and assembly videos • Premium features coming soon
          </p>
        </div>
      </footer>
    </div>
  );
}
