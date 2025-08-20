import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { Clock, Edit, ExternalLink, Package, Star, Camera, ThumbsDown, ThumbsUp } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import type { AiScanResult } from '@shared/schema';

// Custom thumbnail component that bypasses browser caching issues
function ThumbnailImage({ imageHash, alt, className }: { imageHash?: string; alt: string; className: string }) {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    if (!imageHash) return;
    
    setLoading(true);
    setError(null);
    
    // Use fetch to get the image data directly
    fetch(`/api/scan-images/${imageHash}`)
    .then(async response => {
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      
      const blob = await response.blob();
      console.log(`📊 Blob details: size=${blob.size}, type=${blob.type}`);
      
      if (blob.size === 0) {
        throw new Error('Empty image data');
      }
      
      // Check if this is binary JPEG data by examining the first bytes
      const arrayBuffer = await blob.arrayBuffer();
      const dataView = new DataView(arrayBuffer);
      
      // Check for JPEG signature (FF D8)
      if (arrayBuffer.byteLength >= 2 && dataView.getUint8(0) === 0xFF && dataView.getUint8(1) === 0xD8) {
        console.log(`🔧 CLIENT: Binary JPEG detected (${arrayBuffer.byteLength} bytes) - converting to data URL`);
        
        // Instead of using blob URL, convert binary to base64 data URL for better browser compatibility
        const uint8Array = new Uint8Array(arrayBuffer);
        let binaryString = '';
        for (let i = 0; i < uint8Array.length; i++) {
          binaryString += String.fromCharCode(uint8Array[i]);
        }
        const base64 = btoa(binaryString);
        const dataUrl = `data:image/jpeg;base64,${base64}`;
        
        console.log(`🔧 CLIENT: Converted binary JPEG to data URL (${base64.length} chars)`);
        setImageSrc(dataUrl);
        setLoading(false);
        console.log(`✅ Binary JPEG converted for hash: ${imageHash.substring(0, 12)}...`);
        return;
      }
      
      // If not binary, it might be base64 text - convert using FileReader
      console.log(`🔧 CLIENT: Not binary JPEG, trying as base64 text...`);
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          let dataUrl = e.target.result as string;
          console.log(`📋 Data URL prefix: ${dataUrl.substring(0, 50)}...`);
          
          // Client-side corruption detection and fix
          try {
            const base64Part = dataUrl.split(',')[1];
            
            // Check for double-encoded data URL pattern
            if (base64Part && (base64Part.startsWith('ZGF0YTppbWFnZS9qcGVn') || base64Part.startsWith('ZGF0YTppbWFnZS9wbmc'))) {
              console.log(`🔧 CLIENT: Detected double-encoded data URL, attempting fix...`);
              const decodedContent = atob(base64Part);
              console.log(`🔧 CLIENT: Decoded content starts with: ${decodedContent.substring(0, 30)}`);
              
              if (decodedContent.startsWith('data:image/')) {
                const actualBase64 = decodedContent.split(',')[1];
                if (actualBase64) {
                  dataUrl = `data:image/jpeg;base64,${actualBase64}`;
                  console.log(`🔧 CLIENT: Fixed double-encoded data URL`);
                }
              }
            }
            // Check for raw JPEG base64 patterns (valid data that should work directly)
            else if (base64Part && (base64Part.startsWith('/9j/') || base64Part.startsWith('LzlqLzR') || base64Part.startsWith('LzlqLzJ'))) {
              console.log(`🔧 CLIENT: Raw JPEG base64 detected - creating proper data URL`);
              // Instead of using blob URL which fails validation, create a proper data URL
              dataUrl = `data:image/jpeg;base64,${base64Part}`;
              console.log(`🔧 CLIENT: Created data URL from raw base64`);
            }
          } catch (fixError) {
            console.error(`❌ CLIENT: Error during corruption fix:`, fixError);
          }
          
          // Set the image source directly - let the browser handle validation
          console.log(`✅ Setting image source directly for hash: ${imageHash.substring(0, 12)}...`);
          setImageSrc(dataUrl);
          setLoading(false);
          
          console.log(`✅ Successfully loaded thumbnail for hash: ${imageHash.substring(0, 12)}...`);
        } else {
          console.error(`❌ FileReader failed for hash: ${imageHash.substring(0, 12)}...`);
          setImageSrc(null);
          setError('Failed to read image data');
          setLoading(false);
        }
      };
      reader.onerror = () => {
        console.error(`❌ FileReader error for hash: ${imageHash.substring(0, 12)}...`);
        setImageSrc(null);
        setError('Failed to read image file');
        setLoading(false);
      };
      reader.readAsDataURL(blob);
    })
    .catch(error => {
      console.error(`❌ Failed to load thumbnail for hash: ${imageHash.substring(0, 12)}...`, error);
      setImageSrc(null);
      setError('Network error');
      setLoading(false);
    });
    
    // Cleanup function (no longer needed since we're using data URLs instead of blob URLs)
    return () => {
      // No cleanup needed for data URLs
    };
  }, [imageHash]);
  
  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-gray-800">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-red-50 dark:bg-red-900/20" title={error}>
        <Package className="h-6 w-6 text-red-400" />
      </div>
    );
  }

  if (!imageSrc || !imageHash) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <Package className="h-6 w-6 text-gray-400" />
      </div>
    );
  }
  
  return (
    <img
      src={imageSrc}
      alt={alt}
      className={className}
      title={`Scanned image: ${imageHash.substring(0, 12)}...`}
      onLoad={() => console.log(`🖼️ Image rendered successfully: ${imageHash.substring(0, 12)}`)}
      onError={() => console.log(`🖼️ Image render failed: ${imageHash.substring(0, 12)}`)}
    />
  );
}

interface UpdateScanData {
  userUpdatedBrand?: string;
  userUpdatedModel?: string;
  userUpdatedProductType?: string;
  userUpdatedCategory?: string;
  userUpdatedDescription?: string;
  userFoundProductUrl?: string;
  userNotes?: string;
}

export default function ScanHistory() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedScan, setSelectedScan] = useState<AiScanResult | null>(null);
  const [updateData, setUpdateData] = useState<UpdateScanData>({});
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: scanHistory = [], isLoading, error } = useQuery<AiScanResult[]>({
    queryKey: ['/api/scan-history'],
    retry: false,
  });
  
  console.log('Scan History Debug:', {
    scanHistoryCount: scanHistory.length,
    isLoading,
    error,
    firstScan: scanHistory[0]
  });

  const updateScanMutation = useMutation({
    mutationFn: async ({ scanId, updates }: { scanId: number; updates: UpdateScanData }) => {
      console.log('🔄 Attempting to update scan:', { scanId, updates });
      
      // Check authentication token
      const token = localStorage.getItem("authToken");
      console.log('🔑 Auth token present:', !!token);
      
      try {
        const result = await apiRequest(`/api/scan-history/${scanId}`, 'PUT', updates);
        console.log('✅ Update successful:', result);
        return result;
      } catch (error: any) {
        console.error('❌ Update failed:', error);
        throw error;
      }
    },
    onSuccess: (data) => {
      console.log('✅ Mutation success, invalidating cache');
      queryClient.invalidateQueries({ queryKey: ['/api/scan-history'] });
      toast({
        title: "Updated Successfully",
        description: "Your scan information has been updated.",
      });
      setDialogOpen(false);
      setSelectedScan(null);
      setUpdateData({});
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Feedback mutation for thumbs up/down
  const submitFeedbackMutation = useMutation({
    mutationFn: async ({ scanId, feedbackType }: { scanId: number; feedbackType: 'positive' | 'negative' }) => {
      console.log('🔄 Submitting feedback:', { scanId, feedbackType });
      
      try {
        const result = await apiRequest(`/api/scan-feedback`, 'POST', {
          scanId,
          feedbackType,
          timestamp: new Date().toISOString()
        });
        console.log('✅ Feedback submitted:', result);
        return result;
      } catch (error: any) {
        console.error('❌ Feedback failed:', error);
        throw error;
      }
    },
    onSuccess: (data) => {
      toast({
        title: "Feedback Submitted",
        description: "Thank you for your feedback! This helps improve our AI accuracy.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Feedback Failed",
        description: "Could not submit feedback. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleUpdateScan = (scan: AiScanResult) => {
    setSelectedScan(scan);
    setUpdateData({
      userUpdatedBrand: scan.userUpdatedBrand || '',
      userUpdatedModel: scan.userUpdatedModel || '',
      userUpdatedProductType: scan.userUpdatedProductType || '',
      userUpdatedCategory: scan.userUpdatedCategory || '',
      userUpdatedDescription: scan.userUpdatedDescription || '',
      userFoundProductUrl: scan.userFoundProductUrl || '',
      userNotes: scan.userNotes || '',
    });
    setDialogOpen(true);
  };

  const handleSubmitUpdate = () => {
    if (!selectedScan) return;
    
    updateScanMutation.mutate({
      scanId: selectedScan.id,
      updates: updateData,
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto"></div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">Loading scan history...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-2">
              <div className="p-2 bg-gradient-to-br from-purple-500 to-blue-600 rounded-xl">
                <Camera className="h-7 w-7 text-white" />
              </div>
              Scan History
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Your AI-powered product identification history with correction tools
            </p>
          </div>
          {scanHistory && scanHistory.length > 0 && (
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {scanHistory.length}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                Total Scans
              </div>
            </div>
          )}
        </div>
      </div>

      {!scanHistory || scanHistory.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No Scans Yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Start using the AI scanner to identify your furniture and products
            </p>
            <Button onClick={() => window.location.href = '/'}>
              <Camera className="h-4 w-4 mr-2" />
              Start Scanning
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {scanHistory.map((scan: AiScanResult) => (
            <Card key={scan.id} className="hover:shadow-xl transition-all duration-300 hover:scale-105 overflow-hidden border-0 shadow-md">
              <CardContent className="p-0">
                {/* Hero Image Section */}
                <div className="relative">
                  <div className="w-full h-48 bg-gradient-to-br from-purple-500 via-blue-500 to-indigo-600 flex items-center justify-center overflow-hidden">
                    {(scan.imageHash || (scan as any).image_hash) ? (
                      <ThumbnailImage 
                        imageHash={scan.imageHash || (scan as any).image_hash} 
                        alt="Scanned item"
                        className="w-full h-full object-cover cursor-pointer hover:scale-110 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-400 to-gray-500">
                        <Package className="h-16 w-16 text-white opacity-80" />
                      </div>
                    )}
                  </div>
                  {/* Confidence badge overlay */}
                  <div className="absolute top-3 right-3">
                    <Badge 
                      className={`text-xs font-bold ${
                        parseFloat(scan.confidence) > 0.8 
                          ? 'bg-green-500 hover:bg-green-600' 
                          : parseFloat(scan.confidence) > 0.6 
                          ? 'bg-yellow-500 hover:bg-yellow-600' 
                          : 'bg-red-500 hover:bg-red-600'
                      } text-white border-0`}
                    >
                      <Star className="h-3 w-3 mr-1" />
                      {Math.round(parseFloat(scan.confidence) * 100)}%
                    </Badge>
                  </div>
                </div>

                {/* Content Section */}
                <div className="p-6">
                  {/* Product Name & Category */}
                  <div className="mb-4">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white leading-tight mb-2">
                      {scan.userUpdatedBrand && scan.userUpdatedModel 
                        ? `${scan.userUpdatedBrand} ${scan.userUpdatedModel}`
                        : scan.identifiedName
                      }
                    </h3>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="secondary" className="text-xs font-medium">
                        {scan.category}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {scan.productType}
                      </Badge>
                      <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                        <Clock className="h-3 w-3" />
                        {scan.createdAt ? format(new Date(scan.createdAt), 'MMM d') : 'Unknown'}
                      </span>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-3 mb-4">
                    {scan.userUpdatedDescription || scan.description}
                  </p>

                  {/* Comparison Section - AI vs User */}
                  {(scan.userUpdatedBrand || scan.userUpdatedModel) && (
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg p-3 mb-4 border border-green-200 dark:border-green-800">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="h-2 w-2 rounded-full bg-green-500"></div>
                        <span className="text-xs font-medium text-green-700 dark:text-green-400">User Corrected</span>
                      </div>
                      <div className="text-sm">
                        <p className="text-green-800 dark:text-green-300 font-medium">
                          {scan.userUpdatedBrand} {scan.userUpdatedModel}
                        </p>
                        <p className="text-gray-600 dark:text-gray-400 text-xs mt-1">
                          Originally: {scan.identifiedBrand} {scan.identifiedModel || scan.identifiedName}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* User Notes */}
                  {scan.userNotes && (
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 mb-4 border border-blue-200 dark:border-blue-800">
                      <p className="text-xs font-medium text-blue-700 dark:text-blue-400 mb-1">Notes:</p>
                      <p className="text-sm text-blue-800 dark:text-blue-300">{scan.userNotes}</p>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="space-y-3 pt-4 border-t border-gray-100 dark:border-gray-700">
                    {/* Feedback Buttons */}
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-600 dark:text-gray-400 mr-2">Rate this scan:</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => submitFeedbackMutation.mutate({ scanId: scan.id, feedbackType: 'positive' })}
                        disabled={submitFeedbackMutation.isPending}
                        className="flex items-center gap-1 text-green-600 hover:text-green-700 hover:bg-green-50 dark:hover:bg-green-900/20 border-green-300"
                      >
                        <ThumbsUp className="h-3 w-3" />
                        Accurate
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => submitFeedbackMutation.mutate({ scanId: scan.id, feedbackType: 'negative' })}
                        disabled={submitFeedbackMutation.isPending}
                        className="flex items-center gap-1 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 border-red-300"
                      >
                        <ThumbsDown className="h-3 w-3" />
                        Inaccurate
                      </Button>
                    </div>

                    {/* Other Actions */}
                    <div className="flex items-center justify-between">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleUpdateScan(scan)}
                        className="flex items-center gap-2 hover:bg-orange-50 hover:border-orange-300 dark:hover:bg-orange-900/20"
                      >
                        <Edit className="h-4 w-4" />
                        Edit Details
                      </Button>
                      
                      {scan.userFoundProductUrl && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => scan.userFoundProductUrl && window.open(scan.userFoundProductUrl, '_blank')}
                          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 dark:text-blue-400"
                        >
                          <ExternalLink className="h-4 w-4" />
                          View Online
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Update Dialog - Enhanced with 5 fields like thumbs down feedback */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Update Scan Information</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="brand" className="text-sm">Brand</Label>
              <Input
                id="brand"
                value={updateData.userUpdatedBrand || ''}
                onChange={(e) => setUpdateData(prev => ({ ...prev, userUpdatedBrand: e.target.value }))}
                placeholder="Enter correct brand name"
                className="text-sm h-9"
              />
            </div>
            
            <div className="space-y-1">
              <Label htmlFor="model" className="text-sm">Model</Label>
              <Input
                id="model"
                value={updateData.userUpdatedModel || ''}
                onChange={(e) => setUpdateData(prev => ({ ...prev, userUpdatedModel: e.target.value }))}
                placeholder="Enter model name/number"
                className="text-sm h-9"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="product-type" className="text-sm">Product Type</Label>
              <Input
                id="product-type"
                value={updateData.userUpdatedProductType || ''}
                onChange={(e) => setUpdateData(prev => ({ ...prev, userUpdatedProductType: e.target.value }))}
                placeholder="e.g., lighting, furniture, appliance..."
                className="text-sm h-9"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="category" className="text-sm">Category</Label>
              <Input
                id="category"
                value={updateData.userUpdatedCategory || ''}
                onChange={(e) => setUpdateData(prev => ({ ...prev, userUpdatedCategory: e.target.value }))}
                placeholder="e.g., living-room, kitchen, bedroom..."
                className="text-sm h-9"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="description" className="text-sm">Description</Label>
              <Textarea
                id="description"
                value={updateData.userUpdatedDescription || ''}
                onChange={(e) => setUpdateData(prev => ({ ...prev, userUpdatedDescription: e.target.value }))}
                placeholder="Describe what this item actually is..."
                className="text-sm min-h-[60px]"
                rows={2}
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="product-url" className="text-sm">Product URL</Label>
              <Input
                id="product-url"
                value={updateData.userFoundProductUrl || ''}
                onChange={(e) => setUpdateData(prev => ({ ...prev, userFoundProductUrl: e.target.value }))}
                placeholder="https://www.amazon.ca/product-link"
                type="url"
                className="text-sm h-9"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="notes" className="text-sm">Notes</Label>
              <Textarea
                id="notes"
                value={updateData.userNotes || ''}
                onChange={(e) => setUpdateData(prev => ({ ...prev, userNotes: e.target.value }))}
                placeholder="Any additional notes about this product"
                className="text-sm min-h-[60px]"
                rows={2}
              />
            </div>

            <div className="flex gap-2 pt-2">
              <Button 
                onClick={handleSubmitUpdate}
                disabled={updateScanMutation.isPending}
                className="flex-1"
              >
                {updateScanMutation.isPending ? 'Updating...' : 'Update'}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setDialogOpen(false)}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}