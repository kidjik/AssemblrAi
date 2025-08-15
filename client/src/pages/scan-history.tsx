import React, { useState } from 'react';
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
import { Clock, Edit, ExternalLink, Package, Star, Camera } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import type { AiScanResult } from '@shared/schema';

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
      return await apiRequest(`/api/scan-history/${scanId}`, 'PUT', updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/scan-history'] });
      toast({
        title: "Updated Successfully",
        description: "Your scan information has been updated.",
      });
      setDialogOpen(false);
      setSelectedScan(null);
      setUpdateData({});
    },
    onError: (error) => {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update scan information.",
        variant: "destructive",
      });
    },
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
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
          <Camera className="h-7 w-7 text-purple-600" />
          Scan History
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          View and update your AI scan results with product information you found online
        </p>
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
        <div className="space-y-4">
          {scanHistory.map((scan: AiScanResult) => (
            <Card key={scan.id} className="hover:shadow-lg transition-shadow duration-200">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  {/* Image thumbnail */}
                  <div className="flex-shrink-0 self-start">
                    <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300 dark:border-gray-600 overflow-hidden">
                      {(scan.imageHash || (scan as any).image_hash) ? (
                        <img
                          src={`/api/scan-images/${scan.imageHash || (scan as any).image_hash}?t=${Date.now()}`}
                          alt="Scanned item"
                          className="w-full h-full object-cover rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                          title={`Scanned image: ${(scan.imageHash || (scan as any).image_hash)?.substring(0, 12)}...`}
                          crossOrigin="anonymous"
                          onLoad={() => {
                            console.log(`✅ Image loaded successfully for hash: ${(scan.imageHash || (scan as any).image_hash)?.substring(0, 12)}...`);
                          }}
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            const imageUrl = target.src;
                            const hash = (scan.imageHash || (scan as any).image_hash)?.substring(0, 12);
                            
                            console.error(`❌ Image load failed for hash: ${hash}...`);
                            console.error(`❌ Failed URL: ${imageUrl}`);
                            console.error(`❌ Error details:`, e);
                            
                            // Test the URL directly
                            fetch(imageUrl)
                              .then(response => {
                                console.log(`🔍 Direct fetch status: ${response.status} for hash ${hash}`);
                                console.log(`🔍 Response headers:`, [...response.headers.entries()]);
                                return response.blob();
                              })
                              .then(blob => {
                                console.log(`🔍 Blob size: ${blob.size} bytes, type: ${blob.type} for hash ${hash}`);
                              })
                              .catch(fetchErr => {
                                console.error(`🔍 Direct fetch failed for hash ${hash}:`, fetchErr);
                              });
                            
                            // Fallback to gradient background with info message
                            target.style.display = 'none';
                            const parent = target.parentElement;
                            if (parent) {
                              parent.innerHTML = `
                                <div class="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-500 to-blue-500 text-white">
                                  <div class="text-center">
                                    <svg class="h-4 w-4 mx-auto mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    <div class="text-xs font-medium">Debug Mode</div>
                                  </div>
                                </div>
                              `;
                              parent.title = `Debug: ${imageUrl}`;
                            }
                          }}
                        />
                      ) : (
                        <div 
                          className="w-full h-full flex items-center justify-center"
                          title="No image available"
                        >
                          <Package className="h-6 w-6 text-gray-400" />
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                        {scan.userUpdatedBrand && scan.userUpdatedModel 
                          ? `${scan.userUpdatedBrand} ${scan.userUpdatedModel}`
                          : scan.identifiedName
                        }
                      </h3>
                      <Badge 
                        variant="secondary"
                        className="flex items-center gap-1 text-xs"
                      >
                        <Star className="h-3 w-3" />
                        {Math.round(parseFloat(scan.confidence) * 100)}%
                      </Badge>
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mb-3">
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {scan.createdAt ? format(new Date(scan.createdAt), 'MMM d, yyyy h:mm a') : 'Unknown date'}
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {scan.category}
                      </Badge>
                    </div>

                    <p className="text-sm text-gray-700 dark:text-gray-300 line-clamp-2 mb-3">
                      {scan.description}
                    </p>

                    {/* AI Identification vs User Updates */}
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 mb-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                        <div>
                          <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">AI Identified:</p>
                          <p className="text-gray-600 dark:text-gray-400">
                            {scan.identifiedBrand ? `${scan.identifiedBrand} ${scan.identifiedModel || ''}` : 'Unknown Brand'}
                          </p>
                        </div>
                        {(scan.userUpdatedBrand || scan.userUpdatedModel) && (
                          <div>
                            <p className="font-medium text-green-700 dark:text-green-400 mb-1">Your Update:</p>
                            <p className="text-green-600 dark:text-green-500">
                              {scan.userUpdatedBrand} {scan.userUpdatedModel}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {scan.userNotes && (
                      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 mb-3">
                        <p className="font-medium text-blue-700 dark:text-blue-400 text-sm mb-1">Your Notes:</p>
                        <p className="text-blue-600 dark:text-blue-500 text-sm">{scan.userNotes}</p>
                      </div>
                    )}

                    {scan.userFoundProductUrl && (
                      <div className="flex items-center gap-2 mt-3">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => scan.userFoundProductUrl && window.open(scan.userFoundProductUrl, '_blank')}
                        >
                          <ExternalLink className="h-4 w-4 mr-2" />
                          View Product
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleUpdateScan(scan)}
                      className="w-full sm:w-auto"
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Update Info
                    </Button>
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