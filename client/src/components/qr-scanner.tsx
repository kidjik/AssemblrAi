import { useState, useRef, useEffect } from "react";
import { X, QrCode, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Product } from "@shared/schema";
import jsQR from "jsqr";

interface QRScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onScanResult: (product: Product) => void;
}

export default function QRScanner({ isOpen, onClose, onScanResult }: QRScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isLoadingCamera, setIsLoadingCamera] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleManualSearch = () => {
    onClose();
    // This would navigate to search or categories
  };

  // Start camera when component opens
  useEffect(() => {
    if (isOpen) {
      // Reset states when opening
      setIsLoadingCamera(false);
      setIsVideoReady(false);
      setCameraError(null);
      setIsScanning(false);
      
      // Small delay to ensure dialog is fully rendered
      const timer = setTimeout(() => {
        startCamera();
      }, 300);
      return () => {
        clearTimeout(timer);
        stopCamera();
      };
    } else {
      stopCamera();
    }
  }, [isOpen]);

  const startCamera = async () => {
    try {
      setIsLoadingCamera(true);
      setIsVideoReady(false);
      setCameraError(null);
      console.log("QR Scanner: Starting camera...");
      console.log("QR Scanner: Security context:", window.isSecureContext);
      console.log("QR Scanner: Has media devices:", !!navigator.mediaDevices);
      
      // Check if getUserMedia is available
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("Camera API not supported. Please use HTTPS or a supported browser.");
      }
      
      // Check permissions first
      try {
        const permissions = await navigator.permissions.query({ name: 'camera' as PermissionName });
        console.log("QR Scanner: Camera permission state:", permissions.state);
        if (permissions.state === 'denied') {
          throw new Error("Camera permission denied. Please allow camera access in browser settings.");
        }
      } catch (permError) {
        console.warn("QR Scanner: Permission check failed:", permError);
      }
      
      // Try different camera constraints for better compatibility
      let mediaStream;
      
      try {
        // First try with back camera (environment)
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "environment",
            width: { ideal: 640, min: 320 },
            height: { ideal: 480, min: 240 }
          }
        });
      } catch (envError: any) {
        console.log("QR Scanner: Back camera failed:", envError.name, envError.message);
        try {
          // Fallback to front camera (user)
          mediaStream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: "user",
              width: { ideal: 640, min: 320 },
              height: { ideal: 480, min: 240 }
            }
          });
          console.log("QR Scanner: Front camera success");
        } catch (userError: any) {
          console.log("QR Scanner: Front camera failed:", userError.name, userError.message);
          // Final fallback - any available camera
          mediaStream = await navigator.mediaDevices.getUserMedia({
            video: {
              width: { ideal: 640, min: 320 },
              height: { ideal: 480, min: 240 }
            }
          });
          console.log("QR Scanner: Any camera success");
        }
      }
      
      console.log("QR Scanner: Media stream obtained:", {
        active: mediaStream.active,
        trackCount: mediaStream.getTracks().length,
        videoTracks: mediaStream.getVideoTracks().length
      });
      
      setStream(mediaStream);
      
      if (videoRef.current) {
        try {
          videoRef.current.srcObject = mediaStream;
          
          // Add debugging for video stream state
          videoRef.current.onloadedmetadata = () => {
            console.log("QR Video metadata loaded", {
              videoWidth: videoRef.current?.videoWidth,
              videoHeight: videoRef.current?.videoHeight,
              readyState: videoRef.current?.readyState
            });
            setIsVideoReady(true);
            setIsLoadingCamera(false);
          };
          
          videoRef.current.oncanplay = () => {
            console.log("QR Video can play");
            setIsVideoReady(true);
            setIsLoadingCamera(false);
          };
          
          videoRef.current.onerror = (e) => {
            console.error("QR Video error:", e);
            setIsLoadingCamera(false);
            setCameraError("Video stream error. Please try again.");
          };
          
          await videoRef.current.play();
          console.log("QR Camera started successfully");
          
          // Immediate success feedback - sometimes metadata doesn't load properly
          setTimeout(() => {
            setIsVideoReady(true);
            setIsLoadingCamera(false);
          }, 500);
          
          // Fallback timeout to prevent infinite loading
          const timeoutId = setTimeout(() => {
            console.warn("QR Video timeout - forcing ready state");
            if (!isVideoReady) {
              setIsVideoReady(true);
              setIsLoadingCamera(false);
            }
          }, 2000);
          
          // Clear timeout if video loads successfully
          videoRef.current.addEventListener('loadedmetadata', () => {
            clearTimeout(timeoutId);
          });
          videoRef.current.addEventListener('canplay', () => {
            clearTimeout(timeoutId);
          });
        } catch (error) {
          console.warn('QR Camera setup error:', error);
          setIsLoadingCamera(false);
          setCameraError("Camera setup failed. Please try again.");
        }
      }
    } catch (error: any) {
      console.error("Camera access error:", error);
      console.log("Error details:", {
        name: error.name,
        message: error.message,
        isSecureContext: window.isSecureContext,
        hasMediaDevices: !!navigator.mediaDevices,
        hasGetUserMedia: !!navigator.mediaDevices?.getUserMedia,
        location: window.location.protocol + "//" + window.location.host
      });
      
      let errorMessage = "Camera access denied. ";
      
      if (error.name === 'NotAllowedError') {
        errorMessage += "Please click the camera icon in your browser's address bar and allow camera access, then try again.";
      } else if (error.name === 'NotFoundError') {
        errorMessage += "No camera found on this device.";
      } else if (error.name === 'NotSupportedError') {
        errorMessage += "Camera is not supported in this browser. Try Chrome, Safari, or Firefox.";
      } else if (error.name === 'NotReadableError') {
        errorMessage += "Camera is already in use by another application.";
      } else if (error.message?.includes('HTTPS') || !window.isSecureContext) {
        errorMessage += "Camera requires a secure connection (HTTPS). Please access the site via HTTPS.";
      } else {
        errorMessage += "Please enable camera access in your browser settings and refresh the page.";
      }
      
      setCameraError(errorMessage);
      setIsLoadingCamera(false);
      setIsVideoReady(false);
    }
  };

  const stopCamera = () => {
    try {
      if (stream) {
        stream.getTracks().forEach(track => {
          try {
            track.stop();
          } catch (error) {
            console.warn('Error stopping camera track:', error);
          }
        });
        setStream(null);
        console.log("QR Camera stopped");
      }
      
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      
      setIsLoadingCamera(false);
      setIsVideoReady(false);
      setIsScanning(false);
    } catch (error) {
      console.warn('Error in stopCamera:', error);
    }
  };

  // Real QR code scanning using jsQR library
  const scanQRCode = async () => {
    if (!videoRef.current || !stream) return;
    
    try {
      const video = videoRef.current;
      if (video.readyState !== 4) return; // Video not ready
      
      // Create canvas to capture frame from video
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) return;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      // Draw current video frame to canvas
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Get image data for QR detection
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      
      // Use jsQR to detect QR codes
      const qrCode = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: "dontInvert",
      });
      
      if (qrCode && qrCode.data) {
        setIsScanning(true);
        console.log("QR Code detected:", qrCode.data);
        
        try {
          // Try to find product by QR code
          const response = await fetch(`/api/products/qr/${encodeURIComponent(qrCode.data)}`);
          if (response.ok) {
            const product = await response.json();
            onScanResult(product);
            stopCamera();
            return;
          } else {
            // If no product found, try finding any product (fallback for demo)
            const fallbackResponse = await fetch("/api/products");
            if (fallbackResponse.ok) {
              const products: Product[] = await fallbackResponse.json();
              if (products.length > 0) {
                onScanResult(products[0]);
                stopCamera();
                return;
              }
            }
          }
        } catch (error) {
          console.error("Error fetching product:", error);
        } finally {
          setIsScanning(false);
        }
      }
    } catch (error) {
      console.error("QR scanning error:", error);
    }
  };

  // Continuous scanning when camera is active
  useEffect(() => {
    if (stream && videoRef.current) {
      const scanInterval = setInterval(() => {
        scanQRCode();
      }, 500); // Scan every 500ms for responsive detection
      
      return () => clearInterval(scanInterval);
    }
  }, [stream]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-auto p-0 overflow-hidden">
        <DialogHeader className="p-4 border-b">
          <DialogTitle className="text-app-dark">Scan QR Code</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Point your camera at a QR code to scan it automatically
          </DialogDescription>
        </DialogHeader>

        {/* Camera Feed Area */}
        <div className="bg-black relative h-80 flex items-center justify-center">
          {cameraError ? (
            <div className="text-center text-white p-4 max-w-sm mx-auto">
              <Camera className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-sm mb-4 leading-relaxed">{cameraError}</p>
              <div className="space-y-2">
                <Button
                  onClick={startCamera}
                  className="bg-white bg-opacity-20 text-white hover:bg-opacity-30 w-full"
                  size="sm"
                >
                  Try Camera Again
                </Button>
                <Button
                  onClick={() => {
                    // Manual QR code input as fallback
                    const qrCode = prompt("Enter QR code manually (try: IKEA-HEMNES-DB-001):");
                    if (qrCode?.trim()) {
                      console.log("Manual QR input:", qrCode);
                      // Simulate QR scan with manual input
                      fetch(`/api/products/qr/${encodeURIComponent(qrCode)}`)
                        .then(res => res.ok ? res.json() : null)
                        .then(product => {
                          if (product) {
                            onScanResult(product);
                          } else {
                            // Demo fallback - try to find any product for testing
                            fetch("/api/products")
                              .then(res => res.json())
                              .then(products => {
                                if (products.length > 0) {
                                  // Find the first product with a QR code or just use the first one
                                  const productWithQr = products.find((p: Product) => p.qrCode) || products[0];
                                  onScanResult(productWithQr);
                                }
                              });
                          }
                        })
                        .catch(console.error);
                    }
                  }}
                  className="bg-white bg-opacity-10 text-white hover:bg-opacity-20 w-full"
                  size="sm"
                >
                  Enter QR Code Manually
                </Button>
              </div>
              <div className="mt-4 text-xs opacity-75 text-left">
                <p className="mb-2"><strong>To enable camera:</strong></p>
                <p>• Click the camera icon 📷 in your browser's address bar</p>
                <p>• Select "Allow" for camera access</p>
                <p>• Refresh the page if needed</p>
                <p>• Try the "Enter QR Code Manually" option for testing</p>
                <p>• Sample QR codes: IKEA-HEMNES-DB-001, IKEA-LACK-COFFEE-TABLE-1753565832445</p>
                <p><strong>Current:</strong> {window.isSecureContext ? 'HTTPS ✓' : 'HTTP ✗'}</p>
              </div>
            </div>
          ) : stream ? (
            <div className="relative w-full h-full">
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                autoPlay
                playsInline
                muted
                style={{
                  transform: 'scaleX(-1)', // Mirror the video for better UX
                  WebkitTransform: 'scaleX(-1)'
                }}
              />
              
              {/* Show loading overlay until video is ready */}
              {!isVideoReady && (
                <div className="absolute inset-0 bg-black bg-opacity-75 flex items-center justify-center">
                  <div className="text-center text-white">
                    <div className="animate-spin w-8 h-8 border-2 border-white border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="text-sm">Initializing camera...</p>
                  </div>
                </div>
              )}
              
              {/* Debug overlay - shows video dimensions */}
              <div className="absolute top-2 left-2 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded">
                {isVideoReady && videoRef.current?.videoWidth && videoRef.current?.videoHeight 
                  ? `${videoRef.current.videoWidth}x${videoRef.current.videoHeight}`
                  : 'Connecting...'
                }
              </div>
              
              {/* Only show scanning overlay when video is ready */}
              {isVideoReady && (
                <>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-64 h-64 border-2 border-green-400 border-dashed rounded-lg flex items-center justify-center">
                      <div className="text-center text-white">
                        {isScanning ? (
                          <div className="animate-pulse">
                            <QrCode className="w-16 h-16 mx-auto mb-2" />
                            <p className="text-sm">Scanning...</p>
                          </div>
                        ) : (
                          <div className="opacity-75">
                            <QrCode className="w-12 h-12 mx-auto mb-2" />
                            <p className="text-xs">Align QR code here</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 text-center">
                    <div className="bg-black bg-opacity-50 text-white px-3 py-2 rounded-lg text-sm">
                      {isScanning ? "🔍 Scanning for QR codes..." : "📷 Auto-scanning active"}
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="text-center text-white p-6">
              <div className="animate-spin w-12 h-12 border-2 border-white border-t-transparent rounded-full mx-auto mb-4"></div>
              <p className="text-base mb-2">Starting camera...</p>
              <p className="text-xs opacity-75">
                {window.isSecureContext ? 'Secure connection ✓' : 'Insecure connection - camera may not work'}
              </p>
              <div className="mt-4 space-y-2">
                <Button
                  onClick={() => {
                    console.log("Force retry camera");
                    stopCamera();
                    setTimeout(() => startCamera(), 500);
                  }}
                  className="bg-white bg-opacity-20 text-white hover:bg-opacity-30"
                  size="sm"
                >
                  Retry Camera
                </Button>
                <Button
                  onClick={() => {
                    console.log("Skip to manual search");
                    onClose();
                  }}
                  className="bg-white bg-opacity-10 text-white hover:bg-opacity-20"
                  size="sm"
                >
                  Skip Camera
                </Button>
              </div>
            </div>
          )}
          <div className="absolute top-4 left-4 right-4 text-center">
            <p className="text-white text-sm">Point camera at QR code</p>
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
