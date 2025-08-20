import { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { QrCode, Camera } from "lucide-react";
import jsQR from "jsqr";
import { Product } from "@shared/schema";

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
      
      // Small delay to ensure dialog is fully rendered, then try camera
      const timer = setTimeout(() => {
        startCamera();
      }, 100);
      
      // Also try immediate camera start for faster response
      startCamera();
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
        throw new Error("Camera API not supported. This browser doesn't support camera access.");
      }
      
      // Check permissions first
      try {
        const permissions = await navigator.permissions.query({ name: 'camera' as PermissionName });
        console.log("QR Scanner: Camera permission state:", permissions.state);
        if (permissions.state === 'denied') {
          throw new Error("Camera access blocked. Please click the camera icon in your browser's address bar and select 'Allow'.");
        }
      } catch (permError) {
        console.warn("QR Scanner: Permission check failed:", permError);
      }
      
      // Try different camera constraints for better compatibility
      let mediaStream;
      const constraints = [
        // Try back camera first (best for QR scanning)
        {
          video: {
            facingMode: { exact: "environment" },
            width: { ideal: 640, min: 320 },
            height: { ideal: 480, min: 240 }
          }
        },
        // Fallback to any back camera
        {
          video: {
            facingMode: "environment",
            width: { ideal: 640, min: 320 },
            height: { ideal: 480, min: 240 }
          }
        },
        // Try front camera
        {
          video: {
            facingMode: "user",
            width: { ideal: 640, min: 320 },
            height: { ideal: 480, min: 240 }
          }
        },
        // Basic video constraints as last resort
        {
          video: {
            width: { ideal: 640, min: 320 },
            height: { ideal: 480, min: 240 }
          }
        },
        // Minimal constraints
        { video: true }
      ];
      
      for (let i = 0; i < constraints.length; i++) {
        try {
          console.log(`QR Scanner: Trying constraint ${i + 1}/${constraints.length}`);
          mediaStream = await navigator.mediaDevices.getUserMedia(constraints[i]);
          console.log(`QR Scanner: Camera success with constraint ${i + 1}`);
          break;
        } catch (constraintError: any) {
          console.log(`QR Scanner: Constraint ${i + 1} failed:`, constraintError.name, constraintError.message);
          if (i === constraints.length - 1) {
            // All constraints failed
            throw constraintError;
          }
        }
      }
      
      if (!mediaStream) {
        throw new Error("Failed to access camera with any configuration.");
      }
      
      setStream(mediaStream);
      
      if (videoRef.current) {
        const video = videoRef.current;
        video.srcObject = mediaStream;
        video.playsInline = true;
        video.muted = true;
        
        // Set up timeout to prevent infinite loading
        const timeoutId = setTimeout(() => {
          console.warn("QR Camera: Timeout reached, forcing video ready state");
          setIsLoadingCamera(false);
          setIsVideoReady(true); // Force ready state after timeout
        }, 5000); // Reduced to 5 seconds
        
        // Multiple event handlers to catch different ready states
        const handleVideoReady = () => {
          console.log("QR Camera: Video ready");
          clearTimeout(timeoutId);
          setIsLoadingCamera(false);
          setIsVideoReady(true);
        };
        
        video.oncanplay = handleVideoReady;
        video.oncanplaythrough = handleVideoReady;
        video.onplaying = handleVideoReady;
        
        video.onloadedmetadata = () => {
          console.log("QR Camera: Video metadata loaded", video.videoWidth, "x", video.videoHeight);
          // Try to force ready state if dimensions are available
          if (video.videoWidth > 0 && video.videoHeight > 0) {
            setTimeout(handleVideoReady, 100); // Small delay to ensure video is truly ready
          }
        };
        
        video.onloadeddata = () => {
          console.log("QR Camera: Video data loaded");
          // Force ready after data is loaded
          setTimeout(handleVideoReady, 500);
        };
        
        // Additional fallback - check stream status periodically
        const streamCheckInterval = setInterval(() => {
          if (mediaStream && mediaStream.active && video.readyState >= 1) {
            console.log("QR Camera: Stream active, forcing ready state");
            handleVideoReady();
            clearInterval(streamCheckInterval);
          }
        }, 1000);
        
        // Clean up interval after timeout
        setTimeout(() => clearInterval(streamCheckInterval), 8000);
        
        video.onerror = (error) => {
          console.error("QR Camera: Video error:", error);
          clearTimeout(timeoutId);
          setIsLoadingCamera(false);
          setCameraError("Video playback failed. Please try again.");
        };
        
        try {
          await video.play();
          console.log("QR Camera: Video playing");
          // Force ready state after play() succeeds
          setTimeout(() => {
            if (!isVideoReady) {
              console.log("QR Camera: Force setting ready after play()");
              handleVideoReady();
            }
          }, 1000);
        } catch (error) {
          console.warn('QR Camera setup error:', error);
          setIsLoadingCamera(false);
          setCameraError("Camera setup failed. Please try again.");
        }
      }
    } catch (error: any) {
      console.error("Camera access error:", error);
      setIsLoadingCamera(false);
      
      let errorMessage = "Camera access failed.";
      
      if (error.name === 'NotAllowedError') {
        errorMessage = "Camera permission denied. Please allow camera access to scan QR codes.";
      } else if (error.name === 'NotFoundError') {
        errorMessage = "No camera found. Please connect a camera to use QR scanning.";
      } else if (error.name === 'NotSupportedError') {
        errorMessage = "Camera not supported by this browser.";
      } else if (error.name === 'NotReadableError') {
        errorMessage = "Camera is being used by another application.";
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setCameraError(errorMessage);
      
      // Debug logging
      console.log("Error details:", {
        name: error.name,
        message: error.message,
        isSecureContext: window.isSecureContext,
        hasMediaDevices: !!navigator.mediaDevices,
        hasGetUserMedia: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
        location: window.location.href
      });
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
                    const qrCode = prompt("Enter QR code manually:\n\nTest codes:\n• IKEA-HEMNES-DB-001 (Daybed)\n• IKEA-LACK-COFFEE-TABLE-1753565832445 (Coffee Table)\n• IKEA-KALLAX-SHELF-UNIT-1753660071031 (Shelf)");
                    if (qrCode?.trim()) {
                      console.log("Manual QR input:", qrCode);
                      setIsScanning(true);
                      onClose(); // Close scanner dialog first
                      
                      // Simulate QR scan with manual input
                      fetch(`/api/products/qr/${encodeURIComponent(qrCode)}`)
                        .then(res => res.ok ? res.json() : null)
                        .then(product => {
                          if (product) {
                            onScanResult(product);
                          } else {
                            alert(`QR code "${qrCode}" not found. Try one of the test codes provided.`);
                          }
                        })
                        .catch(error => {
                          console.error("QR lookup error:", error);
                          alert("Error looking up QR code. Please try again.");
                        })
                        .finally(() => {
                          setIsScanning(false);
                        });
                    }
                  }}
                  className="bg-blue-600 text-white hover:bg-blue-700 w-full"
                  size="sm"
                >
                  Test with QR Code
                </Button>
              </div>
              <div className="mt-4 text-xs opacity-75 text-left space-y-2">
                <div>
                  <p className="mb-1 font-semibold">🔧 To enable camera:</p>
                  <p>1. Click the camera/lock icon 🔒 in your browser's address bar</p>
                  <p>2. Select "Allow" for camera access</p>
                  <p>3. Refresh the page and try again</p>
                </div>
                <div>
                  <p className="mb-1 font-semibold">📱 For mobile browsers:</p>
                  <p>• Make sure you're using HTTPS (secure connection)</p>
                  <p>• Some browsers require manual permission in Settings</p>
                  <p>• Try refreshing or reopening the browser</p>
                </div>
                <div>
                  <p className="mb-1 font-semibold">🧪 For testing:</p>
                  <p>Use "Test with QR Code" button above to try the scanner without camera access</p>
                </div>
                <div className="pt-2 border-t border-white border-opacity-20">
                  <p><strong>Connection:</strong> {window.isSecureContext ? 'Secure (HTTPS) ✓' : 'Insecure (HTTP) ✗'}</p>
                  <p><strong>Camera API:</strong> {navigator.mediaDevices ? 'Available ✓' : 'Not Available ✗'}</p>
                </div>
              </div>
            </div>
          ) : stream ? (
            <div className="relative w-full h-full">
              <video
                ref={videoRef}
                className="w-full h-full object-cover bg-gray-800"
                autoPlay
                playsInline
                muted
                controls={false}
                style={{
                  transform: 'scaleX(-1)', // Mirror the video for better UX
                  WebkitTransform: 'scaleX(-1)',
                  minHeight: '320px'
                }}
                onContextMenu={(e) => e.preventDefault()}
              />
              
              {/* Show loading overlay until video is ready */}
              {!isVideoReady && (
                <div className="absolute inset-0 bg-black bg-opacity-75 flex items-center justify-center">
                  <div className="text-center text-white">
                    <div className="animate-spin w-8 h-8 border-2 border-white border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="text-sm">Initializing camera...</p>
                    <div className="mt-3 space-y-1">
                      <Button
                        onClick={() => {
                          console.log("QR Camera: Force ready button clicked");
                          setIsVideoReady(true);
                          setIsLoadingCamera(false);
                          
                          // Also try to restart video playback
                          if (videoRef.current) {
                            videoRef.current.play().catch(console.warn);
                          }
                        }}
                        className="bg-white bg-opacity-20 text-white hover:bg-opacity-30 text-xs px-3 py-1"
                        size="sm"
                      >
                        Start Scanning
                      </Button>
                      <p className="text-xs opacity-75">If camera doesn't start automatically</p>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Debug overlay - shows video dimensions and stream status */}
              <div className="absolute top-2 left-2 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded">
                <div>
                  {isVideoReady && videoRef.current?.videoWidth && videoRef.current?.videoHeight 
                    ? `${videoRef.current.videoWidth}x${videoRef.current.videoHeight}`
                    : 'Connecting...'
                  }
                </div>
                <div>
                  Stream: {stream?.active ? 'Active' : 'Inactive'}
                </div>
                <div>
                  Ready: {videoRef.current?.readyState || 0}/4
                </div>
              </div>
              
              {/* Show black screen help when video ready but appears black */}
              {isVideoReady && (!videoRef.current?.videoWidth || videoRef.current?.videoWidth === 0) && (
                <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-75">
                  <div className="text-center text-white p-4">
                    <Camera className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p className="text-sm mb-4">Camera stream appears black</p>
                    <div className="space-y-2">
                      <Button
                        onClick={() => {
                          console.log("Restarting camera due to black screen");
                          startCamera();
                        }}
                        className="bg-white bg-opacity-20 text-white hover:bg-opacity-30 w-full"
                        size="sm"
                      >
                        Restart Camera
                      </Button>
                      <Button
                        onClick={() => {
                          // Try manual QR input instead
                          const qrCode = prompt("Enter QR code manually:\n\nTest codes:\n• IKEA-HEMNES-DB-001 (Daybed)\n• IKEA-LACK-COFFEE-TABLE-1753565832445 (Coffee Table)\n• IKEA-KALLAX-SHELF-UNIT-1753660071031 (Shelf)");
                          if (qrCode?.trim()) {
                            console.log("Manual QR input:", qrCode);
                            setIsScanning(true);
                            onClose();
                            
                            fetch(`/api/products/qr/${encodeURIComponent(qrCode)}`)
                              .then(res => res.ok ? res.json() : null)
                              .then(product => {
                                if (product) {
                                  onScanResult(product);
                                } else {
                                  alert(`QR code "${qrCode}" not found. Try one of the test codes provided.`);
                                }
                              })
                              .catch(error => {
                                console.error("QR lookup error:", error);
                                alert("Error looking up QR code. Please try again.");
                              })
                              .finally(() => {
                                setIsScanning(false);
                              });
                          }
                        }}
                        className="bg-blue-600 text-white hover:bg-blue-700 w-full"
                        size="sm"
                      >
                        Use Manual Input
                      </Button>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Only show scanning overlay when video is ready and has dimensions */}
              {isVideoReady && videoRef.current?.videoWidth && videoRef.current?.videoWidth > 0 && (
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
              {isLoadingCamera ? (
                <div>
                  <div className="animate-spin w-8 h-8 border-2 border-white border-t-transparent rounded-full mx-auto mb-4"></div>
                  <p className="text-sm mb-4">Starting camera...</p>
                  <p className="text-xs opacity-75">This may take a few seconds</p>
                </div>
              ) : (
                <div>
                  <Camera className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p className="text-sm mb-4">Camera not active</p>
                  <Button
                    onClick={startCamera}
                    className="bg-white bg-opacity-20 text-white hover:bg-opacity-30"
                    size="sm"
                  >
                    Start Camera
                  </Button>
                </div>
              )}
              <div className="mt-4">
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