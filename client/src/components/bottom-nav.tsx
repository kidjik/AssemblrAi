import { Home, Grid3X3, QrCode, Users, User, Monitor } from "lucide-react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import QRScanner from "./qr-scanner";
import { useLanguage } from "@/hooks/useLanguage";
import { useAuth } from "@/hooks/useAuth";

export default function BottomNav() {
  const [location] = useLocation();
  const [showQRScanner, setShowQRScanner] = useState(false);
  const { t } = useLanguage();
  const { user } = useAuth();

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
              <span className="text-xs font-semibold leading-none">{t('nav.home')}</span>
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
              <span className="text-xs font-semibold leading-none">{t('nav.categories')}</span>
            </Button>
          </Link>

          <Button
            variant="ghost"
            size="sm"
            className="flex flex-col items-center px-2 py-2 rounded-lg text-app-medium hover:text-app-primary hover:bg-app-light/50 transition-all duration-200"
            onClick={handleQRScan}
          >
            <QrCode className="w-5 h-5 mb-0.5" />
            <span className="text-xs font-semibold leading-none">{t('nav.scan')}</span>
          </Button>

          <Link href="/community">
            <Button
              variant="ghost"
              size="sm"
              className={`flex flex-col items-center px-1 py-2 rounded-lg transition-all duration-200 ${
                isActive("/community") 
                  ? "text-app-primary bg-app-primary/10" 
                  : "text-app-medium hover:text-app-primary hover:bg-app-light/50"
              }`}
            >
              <Users className="w-5 h-5 mb-0.5" />
              <span className="text-xs font-semibold leading-none">{t('nav.community')}</span>
            </Button>
          </Link>

          {/* Show VILS link for business users, Profile for others */}
          {user?.role && ['manufacturer', 'admin', 'super_admin'].includes(user.role) ? (
            <Link href="/vils">
              <Button
                variant="ghost"
                size="sm"
                className={`flex flex-col items-center px-2 py-2 rounded-lg transition-all duration-200 ${
                  isActive("/vils") 
                    ? "text-app-primary bg-app-primary/10" 
                    : "text-app-medium hover:text-app-primary hover:bg-app-light/50"
                }`}
              >
                <Monitor className="w-5 h-5 mb-0.5" />
                <span className="text-xs font-semibold leading-none">VILS</span>
              </Button>
            </Link>
          ) : (
            <Link href="/subscription">
              <Button
                variant="ghost"
                size="sm"
                className={`flex flex-col items-center px-2 py-2 rounded-lg transition-all duration-200 ${
                  isActive("/subscription") 
                    ? "text-app-primary bg-app-primary/10" 
                    : "text-app-medium hover:text-app-primary hover:bg-app-light/50"
                }`}
              >
                <User className="w-5 h-5 mb-0.5" />
                <span className="text-xs font-semibold leading-none">{t('nav.profile')}</span>
              </Button>
            </Link>
          )}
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
