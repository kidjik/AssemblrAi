import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trash2, BarChart3, TrendingUp, Database, Filter, Calendar, MapPin, Eye, Camera, Package } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { format } from 'date-fns';

interface ScanResult {
  id: number;
  userId: string | null;
  identifiedName: string;
  identifiedBrand: string | null;
  identifiedModel: string | null;
  category: string;
  productType: string;
  confidence: number;
  description: string;
  tagFound: boolean;
  serialNumber: string | null;
  searchTerms: string[];
  userLocation: string | null;
  detailedLocation: any;
  imageQualityPassed: boolean;
  apiCostSaved: boolean;
  purchaseOptionsFound: number;
  assemblyVideosFound: number;
  reviewsFound: number;
  matchesFound: number;
  isSuccessfulScan: boolean;
  createdAt: string;
}

interface ScanStats {
  totalSuccessfulScans: number;
  averageConfidence: number;
  mostScannedBrands: { brand: string; count: number }[];
  topCategories: { category: string; count: number }[];
}

interface CacheStats {
  totalCacheEntries: number;
  entriesWithHits: number;
  totalCacheHits: number;
  avgHitCount: number;
  maxHitCount: number;
  cacheHitRate: number;
  estimatedCostSavings: number;
}

export default function AdminScanAnalytics() {
  const [selectedScan, setSelectedScan] = useState<ScanResult | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false);
  const [confidenceFilter, setConfidenceFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [selectedScans, setSelectedScans] = useState<number[]>([]);
  const queryClient = useQueryClient();

  // Fetch scan results
  const { data: scanResults = [], isLoading: scansLoading } = useQuery<ScanResult[]>({
    queryKey: ['/api/ai-scan-results']
  });

  // Fetch scan statistics
  const { data: scanStats, isLoading: statsLoading } = useQuery<ScanStats>({
    queryKey: ['/api/ai-scan-results/stats']
  });

  // Fetch cache statistics
  const { data: cacheStats, isLoading: cacheStatsLoading } = useQuery<CacheStats>({
    queryKey: ['/api/ai-scan-results/cache-stats']
  });

  // Delete single scan mutation
  const deleteScanMutation = useMutation({
    mutationFn: async (scanId: number) => {
      return apiRequest(`/api/ai-scan-results/${scanId}`, 'DELETE');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/ai-scan-results'] });
      queryClient.invalidateQueries({ queryKey: ['/api/ai-scan-results/stats'] });
      toast({ title: "Scan result deleted successfully" });
      setDeleteDialogOpen(false);
      setSelectedScan(null);
    },
    onError: () => {
      toast({ title: "Failed to delete scan result", variant: "destructive" });
    }
  });

  // Bulk delete mutation
  const bulkDeleteMutation = useMutation({
    mutationFn: async (scanIds: number[]) => {
      return apiRequest('/api/ai-scan-results/bulk-delete', 'DELETE', { scanIds });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/ai-scan-results'] });
      queryClient.invalidateQueries({ queryKey: ['/api/ai-scan-results/stats'] });
      toast({ title: `${selectedScans.length} scan results deleted successfully` });
      setBulkDeleteDialogOpen(false);
      setSelectedScans([]);
    },
    onError: () => {
      toast({ title: "Failed to delete scan results", variant: "destructive" });
    }
  });

  // Filter scan results
  const filteredScans = scanResults.filter(scan => {
    if (confidenceFilter !== 'all') {
      const threshold = parseFloat(confidenceFilter);
      if (confidenceFilter === '0.9' && scan.confidence < 0.9) return false;
      if (confidenceFilter === '0.85' && (scan.confidence < 0.85 || scan.confidence >= 0.9)) return false;
      if (confidenceFilter === '0.8' && scan.confidence >= 0.85) return false;
    }
    
    if (categoryFilter !== 'all' && scan.category !== categoryFilter) return false;
    
    if (dateFilter !== 'all') {
      const scanDate = new Date(scan.createdAt);
      const now = new Date();
      const daysDiff = Math.floor((now.getTime() - scanDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (dateFilter === '7' && daysDiff > 7) return false;
      if (dateFilter === '30' && daysDiff > 30) return false;
      if (dateFilter === '90' && daysDiff > 90) return false;
    }
    
    return true;
  });

  // Calculate filtered statistics
  const totalFilteredScans = filteredScans.length;
  const avgConfidence = filteredScans.length > 0 
    ? (filteredScans.reduce((sum, scan) => sum + scan.confidence, 0) / filteredScans.length).toFixed(3)
    : '0';
  const totalApiCostsSaved = filteredScans.filter(scan => scan.apiCostSaved).length;
  const totalWebResults = filteredScans.reduce((sum, scan) => sum + scan.purchaseOptionsFound, 0);

  // Get unique categories for filter
  const uniqueCategories = [...new Set(scanResults.map(scan => scan.category))];

  const handleSelectAll = () => {
    if (selectedScans.length === filteredScans.length) {
      setSelectedScans([]);
    } else {
      setSelectedScans(filteredScans.map(scan => scan.id));
    }
  };

  const handleSelectScan = (scanId: number) => {
    setSelectedScans(prev => 
      prev.includes(scanId) 
        ? prev.filter(id => id !== scanId)
        : [...prev, scanId]
    );
  };

  if (scansLoading || statsLoading || cacheStatsLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center gap-2 mb-6">
          <BarChart3 className="h-6 w-6" />
          <h1 className="text-2xl font-bold">AI Scan Analytics</h1>
        </div>
        <div className="grid gap-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex items-center gap-2 mb-6">
        <BarChart3 className="h-6 w-6" />
        <h1 className="text-2xl font-bold">AI Scan Analytics</h1>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-3 h-auto min-h-[48px] mb-6 bg-gray-100 rounded-lg p-1 gap-1">
          <TabsTrigger 
            value="overview" 
            className="text-xs sm:text-sm px-2 sm:px-3 py-2 sm:py-3 rounded-md transition-all data-[state=active]:bg-white data-[state=active]:shadow-sm whitespace-nowrap overflow-hidden text-ellipsis"
          >
            Overview
          </TabsTrigger>
          <TabsTrigger 
            value="detailed" 
            className="text-xs sm:text-sm px-2 sm:px-3 py-2 sm:py-3 rounded-md transition-all data-[state=active]:bg-white data-[state=active]:shadow-sm whitespace-nowrap overflow-hidden text-ellipsis"
          >
            Results
          </TabsTrigger>
          <TabsTrigger 
            value="insights" 
            className="text-xs sm:text-sm px-2 sm:px-3 py-2 sm:py-3 rounded-md transition-all data-[state=active]:bg-white data-[state=active]:shadow-sm whitespace-nowrap overflow-hidden text-ellipsis"
          >
            AI Cache
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Scans</CardTitle>
                <Database className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{scanStats?.totalSuccessfulScans || 0}</div>
                <p className="text-xs text-muted-foreground">Successful high-quality scans</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Confidence</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{(scanStats?.averageConfidence || 0).toFixed(3)}</div>
                <p className="text-xs text-muted-foreground">Average scan confidence</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Cache Hits</CardTitle>
                <Badge className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{cacheStats?.totalCacheHits || 0}</div>
                <p className="text-xs text-muted-foreground">Total cache utilization</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Cost Savings</CardTitle>
                <Eye className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${(cacheStats?.estimatedCostSavings || 0).toFixed(4)}</div>
                <p className="text-xs text-muted-foreground">Through AI cache optimization</p>
              </CardContent>
            </Card>
          </div>

          {/* Top Brands and Categories */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Most Scanned Brands</CardTitle>
                <CardDescription>Top furniture brands identified by users</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {scanStats?.mostScannedBrands.slice(0, 5).map((brand, index) => (
                    <div key={brand.brand} className="flex items-center justify-between">
                      <span className="font-medium">{brand.brand}</span>
                      <Badge variant="secondary">{brand.count} scans</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Categories</CardTitle>
                <CardDescription>Most popular furniture categories</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {scanStats?.topCategories.slice(0, 5).map((category, index) => (
                    <div key={category.category} className="flex items-center justify-between">
                      <span className="font-medium capitalize">{category.category.replace('-', ' ')}</span>
                      <Badge variant="secondary">{category.count} scans</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="detailed" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Filters
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="confidence-filter">Confidence Range</Label>
                  <Select value={confidenceFilter} onValueChange={setConfidenceFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="All confidence levels" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Levels</SelectItem>
                      <SelectItem value="0.9">High (≥0.9)</SelectItem>
                      <SelectItem value="0.85">Medium (0.85-0.89)</SelectItem>
                      <SelectItem value="0.8">Low (&lt;0.85)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="category-filter">Category</Label>
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="All categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {uniqueCategories.map(category => (
                        <SelectItem key={category} value={category}>
                          {category.replace('-', ' ')}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="date-filter">Date Range</Label>
                  <Select value={dateFilter} onValueChange={setDateFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="All dates" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Time</SelectItem>
                      <SelectItem value="7">Last 7 Days</SelectItem>
                      <SelectItem value="30">Last 30 Days</SelectItem>
                      <SelectItem value="90">Last 90 Days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-end">
                  {selectedScans.length > 0 && (
                    <Button 
                      variant="destructive" 
                      onClick={() => setBulkDeleteDialogOpen(true)}
                      className="w-full"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete Selected ({selectedScans.length})
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="text-lg font-semibold">{totalFilteredScans}</div>
                <div className="text-sm text-muted-foreground">Filtered Results</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-lg font-semibold">{avgConfidence}</div>
                <div className="text-sm text-muted-foreground">Avg Confidence</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-lg font-semibold">{totalApiCostsSaved}</div>
                <div className="text-sm text-muted-foreground">Cached Results</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="text-lg font-semibold">{totalWebResults}</div>
                <div className="text-sm text-muted-foreground">Total Web Results</div>
              </CardContent>
            </Card>
          </div>

          {/* Scan Results Table */}
          <Card>
            <CardHeader>
              <CardTitle>Scan Results ({totalFilteredScans})</CardTitle>
              <CardDescription>Detailed view of all successful scan results</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">
                        <input
                          type="checkbox"
                          checked={selectedScans.length === filteredScans.length && filteredScans.length > 0}
                          onChange={handleSelectAll}
                          className="rounded"
                        />
                      </TableHead>
                      <TableHead className="w-16">Image</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead>Brand</TableHead>
                      <TableHead>Confidence</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Results</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredScans.map((scan) => (
                      <TableRow key={scan.id}>
                        <TableCell>
                          <input
                            type="checkbox"
                            checked={selectedScans.includes(scan.id)}
                            onChange={() => handleSelectScan(scan.id)}
                            className="rounded"
                          />
                        </TableCell>
                        <TableCell>
                          <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-md flex items-center justify-center border overflow-hidden">
                            {((scan as any).imageHash || (scan as any).image_hash) ? (
                              <img
                                src={`/api/scan-images/${(scan as any).imageHash || (scan as any).image_hash}`}
                                alt="Scan thumbnail"
                                className="w-full h-full object-cover rounded-md cursor-pointer hover:opacity-90 transition-opacity"
                                title={`Scan photo: ${((scan as any).imageHash || (scan as any).image_hash)?.substring(0, 12)}...`}
                                onError={(e) => {
                                  // Fallback to gradient background if image fails to load
                                  const target = e.target as HTMLImageElement;
                                  target.style.display = 'none';
                                  const parent = target.parentElement;
                                  if (parent) {
                                    parent.innerHTML = `
                                      <div class="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-500 to-blue-500 text-white">
                                        <svg class="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                                        </svg>
                                      </div>
                                    `;
                                  }
                                }}
                              />
                            ) : (
                              <div title="No image available">
                                <Package className="h-4 w-4 text-gray-400" />
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{scan.identifiedName}</TableCell>
                        <TableCell>{scan.identifiedBrand || 'Unknown'}</TableCell>
                        <TableCell>
                          <Badge variant={scan.confidence >= 0.9 ? "default" : scan.confidence >= 0.85 ? "secondary" : "destructive"}>
                            {(scan.confidence * 100).toFixed(1)}%
                          </Badge>
                        </TableCell>
                        <TableCell className="capitalize">{scan.category.replace('-', ' ')}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {scan.userLocation || 'Unknown'}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <div>{scan.purchaseOptionsFound} purchase</div>
                            <div>{scan.assemblyVideosFound} videos</div>
                          </div>
                        </TableCell>
                        <TableCell>{format(new Date(scan.createdAt), 'MMM dd, HH:mm')}</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedScan(scan)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setSelectedScan(scan);
                                setDeleteDialogOpen(true);
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Quality Insights</CardTitle>
                <CardDescription>Analysis of scan quality and performance</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">Confidence Distribution</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>High Confidence (≥0.9)</span>
                        <Badge>{scanResults.filter(s => s.confidence >= 0.9).length} scans</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Medium Confidence (0.85-0.89)</span>
                        <Badge variant="secondary">{scanResults.filter(s => s.confidence >= 0.85 && s.confidence < 0.9).length} scans</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Lower Quality (&lt;0.85)</span>
                        <Badge variant="destructive">{scanResults.filter(s => s.confidence < 0.85).length} scans</Badge>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Cache Performance</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>API Costs Saved</span>
                        <Badge variant="outline">{scanResults.filter(s => s.apiCostSaved).length} cached hits</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Fresh API Calls</span>
                        <Badge variant="outline">{scanResults.filter(s => !s.apiCostSaved).length} new scans</Badge>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Recommendations</h4>
                    <div className="text-sm text-muted-foreground space-y-1">
                      {scanResults.filter(s => s.confidence < 0.85).length > 0 && (
                        <p>• Consider removing {scanResults.filter(s => s.confidence < 0.85).length} low-quality scans to improve data quality</p>
                      )}
                      <p>• Cache hit rate: {((scanResults.filter(s => s.apiCostSaved).length / scanResults.length) * 100).toFixed(1)}%</p>
                      <p>• Average web results per scan: {(scanResults.reduce((sum, s) => sum + s.purchaseOptionsFound, 0) / scanResults.length).toFixed(1)}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>AI Image Cache Analytics</CardTitle>
                <CardDescription>Intelligent caching system performance and cost optimization</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">{cacheStats?.totalCacheEntries || 0}</div>
                      <div className="text-sm text-muted-foreground">Cache Entries</div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">{cacheStats?.totalCacheHits || 0}</div>
                      <div className="text-sm text-muted-foreground">Total Hits</div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">{cacheStats?.cacheHitRate || 0}%</div>
                      <div className="text-sm text-muted-foreground">Hit Rate</div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className="text-2xl font-bold text-orange-600">{(cacheStats?.avgHitCount || 0).toFixed(1)}</div>
                      <div className="text-sm text-muted-foreground">Avg Hits/Entry</div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className="text-2xl font-bold text-red-600">{cacheStats?.maxHitCount || 0}</div>
                      <div className="text-sm text-muted-foreground">Max Hits</div>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">${(cacheStats?.estimatedCostSavings || 0).toFixed(4)}</div>
                      <div className="text-sm text-muted-foreground">Cost Savings</div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-2">Cache Efficiency Analysis</h4>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p>• Image cache contains {cacheStats?.totalCacheEntries || 0} unique furniture scans</p>
                      <p>• {cacheStats?.entriesWithHits || 0} images have been rescanned (cache hits)</p>
                      <p>• Average {(cacheStats?.avgHitCount || 0).toFixed(1)} scans per cached image</p>
                      <p>• Maximum {cacheStats?.maxHitCount || 0} rescans for a single image</p>
                      <p>• Estimated ${(cacheStats?.estimatedCostSavings || 0).toFixed(4)} saved through caching optimization</p>
                      {(cacheStats?.cacheHitRate || 0) > 20 && (
                        <p className="text-green-600 font-medium">• Excellent cache performance - users frequently rescan similar items</p>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Scan Detail Dialog */}
      <Dialog open={!!selectedScan && !deleteDialogOpen} onOpenChange={() => setSelectedScan(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Scan Result Details</DialogTitle>
            <DialogDescription>
              Detailed information about this scan result
            </DialogDescription>
          </DialogHeader>
          {selectedScan && (
            <div className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Product Name</Label>
                  <div className="font-medium">{selectedScan.identifiedName}</div>
                </div>
                <div>
                  <Label>Brand</Label>
                  <div className="font-medium">{selectedScan.identifiedBrand || 'Unknown'}</div>
                </div>
                <div>
                  <Label>Confidence</Label>
                  <Badge variant={selectedScan.confidence >= 0.9 ? "default" : selectedScan.confidence >= 0.85 ? "secondary" : "destructive"}>
                    {(selectedScan.confidence * 100).toFixed(1)}%
                  </Badge>
                </div>
                <div>
                  <Label>Category</Label>
                  <div className="capitalize">{selectedScan.category.replace('-', ' ')}</div>
                </div>
              </div>
              
              <div>
                <Label>Description</Label>
                <div className="text-sm">{selectedScan.description}</div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Purchase Options</Label>
                  <div className="font-medium">{selectedScan.purchaseOptionsFound}</div>
                </div>
                <div>
                  <Label>Assembly Videos</Label>
                  <div className="font-medium">{selectedScan.assemblyVideosFound}</div>
                </div>
                <div>
                  <Label>Reviews Found</Label>
                  <div className="font-medium">{selectedScan.reviewsFound}</div>
                </div>
              </div>

              <div>
                <Label>Search Terms</Label>
                <div className="flex flex-wrap gap-1 mt-1">
                  {selectedScan.searchTerms.map((term, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {term}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Location</Label>
                  <div className="text-sm">{selectedScan.userLocation || 'Unknown'}</div>
                </div>
                <div>
                  <Label>Scan Date</Label>
                  <div className="text-sm">{format(new Date(selectedScan.createdAt), 'PPP p')}</div>
                </div>
              </div>

              <div className="flex gap-2">
                {selectedScan.apiCostSaved && (
                  <Badge variant="outline">API Cost Saved</Badge>
                )}
                {selectedScan.tagFound && (
                  <Badge variant="outline">Product Tag Found</Badge>
                )}
                {selectedScan.imageQualityPassed && (
                  <Badge variant="outline">Quality Check Passed</Badge>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Scan Result</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this scan result? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {selectedScan && (
            <div className="py-4">
              <div className="font-medium">{selectedScan.identifiedName}</div>
              <div className="text-sm text-muted-foreground">
                Confidence: {(selectedScan.confidence * 100).toFixed(1)}% • {format(new Date(selectedScan.createdAt), 'PPP')}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={() => selectedScan && deleteScanMutation.mutate(selectedScan.id)}
              disabled={deleteScanMutation.isPending}
            >
              {deleteScanMutation.isPending ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Delete Confirmation Dialog */}
      <Dialog open={bulkDeleteDialogOpen} onOpenChange={setBulkDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Multiple Scan Results</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {selectedScans.length} scan results? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulkDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={() => bulkDeleteMutation.mutate(selectedScans)}
              disabled={bulkDeleteMutation.isPending}
            >
              {bulkDeleteMutation.isPending ? 'Deleting...' : `Delete ${selectedScans.length} Results`}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}