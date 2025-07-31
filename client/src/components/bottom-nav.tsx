import { Home, Grid3X3, QrCode, Star, User, DollarSign } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import QRScanner from "./qr-scanner";

export default function BottomNav() {
  const [location] = useLocation();
  const [showQRScanner, setShowQRScanner] = useState(false);

  const isActive = (path: string) => {
    if (path === "/" && location === "/") return true;
    if (path !== "/" && location.startsWith(path)) return true;
    return false;
  };

  const handleQRScan = () => {
    setShowQRScanner(true);
  };

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 bg-app-surface/95 backdrop-blur-md border-t border-gray-200/60 max-w-md mx-auto shadow-lg">
        <div className="flex items-center justify-around py-2 px-1">
          <Link href="/">
            <Button
              variant="ghost"
              size="sm"
              className={`flex flex-col items-center px-2 py-2 rounded-lg transition-all duration-200 ${
                isActive("/") 
                  ? "text-app-primary bg-app-primary/10" 
                  : "text-app-medium hover:text-app-primary hover:bg-app-light/50"
              }`}
            >
              <Home className="w-5 h-5 mb-0.5" />
              <span className="text-xs font-semibold leading-none">Home</span>
            </Button>
          </Link>

          <Link href="/categories">
            <Button
              variant="ghost"
              size="sm"
              className={`flex flex-col items-center px-1 py-2 rounded-lg transition-all duration-200 ${
                isActive("/categories") 
                  ? "text-app-primary bg-app-primary/10" 
                  : "text-app-medium hover:text-app-primary hover:bg-app-light/50"
              }`}
            >
              <Grid3X3 className="w-5 h-5 mb-0.5" />
              <span className="text-xs font-semibold leading-none">Categories</span>
            </Button>
          </Link>

          <Button
            variant="ghost"
            size="sm"
            className="flex flex-col items-center px-2 py-2 rounded-lg text-app-medium hover:text-app-primary hover:bg-app-light/50 transition-all duration-200"
            onClick={handleQRScan}
          >
            <QrCode className="w-5 h-5 mb-0.5" />
            <span className="text-xs font-semibold leading-none">Scan</span>
          </Button>

          <Link href="/reviews">
            <Button
              variant="ghost"
              size="sm"
              className={`flex flex-col items-center px-2 py-2 rounded-lg transition-all duration-200 ${
                isActive("/reviews") 
                  ? "text-app-primary bg-app-primary/10" 
                  : "text-app-medium hover:text-app-primary hover:bg-app-light/50"
              }`}
            >
              <Star className="w-5 h-5 mb-0.5" />
              <span className="text-xs font-semibold leading-none">Reviews</span>
            </Button>
          </Link>

          <Link href="/affiliate-dashboard">
            <Button
              variant="ghost"
              size="sm"
              className={`flex flex-col items-center px-1 py-2 rounded-lg transition-all duration-200 ${
                isActive("/affiliate-dashboard") 
                  ? "text-app-primary bg-app-primary/10" 
                  : "text-app-medium hover:text-app-primary hover:bg-app-light/50"
              }`}
            >
              <DollarSign className="w-5 h-5 mb-0.5" />
              <span className="text-xs font-semibold leading-none">Earnings</span>
            </Button>
          </Link>

          <Link href="/profile">
            <Button
              variant="ghost"
              size="sm"
              className={`flex flex-col items-center px-2 py-2 rounded-lg transition-all duration-200 ${
                isActive("/profile") 
                  ? "text-app-primary bg-app-primary/10" 
                  : "text-app-medium hover:text-app-primary hover:bg-app-light/50"
              }`}
            >
              <User className="w-5 h-5 mb-0.5" />
              <span className="text-xs font-semibold leading-none">Profile</span>
            </Button>
          </Link>
        </div>
      </nav>

      {showQRScanner && (
        <QRScanner
          isOpen={showQRScanner}
          onClose={() => setShowQRScanner(false)}
          onScanResult={(product) => {
            setShowQRScanner(false);
            // Handle scan result - this would open video player
            console.log("Scanned product:", product);
          }}
        />
      )}
    </>
  );
}
