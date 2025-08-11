import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Camera, Upload, X, Search, Loader2, CheckCircle, AlertCircle, Navigation, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { useGeolocation, type GeolocationData } from '../hooks/useGeolocation';

interface FurnitureIdentification {
  name: string;
  brand?: string;
  model?: string;
  serialNumber?: string;
  tagFound?: boolean;
  category: string;
  confidence: number;
  description: string;
  searchTerms: string[];
}

interface WebResult {
  title: string;
  url: string;
  description: string;
  source: 'youtube' | 'manufacturer' | 'tutorial' | 'purchase' | 'review';
  thumbnail?: string;
  price?: string;
  rating?: number;
  store?: string;
  estimatedPrice?: string;
  priceConfidence?: number;
}

interface ScanResult {
  identification: FurnitureIdentification;
  matches: any[];
  webResults?: WebResult[];
}

interface AIProductScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onProductSelect: (product: any) => void;
}

export function AIProductScanner({ isOpen, onClose, onProductSelect }: AIProductScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  
  // Add geolocation hook
  const { location, error: locationError, isLoading: locationLoading, requestLocation, hasPermission } = useGeolocation();

  // Request location when scanner opens - optimized
  useEffect(() => {
    if (isOpen && !location && !locationError) {
      requestLocation();
    }
  }, [isOpen, location, locationError, requestLocation]);

  console.log('AIProductScanner render - isOpen:', isOpen, 'scanResult:', !!scanResult, 'isScanning:', isScanning);

  const compressImage = useCallback((file: File): Promise<File> => {
    return new Promise((resolve, reject) => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context not available'));
          return;
        }
        
        const img = new Image();
        
        img.onload = () => {
          try {
            // Calculate new dimensions - max 1024px on longest side
            const maxSize = 1024;
            let { width, height } = img;
            
            if (width > height && width > maxSize) {
              height = (height * maxSize) / width;
              width = maxSize;
            } else if (height > maxSize) {
              width = (width * maxSize) / height;
              height = maxSize;
            }
            
            canvas.width = width;
            canvas.height = height;
          
          // Draw and compress image
          ctx!.drawImage(img, 0, 0, width, height);
          
          canvas.toBlob((blob) => {
            if (!blob) {
              reject(new Error('Failed to compress image'));
              return;
            }
            
            const compressedFile = new File([blob], file.name, {
              type: 'image/jpeg',
              lastModified: Date.now()
            });
            
            console.log('Image compressed:', {
              original: `${(file.size / 1024 / 1024).toFixed(2)}MB`,
              compressed: `${(compressedFile.size / 1024 / 1024).toFixed(2)}MB`,
              ratio: `${((compressedFile.size / file.size) * 100).toFixed(1)}%`
            });
            
            resolve(compressedFile);
          }, 'image/jpeg', 0.8); // 80% quality
        } catch (err) {
          console.error('Error compressing image:', err);
          reject(err);
        }
      };
      
      img.onerror = () => {
        reject(new Error('Failed to load image for compression'));
      };
      
      img.src = URL.createObjectURL(file);
      } catch (error) {
        console.error('Error in compressImage:', error);
        reject(error);
      }
    });
  }, []);

  const convertToBase64 = useCallback((file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      console.log('Converting file to base64...', file.name, file.size, file.type);
      try {
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const result = reader.result as string;
            console.log('FileReader result type:', typeof result, 'length:', result?.length);
            
            if (!result || typeof result !== 'string') {
              throw new Error('Invalid FileReader result');
            }
            
            // Remove data URL prefix to get just the base64 string
            const base64 = result.split(',')[1];
            if (!base64) {
              throw new Error('Failed to extract base64 data');
            }
            
            console.log('Base64 extracted, length:', base64?.length);
            resolve(base64);
          } catch (err) {
            console.error('Error processing FileReader result:', err);
            reject(err);
          }
        };
        reader.onerror = (error) => {
          console.error('FileReader error:', error);
          reject(new Error('Failed to read file'));
        };
        reader.readAsDataURL(file);
      } catch (err) {
        console.error('Error setting up FileReader:', err);
        reject(err);
      }
    });
  }, []);

  const handleImageCapture = async (file: File) => {
    if (!file) return;

    setIsScanning(true);
    setError(null);
    setScanResult(null);

    try {
      console.log('Starting furniture identification...');
      
      // Check file size and compress if needed
      const maxFileSize = 5 * 1024 * 1024; // 5MB limit
      let processedFile = file;
      
      if (file.size > maxFileSize) {
        console.log(`File size (${(file.size / 1024 / 1024).toFixed(2)}MB) exceeds 5MB limit, compressing...`);
        processedFile = await compressImage(file);
        console.log(`File compressed to ${(processedFile.size / 1024 / 1024).toFixed(2)}MB`);
      } else {
        console.log(`File size (${(file.size / 1024 / 1024).toFixed(2)}MB) is within limits`);
      }
      
      // Convert image to base64
      console.log('Converting image to base64...');
      const base64Image = await convertToBase64(processedFile);
      console.log('Image converted to base64, length:', base64Image.length);
      
      // Get user location for region-specific results
      let userLocation = 'US'; // Default to US
      let detailedLocation = null;
      
      if (location) {
        // Use high-accuracy geolocation data
        const { latitude, longitude, country, region, city } = location;
        console.log('📍 Precise location detected:', { 
          coords: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
          city, region, country 
        });
        
        if (country?.toLowerCase().includes('canada') || region?.toLowerCase().includes('quebec') || 
            region?.toLowerCase().includes('ontario') || region?.toLowerCase().includes('british columbia')) {
          userLocation = 'Canada';
        }
        
        detailedLocation = { latitude, longitude, city, region, country };
      } else {
        // Fallback to timezone detection
        try {
          const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
          console.log('User timezone:', timeZone);
          
          if (timeZone.includes('Toronto') || timeZone.includes('Vancouver') || 
              timeZone.includes('Montreal') || timeZone.includes('Calgary') ||
              timeZone.includes('Ottawa') || timeZone.includes('Edmonton') ||
              timeZone.includes('Winnipeg') || timeZone.includes('Halifax') ||
              timeZone.includes('Regina') || timeZone.includes('St_Johns')) {
            userLocation = 'Canada';
            console.log('Location detected via timezone: Canada');
          }
        } catch (err) {
          console.log('Timezone detection failed, using default US');
        }
      }

      // Send to AI analysis endpoint
      console.log('Sending request to AI endpoint...');
      const response = await fetch('/api/ai/identify-furniture', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies for authentication
        body: JSON.stringify({ 
          image: base64Image,
          location: userLocation,
          detailedLocation: detailedLocation
        }),
      });

      console.log('Response received - Status:', response.status, response.statusText);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Error response data:', errorData);
        throw new Error(errorData.message || 'Failed to identify product');
      }

      const result = await response.json();
      console.log('SUCCESS - AI identification result received');
      console.log('Identification:', result.identification);
      
      // Check if QR code was detected
      if (result.identification?.productType === 'qr-code' || result.identification?.name === 'QR_CODE_DETECTED') {
        console.log('QR Code detected by AI scanner');
        // TODO: Handle QR code detection - could redirect to QR scanner or process QR data
        // For now, we'll show the QR detection result
        setScanResult({
          ...result,
          identification: {
            ...result.identification,
            name: 'QR Code Detected',
            description: `QR code found in image. ${result.identification.description || ''}`
          }
        });
      } else {
        console.log('Matches found:', result.matches?.length || 0);
        console.log('Web results found:', result.webResults?.length || 0);
        
        if (result.webResults) {
          console.log('Web results breakdown:');
          console.log('- Purchase options:', result.webResults.filter((r: any) => r.source === 'purchase').length);
          console.log('- Assembly videos:', result.webResults.filter((r: any) => ['youtube', 'manufacturer', 'tutorial'].includes(r.source)).length);
          console.log('- Reviews:', result.webResults.filter((r: any) => r.source === 'review').length);
        }
        
        setScanResult(result);
      }
      console.log('State updated with scan result');
    } catch (err) {
      console.error('Product identification error:', err);
      
      // Handle different types of errors
      let errorMessage = 'Failed to identify product';
      
      if (err instanceof Error) {
        console.error('Error message:', err.message);
        console.error('Error stack:', err.stack);
        
        // Handle specific error cases
        if (err.message.includes('bitrate exceeds') || err.message.includes('5mb') || err.message.includes('5MB')) {
          errorMessage = 'Image too large. Please try taking a new photo or selecting a smaller image file.';
        } else if (err.message.includes('Failed to compress')) {
          errorMessage = 'Unable to process image. Please try a different photo.';
        } else if (err.message.includes('413')) {
          errorMessage = 'Image file too large. Please use a smaller image.';
        } else {
          errorMessage = err.message;
        }
      } else if (typeof err === 'string') {
        if (err.includes('bitrate exceeds') || err.includes('5mb') || err.includes('5MB')) {
          errorMessage = 'Image too large. Please try taking a new photo or selecting a smaller image file.';
        } else {
          errorMessage = err;
        }
      }
      
      setError(errorMessage);
    } finally {
      console.log('Setting isScanning to false');
      setIsScanning(false);
    }
  };

  const handleCameraCapture = () => {
    console.log('Camera capture button clicked');
    // Reset the input value to ensure change event fires
    if (cameraInputRef.current) {
      console.log('Camera input element found, resetting and clicking...');
      cameraInputRef.current.value = '';
      console.log('About to trigger camera input click...');
      cameraInputRef.current.click();
      console.log('Camera input click triggered');
    } else {
      console.error('Camera input ref not found!');
    }
  };

  const handleFileUpload = () => {
    console.log('File upload button clicked');
    // Reset the input value to ensure change event fires
    if (fileInputRef.current) {
      console.log('File input element found, resetting and clicking...');
      fileInputRef.current.value = '';
      console.log('About to trigger file input click...');
      fileInputRef.current.click();
      console.log('File input click triggered');
    } else {
      console.error('File input ref not found!');
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log('=== FILE CHANGE EVENT TRIGGERED ===');
    
    try {
      const file = event.target.files?.[0];
      console.log('File selected:', file ? file.name : 'No file');
      
      if (!file) {
        console.log('No file selected, returning early');
        return;
      }
      
      console.log('File details:', {
        name: file.name,
        size: file.size,
        type: file.type
      });
      
      // Check if it's an image file
      if (!file.type.startsWith('image/')) {
        console.error('Invalid file type:', file.type);
        setError('Please select an image file');
        return;
      }
      
      console.log('Valid image file, calling handleImageCapture...');
      await handleImageCapture(file);
    } catch (error) {
      console.error('Error in handleFileChange:', error);
      setError('Failed to process selected file');
      setIsScanning(false);
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'bg-green-100 text-green-800';
    if (confidence >= 0.6) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getConfidenceText = (confidence: number) => {
    if (confidence >= 0.8) return 'High Confidence';
    if (confidence >= 0.6) return 'Medium Confidence';
    return 'Low Confidence';
  };

  const handleProductClick = (product: any) => {
    onProductSelect(product);
    onClose();
  };

  const handleReset = () => {
    setScanResult(null);
    setError(null);
    // Reset file inputs
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  // Check if the identified item requires professional installation due to safety risks
  const isDangerousInstallation = (identification: any) => {
    const name = identification?.name?.toLowerCase() || '';
    const description = identification?.description?.toLowerCase() || '';
    const category = identification?.category?.toLowerCase() || '';
    const productType = identification?.productType?.toLowerCase() || '';
    
    // Electrical installations that require professional work
    const electricalItems = [
      'baseboard heater', 'electric heater', 'electrical heater',
      'ceiling fan', 'light fixture', 'electrical fixture',
      'range hood', 'hood', 'exhaust fan', 'ventilation hood',
      'thermostat', 'electrical outlet', 'power outlet',
      'circuit breaker', 'electrical panel', 'junction box',
      'wiring', 'electrical wiring', 'conduit',
      'electric water heater', 'electric furnace'
    ];
    
    // Plumbing installations that require professional work
    const plumbingItems = [
      'water heater', 'gas water heater', 'tankless water heater',
      'toilet', 'bathtub', 'shower', 'faucet installation',
      'garbage disposal', 'dishwasher', 'washing machine hookup',
      'gas line', 'gas appliance', 'gas stove', 'gas range'
    ];
    
    // HVAC items that require professional work
    const hvacItems = [
      'furnace', 'air conditioner', 'hvac', 'ductwork',
      'heat pump', 'central air', 'ventilation system'
    ];
    
    // Check if any dangerous keywords are present
    const allDangerousItems = [...electricalItems, ...plumbingItems, ...hvacItems];
    return allDangerousItems.some(item => 
      name.includes(item) || description.includes(item)
    ) || (category === 'home-improvement' && productType === 'appliance');
  };

  // Get safety warning type based on the identified item
  const getSafetyWarningType = (identification: any) => {
    const name = identification?.name?.toLowerCase() || '';
    const description = identification?.description?.toLowerCase() || '';
    
    if (name.includes('electric') || name.includes('electrical') || 
        name.includes('baseboard heater') || name.includes('ceiling fan') ||
        name.includes('range hood') || name.includes('hood') || name.includes('exhaust fan') ||
        name.includes('thermostat') || name.includes('outlet') ||
        description.includes('electric') || description.includes('wiring') ||
        description.includes('exhaust') || description.includes('ventilation')) {
      return 'electrical';
    }
    
    if (name.includes('gas') || name.includes('water heater') || 
        name.includes('toilet') || name.includes('plumbing') ||
        description.includes('gas line') || description.includes('water')) {
      return 'plumbing';
    }
    
    if (name.includes('hvac') || name.includes('furnace') || 
        name.includes('air conditioner') || name.includes('ductwork')) {
      return 'hvac';
    }
    
    return 'general';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[95vw] max-w-lg mx-auto max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-app-dark flex items-center gap-2">
            <Search className="w-5 h-5" />
            AI Product Scanner
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Take a photo of furniture, appliances, home products, or QR codes to find assembly videos and purchase options
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 p-1">
          {!scanResult && !isScanning && (
            <div className="space-y-4">
              <div className="text-center space-y-3">
                <p className="text-sm text-app-medium">
                  Take a photo of furniture, appliances, home products, or QR codes to find assembly videos and purchase options
                </p>
                
                {/* Location Status Display */}
                <div className="flex items-center justify-center gap-2 p-2 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  {locationLoading ? (
                    <>
                      <Navigation className="h-4 w-4 animate-spin" />
                      <span className="text-xs text-muted-foreground">Detecting location...</span>
                    </>
                  ) : location ? (
                    <>
                      <MapPin className="h-4 w-4 text-green-600" />
                      <span className="text-xs text-green-700 dark:text-green-400">
                        📍 {location.city ? `${location.city}, ` : ''}{location.region ? `${location.region} ` : ''}{location.postalCode ? `${location.postalCode}` : location.country || 'Location detected'}
                      </span>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => {
                          console.log('Refresh location button clicked');
                          requestLocation();
                        }}
                        className="text-xs h-6 px-2 ml-1 text-blue-600 hover:text-blue-800"
                      >
                        Refresh
                      </Button>
                    </>
                  ) : locationError ? (
                    <>
                      <MapPin className="h-4 w-4 text-orange-500" />
                      <span className="text-xs text-orange-600 dark:text-orange-400">
                        {locationError.includes('denied') ? 'Location blocked' : locationError}
                      </span>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => {
                          console.log('Try again location button clicked');
                          requestLocation();
                        }}
                        className="text-xs h-6 px-2 ml-1 text-blue-600 hover:text-blue-800"
                        title="Allow location in browser settings for better local results"
                      >
                        Try Again
                      </Button>
                    </>
                  ) : (
                    <>
                      <MapPin className="h-4 w-4 text-gray-400" />
                      <span className="text-xs text-muted-foreground">Location detection available</span>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => {
                          console.log('Get location button clicked');
                          requestLocation();
                        }}
                        className="text-xs h-6 px-2 ml-1 text-blue-600 hover:text-blue-800"
                      >
                        Detect
                      </Button>
                    </>
                  )}
                </div>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-left">
                  <h4 className="font-medium text-blue-900 text-sm mb-2">🏷️ For Best Results:</h4>
                  <ul className="text-xs text-blue-800 space-y-1">
                    <li>• <strong>Focus on the main furniture</strong> - AI will ignore clutter and decorative items</li>
                    <li>• <strong>Clear view of structure</strong> - Show furniture legs, frame, doors, or drawers</li>
                    <li>• <strong>Product tags/stickers</strong> - Look under seats, on the back, or bottom</li>
                    <li>• <strong>Move small items if possible</strong> - Remove books, plants, or decorations for clearer view</li>
                    <li>• <strong>Good lighting</strong> - Make sure furniture details are visible</li>
                    {locationError && locationError.includes('denied') && (
                      <li>• <strong>Enable location</strong> - Click the lock icon in your browser's address bar to allow location for local store results</li>
                    )}
                  </ul>
                  
                  <div className="mt-3 p-2 bg-green-50 border border-green-200 rounded">
                    <h5 className="font-medium text-green-900 text-xs mb-1">✨ Cluttered Scene Tips:</h5>
                    <p className="text-xs text-green-800">
                      Don't worry about items on tables, books on shelves, or clothes on chairs. The AI scanner focuses on the main furniture piece and ignores clutter automatically.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 gap-3">
                <Button
                  onClick={handleFileUpload}
                  className="flex flex-col items-center gap-2 h-auto py-4"
                  variant="outline"
                  type="button"
                >
                  <Upload className="w-6 h-6" />
                  <span className="text-sm">Choose Image</span>
                </Button>
                
                <Button
                  onClick={handleCameraCapture}
                  className="flex flex-col items-center gap-2 h-auto py-4"
                  variant="outline"
                  type="button"
                >
                  <Camera className="w-6 h-6" />
                  <span className="text-sm">Take Photo</span>
                </Button>
              </div>

              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-lg">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span className="text-sm">{error}</span>
                </div>
              )}
            </div>
          )}

          {isScanning && (
            <div className="flex flex-col items-center gap-4 py-8">
              <Loader2 className="w-8 h-8 animate-spin text-app-primary" />
              <div className="text-center">
                <p className="font-medium text-app-dark">Analyzing product...</p>
                <p className="text-sm text-app-medium">Using AI to identify your home product</p>
              </div>
            </div>
          )}

          {scanResult && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-app-dark">Identification Result</h3>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={async () => {
                      // Enhanced manual search for cluttered scenes with new web search
                      const userInput = prompt(
                        `Not quite right? Help us improve!\n\nFor cluttered scenes, try entering:\n• Brand name (e.g., "IKEA", "Wayfair")\n• Product type (e.g., "coffee table", "bookcase")\n• Model name if visible (e.g., "LACK", "HEMNES")\n\nWhat furniture are you looking for?`
                      );
                      if (userInput?.trim()) {
                        console.log('User corrected identification:', userInput);
                        setIsScanning(true);
                        setError(null);
                        
                        try {
                          // Create manual identification object
                          const manualIdentification = {
                            name: userInput.trim(),
                            brand: userInput.toLowerCase().includes('ikea') ? 'IKEA' :
                                   userInput.toLowerCase().includes('wayfair') ? 'Wayfair' :
                                   userInput.toLowerCase().includes('ashley') ? 'Ashley' :
                                   userInput.toLowerCase().includes('west elm') ? 'West Elm' : 'Unknown',
                            model: 'Unknown',
                            serialNumber: 'User provided',
                            tagFound: false,
                            category: userInput.toLowerCase().includes('coffee table') || userInput.toLowerCase().includes('side table') || 
                                     userInput.toLowerCase().includes('dining table') ? 'living-room' :
                                     userInput.toLowerCase().includes('bed') || userInput.toLowerCase().includes('dresser') ? 'bedroom' :
                                     userInput.toLowerCase().includes('desk') || userInput.toLowerCase().includes('chair') ? 'office' : 'living-room',
                            productType: 'furniture' as const,
                            confidence: 0.75,
                            description: `User-corrected identification: ${userInput.trim()}. Manual entry for cluttered scene.`,
                            searchTerms: [userInput.trim(), 'assembly', 'instructions', 'setup'],
                            userCorrected: true
                          };

                          // Perform new web search with corrected identification
                          const response = await fetch('/api/ai/web-search', {
                            method: 'POST',
                            headers: {
                              'Content-Type': 'application/json',
                            },
                            credentials: 'include',
                            body: JSON.stringify({ 
                              identification: manualIdentification,
                              location: location?.country || 'Canada'
                            }),
                          });

                          if (!response.ok) {
                            throw new Error('Failed to perform corrected search');
                          }

                          const webResults = await response.json();
                          
                          const enhancedResult = {
                            identification: manualIdentification,
                            matches: scanResult?.matches || [],
                            webResults: webResults.webResults || []
                          };
                          
                          setScanResult(enhancedResult);
                          console.log('Manual search completed with', webResults.webResults?.length || 0, 'results');
                          
                        } catch (err) {
                          console.error('Manual search failed:', err);
                          setError('Failed to search for corrected item. Please try again.');
                        } finally {
                          setIsScanning(false);
                        }
                      }
                    }}
                    className="text-xs"
                    title="Correct AI identification for cluttered or unclear scenes"
                  >
                    Not Quite Right?
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleReset}>
                    Scan Again
                  </Button>
                </div>
              </div>

              <Card>
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-app-dark">{scanResult.identification.name}</h4>
                      <Badge className={getConfidenceColor(scanResult.identification.confidence)}>
                        {getConfidenceText(scanResult.identification.confidence)}
                      </Badge>
                    </div>
                    
                    {scanResult.identification.brand && (
                      <p className="text-sm text-app-medium">
                        Brand: <span className="font-medium">{scanResult.identification.brand}</span>
                      </p>
                    )}
                    
                    {scanResult.identification.model && (
                      <p className="text-sm text-app-medium">
                        Model: <span className="font-medium">{scanResult.identification.model}</span>
                      </p>
                    )}
                    
                    {scanResult.identification.serialNumber && (
                      <p className="text-sm text-app-medium">
                        Serial/Model #: <span className="font-medium font-mono text-xs">{scanResult.identification.serialNumber}</span>
                      </p>
                    )}
                    
                    {scanResult.identification.tagFound && (
                      <div className="flex items-center gap-2 mt-2">
                        <CheckCircle className="w-4 h-4 text-green-600" />
                        <span className="text-sm text-green-700 font-medium">Product tag detected</span>
                      </div>
                    )}
                    
                    <p className="text-sm text-app-medium">
                      Category: <span className="font-medium capitalize">{scanResult.identification.category}</span>
                    </p>
                    
                    {scanResult.identification.description && (
                      <div>
                        <p className="text-sm text-app-dark">{scanResult.identification.description}</p>
                        
                        {/* Show cluttered scene indicator if AI likely processed a busy scene */}
                        {(scanResult.identification.description.toLowerCase().includes('clutter') || 
                          scanResult.identification.description.toLowerCase().includes('items on') ||
                          scanResult.identification.description.toLowerCase().includes('objects on') ||
                          scanResult.identification.description.toLowerCase().includes('busy scene') ||
                          scanResult.identification.description.toLowerCase().includes('multiple items') ||
                          scanResult.identification.confidence < 0.7) && (
                          <div className="mt-2 p-2 bg-purple-50 border border-purple-200 rounded flex items-start gap-2">
                            <div className="text-purple-600 text-sm">✨</div>
                            <div>
                              <p className="text-xs text-purple-800 font-medium">Cluttered Scene Detected</p>
                              <p className="text-xs text-purple-700">
                                AI focused on the main furniture and ignored surrounding items.
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              <div>
                <h4 className="font-medium text-app-dark mb-3">
                  {scanResult.matches.length > 0 ? `Found ${scanResult.matches.length} matching assembly videos` : 'No local matches found'}
                </h4>
                
                {scanResult.matches.length > 0 ? (
                  <div className="space-y-3">
                    {scanResult.matches.slice(0, 5).map((product) => (
                      <div
                        key={product.id}
                        className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-app-light/20 transition-colors"
                        onClick={() => handleProductClick(product)}
                      >
                        {product.thumbnailUrl && (
                          <img
                            src={product.thumbnailUrl}
                            alt={product.name}
                            className="w-12 h-12 object-cover rounded-lg flex-shrink-0"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.src = "https://via.placeholder.com/48x48?text=No+Image";
                            }}
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <h5 className="font-medium text-sm text-app-dark truncate">
                            {product.name}
                          </h5>
                          <p className="text-xs text-app-medium">
                            {product.brand} • {product.category}
                          </p>
                          {product.matchScore && (
                            <Badge variant="secondary" className="text-xs mt-1">
                              {Math.min(99, Math.round(product.matchScore))}% match
                            </Badge>
                          )}
                        </div>
                        <CheckCircle className="w-4 h-4 text-app-primary flex-shrink-0" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-sm text-app-medium">
                      No matching assembly videos found in our database.
                    </p>
                    <p className="text-xs text-app-medium mt-1">
                      Try uploading this furniture piece to help others!
                    </p>
                  </div>
                )}

                {/* Web Search Results */}
                {scanResult.webResults && scanResult.webResults.length > 0 && (
                  <div className="space-y-4 mt-6">
                    {/* Purchase Options */}
                    {scanResult.webResults.filter(r => r.source === 'purchase').length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-1 h-4 bg-green-500 rounded"></div>
                          <h4 className="font-medium text-app-dark">Where to Buy</h4>
                        </div>
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-2 mb-3">
                          <p className="text-xs text-blue-800">
                            <strong>🤖 AI-Powered Price Estimates:</strong> Our AI analyzes current market conditions to provide accurate pricing. Click links for exact prices and availability.
                          </p>
                        </div>
                        <div className="space-y-2">
                          {scanResult.webResults.filter(r => r.source === 'purchase').map((result, index) => (
                            <Card key={index} className="cursor-pointer hover:shadow-md transition-shadow">
                              <CardContent className="p-3">
                                <a href={result.url} target="_blank" rel="noopener noreferrer" className="block">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                      <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
                                        <div className="w-5 h-5 text-green-600 font-bold text-xs">🛒</div>
                                      </div>
                                      <div className="flex-1">
                                        <h5 className="font-medium text-app-dark text-sm">{result.store}</h5>
                                        <p className="text-xs text-app-medium">{result.description}</p>
                                      </div>
                                    </div>
                                    <div className="text-right">
                                      {result.estimatedPrice ? (
                                        <div>
                                          <div className="font-bold text-green-600">{result.estimatedPrice}</div>
                                          {result.priceConfidence && (
                                            <div className="text-xs text-blue-600">
                                              AI: {result.priceConfidence}% confident
                                            </div>
                                          )}
                                        </div>
                                      ) : result.price ? (
                                        <div className="font-bold text-green-600">{result.price}</div>
                                      ) : null}
                                      {result.rating && (
                                        <div className="text-xs text-app-medium">
                                          ⭐ {result.rating}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </a>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Assembly Videos */}
                    {scanResult.webResults.filter(r => ['youtube', 'manufacturer', 'tutorial'].includes(r.source)).length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-1 h-4 bg-red-500 rounded"></div>
                          <h4 className="font-medium text-app-dark">Assembly Videos</h4>
                        </div>

                        {/* Safety Disclaimer for Dangerous Installations */}
                        {isDangerousInstallation(scanResult.identification) && (
                          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-4">
                            <div className="flex items-start gap-3">
                              <div className="flex-shrink-0">
                                <AlertCircle className="w-6 h-6 text-red-600" />
                              </div>
                              <div className="flex-1">
                                <h5 className="font-bold text-red-800 text-sm mb-2">
                                  ⚠️ SAFETY WARNING - PROFESSIONAL INSTALLATION REQUIRED
                                </h5>
                                {getSafetyWarningType(scanResult.identification) === 'electrical' && (
                                  <div className="text-sm text-red-700 space-y-2">
                                    <p><strong>ELECTRICAL HAZARD:</strong> Installation of electrical devices like baseboard heaters, ceiling fans, or light fixtures can result in <strong>serious injury, death, or fire</strong> if not properly installed.</p>
                                    <p><strong>REQUIRED:</strong> Hire a licensed electrician for all electrical installations. Electrical work typically requires permits and inspections.</p>
                                    <p><strong>CODE COMPLIANCE:</strong> Must meet local electrical codes and safety standards.</p>
                                  </div>
                                )}
                                {getSafetyWarningType(scanResult.identification) === 'plumbing' && (
                                  <div className="text-sm text-red-700 space-y-2">
                                    <p><strong>PLUMBING/GAS HAZARD:</strong> Improper installation can cause water damage, gas leaks, or carbon monoxide poisoning.</p>
                                    <p><strong>REQUIRED:</strong> Hire a licensed plumber or gas technician for installation.</p>
                                  </div>
                                )}
                                {getSafetyWarningType(scanResult.identification) === 'hvac' && (
                                  <div className="text-sm text-red-700 space-y-2">
                                    <p><strong>HVAC HAZARD:</strong> Improper installation can cause carbon monoxide poisoning, gas leaks, or system damage.</p>
                                    <p><strong>REQUIRED:</strong> Hire a licensed HVAC technician for installation.</p>
                                  </div>
                                )}
                                {getSafetyWarningType(scanResult.identification) === 'general' && (
                                  <div className="text-sm text-red-700 space-y-2">
                                    <p><strong>SAFETY HAZARD:</strong> This installation may involve electrical, plumbing, or structural work that can cause <strong>serious injury or death</strong> if not properly performed.</p>
                                    <p><strong>RECOMMENDED:</strong> Consult with a licensed professional before attempting installation.</p>
                                  </div>
                                )}
                                <div className="mt-3 p-2 bg-red-100 rounded">
                                  <p className="text-xs text-red-800">
                                    <strong>Find Local Technicians:</strong> Search for "licensed electricians near me", "licensed plumbers near me", or contact your local building department for permit requirements.
                                  </p>
                                </div>
                                <div className="mt-3 space-y-2">
                                  <h6 className="font-semibold text-red-800 text-xs">Quick Links to Find Local Professionals:</h6>
                                  <div className="grid grid-cols-1 gap-2">
                                    <a 
                                      href="https://www.google.com/search?q=licensed+electricians+near+me" 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="flex items-center gap-2 p-2 bg-white border border-red-200 rounded text-xs text-red-700 hover:bg-red-50 transition-colors"
                                    >
                                      <div className="w-4 h-4 text-red-600">🔍</div>
                                      <span>Find Licensed Electricians Near Me</span>
                                    </a>
                                    {getSafetyWarningType(scanResult.identification) === 'plumbing' && (
                                      <a 
                                        href="https://www.google.com/search?q=licensed+plumbers+near+me" 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 p-2 bg-white border border-red-200 rounded text-xs text-red-700 hover:bg-red-50 transition-colors"
                                      >
                                        <div className="w-4 h-4 text-red-600">🔍</div>
                                        <span>Find Licensed Plumbers Near Me</span>
                                      </a>
                                    )}
                                    {getSafetyWarningType(scanResult.identification) === 'hvac' && (
                                      <a 
                                        href="https://www.google.com/search?q=licensed+hvac+technicians+near+me" 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2 p-2 bg-white border border-red-200 rounded text-xs text-red-700 hover:bg-red-50 transition-colors"
                                      >
                                        <div className="w-4 h-4 text-red-600">🔍</div>
                                        <span>Find Licensed HVAC Technicians Near Me</span>
                                      </a>
                                    )}
                                    <a 
                                      href="https://www.google.com/search?q=building+permits+electrical+work+near+me" 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="flex items-center gap-2 p-2 bg-white border border-red-200 rounded text-xs text-red-700 hover:bg-red-50 transition-colors"
                                    >
                                      <div className="w-4 h-4 text-red-600">📋</div>
                                      <span>Building Permits & Code Requirements</span>
                                    </a>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                        <div className="space-y-2">
                          {scanResult.webResults.filter(r => ['youtube', 'manufacturer', 'tutorial'].includes(r.source)).map((result, index) => (
                            <Card key={index} className="cursor-pointer hover:shadow-md transition-shadow">
                              <CardContent className="p-3">
                                <a href={result.url} target="_blank" rel="noopener noreferrer" className="block">
                                  <div className="flex items-start space-x-3">
                                    <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center">
                                      {result.source === 'youtube' && (
                                        <div className="w-5 h-5 text-red-600 font-bold text-xs">▶</div>
                                      )}
                                      {result.source === 'manufacturer' && (
                                        <div className="w-5 h-5 text-blue-600 font-bold text-xs">📋</div>
                                      )}
                                      {result.source === 'tutorial' && (
                                        <div className="w-5 h-5 text-green-600 font-bold text-xs">🎓</div>
                                      )}
                                    </div>
                                    <div className="flex-1">
                                      <h5 className="font-medium text-app-dark text-sm hover:text-blue-600 transition-colors">
                                        {result.title}
                                      </h5>
                                      <p className="text-xs text-app-medium mt-1">{result.description}</p>
                                      <Badge variant="outline" className="text-xs capitalize mt-1">
                                        {result.source}
                                      </Badge>
                                    </div>
                                  </div>
                                </a>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Reviews */}
                    {scanResult.webResults.filter(r => r.source === 'review').length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-1 h-4 bg-yellow-500 rounded"></div>
                          <h4 className="font-medium text-app-dark">Reviews & Ratings</h4>
                        </div>
                        <div className="space-y-2">
                          {scanResult.webResults.filter(r => r.source === 'review').map((result, index) => (
                            <Card key={index} className="cursor-pointer hover:shadow-md transition-shadow">
                              <CardContent className="p-3">
                                <a href={result.url} target="_blank" rel="noopener noreferrer" className="block">
                                  <div className="flex items-center space-x-3">
                                    <div className="w-10 h-10 bg-yellow-50 rounded-lg flex items-center justify-center">
                                      <div className="w-5 h-5 text-yellow-600 font-bold text-xs">⭐</div>
                                    </div>
                                    <div className="flex-1">
                                      <h5 className="font-medium text-app-dark text-sm hover:text-blue-600 transition-colors">
                                        {result.title}
                                      </h5>
                                      <p className="text-xs text-app-medium mt-1">{result.description}</p>
                                      {result.rating && (
                                        <div className="text-xs text-yellow-600 mt-1">
                                          ⭐ {result.rating} stars
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </a>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Hidden file inputs */}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileChange}
            key="camera-input"
            style={{ display: 'none' }}
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
            key="file-input"
            style={{ display: 'none' }}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}