import { useState, useRef } from 'react';
import { Camera, Upload, X, Search, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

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
}

interface GoogleImageMatch {
  title: string;
  url: string;
  thumbnail: string;
  source: string;
  snippet?: string;
}

interface ScanResult {
  identification: FurnitureIdentification;
  matches: any[];
  webResults?: WebResult[];
  googleMatches?: GoogleImageMatch[];
  visuallySimilar?: GoogleImageMatch[];
}

interface AIFurnitureScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onProductSelect: (product: any) => void;
}

export function AIFurnitureScanner({ isOpen, onClose, onProductSelect }: AIFurnitureScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  console.log('AIFurnitureScanner render - isOpen:', isOpen, 'scanResult:', !!scanResult, 'isScanning:', isScanning);

  const convertToBase64 = (file: File): Promise<string> => {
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
  };

  const handleImageCapture = async (file: File) => {
    if (!file) return;

    setIsScanning(true);
    setError(null);
    setScanResult(null);

    try {
      console.log('Starting furniture identification...');
      
      // Convert image to base64
      console.log('Converting image to base64...');
      const base64Image = await convertToBase64(file);
      console.log('Image converted to base64, length:', base64Image.length);
      
      // Send to AI analysis endpoint
      console.log('Sending request to AI endpoint...');
      const response = await fetch('/api/ai/identify-furniture', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies for authentication
        body: JSON.stringify({ image: base64Image }),
      });

      console.log('Response received - Status:', response.status, response.statusText);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));
      
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Error response data:', errorData);
        throw new Error(errorData.message || 'Failed to identify furniture');
      }

      const result = await response.json();
      console.log('SUCCESS - AI identification result received');
      console.log('Identification:', result.identification);
      console.log('Matches found:', result.matches?.length || 0);
      console.log('Web results found:', result.webResults?.length || 0);
      
      if (result.webResults) {
        console.log('Web results breakdown:');
        console.log('- Purchase options:', result.webResults.filter((r: any) => r.source === 'purchase').length);
        console.log('- Assembly videos:', result.webResults.filter((r: any) => ['youtube', 'manufacturer', 'tutorial'].includes(r.source)).length);
        console.log('- Reviews:', result.webResults.filter((r: any) => r.source === 'review').length);
      }
      
      setScanResult(result);
      console.log('State updated with scan result');
    } catch (err) {
      console.error('Furniture identification error:', err);
      
      // Handle different types of errors
      let errorMessage = 'Failed to identify furniture';
      
      if (err instanceof Error) {
        console.error('Error message:', err.message);
        console.error('Error stack:', err.stack);
        errorMessage = err.message;
      } else if (typeof err === 'string') {
        errorMessage = err;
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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-auto max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-app-dark flex items-center gap-2">
              <Search className="w-5 h-5" />
              AI Furniture Scanner
            </DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-4 p-1">
          {!scanResult && !isScanning && (
            <div className="space-y-4">
              <div className="text-center space-y-3">
                <p className="text-sm text-app-medium">
                  Take a photo or upload an image of furniture to find assembly videos
                </p>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-left">
                  <h4 className="font-medium text-blue-900 text-sm mb-2">🏷️ For Best Results:</h4>
                  <ul className="text-xs text-blue-800 space-y-1">
                    <li>• <strong>Product tags/stickers</strong> - Look under seats, on the back, or bottom</li>
                    <li>• <strong>Serial numbers</strong> - Often stamped or on manufacturer labels</li>
                    <li>• <strong>Brand logos</strong> - Check for any visible brand markings</li>
                    <li>• <strong>Clear lighting</strong> - Make sure tags and text are readable</li>
                  </ul>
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
                <p className="font-medium text-app-dark">Analyzing furniture...</p>
                <p className="text-sm text-app-medium">Enhanced AI identification system</p>
                <div className="mt-2 text-xs text-app-medium">
                  <div>• Professional furniture analysis</div>
                  <div>• Brand and model recognition</div>
                  <div>• Assembly resource matching</div>
                </div>
              </div>
            </div>
          )}

          {scanResult && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-app-dark">Identification Result</h3>
                <Button variant="outline" size="sm" onClick={handleReset}>
                  Scan Again
                </Button>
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
                      <p className="text-sm text-app-dark">{scanResult.identification.description}</p>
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
                              {Math.round(product.matchScore)}% match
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

                {/* Google Image Matches */}
                {scanResult.googleMatches && scanResult.googleMatches.length > 0 && (
                  <div className="space-y-4 mt-6">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-1 h-4 bg-blue-500 rounded"></div>
                      <h4 className="font-medium text-app-dark">Google Image Matches ({scanResult.googleMatches.length})</h4>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {scanResult.googleMatches.slice(0, 4).map((match, index) => (
                        <Card key={index} className="cursor-pointer hover:shadow-md transition-shadow">
                          <CardContent className="p-2">
                            <a href={match.url} target="_blank" rel="noopener noreferrer" className="block">
                              <div className="flex items-center gap-2">
                                {match.thumbnail && (
                                  <img 
                                    src={match.thumbnail} 
                                    alt={match.title}
                                    className="w-12 h-12 object-cover rounded flex-shrink-0"
                                    onError={(e) => {
                                      e.currentTarget.style.display = 'none';
                                    }}
                                  />
                                )}
                                <div className="flex-1 min-w-0">
                                  <h6 className="font-medium text-xs text-blue-600 hover:text-blue-800 truncate">
                                    {match.title}
                                  </h6>
                                  <p className="text-xs text-app-medium">{match.source}</p>
                                </div>
                              </div>
                            </a>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {/* Web Search Results */}
                {scanResult.webResults && scanResult.webResults.length > 0 && (
                  <div className="space-y-4 mt-6">
                    {/* Purchase Options */}
                    {scanResult.webResults.filter(r => r.source === 'purchase').length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-3">
                          <div className="w-1 h-4 bg-green-500 rounded"></div>
                          <h4 className="font-medium text-app-dark">Where to Buy</h4>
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
                                      {result.price && (
                                        <div className="font-bold text-green-600">{result.price}</div>
                                      )}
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