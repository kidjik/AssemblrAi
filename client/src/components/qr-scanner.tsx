import { useState } from "react";
import { X, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Product } from "@shared/schema";

interface QRScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onScanResult: (product: Product) => void;
}

export default function QRScanner({ isOpen, onClose, onScanResult }: QRScannerProps) {
  const [isScanning, setIsScanning] = useState(false);

  const handleManualSearch = () => {
    onClose();
    // This would navigate to search or categories
  };

  // Simulate QR scan result for demo
  const simulateScan = async () => {
    setIsScanning(true);
    
    // Simulate scanning delay
    setTimeout(async () => {
      try {
        // Try to find a product by QR code (demo: use first available product)
        const response = await fetch("/api/products");
        if (response.ok) {
          const products: Product[] = await response.json();
          if (products.length > 0) {
            onScanResult(products[0]);
          }
        }
      } catch (error) {
        console.error("Error scanning QR code:", error);
      } finally {
        setIsScanning(false);
      }
    }, 2000);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-auto p-0 overflow-hidden">
        <DialogHeader className="p-4 border-b">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-app-dark">Scan QR Code</DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>
        </DialogHeader>

        {/* Camera Feed Area */}
        <div className="bg-black relative h-80 flex items-center justify-center">
          <div className="w-64 h-64 border-2 border-white border-dashed rounded-lg flex items-center justify-center">
            <div className="text-center text-white">
              <QrCode className="w-16 h-16 mx-auto mb-2" />
              <p className="text-sm">
                {isScanning ? "Scanning..." : "Point camera at QR code"}
              </p>
              {!isScanning && (
                <Button
                  onClick={simulateScan}
                  className="mt-4 bg-white bg-opacity-20 text-white hover:bg-opacity-30"
                  size="sm"
                >
                  Simulate Scan
                </Button>
              )}
            </div>
          </div>
          <div className="absolute top-4 left-4 right-4 text-center">
            <p className="text-white text-sm">Align QR code within the frame</p>
          </div>
        </div>

        {/* Manual Search Option */}
        <div className="p-4 text-center border-t">
          <p className="text-sm text-app-medium mb-3">Can't find QR code?</p>
          <Button
            variant="link"
            onClick={handleManualSearch}
            className="text-app-primary font-medium"
          >
            Search manually instead
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
