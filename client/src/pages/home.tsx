import { useState } from "react";
import { Search, QrCode, User, Bolt } from "lucide-react";
import QRScanner from "@/components/qr-scanner";
import VideoPlayer from "@/components/video-player";
import ReviewForm from "@/components/review-form";
import ManufacturerPanel from "@/components/manufacturer-panel";
import RoomCategories from "@/components/room-categories";
import FeaturedVideos from "@/components/featured-videos";
import RecentReviews from "@/components/recent-reviews";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Product } from "@shared/schema";

export default function Home() {
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [showManufacturerPanel, setShowManufacturerPanel] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const handleProductSelect = (product: Product) => {
    setSelectedProduct(product);
    setShowVideoPlayer(true);
  };

  const handleQRScanResult = (product: Product) => {
    setSelectedProduct(product);
    setShowQRScanner(false);
    setShowVideoPlayer(true);
  };

  const handleVideoClose = () => {
    setShowVideoPlayer(false);
    setSelectedProduct(null);
  };

  const handleReviewOpen = () => {
    setShowVideoPlayer(false);
    setShowReviewForm(true);
  };

  return (
    <div className="pb-nav">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-md mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-app-primary rounded-lg flex items-center justify-center">
                <Bolt className="text-white w-4 h-4" />
              </div>
              <h1 className="text-xl font-bold text-app-dark">i build it</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" className="text-app-medium hover:text-app-dark">
                <Search className="w-5 h-5" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-app-medium hover:text-app-dark"
                onClick={() => setShowManufacturerPanel(true)}
              >
                <User className="w-5 h-5" />
              </Button>
            </div>
          </div>
          <p className="text-center text-app-primary text-lg font-bold tracking-wide">
            Home furniture building made easy
          </p>
        </div>
      </header>

      {/* QR Scanner CTA */}
      <section className="max-w-md mx-auto px-4 py-6">
        <div className="bg-gradient-to-r from-app-primary to-blue-600 rounded-2xl p-6 text-white text-center">
          <QrCode className="w-16 h-16 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Scan QR Code</h2>
          <p className="text-blue-100 mb-4">
            Point your camera at the QR code on your furniture box for instant instructions
          </p>
          <Button 
            onClick={() => setShowQRScanner(true)}
            className="bg-white text-app-primary hover:bg-gray-50 transition-colors font-medium"
          >
            <QrCode className="w-4 h-4 mr-2" />
            Start Scanning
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
      <RoomCategories onProductSelect={handleProductSelect} />

      {/* Featured Videos */}
      <FeaturedVideos onProductSelect={handleProductSelect} />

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

      {showVideoPlayer && selectedProduct && (
        <VideoPlayer
          isOpen={showVideoPlayer}
          onClose={handleVideoClose}
          product={selectedProduct}
          onReviewOpen={handleReviewOpen}
        />
      )}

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
        />
      )}
    </div>
  );
}
