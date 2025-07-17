import { Home, Grid3X3, QrCode, Star, User } from "lucide-react";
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
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 max-w-md mx-auto">
        <div className="flex items-center justify-around py-2">
          <Link href="/">
            <Button
              variant="ghost"
              size="sm"
              className={`flex flex-col items-center p-2 ${
                isActive("/") ? "text-app-primary" : "text-app-medium hover:text-app-primary"
              }`}
            >
              <Home className="w-5 h-5 mb-1" />
              <span className="text-xs">Home</span>
            </Button>
          </Link>

          <Link href="/categories">
            <Button
              variant="ghost"
              size="sm"
              className={`flex flex-col items-center p-2 ${
                isActive("/categories") ? "text-app-primary" : "text-app-medium hover:text-app-primary"
              }`}
            >
              <Grid3X3 className="w-5 h-5 mb-1" />
              <span className="text-xs">Categories</span>
            </Button>
          </Link>

          <Button
            variant="ghost"
            size="sm"
            className="flex flex-col items-center p-2 text-app-medium hover:text-app-primary"
            onClick={handleQRScan}
          >
            <QrCode className="w-5 h-5 mb-1" />
            <span className="text-xs">Scan</span>
          </Button>

          <Link href="/reviews">
            <Button
              variant="ghost"
              size="sm"
              className={`flex flex-col items-center p-2 ${
                isActive("/reviews") ? "text-app-primary" : "text-app-medium hover:text-app-primary"
              }`}
            >
              <Star className="w-5 h-5 mb-1" />
              <span className="text-xs">Reviews</span>
            </Button>
          </Link>

          <Link href="/profile">
            <Button
              variant="ghost"
              size="sm"
              className={`flex flex-col items-center p-2 ${
                isActive("/profile") ? "text-app-primary" : "text-app-medium hover:text-app-primary"
              }`}
            >
              <User className="w-5 h-5 mb-1" />
              <span className="text-xs">Profile</span>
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
