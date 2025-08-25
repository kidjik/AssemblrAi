import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrendingUp, Star, ExternalLink, Flame, Eye, MapPin, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

interface TrendingProduct {
  title: string;
  price: string;
  url: string;
  retailer: string;
  rating: number;
  thumbnail: string;
  description: string;
  lastUpdated: string;
}

interface TrendingFurnitureProps {
  onOpenProduct?: (productId: number) => void;
  showPagination?: boolean;
  itemsPerPage?: number;
}



export default function TrendingFurniture({ 
  onOpenProduct, 
  showPagination = false, 
  itemsPerPage = 12 
}: TrendingFurnitureProps) {
  const [currentPage, setCurrentPage] = useState(1);

  const { data: trendingData, isLoading, error } = useQuery({
    queryKey: ["/api/trending-furniture"],
    queryFn: async () => {
      const response = await fetch(`/api/trending-furniture`);
      if (!response.ok) {
        throw new Error("Failed to fetch trending furniture");
      }
      return response.json();
    },
    staleTime: 30 * 60 * 1000, // 30 minutes cache for monthly data
    gcTime: 60 * 60 * 1000, // 1 hour garbage collection
  });

  const trendingProducts = trendingData?.products || [];
  
  // Pagination logic
  const totalProducts = trendingProducts.length;
  const totalPages = Math.ceil(totalProducts / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const displayedProducts = showPagination 
    ? trendingProducts.slice(startIndex, endIndex)
    : trendingProducts.slice(0, itemsPerPage);

  const handlePreviousPage = () => {
    setCurrentPage(prev => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage(prev => Math.min(prev + 1, totalPages));
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Flame className="w-5 h-5 text-orange-500" />
          <h2 className="text-lg font-semibold text-foreground">What's Hot - Trending Furniture</h2>
          <Badge className="bg-blue-100 text-blue-800 text-xs">Monthly Updates</Badge>
        </div>
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-4">
                <div className="h-4 bg-muted rounded mb-2"></div>
                <div className="h-3 bg-muted rounded w-3/4"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-4">
          <Flame className="w-5 h-5 text-orange-500" />
          <h2 className="text-lg font-semibold text-foreground">What's Hot - Trending Furniture</h2>
          <Badge className="bg-red-100 text-red-800 text-xs">Error</Badge>
        </div>
        <div className="text-center py-8 text-muted-foreground">
          <p>Unable to load trending furniture data</p>
          <p className="text-xs mt-1">OpenAI API quota exceeded - Add credits to enable real trending data</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Flame className="w-5 h-5 text-orange-500" />
        <h2 className="text-lg font-semibold text-foreground">What's Hot - Trending Furniture</h2>
        <Badge variant="secondary" className="text-xs">
          {trendingData?.source || 'Internet Search'}
        </Badge>
      </div>

      {trendingData?.lastUpdated && (
        <div className="text-xs text-muted-foreground mb-3">
          Last updated: {new Date(trendingData.lastUpdated).toLocaleDateString()} • 
          {trendingData.totalProducts} products from {trendingData.retailerCount} retailers
        </div>
      )}

      <div className="grid gap-3">
        {displayedProducts.map((product: TrendingProduct, index: number) => (
          <Card key={`${product.retailer}-${index}`} className="hover:shadow-lg transition-shadow border-l-4 border-l-orange-500">
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <h3 className="font-semibold text-sm mb-1 line-clamp-2 text-foreground">{product.title}</h3>
                  <p className="text-xs text-muted-foreground">{product.retailer}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge className="bg-orange-100 text-orange-800 text-xs">
                    Trending
                  </Badge>
                  {product.rating && product.rating >= 4.0 && (
                    <Badge className="bg-yellow-100 text-yellow-800 text-xs">
                      <Star className="w-3 h-3 mr-1" />
                      {product.rating.toFixed(1)}
                    </Badge>
                  )}
                </div>
              </div>

              <div className="mb-3">
                <img
                  src={product.thumbnail || `https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&auto=format&fit=crop&q=60`}
                  alt={product.title}
                  className="w-full h-20 object-cover rounded-lg shadow-sm"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    // Create a dynamic placeholder based on product type
                    const category = product.title.toLowerCase();
                    let fallbackImage = 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&auto=format&fit=crop&q=60';
                    
                    if (category.includes('sofa') || category.includes('couch')) {
                      fallbackImage = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&auto=format&fit=crop&q=60';
                    } else if (category.includes('chair') || category.includes('seat')) {
                      fallbackImage = 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&auto=format&fit=crop&q=60';
                    } else if (category.includes('table') || category.includes('desk')) {
                      fallbackImage = 'https://images.unsplash.com/photo-1449247709967-d4461a6a6103?w=400&auto=format&fit=crop&q=60';
                    } else if (category.includes('bed') || category.includes('mattress')) {
                      fallbackImage = 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=400&auto=format&fit=crop&q=60';
                    } else if (category.includes('storage') || category.includes('shelf')) {
                      fallbackImage = 'https://images.unsplash.com/photo-1586582829365-a35b1b44b30e?w=400&auto=format&fit=crop&q=60';
                    }
                    
                    target.src = fallbackImage;
                  }}
                />
              </div>

              <div className="flex justify-between items-center mb-3">
                <div className="text-sm">
                  <span className="font-medium text-green-700">
                    {product.price}
                  </span>
                </div>
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <TrendingUp className="w-3 h-3" />
                  {product.retailer}
                </div>
              </div>

              <div className="mb-3">
                <p className="text-xs text-muted-foreground line-clamp-2">
                  {product.description}
                </p>
              </div>

              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  className="flex-1 bg-orange-600 hover:bg-orange-700 text-xs"
                  onClick={() => {
                    window.open(product.url, '_blank');
                  }}
                >
                  <ExternalLink className="w-3 h-3 mr-1" />
                  View on {product.retailer}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pagination Controls */}
      {showPagination && totalPages > 1 && (
        <div className="flex justify-center items-center space-x-4 mt-6 pt-4 border-t border-border">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePreviousPage}
            disabled={currentPage === 1}
            className="flex items-center space-x-1"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </Button>
          
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </span>
            <Badge variant="secondary" className="text-xs">
              {totalProducts} products
            </Badge>
          </div>
          
          <Button
            variant="outline"
            size="sm"
            onClick={handleNextPage}
            disabled={currentPage === totalPages}
            className="flex items-center space-x-1"
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* Product count information */}
      {showPagination && (
        <div className="text-center mt-4">
          <p className="text-xs text-muted-foreground">
            Showing {startIndex + 1}-{Math.min(endIndex, totalProducts)} of {totalProducts} trending products
          </p>
        </div>
      )}

      {trendingProducts.length === 0 && !isLoading && (
        <div className="text-center py-8 text-muted-foreground">
          <p>No trending furniture data available</p>
          <p className="text-xs mt-1">OpenAI API quota exceeded - Add credits to your account</p>
          <p className="text-xs mt-1">Visit platform.openai.com to add billing credits</p>
        </div>
      )}
    </div>
  );
}