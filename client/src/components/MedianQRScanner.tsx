import { QrCode } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useMedianBridge } from '@/hooks/useMedianBridge';
import { useState } from 'react';

interface MedianQRScannerProps {
  onQRScanned: (qrData: string) => void;
  disabled?: boolean;
  className?: string;
}

/**
 * QR Scanner button that uses native scanner in Median app or falls back to web implementation
 * Perfect for product QR code scanning
 */
export function MedianQRScanner({ onQRScanned, disabled, className }: MedianQRScannerProps) {
  const { scanQRCode, hasQRScanner, isMedianApp } = useMedianBridge();
  const { toast } = useToast();
  const [isScanning, setIsScanning] = useState(false);

  const handleQRScan = async () => {
    if (disabled || isScanning) return;

    setIsScanning(true);
    
    try {
      if (hasQRScanner) {
        // Use native QR scanner in Median app
        const result = await scanQRCode();
        onQRScanned(result.text);
        
        toast({
          title: "QR Code Scanned!",
          description: `Found: ${result.format} code`
        });
      } else {
        // Fallback to web QR scanning (camera input)
        toast({
          title: "QR Scanner",
          description: "Use camera to scan QR code",
        });
        
        // Web fallback: Camera input for QR scanning
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.capture = 'environment';
        
        input.onchange = async (e) => {
          const file = (e.target as HTMLInputElement).files?.[0];
          if (file) {
            try {
              // Import jsQR dynamically for QR code processing
              const jsQR = await import('jsqr');
              const canvas = document.createElement('canvas');
              const ctx = canvas.getContext('2d');
              const img = new Image();
              
              img.onload = () => {
                canvas.width = img.width;
                canvas.height = img.height;
                ctx?.drawImage(img, 0, 0);
                
                const imageData = ctx?.getImageData(0, 0, canvas.width, canvas.height);
                if (imageData) {
                  const code = jsQR.default(imageData.data, imageData.width, imageData.height);
                  if (code) {
                    onQRScanned(code.data);
                    toast({
                      title: "QR Code Found!",
                      description: "Processing QR code data..."
                    });
                  } else {
                    toast({
                      title: "No QR Code Found",
                      description: "Please try with a clearer image",
                      variant: "destructive"
                    });
                  }
                }
              };
              
              const reader = new FileReader();
              reader.onload = (e) => {
                img.src = e.target?.result as string;
              };
              reader.readAsDataURL(file);
            } catch (error) {
              console.error('QR processing error:', error);
              toast({
                title: "Processing Error",
                description: "Could not process QR code",
                variant: "destructive"
              });
            }
          }
        };
        
        input.click();
      }
    } catch (error) {
      console.error('QR scan error:', error);
      toast({
        title: "Scanner Error",
        description: isMedianApp 
          ? "Could not access scanner. Please check permissions." 
          : "Could not scan QR code. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <Button
      onClick={handleQRScan}
      disabled={disabled || isScanning}
      className={className}
      variant="outline"
      size="lg"
    >
      <QrCode className="w-5 h-5 mr-2" />
      {isScanning ? 'Scanning...' : (isMedianApp ? 'Scan QR Code' : 'Scan QR Code')}
    </Button>
  );
}