import { useState, useRef } from 'react';
import { Camera, Upload, X, Search, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

interface FurnitureIdentification {
  name: string;
  brand?: string;
  category: string;
  confidence: number;
  description: string;
  searchTerms: string[];
}

interface WebResult {
  title: string;
  url: string;
  description: string;
  source: 'youtube' | 'manufacturer' | 'tutorial';
  thumbnail?: string;
}

interface ScanResult {
  identification: FurnitureIdentification;
  matches: any[];
  webResults?: WebResult[];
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

  console.log('AIFurnitureScanner render - isOpen:', isOpen);

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      console.log('Converting file to base64...', file.name, file.size, file.type);
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        console.log('FileReader result type:', typeof result, 'length:', result?.length);
        // Remove data URL prefix to get just the base64 string
        const base64 = result.split(',')[1];
        console.log('Base64 extracted, length:', base64?.length);
        resolve(base64);
      };
      reader.onerror = (error) => {
        console.error('FileReader error:', error);
        reject(error);
      };
      reader.readAsDataURL(file);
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
      const base64Image = await convertToBase64(file);
      console.log('Image converted to base64, length:', base64Image.length);
      
      // Send to AI analysis endpoint
      const response = await fetch('/api/ai/identify-furniture', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies for authentication
        body: JSON.stringify({ image: base64Image }),
      });

      console.log('Response status:', response.status, response.statusText);
      
      if (!response.ok) {
        const errorData = await response.json();
        console.log('Error response data:', errorData);
        throw new Error(errorData.message || 'Failed to identify furniture');
      }

      const result = await response.json();
      console.log('AI identification result:', result);
      
      setScanResult(result);
    } catch (err) {
      console.error('Furniture identification error:', err);
      console.error('Error details:', err.message || err);
      setError(err instanceof Error ? err.message : 'Failed to identify furniture');
    } finally {
      setIsScanning(false);
    }
  };

  const handleCameraCapture = () => {
    cameraInputRef.current?.click();
  };

  const handleFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    console.log('File selected:', file ? file.name : 'No file');
    if (file) {
      console.log('File details:', {
        name: file.name,
        size: file.size,
        type: file.type
      });
      
      // Check if it's an image file
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file');
        return;
      }
      
      handleImageCapture(file);
    } else {
      console.log('No file was selected');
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
              <p className="text-sm text-app-medium text-center">
                Take a photo or upload an image of furniture to find assembly videos
              </p>
              
              <div className="grid grid-cols-2 gap-3">
                <Button
                  onClick={handleCameraCapture}
                  className="flex flex-col items-center gap-2 h-auto py-4"
                  variant="outline"
                >
                  <Camera className="w-6 h-6" />
                  <span className="text-sm">Take Photo</span>
                </Button>
                
                <Button
                  onClick={handleFileUpload}
                  className="flex flex-col items-center gap-2 h-auto py-4"
                  variant="outline"
                >
                  <Upload className="w-6 h-6" />
                  <span className="text-sm">Upload Image</span>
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
                <p className="text-sm text-app-medium">Using AI to identify your furniture piece</p>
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
                  Found {scanResult.matches.length} matching assembly videos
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

                {/* Web Search Results */}
                {scanResult.webResults && scanResult.webResults.length > 0 && (
                  <div className="space-y-3 mt-6">
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-4 bg-blue-500 rounded"></div>
                      <h4 className="font-medium text-app-dark">Internet Search Results</h4>
                    </div>
                    {scanResult.webResults.map((result, index) => (
                      <Card key={index} className="cursor-pointer hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <a href={result.url} target="_blank" rel="noopener noreferrer" className="block">
                            <div className="flex items-start space-x-3">
                              <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
                                {result.source === 'youtube' && (
                                  <div className="w-6 h-6 text-red-600 font-bold text-xs flex items-center justify-center">▶</div>
                                )}
                                {result.source === 'manufacturer' && (
                                  <div className="w-6 h-6 text-blue-600 font-bold text-xs flex items-center justify-center">📋</div>
                                )}
                                {result.source === 'tutorial' && (
                                  <div className="w-6 h-6 text-green-600 font-bold text-xs flex items-center justify-center">🎓</div>
                                )}
                              </div>
                              <div className="flex-1">
                                <h4 className="font-medium text-app-dark hover:text-blue-600 transition-colors">
                                  {result.title}
                                </h4>
                                <p className="text-sm text-app-medium mt-1">{result.description}</p>
                                <div className="flex items-center mt-2">
                                  <Badge variant="outline" className="text-xs capitalize">
                                    {result.source}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                          </a>
                        </CardContent>
                      </Card>
                    ))}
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
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}